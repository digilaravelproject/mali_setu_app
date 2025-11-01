import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  IonicModule, 
  AlertController, 
  ToastController, 
  NavController 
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
import { addOutline, closeOutline } from 'ionicons/icons';

interface SkillOption {
  value: string;
  label: string;
}

interface InterestOption {
  value: string;
  label: string;
}
@Component({
  selector: 'app-create-volunteer',
  templateUrl: './create-volunteer.page.html',
  styleUrls: ['./create-volunteer.page.scss'],
  standalone: true,
  imports: [    CommonModule, 
    IonicModule, 
    FormsModule, 
    ReactiveFormsModule,
    RouterModule]
})
export class CreateVolunteerPage  implements OnInit, OnDestroy {

 isLoading: boolean = true;
  loadingMessage: string = 'Loading your profile...';
  error: string = '';
  profileForm!: FormGroup;
  showSuccessToast: boolean = false;
  customSkill: string = '';
  customInterest: string = '';
  
  // Available options
  availableSkills: SkillOption[] = [
    { value: 'communication', label: 'Communication' },
    { value: 'leadership', label: 'Leadership' },
    { value: 'problem-solving', label: 'Problem Solving' },
    { value: 'teamwork', label: 'Teamwork' },
    { value: 'creativity', label: 'Creativity' },
    { value: 'adaptability', label: 'Adaptability' },
    { value: 'technical', label: 'Technical Skills' },
    { value: 'management', label: 'Management' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'sales', label: 'Sales' }
  ];

  availableInterests: InterestOption[] = [
    { value: 'fitness', label: 'Fitness & Health' },
    { value: 'technology', label: 'Technology' },
    { value: 'travel', label: 'Travel' },
    { value: 'reading', label: 'Reading' },
    { value: 'music', label: 'Music' },
    { value: 'sports', label: 'Sports' },
    { value: 'arts', label: 'Arts & Crafts' },
    { value: 'cooking', label: 'Cooking' },
    { value: 'photography', label: 'Photography' },
    { value: 'gardening', label: 'Gardening' }
  ];

  // Default data structure
  defaultData = {
    skills: ['communication', 'leadership', 'problem-solving'],
    experience: '5 years in marketing and sales',
    availability: 'Full-time',
    location: '123 Main Street, Pune, Maharashtra 411001',
    bio: 'Passionate professional with extensive experience in client relations and marketing strategy.',
    interests: ['fitness', 'technology', 'travel']
  };

  constructor
  (
    private volunteerProfileService: VolunteerProfileService,
    private alertController: AlertController,
    private toastController: ToastController,
    private navController: NavController,
    private router: Router,
    private formBuilder: FormBuilder
  ) {
    this.initializeForm();
       addIcons({
    'close-outline': closeOutline,
    'add-outline': addOutline
  });
  }
   
  

  ngOnInit() {
  }

  ngOnDestroy() {
    // Cleanup if needed
  }

  private initializeForm() {
    this.profileForm = this.formBuilder.group({
      skills: [[], [Validators.required, Validators.minLength(1)]],
      experience: ['', Validators.required],
      availability: ['', Validators.required],
      location: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(200)]],
      bio: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
      interests: [[], [Validators.required, Validators.minLength(1)]]
    });
  }

  private populateForm(data: any) {
    // Clean the skills and interests data before populating
    const cleanSkills = this.cleanArrayData(data.skills || []);
    const cleanInterests = this.cleanArrayData(data.interests || []);
    
    this.profileForm.patchValue({
      skills: cleanSkills,
      experience: data.experience || '',
      availability: data.availability || '',
      location: data.location || '',
      bio: data.bio || '',
      interests: cleanInterests
    });
  }

  // Clean array data to remove special characters and invalid entries
  private cleanArrayData(data: any[]): string[] {
    if (!Array.isArray(data)) {
      return [];
    }
    
    return data
      .filter(item => item && typeof item === 'string')
      .map(item => item.trim())
      .filter(item => item.length > 0 && !this.containsSpecialCharacters(item))
      .map(item => this.sanitizeValue(item));
  }

  // Check if string contains unwanted special characters
  private containsSpecialCharacters(text: string): boolean {
    const unwantedChars = /[,\[\]@\^*]/;
    return unwantedChars.test(text);
  }

  // Sanitize value by removing special characters and normalizing
  private sanitizeValue(value: string): string {
    // Remove special characters and normalize to lowercase with hyphens
    return value
      .trim()
      .toLowerCase()
      .replace(/[,\[\]@\^*]/g, '') // Remove unwanted characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
      .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
  }

  // Skills Methods
  get selectedSkills(): string[] {
    const skills = this.profileForm.get('skills')?.value || [];
    return this.cleanArrayData(skills);
  }

  get selectedInterests(): string[] {
    const interests = this.profileForm.get('interests')?.value || [];
    return this.cleanArrayData(interests);
  }

  get bioLength(): number {
    return this.profileForm.get('bio')?.value?.length || 0;
  }

  isSkillSelected(skillValue: string): boolean {
    const cleanSkillValue = this.sanitizeValue(skillValue);
    return this.selectedSkills.includes(cleanSkillValue);
  }

  isInterestSelected(interestValue: string): boolean {
    const cleanInterestValue = this.sanitizeValue(interestValue);
    return this.selectedInterests.includes(cleanInterestValue);
  }

  onSkillChange(event: any) {
    const skillValue = event.target.value;
    const isChecked = event.target.checked;
    
    if (!skillValue) return;
    
    const cleanSkillValue = this.sanitizeValue(skillValue);
    let currentSkills = [...this.selectedSkills];

    if (isChecked) {
      if (!currentSkills.includes(cleanSkillValue)) {
        currentSkills.push(cleanSkillValue);
      }
    } else {
      currentSkills = currentSkills.filter(s => s !== cleanSkillValue);
    }

    this.profileForm.patchValue({ skills: currentSkills });
    this.profileForm.get('skills')?.markAsTouched();
  }

  onInterestChange(event: any) {
    const interestValue = event.target.value;
    const isChecked = event.target.checked;
    
    if (!interestValue) return;
    
    const cleanInterestValue = this.sanitizeValue(interestValue);
    let currentInterests = [...this.selectedInterests];

    if (isChecked) {
      if (!currentInterests.includes(cleanInterestValue)) {
        currentInterests.push(cleanInterestValue);
      }
    } else {
      currentInterests = currentInterests.filter(i => i !== cleanInterestValue);
    }

    this.profileForm.patchValue({ interests: currentInterests });
    this.profileForm.get('interests')?.markAsTouched();
  }

  addCustomSkill() {
    if (this.customSkill && this.customSkill.trim()) {
      const customSkillValue = this.sanitizeValue(this.customSkill);
      const customSkillLabel = this.customSkill.trim();
      
      if (!customSkillValue) {
        this.showAlert('Invalid Skill', 'Please enter a valid skill name without special characters.');
        return;
      }

      // Add to available skills if not already there
      if (!this.availableSkills.find(s => s.value === customSkillValue)) {
        this.availableSkills.push({ value: customSkillValue, label: customSkillLabel });
      }

      // Add to selected skills
      const currentSkills = [...this.selectedSkills];
      if (!currentSkills.includes(customSkillValue)) {
        currentSkills.push(customSkillValue);
        this.profileForm.patchValue({ skills: currentSkills });
        this.profileForm.get('skills')?.markAsTouched();
      }

      this.customSkill = '';
    }
  }

  addCustomInterest() {
    if (this.customInterest && this.customInterest.trim()) {
      const customInterestValue = this.sanitizeValue(this.customInterest);
      const customInterestLabel = this.customInterest.trim();
      
      if (!customInterestValue) {
        this.showAlert('Invalid Interest', 'Please enter a valid interest name without special characters.');
        return;
      }

      // Add to available interests if not already there
      if (!this.availableInterests.find(i => i.value === customInterestValue)) {
        this.availableInterests.push({ value: customInterestValue, label: customInterestLabel });
      }

      // Add to selected interests
      const currentInterests = [...this.selectedInterests];
      if (!currentInterests.includes(customInterestValue)) {
        currentInterests.push(customInterestValue);
        this.profileForm.patchValue({ interests: currentInterests });
        this.profileForm.get('interests')?.markAsTouched();
      }

      this.customInterest = '';
    }
  }

  removeSkill(skillValue: string) {
    const cleanSkillValue = this.sanitizeValue(skillValue);
    const currentSkills = this.selectedSkills.filter(s => s !== cleanSkillValue);
    this.profileForm.patchValue({ skills: currentSkills });
    this.profileForm.get('skills')?.markAsTouched();
  }

  removeInterest(interestValue: string) {
    const cleanInterestValue = this.sanitizeValue(interestValue);
    const currentInterests = this.selectedInterests.filter(i => i !== cleanInterestValue);
    this.profileForm.patchValue({ interests: currentInterests });
    this.profileForm.get('interests')?.markAsTouched();
  }

  getSkillLabel(skillValue: string): string {
    if (!skillValue) return '';
    
    const cleanSkillValue = this.sanitizeValue(skillValue);
    const skill = this.availableSkills.find(s => s.value === cleanSkillValue);
    
    if (skill) {
      return skill.label;
    }
    
    // For custom skills, format the value nicely
    return cleanSkillValue
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  getInterestLabel(interestValue: string): string {
    if (!interestValue) return '';
    
    const cleanInterestValue = this.sanitizeValue(interestValue);
    const interest = this.availableInterests.find(i => i.value === cleanInterestValue);
    
    if (interest) {
      return interest.label;
    }
    
    // For custom interests, format the value nicely
    return cleanInterestValue
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  isFormValid(): boolean {
    return this.profileForm.valid && 
           this.selectedSkills.length > 0 && 
           this.selectedInterests.length > 0;
  }

  async saveProfile() {
    if (!this.isFormValid()) {
      await this.showAlert('Validation Error', 'Please fill all required fields correctly.');
      return;
    }

    this.isLoading = true;
    this.loadingMessage = 'Saving your profile...';

    try {
      // Clean the form data before sending
      const formData = {
        ...this.profileForm.value,
        skills: this.selectedSkills,
        interests: this.selectedInterests
      };
      
      console.log('📤 Saving cleaned profile data:', formData);
      
      const response = await this.volunteerProfileService.updateVolunteerProfile(formData).toPromise();
      
      if (response && response.success) {
        this.showSuccessToast = true;
        await this.showToast('Profile saved successfully!', 'success');
        
        // Reset the form after successful save
        this.resetForm();
        
        // Navigate back after success
        setTimeout(() => {
          this.navController.navigateRoot('/tabs/volunteer');
        }, 1500);
      } else {
        throw new Error(response?.message || 'Failed to save profile');
      }
    } catch (error: any) {
      console.error('Error saving profile:', error);
      await this.showAlert('Save Failed', error.message || 'Unable to save profile. Please try again.');
    } finally {
      this.isLoading = false;
    }
  }

  // Reset form after successful save
  private resetForm() {
    // Reset form controls
    this.profileForm.reset();
    
    // Reset custom inputs
    this.customSkill = '';
    this.customInterest = '';
    
    // Reset form state
    this.profileForm.markAsPristine();
    this.profileForm.markAsUntouched();
    
    console.log('🔄 Form reset after successful save');
  }

  async cancel() {
    const alert = await this.alertController.create({
      header: 'Cancel Changes',
      message: 'Are you sure you want to cancel? All unsaved changes will be lost.',
      buttons: [
        {
          text: 'No',
          role: 'cancel'
        },
        {
          text: 'Yes',
          handler: () => {
            this.navController.navigateRoot('/tabs/volunteer');
          }
        }
      ]
    });

    await alert.present();
  }

  onToastDismiss() {
    this.showSuccessToast = false;
  }

  private async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'bottom',
      color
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