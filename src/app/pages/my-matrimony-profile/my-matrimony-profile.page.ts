import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButton, 
  IonIcon, 
  IonButtons,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  ToastController,
  NavController,
  LoadingController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  chevronBack, 
  createOutline, 
  close, 
  personCircleOutline,
  businessOutline,
  locationOutline,
  wineOutline,
  peopleOutline,
  heartOutline,
  schoolOutline,
  briefcaseOutline,
  calendarOutline,
  fingerPrintOutline,
  checkmarkCircle,
  addCircleOutline
} from 'ionicons/icons';
import { MatrimonyService, MatrimonyProfile } from '../../services/matrimony.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-my-matrimony-profile',
  templateUrl: './my-matrimony-profile.page.html',
  styleUrls: ['./my-matrimony-profile.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonButton, 
    IonIcon, 
    IonButtons,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    CommonModule,
    ReactiveFormsModule
  ]
})
export class MyMatrimonyProfilePage implements OnInit {
  profileData: MatrimonyProfile | null = null;
  profileForm!: FormGroup;
  isLoading: boolean = false;
  isUpdating: boolean = false;
  isEditMode: boolean = false;
  errorMessage: string = '';
  profileImage: string = 'assets/images/default-avatar.png';
  hasProfile: boolean = false;

  constructor(
    private authService: AuthService,
    private matrimonyService: MatrimonyService,
    private fb: FormBuilder,
    private toastController: ToastController,
    private navCtrl: NavController,
    private loadingController: LoadingController
  ) {
    addIcons({chevronBack,personCircleOutline,addCircleOutline,checkmarkCircle,fingerPrintOutline,calendarOutline,briefcaseOutline,locationOutline,schoolOutline,createOutline,businessOutline,wineOutline,peopleOutline,heartOutline,});

  }
    
  ngOnInit() {
    this.initializeForm();
    this.loadProfile();
    this.setupProfileSubscription();
  }

  initializeForm() {
    this.profileForm = this.fb.group({
      // Personal Information
      name: ['', [Validators.required]],
      age: ['', [Validators.required, Validators.min(18), Validators.max(100)]],
      height: [''],
      weight: [''],
      complexion: [''],
      marital_status: [''],
      
      // Professional Information
      occupation: [''],
      company_name: [''],
      annual_income: [''],
      highest_qualification: [''],
      
      // Location Information
      city: [''],
      state: [''],
      country: [''],
      
      // Lifestyle
      diet: [''],
      smoking: [''],
      drinking: [''],
      
      // Family Details
      father_name: [''],
      mother_name: [''],
      siblings: [''],
      family_type: ['']
    });
  }

  setupProfileSubscription() {
    this.matrimonyService.profile$.subscribe(profile => {
      if (profile) {
        this.profileData = profile;
        this.hasProfile = true;
        this.populateForm();
      }
    });
  }

  populateForm() {
    if (!this.profileData) return;

    const personalDetails = this.profileData.personal_details || {};
    const professionalDetails = this.profileData.professional_details || {};
    const educationDetails = this.profileData.education_details || {};
    const locationDetails = this.profileData.location_details || {};
    const lifestyleDetails = this.profileData.lifestyle_details || {};
    const familyDetails = this.profileData.family_details || {};
    const userDetails = this.profileData.user || {};

    this.profileForm.patchValue({
      name: userDetails.name || '',
      age: this.profileData.age || userDetails.age || '',
      height: this.profileData.height || '',
      weight: this.profileData.weight || '',
      complexion: this.profileData.complexion || '',
      marital_status: personalDetails.marital_status || '',
      
      occupation: professionalDetails.occupation || userDetails.occupation || '',
      company_name: professionalDetails.company_name || '',
      annual_income: professionalDetails.annual_income || '',
      highest_qualification: educationDetails.highest_qualification || '',
      
      city: locationDetails.city || userDetails.city || '',
      state: locationDetails.state || userDetails.state || '',
      country: locationDetails.country || '',
      
      diet: lifestyleDetails.diet || '',
      smoking: lifestyleDetails.smoking || '',
      drinking: lifestyleDetails.drinking || '',
      
      father_name: familyDetails.father_name || '',
      mother_name: familyDetails.mother_name || '',
      siblings: familyDetails.siblings || '',
      family_type: familyDetails.family_type || ''
    });
  }

  prepareUpdateData(): any {
    const formValue = this.profileForm.value;
    
    return {
      age: formValue.age,
      height: formValue.height,
      weight: formValue.weight,
      complexion: formValue.complexion,
      
      personal_details: {
        marital_status: formValue.marital_status
      },
      
      professional_details: {
        occupation: formValue.occupation,
        company_name: formValue.company_name,
        annual_income: formValue.annual_income
      },
      
      education_details: {
        highest_qualification: formValue.highest_qualification
      },
      
      location_details: {
        city: formValue.city,
        state: formValue.state,
        country: formValue.country
      },
      
      lifestyle_details: {
        diet: formValue.diet,
        smoking: formValue.smoking,
        drinking: formValue.drinking
      },
      
      family_details: {
        father_name: formValue.father_name,
        mother_name: formValue.mother_name,
        siblings: formValue.siblings,
        family_type: formValue.family_type
      },
      
      ...(formValue.name !== this.profileData?.user?.name && {
        user: { name: formValue.name }
      })
    };
  }

  async createProfile() {
    if (this.profileForm.invalid) {
      this.showToast('Please fill all required fields correctly', 'warning');
      Object.keys(this.profileForm.controls).forEach(key => {
        this.profileForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.isUpdating = true;

    try {
      const formData = this.prepareUpdateData();

      this.matrimonyService.createProfile(formData).subscribe({
        next: (response) => {
          this.isUpdating = false;
          if (response.success) {
            this.showToast('Profile created successfully!', 'success');
            this.hasProfile = true;
            this.isEditMode = false;
            this.loadProfile();
          } else {
            this.showToast(response.message || 'Failed to create profile', 'danger');
          }
        },
        error: (error) => {
          this.isUpdating = false;
          this.showToast(error.message || 'Failed to create profile', 'danger');
        }
      });

    } catch (error: any) {
      this.isUpdating = false;
      this.showToast(error.message || 'Failed to create profile', 'danger');
    }
  }

  async updateProfile() {
    if (this.profileForm.invalid) {
      this.showToast('Please fill all required fields correctly', 'warning');
      Object.keys(this.profileForm.controls).forEach(key => {
        this.profileForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.isUpdating = true;

    try {
      const formData = this.prepareUpdateData();

      this.matrimonyService.updateProfile(formData).subscribe({
        next: (response) => {
          this.isUpdating = false;
          if (response.success) {
            this.showToast('Profile updated successfully!', 'success');
            this.isEditMode = false;
            this.loadProfile();
          } else {
            this.showToast(response.message || 'Failed to update profile', 'danger');
          }
        },
        error: (error) => {
          this.isUpdating = false;
          this.showToast(error.message || 'Failed to update profile', 'danger');
        }
      });

    } catch (error: any) {
      this.isUpdating = false;
      this.showToast(error.message || 'Failed to update profile', 'danger');
    }
  }

  toggleEditMode() {
    if (this.isLoading || this.isUpdating) return;

    if (!this.hasProfile) {
      this.isEditMode = true;
      this.initializeForm();
      return;
    }

    this.isEditMode = !this.isEditMode;
    
    if (this.isEditMode && this.profileData) {
      this.populateForm();
    }
  }

  async loadProfile() {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      if (!this.authService.isLoggedIn()) {
        throw new Error('Please login to view your profile');
      }

      const userType = this.authService.getCurrentUserType();

      if (userType === 'general') {
        this.matrimonyService.checkProfileExists().subscribe({
          next: (result) => {
            this.isLoading = false;
            this.hasProfile = result.exists;
            
            if (result.exists && result.profile) {
              this.profileData = result.profile;
              this.populateForm();
            } else {
              this.hasProfile = false;
              this.profileData = null;
              this.errorMessage = 'Create your matrimony profile to get started with matchmaking';
            }
          },
          error: (error) => {
            this.isLoading = false;
            this.errorMessage = 'Unable to check profile status. Please try again.';
          }
        });
      } else {
        this.matrimonyService.getMyProfile().subscribe({
          next: (response) => {
            this.isLoading = false;
            
            if (response.success && response.data?.profile) {
              this.hasProfile = true;
              this.profileData = response.data.profile;
              this.populateForm();
            } else {
              this.hasProfile = false;
              this.profileData = null;
              this.errorMessage = response.message || 'Create your matrimony profile to get started';
            }
          },
          error: (error) => {
            this.isLoading = false;
            this.errorMessage = this.getErrorMessage(error);
          }
        });
      }

    } catch (error: any) {
      this.isLoading = false;
      this.errorMessage = error.message || 'Failed to load profile';
    }
  }

  private getErrorMessage(error: any): string {
    if (error.status === 0) {
      return 'Network error: Unable to connect to server. Please check your internet connection.';
    } else if (error.status === 401) {
      return 'Session expired. Please login again.';
    } else if (error.status === 403) {
      return 'Access denied. You do not have permission to view matrimony profiles.';
    } else if (error.status === 404) {
      return 'Profile not found. Please create your matrimony profile.';
    } else if (error.status === 422) {
      return 'Validation error. Please check your profile data.';
    } else if (error.status === 500) {
      return 'Server error. Please try again later.';
    } else if (error.message?.includes('Network error')) {
      return 'Network connection failed. Please check your internet connection.';
    } else if (error.message) {
      return error.message;
    } else {
      return 'An unexpected error occurred while loading your profile.';
    }
  }

  goBack() {
    localStorage.setItem('returning_from_profile', 'true');
    this.navCtrl.navigateBack('/tabs/matrimony');
  }

  onImageError(event: any) {
    event.target.src = 'assets/images/default-avatar.png';
  }

  viewPartnerPreferences() {
    // Navigate to partner preferences page
    this.showToast('Partner preferences feature coming soon!', 'success');
  }

  private async showToast(message: string, color: 'success' | 'danger' | 'warning') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}