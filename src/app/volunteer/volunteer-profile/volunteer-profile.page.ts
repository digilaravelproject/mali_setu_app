import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  IonicModule, 
  AlertController, 
  ToastController, 
  NavController,
  ModalController 
} from '@ionic/angular';
import { 
  FormBuilder, 
  FormGroup, 
  Validators, 
  FormsModule, 
  ReactiveFormsModule 
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { VolunteerProfileService } from '../../services/volunteer-profile.service';
import { addIcons } from 'ionicons';
import { 
  personOutline, 
  createOutline, 
  refreshOutline, 
  documentTextOutline,
  buildOutline, 
  briefcaseOutline, 
  timeOutline, 
  locationOutline,
  heartOutline, 
  warningOutline, 
  checkmarkOutline,
  closeOutline,
  chevronBackOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-volunteer-profile',
  templateUrl: './volunteer-profile.page.html',
  styleUrls: ['./volunteer-profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    IonicModule, 
    FormsModule, 
    ReactiveFormsModule,
    RouterModule
  ]
})
export class VolunteerProfilePage implements OnInit, OnDestroy {
  isLoading: boolean = true;
  isSaving: boolean = false;
  errorMessage: string = '';
  isEditModalOpen: boolean = false;
  
  profileData: any = null;
  profileForm!: FormGroup;

  constructor(
    private volunteerProfileService: VolunteerProfileService,
    private formBuilder: FormBuilder,
    private alertController: AlertController,
    private toastController: ToastController,
    private navController: NavController,
    private modalController: ModalController,
    private router: Router
  ) {
    addIcons({
      personOutline, createOutline, refreshOutline, documentTextOutline,
      buildOutline, briefcaseOutline, timeOutline, locationOutline,
      heartOutline, warningOutline, checkmarkOutline, closeOutline,
      chevronBackOutline
    });
  }

  ngOnInit() {
    this.loadProfile();
    this.initializeForm();
  }

  ngOnDestroy() {}

  initializeForm() {
    this.profileForm = this.formBuilder.group({
      bio: ['', [Validators.maxLength(500)]],
      experience: ['', [Validators.maxLength(200)]],
      availability: [''],
      location: ['', [Validators.maxLength(100)]],
      skillsInput: [''],
      interestsInput: ['']
    });
  }

  loadProfile() {
    this.isLoading = true;
    this.errorMessage = '';

    this.volunteerProfileService.getVolunteerProfile().subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success && response.data) {
          this.profileData = this.processProfileData(response.data);
          console.log('Profile loaded successfully:', this.profileData);
        } else {
          this.errorMessage = response.message || 'Failed to load profile';
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.message || 'Unable to load profile. Please try again.';
        console.error('Profile loading error:', error);
      }
    });
  }

  processProfileData(data: any) {
    // Process skills - handle both string and array formats
    let skills: string[] = [];
    if (typeof data.skills === 'string') {
      try {
        skills = JSON.parse(data.skills);
      } catch {
        skills = data.skills.split(',').map((skill: string) => skill.trim());
      }
    } else if (Array.isArray(data.skills)) {
      skills = data.skills;
    }

    // Process interests - ensure it's an array
    let interests: string[] = [];
    if (Array.isArray(data.interests)) {
      interests = data.interests;
    } else if (typeof data.interests === 'string') {
      try {
        interests = JSON.parse(data.interests);
      } catch {
        interests = data.interests.split(',').map((interest: string) => interest.trim());
      }
    }

    return {
      ...data,
      skills: skills.filter(skill => skill && skill.trim() !== ''),
      interests: interests.filter(interest => interest && interest.trim() !== '')
    };
  }

  // Go back to volunteer tabs
  goBack() {
    this.router.navigate(['/tabs/volunteer']);
  }

  editProfile() {
    if (!this.profileData) return;

    // Populate form with current data
    this.profileForm.patchValue({
      bio: this.profileData.bio || '',
      experience: this.profileData.experience || '',
      availability: this.profileData.availability || '',
      location: this.profileData.location || '',
      skillsInput: Array.isArray(this.profileData.skills) ? this.profileData.skills.join(', ') : '',
      interestsInput: Array.isArray(this.profileData.interests) ? this.profileData.interests.join(', ') : ''
    });

    this.isEditModalOpen = true;
  }

  closeEditModal() {
    this.isEditModalOpen = false;
  }

  async saveProfile() {
    if (!this.profileForm.valid) {
      await this.showToast('Please fill in all required fields correctly.', 'danger');
      return;
    }

    this.isSaving = true;

    const formData = this.profileForm.value;
    
    // Prepare data for API
    const updateData = {
      bio: formData.bio,
      experience: formData.experience,
      availability: formData.availability,
      location: formData.location,
      skills: formData.skillsInput ? 
        formData.skillsInput.split(',').map((skill: string) => skill.trim()).filter((skill: string) => skill !== '') : 
        [],
      interests: formData.interestsInput ? 
        formData.interestsInput.split(',').map((interest: string) => interest.trim()).filter((interest: string) => interest !== '') : 
        []
    };

    this.volunteerProfileService.updateVolunteerProfile(updateData).subscribe({
      next: async (response) => {
        this.isSaving = false;
        if (response.success) {
          this.isEditModalOpen = false;
          await this.showToast('Profile updated successfully!', 'success');
          this.loadProfile(); // Reload profile to get updated data
        } else {
          await this.showToast(response.message || 'Failed to update profile', 'danger');
        }
      },
      error: async (error) => {
        this.isSaving = false;
        await this.showToast(error.message || 'Failed to update profile', 'danger');
        console.error('Profile update error:', error);
      }
    });
  }

  refreshProfile() {
    this.loadProfile();
    this.showToast('Refreshing profile...', 'primary');
  }

  getLastUpdated(): string {
    if (!this.profileData?.updated_at) return 'Never';
    
    const date = new Date(this.profileData.updated_at);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  private async showToast(message: string, color: 'success' | 'danger' | 'warning' | 'primary' = 'primary') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom',
      cssClass: `custom-toast toast-${color}`
    });
    await toast.present();
  }

  private async showAlert(header: string, message: string) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }
}