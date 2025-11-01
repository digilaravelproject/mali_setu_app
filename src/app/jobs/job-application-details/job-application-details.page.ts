import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent, 
  IonButton, 
  IonSpinner,
  IonIcon,
  IonBackButton,
  IonButtons,
  IonChip,
  AlertController,
  ToastController,
  IonRefresher,
  IonRefresherContent
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  businessOutline,
  locationOutline,
  cashOutline,
  timeOutline,
  calendarOutline,
  warningOutline,
  documentTextOutline,
  refreshOutline,
  checkmarkCircleOutline,
  callOutline,
  mailOutline,
  globeOutline,
  briefcaseOutline,
  schoolOutline,
  informationCircleOutline,
  constructOutline,
  documentOutline,
  arrowBackOutline,
  checkmarkCircle,
  time
} from 'ionicons/icons';
import { JobApplicationsService } from '../../services/job-applications.service';
import { AuthService } from '../../services/auth.service';

interface JobApplication {
  id: number;
  user_id: number;
  job_posting_id: number;
  cover_letter: string;
  resume_url: string | null;
  additional_info: string;
  status: string;
  employer_notes: string | null;
  applied_at: string;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  user: any;
  job_posting?: {
    id: number;
    business_id: number;
    title: string;
    description: string;
    requirements: string;
    salary_range: string;
    job_type: string;
    location: string;
    experience_level: string;
    employment_type: string;
    category: string;
    skills_required: string[];
    benefits: string[];
    application_deadline: string;
    status: string;
    is_active: boolean;
    expires_at: string;
    created_at: string;
    updated_at: string;
    business: {
      id: number;
      user_id: number;
      business_name: string;
      business_type: string;
      category_id: number;
      description: string;
      contact_phone: string;
      contact_email: string;
      website: string;
      verification_status: string;
      verified_at: string | null;
      photo: string | null;
      subscription_status: string;
      subscription_expires_at: string | null;
      job_posting_limit: number;
      created_at: string;
      updated_at: string;
      verified_by: string | null;
      rejection_reason: string | null;
      status: string;
    };
  };
}

@Component({
  selector: 'app-job-application-details',
  templateUrl: './job-application-details.page.html',
  styleUrls: ['./job-application-details.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonSpinner,
    IonIcon,
    IonBackButton,
    IonButtons,
    IonChip,
    IonRefresher,
    IonRefresherContent
  ]
})
export class JobApplicationDetailsPage implements OnInit {
  application: JobApplication | null = null;
  loading = false;
  error: string | null = null;
  refreshing = false;
  jobId: string | null = null;

  constructor(
    private jobApplicationsService: JobApplicationsService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({
      businessOutline,
      locationOutline,
      cashOutline,
      timeOutline,
      calendarOutline,
      warningOutline,
      documentTextOutline,
      refreshOutline,
      checkmarkCircleOutline,
      callOutline,
      mailOutline,
      globeOutline,
      briefcaseOutline,
      schoolOutline,
      informationCircleOutline,
      constructOutline,
      documentOutline,
      arrowBackOutline,
      checkmarkCircle,
      time
    });
  }

  ngOnInit() {
    console.log('🔄 Job Application Details Page Initializing...');
    this.jobId = this.route.snapshot.paramMap.get('id');
    console.log('📝 Job ID from route:', this.jobId);
    this.checkAuthentication();
  }

  ionViewWillEnter() {
    console.log('🔄 Job Application Details Page Entering...');
    this.loadApplication();
  }

  checkAuthentication() {
    if (!this.authService.isLoggedIn()) {
      this.error = 'Please login to view application details';
      this.showAuthError();
      return;
    }
    console.log('✅ User is authenticated');
  }

  async showAuthError() {
    const alert = await this.alertController.create({
      header: 'Authentication Required',
      message: 'Please login to access application details.',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {
            this.router.navigate(['/tabs/home']);
          }
        },
        {
          text: 'Login',
          handler: () => {
            this.router.navigate(['/login']);
          }
        }
      ]
    });
    await alert.present();
  }


  refreshApplication(event?: any) {
    console.log('🔄 Refreshing application details...');
    this.refreshing = true;
    this.loadApplication();
    
    if (event) {
      event.target.complete();
    }
  }

  // Safe getter methods
  getJobTitle(): string {
    return this.application?.job_posting?.title || 'Untitled Job';
  }

  getBusinessName(): string {
    return this.application?.job_posting?.business?.business_name || 'Unknown Business';
  }

  getEmploymentType(): string {
    const type = this.application?.job_posting?.employment_type;
    if (!type) return 'Not specified';
    return this.formatEmploymentType(type);
  }

  getJobType(): string {
    return this.application?.job_posting?.job_type || 'Not specified';
  }

  hasLocation(): boolean {
    return !!this.application?.job_posting?.location;
  }

  getLocation(): string {
    return this.application?.job_posting?.location || '';
  }

  hasSalary(): boolean {
    return !!this.application?.job_posting?.salary_range;
  }

  getSalary(): string {
    const salary = this.application?.job_posting?.salary_range;
    if (!salary) return 'Not specified';
    return `₹${salary}`;
  }

  getExperienceLevel(): string {
    return this.application?.job_posting?.experience_level || 'Not specified';
  }

  getApplicationDeadline(): string {
    return this.application?.job_posting?.application_deadline || '';
  }

  hasCoverLetter(): boolean {
    return !!this.application?.cover_letter;
  }

  hasAdditionalInfo(): boolean {
    return !!this.application?.additional_info;
  }

  hasSkills(): boolean {
    return !!this.application?.job_posting?.skills_required && 
           this.application.job_posting.skills_required.length > 0;
  }

  getSkills(): string[] {
    if (!this.application?.job_posting?.skills_required) return [];
    
    if (Array.isArray(this.application.job_posting.skills_required)) {
      return this.application.job_posting.skills_required;
    }
    
    return [];
  }

  hasRequirements(): boolean {
    return !!this.application?.job_posting?.requirements;
  }

  getRequirements(): string {
    return this.application?.job_posting?.requirements || '';
  }

  hasBenefits(): boolean {
    return !!this.application?.job_posting?.benefits && 
           this.application.job_posting.benefits.length > 0;
  }

  getBenefits(): string[] {
    if (!this.application?.job_posting?.benefits) return [];
    
    if (Array.isArray(this.application.job_posting.benefits)) {
      return this.application.job_posting.benefits;
    }
    
    return [];
  }

  hasJobDescription(): boolean {
    return !!this.application?.job_posting?.description;
  }

  getJobDescription(): string {
    return this.application?.job_posting?.description || '';
  }

  // Business contact methods
  hasBusinessPhone(): boolean {
    return !!this.application?.job_posting?.business?.contact_phone;
  }

  getBusinessPhone(): string {
    return this.application?.job_posting?.business?.contact_phone || '';
  }

  hasBusinessEmail(): boolean {
    return !!this.application?.job_posting?.business?.contact_email;
  }

  getBusinessEmail(): string {
    return this.application?.job_posting?.business?.contact_email || '';
  }

  hasBusinessWebsite(): boolean {
    return !!this.application?.job_posting?.business?.website;
  }

  getBusinessWebsite(): string {
    return this.application?.job_posting?.business?.website || '';
  }

  isBusinessVerified(): boolean {
    return this.application?.job_posting?.business?.verification_status === 'approved';
  }

  getVerificationStatus(): string {
    const status = this.application?.job_posting?.business?.verification_status;
    if (!status) return 'Not Verified';
    
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  getVerificationColor(): string {
    return this.isBusinessVerified() ? 'success' : 'warning';
  }

  // Status methods
  getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'danger';
      case 'pending':
        return 'warning';
      case 'reviewed':
        return 'primary';
      default:
        return 'medium';
    }
  }

  getStatusDisplay(status: string): string {
    if (!status) return 'Unknown';
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  getStatusIcon(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'checkmark-circle';
      case 'rejected':
        return 'close-circle';
      case 'pending':
        return 'time';
      case 'reviewed':
        return 'eye';
      default:
        return 'help-circle';
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'Not specified';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid date';
    }
  }

  formatEmploymentType(type: string): string {
    if (!type) return 'Not specified';
    return type.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }

  // Action methods
  async contactBusiness(method: 'phone' | 'email') {
    if (method === 'phone' && this.hasBusinessPhone()) {
      window.open(`tel:${this.getBusinessPhone()}`, '_system');
    } else if (method === 'email' && this.hasBusinessEmail()) {
      window.open(`mailto:${this.getBusinessEmail()}`, '_system');
    } else {
      this.showErrorToast(`Business ${method} not available`);
    }
  }

  async openWebsite() {
    if (this.hasBusinessWebsite()) {
      const website = this.getBusinessWebsite();
      // Ensure the URL has a protocol
      const url = website.startsWith('http') ? website : `https://${website}`;
      window.open(url, '_blank');
    } else {
      this.showErrorToast('Business website not available');
    }
  }

  navigateToApplications() {
    this.router.navigate(['/job-applications']);
  }

  async showErrorToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'bottom',
      color: 'danger'
    });
    await toast.present();
  }

  async showSuccessToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'bottom',
      color: 'success'
    });
    await toast.present();
  }


  loadApplication() {
  if (!this.authService.isLoggedIn()) {
    this.error = 'Please login to view application details';
    return;
  }

  if (!this.jobId) {
    this.error = 'Invalid job application ID';
    return;
  }

  this.loading = true;
  this.error = null;

  console.log(`🔄 Loading application details for job ID: ${this.jobId}...`);

  this.jobApplicationsService.getJobApplications(parseInt(this.jobId)).subscribe({
    next: (response) => {
      this.loading = false;
      this.refreshing = false;
      console.log('✅ Application details loaded successfully:', response);

      if (response.success && response.data) {
        // Extract the first application from the response
        const applications = response.data.applications?.data;
        if (applications && applications.length > 0) {
          this.application = applications[0];
          // Attach job data to the application
          if (this.application) {
            this.application.job_posting = response.data.job;
          }
          console.log('📊 Application data:', this.application);
        } else {
          this.error = 'No application found for this job';
        }
      } else {
        this.error = response.message || 'Failed to load application details';
        console.warn('⚠️ API returned unsuccessful response:', response);
      }
    },
    error: (error) => {
      this.loading = false;
      this.refreshing = false;
      this.error = error.message || 'Failed to load application details';
      console.error('❌ Error loading application details:', error);
      
      // Show more detailed error information
      if (error.message.includes('Network error') || error.message.includes('status: 0')) {
        this.error = 'Network error: Unable to connect to server. Please check your internet connection.';
      }
    }
  });
}
}