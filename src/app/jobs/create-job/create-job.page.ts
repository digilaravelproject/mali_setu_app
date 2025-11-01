import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, FormControl } from '@angular/forms';
import { JobService, Job } from '../../services/job.service';
import { AuthService } from '../../services/auth.service';
import { AlertController, LoadingController, NavController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-create-job',
  templateUrl: './create-job.page.html',
  styleUrls: ['./create-job.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule
  ]
})
export class CreateJobPage implements OnInit {
  @ViewChild('skillInput') skillInput!: ElementRef;
  @ViewChild('benefitInput') benefitInput!: ElementRef;

  jobForm: FormGroup;
  isEditing = false;
  editJobId: number | null = null;
  isLoading = false;
  showVerificationAlert = false;
  hasVerificationError = false;
  showSuccessPopup = false;

  // Form options
  commonSkills = ['PHP', 'Laravel', 'MySQL', 'REST API', 'JavaScript', 'Angular', 'React', 'Vue.js', 'Node.js', 'Python', 'Java', 'CSS', 'HTML', 'Git', 'Docker', 'AWS'];
  commonBenefits = ['Health insurance', 'Flexible working hours', 'Paid time off', 'Remote work options', 'Professional development', 'Stock options', 'Dental insurance', 'Vision insurance', 'Life insurance', 'Retirement plan', 'Gym membership', 'Free lunch', 'Team events', 'Work from home'];
  businessData: { businessId: number; businessName: string } | null = null;

  constructor(
    private fb: FormBuilder,
    private jobService: JobService,
    private authService: AuthService,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private navController: NavController,
        private route: ActivatedRoute // Add ActivatedRoute

  ) {
    this.jobForm = this.createForm();
  }

  ngOnInit() {
    this.checkAuth();
    this.checkBusinessVerification();
        this.getBusinessDataFromQueryParams(); // Add this method call

  }

   // Add this method to get business data from query params
  private getBusinessDataFromQueryParams(): void {
    this.route.queryParams.subscribe(params => {
      const businessId = params['businessId'];
      const businessName = params['businessName'];

      if (businessId && businessName) {
        this.businessData = {
          businessId: +businessId,
          businessName: businessName
        };
        console.log('✅ Business data from query params:', this.businessData);
      } else {
        console.warn('⚠️ No business data provided in query params');
      }
    });
  }

  ionViewWillEnter() {
    this.resetForm();
  }

  private checkAuth() {
    if (!this.authService.isLoggedIn()) {
      this.showAlert('Authentication Required', 'Please login to create jobs');
      this.navController.navigateBack('/login');
      return;
    }
  }

  private async checkBusinessVerification() {
    try {
      const verificationStatus = await this.jobService.isBusinessVerified().toPromise();
      this.showVerificationAlert = !(verificationStatus && verificationStatus.is_verified);
    } catch (error: any) {
      console.error('Error checking business verification:', error);
      this.showVerificationAlert = false;
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5)]],
      description: ['', [Validators.required, Validators.minLength(50)]],
      requirements: ['', [Validators.required, Validators.minLength(30)]],
      salary_range: ['', [Validators.required]],
      job_type: ['', [Validators.required]],
      location: ['', [Validators.required]],
      experience_level: ['', [Validators.required]],
      employment_type: ['', [Validators.required]],
      category: ['', [Validators.required]],
      skills_required: this.fb.array([], [Validators.required, Validators.minLength(1)]),
      benefits: this.fb.array([], [Validators.required, Validators.minLength(1)]),
      application_deadline: ['', [Validators.required]]
    });
  }

  // Skills FormArray methods
  get skillsArray(): FormArray {
    return this.jobForm.get('skills_required') as FormArray;
  }

  addSkill(skill: string): void {
    if (skill && skill.trim()) {
      const trimmedSkill = skill.trim();
      if (!this.skillsArray.value.includes(trimmedSkill)) {
        this.skillsArray.push(this.fb.control(trimmedSkill));
        this.skillsArray.markAsTouched();
      }
    }
  }

  addSkillFromInput(input: HTMLInputElement): void {
    const skill = input.value.trim();
    if (skill) {
      this.addSkill(skill);
      input.value = '';
      input.focus();
    }
  }

  removeSkill(index: number): void {
    this.skillsArray.removeAt(index);
    this.skillsArray.markAsTouched();
  }

  // Benefits FormArray methods
  get benefitsArray(): FormArray {
    return this.jobForm.get('benefits') as FormArray;
  }

  addBenefit(benefit: string): void {
    if (benefit && benefit.trim()) {
      const trimmedBenefit = benefit.trim();
      if (!this.benefitsArray.value.includes(trimmedBenefit)) {
        this.benefitsArray.push(this.fb.control(trimmedBenefit));
        this.benefitsArray.markAsTouched();
      }
    }
  }

  addBenefitFromInput(input: HTMLInputElement): void {
    const benefit = input.value.trim();
    if (benefit) {
      this.addBenefit(benefit);
      input.value = '';
      input.focus();
    }
  }

  removeBenefit(index: number): void {
    this.benefitsArray.removeAt(index);
    this.benefitsArray.markAsTouched();
  }

  // Quick add common items
  quickAddSkill(skill: string): void {
    this.addSkill(skill);
  }

  quickAddBenefit(benefit: string): void {
    this.addBenefit(benefit);
  }

  // Form submission
  async onSubmit(): Promise<void> {
    if (this.jobForm.invalid) {
      this.markFormGroupTouched();
      await this.showValidationErrors();
      return;
    }

    if (this.showVerificationAlert) {
      await this.showVerificationRequiredAlert();
      return;
    }

    const loading = await this.loadingController.create({
      message: this.isEditing ? 'Updating Job...' : 'Creating Job Posting...',
      spinner: 'crescent',
      duration: 30000
    });
    
    await loading.present();

    try {
      const formValue = this.jobForm.value;
      
      const jobData: Job = {
        title: formValue.title.trim(),
        description: formValue.description.trim(),
        requirements: formValue.requirements.trim(),
        salary_range: formValue.salary_range.trim(),
        job_type: formValue.job_type,
        location: formValue.location.trim(),
        experience_level: formValue.experience_level,
        employment_type: formValue.employment_type,
        category: formValue.category,
        skills_required: formValue.skills_required,
        benefits: formValue.benefits,
        application_deadline: formValue.application_deadline
      };

      console.log('📤 Creating job with data:', jobData);

      let result;
      if (this.isEditing && this.editJobId) {
        result = await this.jobService.updateJob(this.editJobId, jobData).toPromise();
      } else {
        result = await this.jobService.createJob(jobData).toPromise();
      }

    // In your onSubmit method, replace the success navigation part:
await loading.dismiss();

console.log('✅ Job creation response:', result);

// Show success popup
this.showSuccessPopup = true;

// Auto redirect after 2 seconds - Updated navigation
setTimeout(() => {
  this.showSuccessPopup = false;
  
  // Navigate back to business data page if businessId exists
  if (this.businessData?.businessId) {
    this.navController.navigateRoot(['/business-data', this.businessData.businessId]);
  } else {
    this.navController.navigateRoot('/tabs/business');
  }
}, 2000);

    } catch (error: any) {
      await loading.dismiss();
      console.error('Job creation error:', error);
      
      if (error.message.includes('business must be verified') || error.message.includes('permission') || error.message.includes('verification')) {
        this.hasVerificationError = true;
        this.showVerificationAlert = true;
        await this.showVerificationRequiredAlert();
      } else {
        await this.showAlert('Posting Failed', error.message || 'Failed to create job posting. Please check your connection and try again.');
      }
    }
  }

  // Preview job before submitting
  async previewJob(): Promise<void> {
    if (this.jobForm.invalid) {
      this.markFormGroupTouched();
      await this.showValidationErrors();
      return;
    }

    if (this.showVerificationAlert) {
      await this.showVerificationRequiredAlert();
      return;
    }

    const formValue = this.jobForm.value;
    
    const previewMessage = `
      <strong>Job Preview:</strong>
      <br><br>
      <strong>Title:</strong> ${formValue.title}
      <br>
      <strong>Location:</strong> ${formValue.location}
      <br>
      <strong>Type:</strong> ${formValue.job_type}
      <br>
      <strong>Salary:</strong> ${formValue.salary_range}
      <br>
      <strong>Experience:</strong> ${this.getExperienceLevelDisplay()}
      <br>
      <strong>Employment Type:</strong> ${this.getEmploymentTypeDisplay()}
      <br>
      <strong>Category:</strong> ${formValue.category}
      <br>
      <strong>Skills:</strong> ${formValue.skills_required.join(', ')}
      <br>
      <strong>Benefits:</strong> ${formValue.benefits.join(', ')}
      <br>
      <strong>Deadline:</strong> ${new Date(formValue.application_deadline).toLocaleDateString()}
      <br><br>
      Ready to post this job?
    `;

    const alert = await this.alertController.create({
      header: 'Preview Job Posting',
      message: previewMessage,
      buttons: [
        {
          text: 'Edit',
          role: 'cancel'
        },
        {
          text: 'Post Job',
          handler: () => {
            this.onSubmit();
          }
        }
      ]
    });

    await alert.present();
  }

  // Navigate to business verification
  async navigateToVerification(): Promise<void> {
    this.navController.navigateForward('/business/verification');
  }

  // Show verification required alert
  private async showVerificationRequiredAlert(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Verification Required',
      message: 'Your business must be verified before you can post jobs. Please complete the verification process first.',
      buttons: [
        {
          text: 'Later',
          role: 'cancel'
        },
        {
          text: 'Verify Now',
          handler: () => {
            this.navigateToVerification();
          }
        }
      ]
    });
    
    await alert.present();
  }

  // Show validation errors
  private async showValidationErrors(): Promise<void> {
    const errors = this.getValidationErrors();
    
    if (errors.length > 0) {
      const errorMessage = `
        Please fix the following errors:
        <br><br>
        ${errors.join('<br>')}
      `;

      const alert = await this.alertController.create({
        header: 'Form Incomplete',
        message: errorMessage,
        buttons: ['OK']
      });

      await alert.present();
    }
  }

  private getValidationErrors(): string[] {
    const errors: string[] = [];
    
    if (this.isFieldInvalid('title')) errors.push('• Job Title is required (min 5 characters)');
    if (this.isFieldInvalid('description')) errors.push('• Job Description is required (min 50 characters)');
    if (this.isFieldInvalid('requirements')) errors.push('• Requirements are required (min 30 characters)');
    if (this.isFieldInvalid('salary_range')) errors.push('• Salary Range is required');
    if (this.isFieldInvalid('job_type')) errors.push('• Job Type is required');
    if (this.isFieldInvalid('location')) errors.push('• Location is required');
    if (this.isFieldInvalid('experience_level')) errors.push('• Experience Level is required');
    if (this.isFieldInvalid('employment_type')) errors.push('• Employment Type is required');
    if (this.isFieldInvalid('category')) errors.push('• Category is required');
    if (this.isFieldInvalid('application_deadline')) errors.push('• Application Deadline is required');
    if (this.isFieldInvalid('skills_required')) errors.push('• At least one skill is required');
    if (this.isFieldInvalid('benefits')) errors.push('• At least one benefit is required');
    
    return errors;
  }

  private async showAlert(header: string, message: string, callback?: () => void): Promise<void> {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: [
        {
          text: 'OK',
          handler: callback
        }
      ]
    });
    await alert.present();
  }

  // Utility methods
  private markFormGroupTouched(): void {
    Object.keys(this.jobForm.controls).forEach(key => {
      const control = this.jobForm.get(key);
      if (control) {
        control.markAsTouched();
        
        if (control instanceof FormArray) {
          control.controls.forEach(arrayControl => {
            arrayControl.markAsTouched();
          });
        }
      }
    });
  }

  // Form validation helpers
  isFieldInvalid(fieldName: string): boolean {
    const field = this.jobForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.jobForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return 'This field is required';
      if (field.errors['minlength']) return `Minimum ${field.errors['minlength'].requiredLength} characters required`;
    }
    return '';
  }

  // Helper methods for display
  getExperienceLevelDisplay(): string {
    const value = this.jobForm.get('experience_level')?.value;
    const levels: { [key: string]: string } = {
      'entry': 'Entry Level (0-2 years)',
      'mid': 'Mid Level (2-5 years)',
      'senior': 'Senior Level (5-8 years)',
      'executive': 'Executive (8+ years)'
    };
    return levels[value] || 'Select experience level';
  }

  getEmploymentTypeDisplay(): string {
    const value = this.jobForm.get('employment_type')?.value;
    const types: { [key: string]: string } = {
      'full-time': 'Full Time',
      'part-time': 'Part Time',
      'contract': 'Contract',
      'internship': 'Internship',
      'freelance': 'Freelance'
    };
    return types[value] || 'Select employment type';
  }

  // Load job for editing
  loadJobForEdit(job: Job): void {
    this.isEditing = true;
    this.editJobId = job.id!;
    
    while (this.skillsArray.length) this.skillsArray.removeAt(0);
    while (this.benefitsArray.length) this.benefitsArray.removeAt(0);

    this.jobForm.patchValue({
      title: job.title,
      description: job.description,
      requirements: job.requirements,
      salary_range: job.salary_range,
      job_type: job.job_type,
      location: job.location,
      experience_level: job.experience_level,
      employment_type: job.employment_type,
      category: job.category,
      application_deadline: job.application_deadline?.split('T')[0] // Format date for input
    });

    if (job.skills_required) job.skills_required.forEach(skill => this.addSkill(skill));
    if (job.benefits) job.benefits.forEach(benefit => this.addBenefit(benefit));
  }

  // Reset form
  resetForm(): void {
    this.jobForm.reset();
    while (this.skillsArray.length) this.skillsArray.removeAt(0);
    while (this.benefitsArray.length) this.benefitsArray.removeAt(0);
    this.isEditing = false;
    this.editJobId = null;
    this.hasVerificationError = false;
    this.showSuccessPopup = false;
    
    // Set default deadline to 30 days from now
    const defaultDeadline = new Date();
    defaultDeadline.setDate(defaultDeadline.getDate() + 30);
    this.jobForm.patchValue({
      application_deadline: defaultDeadline.toISOString().split('T')[0]
    });
  }

  // Get minimum date for deadline (today)
  getMinDate(): string {
    return new Date().toISOString().split('T')[0];
  }
}