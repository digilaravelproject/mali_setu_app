import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonCard, 
  IonCardContent, 
  IonCardHeader, 
  IonCardTitle,
  IonCardSubtitle,
  IonSpinner,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonBadge,
  IonButton,
  IonButtons,
  IonBackButton,
  IonChip,
  IonLabel,
  IonItem,
  AlertController,
  LoadingController,
  ToastController,
  ModalController
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  arrowBackOutline,
  briefcaseOutline,
  locationOutline,
  cashOutline,
  timeOutline,
  calendarOutline,
  personOutline,
  constructOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  eyeOutline,
  eyeOffOutline,
  createOutline,
  trashOutline,
  shareOutline,
  bookmarkOutline,
  businessOutline,
  mailOutline,
  callOutline,
  globeOutline,
  documentTextOutline,
  listOutline,
  giftOutline,
  informationCircleOutline,
  refreshOutline,
  warningOutline,
  settingsOutline,
  closeOutline,
  checkmarkOutline
} from 'ionicons/icons';
import { JobApiService } from '../../services/job-api.service';
import { AuthService } from '../../services/auth.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-edit-job',
  templateUrl: './edit-job.page.html',
  styleUrls: ['./edit-job.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonSpinner,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonBadge,
    IonButton,
    IonButtons,
    IonBackButton,
    IonChip,
    IonLabel,
    IonItem
  ]
})
export class EditJobPage implements OnInit {
  job: any = null;
  loading = true;
  error: string | null = null;
  submitting = false;
  jobId!: number;
  businessId!: number;

  jobForm: FormGroup;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private jobApiService: JobApiService,
    private authService: AuthService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private fb: FormBuilder
  ) {
    this.jobForm = this.createForm();
    
    addIcons({
      arrowBackOutline,
      briefcaseOutline,
      locationOutline,
      cashOutline,
      timeOutline,
      calendarOutline,
      personOutline,
      constructOutline,
      checkmarkCircleOutline,
      closeCircleOutline,
      eyeOutline,
      eyeOffOutline,
      createOutline,
      trashOutline,
      shareOutline,
      bookmarkOutline,
      businessOutline,
      mailOutline,
      callOutline,
      globeOutline,
      documentTextOutline,
      listOutline,
      giftOutline,
      informationCircleOutline,
      refreshOutline,
      warningOutline,
      settingsOutline,
      closeOutline,
      checkmarkOutline
    });
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      console.log('🔄 Edit Job - Route parameter ID:', id);
      
      if (id && !isNaN(+id) && +id > 0) {
        this.jobId = +id;
        this.loadJobDetails();
      } else {
        this.error = 'Invalid job ID';
        this.loading = false;
        console.error('❌ Invalid job ID:', id);
      }
    });

    this.route.queryParamMap.subscribe(queryParams => {
      const businessId = queryParams.get('businessId');
      if (businessId && !isNaN(+businessId)) {
        this.businessId = +businessId;
        console.log('🏢 Business ID from query params:', this.businessId);
      }
    });
  }

  createForm(): FormGroup {
    return this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(50)]],
      requirements: [''],
      salary_range: ['', Validators.required],
      job_type: ['', Validators.required],
      location: ['', Validators.required],
      experience_level: ['', Validators.required],
      employment_type: ['', Validators.required],
      category: ['', Validators.required],
      skills_required: [''],
      benefits: [''],
      application_deadline: ['', Validators.required],
      status: ['pending'],
      is_active: [true]
    });
  }
// Helper method to format date for input
private formatDateForInput(dateString: string): string {
  if (!dateString) return '';
  
  try {
    // Handle both ISO string and other date formats
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      // Format as YYYY-MM-DD for date input
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  } catch (error) {
    console.error('❌ Error formatting date:', error, 'Input:', dateString);
  }
  
  return '';
}


// Add this method to force form re-render
private forceFormReRender() {
  console.log('🔄 Forcing form re-render...');
  
  // Method 1: Use setTimeout to trigger change detection
  setTimeout(() => {
    // Create a new form instance (nuclear option)
    const currentValues = this.jobForm.value;
    this.jobForm = this.createForm();
    this.jobForm.patchValue(currentValues);
    console.log('✅ Form re-created with values');
  }, 100);

  // Method 2: Mark form as dirty and touched
  setTimeout(() => {
    this.jobForm.markAsDirty();
    this.jobForm.markAsTouched();
    this.jobForm.updateValueAndValidity();
    console.log('✅ Form marked as dirty and touched');
  }, 200);
}
// Emergency fix - manually set DOM values
private manuallySetFormValues() {
  console.log('🚨 MANUALLY setting DOM form values...');
  
  setTimeout(() => {
    // Manually set each form field value in the DOM
    const formData = this.jobForm.value;
    
    // Text inputs
    const textFields = ['title', 'category', 'location', 'salary_range', 'skills_required', 'benefits'];
    textFields.forEach(field => {
      const element = document.getElementById(field) as HTMLInputElement;
      if (element && formData[field]) {
        element.value = formData[field];
        console.log(`✅ Manually set ${field}:`, formData[field]);
      }
    });
    
    // Textareas
    const textareas = ['description', 'requirements'];
    textareas.forEach(field => {
      const element = document.getElementById(field) as HTMLTextAreaElement;
      if (element && formData[field]) {
        element.value = formData[field];
        console.log(`✅ Manually set textarea ${field}`);
      }
    });
    
    // Selects
    const selects = ['job_type', 'experience_level', 'employment_type', 'status'];
    selects.forEach(field => {
      const element = document.getElementById(field) as HTMLSelectElement;
      if (element && formData[field]) {
        element.value = formData[field];
        console.log(`✅ Manually set select ${field}:`, formData[field]);
      }
    });
    
    // Date input
    const dateElement = document.getElementById('application_deadline') as HTMLInputElement;
    if (dateElement && formData.application_deadline) {
      dateElement.value = formData.application_deadline;
      console.log(`✅ Manually set date:`, formData.application_deadline);
    }
    
    // Checkbox
    const checkboxElement = document.querySelector('input[formControlName="is_active"]') as HTMLInputElement;
    if (checkboxElement) {
      checkboxElement.checked = formData.is_active;
      console.log(`✅ Manually set checkbox:`, formData.is_active);
    }
    
  }, 500);
}


populateForm() {
  if (!this.job) {
    console.error('❌ No job data to populate form');
    this.error = 'No job data available';
    return;
  }

  console.log('📝 Populating form with job data:', this.job);

  try {
    // Format skills and benefits arrays to strings
    const skillsString = this.formatArrayToString(this.job.skills_required);
    const benefitsString = this.formatArrayToString(this.job.benefits);

    // Format date for input (remove time portion)
    const applicationDeadline = this.formatDateForInput(this.job.application_deadline);

    console.log('📋 Formatted data for form:', {
      title: this.job.title,
      skills: skillsString,
      benefits: benefitsString,
      deadline: applicationDeadline
    });

    // Populate the form with ALL fields - Use setValue instead of patchValue
    const formData = {
      title: this.job.title || '',
      description: this.job.description || '',
      requirements: this.job.requirements || '',
      salary_range: this.job.salary_range || '',
      job_type: this.job.job_type || '',
      location: this.job.location || '',
      experience_level: this.job.experience_level || '',
      employment_type: this.job.employment_type || '',
      category: this.job.category || '',
      skills_required: skillsString,
      benefits: benefitsString,
      application_deadline: applicationDeadline,
      status: this.job.status || 'pending',
      is_active: this.job.is_active !== undefined ? this.job.is_active : true
    };

    console.log('📤 Setting form data with setValue:', formData);

    // Use setValue instead of patchValue to ensure all fields are set
    this.jobForm.setValue(formData);

    console.log('✅ Form populated successfully with setValue');
    console.log('🔍 Final form values:', this.jobForm.value);
    
    // Force UI update
    this.forceFormDisplayUpdate();

  } catch (error) {
    console.error('❌ Error populating form:', error);
    this.error = 'Error loading job data into form: ' + error;
  }
}
// Add this method to force form display update
private forceFormDisplayUpdate() {
  console.log('🔄 Forcing form display update...');
  
  // Method 1: Trigger change detection by updating the form
  setTimeout(() => {
    this.jobForm.updateValueAndValidity();
    console.log('✅ Form validity updated');
  }, 100);

  // Method 2: Mark all controls as touched and dirty
  setTimeout(() => {
    Object.keys(this.jobForm.controls).forEach(key => {
      const control = this.jobForm.get(key);
      control?.markAsTouched();
      control?.markAsDirty();
    });
    console.log('✅ All form controls marked as touched and dirty');
  }, 200);

  // Method 3: Force DOM update for specific problematic fields
  setTimeout(() => {
    this.forceSelectElementUpdates();
    console.log('✅ Select elements forced to update');
  }, 300);
}

// Add this method to force select element updates
private forceSelectElementUpdates() {
  const selectFields = ['job_type', 'experience_level', 'employment_type', 'status'];
  
  selectFields.forEach(field => {
    const element = document.getElementById(field) as HTMLSelectElement;
    if (element) {
      const currentValue = this.jobForm.get(field)?.value;
      if (currentValue) {
        element.value = currentValue;
        
        // Trigger change event
        const event = new Event('change', { bubbles: true });
        element.dispatchEvent(event);
        
        console.log(`✅ Forced select update for ${field}:`, currentValue);
      }
    }
  });
}// Add this temporary debug method
private highlightFormElements() {
  console.log('🎨 Highlighting form elements for debugging...');
  
  setTimeout(() => {
    const formElements = [
      'title', 'description', 'job_type', 'experience_level', 
      'employment_type', 'category', 'location', 'salary_range',
      'application_deadline', 'skills_required', 'benefits', 'status'
    ];
    
    formElements.forEach(id => {
      const element = document.getElementById(id);
      if (element) {
        element.classList.add('debug-highlight');
        console.log(`🎨 Highlighted: ${id}`, {
          value: (element as any).value,
          type: element.tagName
        });
      }
    });
  }, 1000);
}


// Emergency fix for form display issues
private emergencyFormDisplayFix() {
  console.log('🚨 EMERGENCY: Applying form display fix...');
  
  // Method 1: Recreate the form entirely
  setTimeout(() => {
    const currentValues = { ...this.jobForm.value };
    this.jobForm = this.createForm();
    this.jobForm.setValue(currentValues);
    console.log('✅ Form recreated with values');
  }, 500);

  // Method 2: Use setTimeout to ensure Angular has processed changes
  setTimeout(() => {
    this.jobForm.updateValueAndValidity({ onlySelf: false, emitEvent: true });
    console.log('✅ Form validation and events emitted');
  }, 1000);

  // Method 3: Force manual DOM updates as last resort
  setTimeout(() => {
    this.manuallyUpdateAllFormElements();
    console.log('✅ Manual DOM updates completed');
  }, 1500);
}

private manuallyUpdateAllFormElements() {
  const formData = this.jobForm.value;
  
  // Update all input fields
  Object.keys(formData).forEach(key => {
    const element = document.getElementById(key);
    if (element) {
      const value = formData[key];
      if (value !== null && value !== undefined) {
        if (element.tagName === 'SELECT') {
          (element as HTMLSelectElement).value = value;
        } else if (element.tagName === 'TEXTAREA') {
          (element as HTMLTextAreaElement).value = value;
        } else if (element.tagName === 'INPUT') {
          const inputElement = element as HTMLInputElement;
          if (inputElement.type === 'checkbox') {
            inputElement.checked = value;
          } else {
            inputElement.value = value;
          }
        }
        
        // Trigger input event
        const event = new Event('input', { bubbles: true });
        element.dispatchEvent(event);
      }
    }
  });
}
// Helper method to format array to string
private formatArrayToString(value: any): string {
  if (!value) return '';
  
  if (Array.isArray(value)) {
    return value.join(', ');
  }
  
  if (typeof value === 'string') {
    // Check if it's already a JSON string
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.join(', ');
      }
    } catch {
      // If not JSON, return as is
      return value;
    }
  }
  
  return String(value);
}

// Helper method to format date for input


  // Get skills as array for preview
  get skillsArray(): string[] {
    const skills = this.jobForm.get('skills_required')?.value;
    if (!skills) return [];
    return skills.split(',').map((skill: string) => skill.trim()).filter((skill: string) => skill.length > 0);
  }

  // Get benefits as array for preview
  get benefitsArray(): string[] {
    const benefits = this.jobForm.get('benefits')?.value;
    if (!benefits) return [];
    return benefits.split(',').map((benefit: string) => benefit.trim()).filter((benefit: string) => benefit.length > 0);
  }
// Add this method to check the actual DOM state
private checkFormUIState() {
  setTimeout(() => {
    console.log('🔍 Checking Form UI State:');
    
    // Check if form inputs have values
    const titleInput = document.getElementById('title') as HTMLInputElement;
    const descriptionTextarea = document.getElementById('description') as HTMLTextAreaElement;
    const jobTypeSelect = document.getElementById('job_type') as HTMLSelectElement;
    
    console.log('📋 DOM Element Values:');
    console.log('   - Title input value:', titleInput?.value);
    console.log('   - Description textarea value:', descriptionTextarea?.value?.substring(0, 50) + '...');
    console.log('   - Job type select value:', jobTypeSelect?.value);
    
    // Check form control states
    console.log('📋 Form Control States:');
    console.log('   - Title control value:', this.jobForm.get('title')?.value);
    console.log('   - Description control value:', this.jobForm.get('description')?.value?.substring(0, 50) + '...');
    console.log('   - Job type control value:', this.jobForm.get('job_type')?.value);
    
    // Force change detection by updating the form
    this.jobForm.updateValueAndValidity();
    
  }, 1000);
}
  async deleteJob() {
    const alert = await this.alertCtrl.create({
      header: 'Confirm Delete',
      message: `Are you sure you want to delete "${this.job?.title}"? This action cannot be undone.`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          cssClass: 'alert-cancel'
        },
        {
          text: 'Delete',
          role: 'destructive',
          cssClass: 'alert-danger',
          handler: () => {
            this.confirmDelete();
          }
        }
      ]
    });

    await alert.present();
  }

  private async confirmDelete() {
    const loading = await this.loadingCtrl.create({
      message: 'Deleting job...',
      spinner: 'circles'
    });
    await loading.present();

    try {
      await firstValueFrom(this.jobApiService.deleteJob(this.jobId));
      
      await loading.dismiss();
      this.showToast('Job deleted successfully!', 'success');
      
      // Redirect back to business data page
      setTimeout(() => {
        const redirectBusinessId = this.businessId || this.job.business_id;
        this.router.navigate(['/business-data'], { 
          queryParams: { id: redirectBusinessId } 
        });
      }, 1500);
      
    } catch (error: any) {
      await loading.dismiss();
      console.error('Job deletion error:', error);
      this.showToast('Failed to delete job: ' + error.message, 'danger');
    }
  }

// Enhanced success popup method
private async showSuccessPopup(): Promise<void> {
  const successAlert = await this.alertCtrl.create({
    header: 'Success! 🎉',
    message: 'Job has been updated successfully!',
    buttons: [
      {
        text: 'OK',
        role: 'confirm',
        cssClass: 'success-button',
        handler: () => {
          console.log('✅ User confirmed success, redirecting...');
          this.redirectToBusinessData();
        }
      }
    ],
    cssClass: 'success-popup',
    backdropDismiss: false
  });

  await successAlert.present();

  // Auto-redirect after 5 seconds if user doesn't click OK
  setTimeout(() => {
    successAlert.dismiss().then(() => {
      console.log('⏰ Auto-redirecting after timeout...');
      this.redirectToBusinessData();
    });
  }, 5000);
}

  retryLoad() {
    this.loadJobDetails();
  }

  // Mark all form fields as touched to show validation errors
  private markFormGroupTouched() {
    Object.keys(this.jobForm.controls).forEach(key => {
      const control = this.jobForm.get(key);
      control?.markAsTouched();
    });
  }

  private async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 3000,
      position: 'bottom',
      color: color,
      cssClass: 'custom-toast'
    });
    await toast.present();
  }

private prepareFormData(): any {
  const formData = { ...this.jobForm.value };
  
  // Convert skills and benefits strings to arrays
  formData.skills_required = this.convertStringToArray(formData.skills_required);
  formData.benefits = this.convertStringToArray(formData.benefits);

  // Ensure business_id is included
  formData.business_id = this.businessId || this.job.business_id;

  return formData;
}

private convertStringToArray(value: string): string[] {
  if (!value) return [];
  return value.split(',')
    .map(item => item.trim())
    .filter(item => item.length > 0);
}


async loadJobDetails() {
  this.loading = true;
  this.error = null;

  console.log('🔄 Loading job details for editing ID:', this.jobId);

  try {
    const response = await firstValueFrom(this.jobApiService.getJobById(this.jobId));
    console.log('✅ Job details API response:', response);
    
    if (response && response.success) {
      // Handle the actual API response structure: { success: true, data: { job: {...}, has_applied: false, similar_jobs: [] } }
      if (response.data && response.data.job && response.data.job.id) {
        // Structure: { success: true, data: { job: { id: 6, title: "...", ... }, has_applied: false, similar_jobs: [] } }
        this.job = response.data.job;
        console.log('🎯 Job data extracted from response.data.job:', this.job);
      } else if (response.data && response.data.id) {
        // Fallback: { success: true, data: { id: 3, title: "...", ... } }
        this.job = response.data;
        console.log('🎯 Job data extracted from response.data:', this.job);
      } else {
        this.error = 'Job data structure is invalid';
        console.error('❌ Invalid job data structure:', response);
        this.loading = false;
        return;
      }
      
      if (this.job && this.job.id) {
        console.log('✅ Job details loaded successfully:', this.job.title);
        this.populateForm();
      } else {
        this.error = 'Job data is invalid or empty';
        console.error('❌ Invalid job data:', this.job);
      }
    } else {
      this.error = response?.message || 'Failed to load job details';
      console.error('❌ API returned failure:', response);
    }
    
    this.loading = false;
  } catch (error: any) {
    this.error = error.message || 'Failed to load job details';
    this.loading = false;
    console.error('❌ Failed to load job details:', error);
    
    // Debug: Log the actual error response
    if (error.error) {
      console.error('🔍 Error response body:', error.error);
    }
  }
}
async onSubmit() {
  console.log('🔄 Submitting form...');
  console.log('🔍 Form validity:', this.jobForm.valid);
  
  if (this.jobForm.invalid) {
    console.log('❌ Form is invalid. Showing validation errors...');
    this.markFormGroupTouched();
    this.showToast('Please fill all required fields correctly', 'warning');
    return;
  }

  this.submitting = true;

  const loading = await this.loadingCtrl.create({
    message: 'Updating job...',
    spinner: 'circles'
  });
  await loading.present();

  try {
    // Prepare form data
    const formData = this.prepareFormData();
    
    console.log('📤 Final data being sent to API:', formData);

    // Call update API
    const response = await firstValueFrom(this.jobApiService.updateJob(this.jobId, formData));
    console.log('✅ Update response:', response);

    await loading.dismiss();
    this.submitting = false;

    if (response.success) {
      console.log('🎯 Job update successful, showing success popup...');
      // Show success popup instead of toast
      await this.showSuccessPopup();
    } else {
      throw new Error(response.message || 'Update failed');
    }

  } catch (error: any) {
    await loading.dismiss();
    this.submitting = false;
    
    console.error('❌ Job update error:', error);
    this.showToast('Failed to update job: ' + error.message, 'danger');
  }
}
// Add navigation error handling
private handleNavigationError(error: any, fallbackRoute: string[]): void {
  console.error('❌ Navigation error:', error);
  
  // Try fallback navigation
  this.router.navigate(fallbackRoute, { replaceUrl: true }).then(fallbackSuccess => {
    if (fallbackSuccess) {
      console.log('✅ Fallback navigation successful');
    } else {
      console.error('❌ Fallback navigation also failed');
      // Last resort - redirect to root
      window.location.href = '/';
    }
  });
}

// Updated redirect method - FIXED VERSION
private redirectToBusinessData(): void {
  const redirectBusinessId = this.businessId || (this.job ? this.job.business_id : null);
  console.log('🔄 Redirecting to business ID:', redirectBusinessId);
  
  if (redirectBusinessId) {
    // ✅ Use path parameter - this matches your route configuration
    this.router.navigate(['/business-data', redirectBusinessId], { 
      replaceUrl: true 
    }).then(navigationSuccess => {
      if (navigationSuccess) {
        console.log('✅ Successfully navigated to business-data page');
      } else {
        console.error('❌ Navigation failed, falling back to business-list');
        this.router.navigate(['/business-list'], { replaceUrl: true });
      }
    });
  } else {
    console.warn('⚠️ No business ID found, redirecting to business list');
    this.router.navigate(['/business-list'], { replaceUrl: true });
  }
}

// Also update your cancelEdit method for consistency
cancelEdit() {
  const redirectBusinessId = this.businessId || (this.job ? this.job.business_id : null);
  console.log('🔄 Canceling edit, redirecting to business ID:', redirectBusinessId);
  
  if (redirectBusinessId) {
    this.router.navigate(['/business-data', redirectBusinessId]);
  } else {
    this.router.navigate(['/business-list']);
  }
}
}