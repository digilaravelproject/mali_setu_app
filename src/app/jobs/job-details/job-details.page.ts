import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonCard, 
  IonCardContent, 
  IonCardHeader,
  IonCardTitle,
  IonSpinner,
  IonIcon,
  IonBadge,
  IonButton,
  IonButtons,
  IonBackButton,
  IonToast,
  IonChip,
  ModalController,
  AlertController
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  briefcaseOutline,
  locationOutline,
  businessOutline,
  timeOutline,
  calendarOutline,
  schoolOutline,
  cashOutline,
  documentTextOutline,
  listOutline,
  buildOutline,
  giftOutline,
  informationCircleOutline,
  paperPlaneOutline,
  bookmarkOutline,
  shareSocialOutline,
  checkmarkCircleOutline,
  refreshOutline,
  warningOutline,
  arrowBackOutline,
  mailOutline,
  callOutline,
  globeOutline
} from 'ionicons/icons';
import { JobsDataService, Job } from 'src/app/services/jobs-data.service';

// Add this interface for the API response
interface JobDetailsResponse {
  success: boolean;
  data: {
    job: Job;
    has_applied: boolean;
    similar_jobs: Job[];
  };
}

@Component({
  selector: 'app-job-details',
  templateUrl: './job-details.page.html',
  styleUrls: ['./job-details.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonSpinner,
    IonIcon,
    IonBadge,
    IonButton,
    IonButtons,
    IonBackButton,
    IonToast,
    IonChip
  ]
})
export class JobDetailsPage implements OnInit {
  job: Job | null = null;
  jobId: number | null = null;
  
  loading = true;
  error: string | null = null;

  showToast = false;
  toastMessage = '';
  toastColor = 'success';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private jobsDataService: JobsDataService,
    private modalController: ModalController,
    private alertController: AlertController
  ) {
    addIcons({
      briefcaseOutline,
      locationOutline,
      businessOutline,
      timeOutline,
      calendarOutline,
      schoolOutline,
      cashOutline,
      documentTextOutline,
      listOutline,
      buildOutline,
      giftOutline,
      informationCircleOutline,
      paperPlaneOutline,
      bookmarkOutline,
      shareSocialOutline,
      checkmarkCircleOutline,
      refreshOutline,
      warningOutline,
      arrowBackOutline,
      mailOutline,
      callOutline,
      globeOutline
    });
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.jobId = parseInt(id, 10);
        console.log('🎯 Job ID from route:', this.jobId);
        this.loadJobDetails();
      } else {
        this.error = 'No job ID provided';
        this.loading = false;
      }
    });
  }

  loadJobDetails() {
    if (!this.jobId) {
      this.error = 'Invalid job ID';
      this.loading = false;
      return;
    }

    this.loading = true;
    this.error = null;

    console.log('🔄 Loading job details for ID:', this.jobId);

    this.jobsDataService.getJobById(this.jobId).subscribe({
      next: (response: any) => {
        console.log('🔍 Raw API Response:', response);
        
        // Handle different response structures
        if (response.success) {
          if (response.data && response.data.job) {
            // Structure: { success: true, data: { job: {...} } }
            this.job = response.data.job;
          } else if (response.data && response.data.id) {
            // Structure: { success: true, data: {...} } 
            this.job = response.data;
          } else if (response.job) {
            // Structure: { success: true, job: {...} }
            this.job = response.job;
          } else {
            this.error = 'Invalid job data structure';
            console.error('❌ Invalid job data structure:', response);
          }
        } else {
          this.error = response.message || 'Failed to load job details';
        }

        if (this.job) {
          console.log('✅ Job details loaded successfully:', {
            id: this.job.id,
            title: this.job.title,
            business: this.job.business?.business_name,
            salary: this.job.salary_range,
            location: this.job.location,
            fullJobData: this.job
          });
          this.showToastMessage('Job details loaded successfully', 'success');
        } else {
          this.error = 'Job data is null or undefined';
        }
        
        this.loading = false;
      },
      error: (error: any) => {
        this.error = this.getFriendlyErrorMessage(error, 'job details');
        this.loading = false;
        console.error('❌ Failed to load job details:', error);
        this.showToastMessage(this.error, 'danger');
      }
    });
  }

  // Add this method to test the API directly
  testDirectApiCall() {
    if (!this.jobId) return;
    
    const testUrl = `https://greenyellow-grouse-707123.hostingersite.com/public/api/jobs/${this.jobId}`;
    console.log('🧪 Testing direct API call:', testUrl);
    
    const token = localStorage.getItem('auth_token'); // Adjust based on your token storage
    const headers = { 
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    
    fetch(testUrl, { headers })
      .then(response => response.json())
      .then(data => {
        console.log('🧪 Direct API Test Result:', data);
      })
      .catch(error => {
        console.error('🧪 Direct API Test Error:', error);
      });
  }

  // Job Status Methods
  isJobActive(job: Job): boolean {
    if (!job.is_active) return false;
    if (job.application_deadline) {
      return new Date(job.application_deadline) > new Date();
    }
    return true;
  }

  getDaysRemaining(deadline: string): string {
    if (!deadline) return 'No deadline';
    
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Expired';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return '1 day left';
    return `${diffDays} days left`;
  }

  getDeadlineColor(deadline: string): string {
    if (!deadline) return 'medium';
    
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'danger';
    if (diffDays <= 3) return 'warning';
    if (diffDays <= 7) return 'secondary';
    return 'success';
  }

  // Formatting Methods
  formatSalary(salary: string): string {
    if (!salary) return 'Salary not specified';
    
    if (salary.includes('₹')) {
      return salary;
    } else {
      // Try to parse as number and format
      const amount = parseFloat(salary);
      if (!isNaN(amount)) {
        return `₹${amount.toLocaleString('en-IN')}`;
      }
      return salary;
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  }

  formatPhoneNumber(phone: string): string {
    if (!phone) return 'N/A';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
    }
    return phone;
  }

  formatDescription(text: string): string {
    if (!text) return 'No description provided.';
    
    // Convert line breaks to HTML
    return text.replace(/\n/g, '<br>');
  }

  // Color Helper Methods
  getEmploymentTypeColor(type: string): string {
    switch (type?.toLowerCase()) {
      case 'full-time': return 'primary';
      case 'part-time': return 'secondary';
      case 'contract': return 'tertiary';
      case 'internship': return 'success';
      default: return 'medium';
    }
  }

  getExperienceLevelColor(level: string): string {
    switch (level?.toLowerCase()) {
      case 'entry': return 'success';
      case 'mid': return 'warning';
      case 'senior': return 'danger';
      case 'executive': return 'primary';
      default: return 'medium';
    }
  }

  getVerificationStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'danger';
      default: return 'medium';
    }
  }

  // Action Methods
  async applyForJob() {
    if (!this.job) return;
    
    if (!this.isJobActive(this.job)) {
      this.showToastMessage('This job is no longer accepting applications', 'warning');
      return;
    }

    const alert = await this.alertController.create({
      header: 'Apply for Job',
      message: `Are you sure you want to apply for "${this.job.title}" at ${this.job.business?.business_name || 'this company'}?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Apply',
          handler: () => {
            // Here you would typically call your application service
            this.showToastMessage('Application submitted successfully!', 'success');
          }
        }
      ]
    });

    await alert.present();
  }

  saveJob() {
    if (!this.job) return;
    
    // Here you would typically call your save job service
    this.showToastMessage('Job saved to your favorites!', 'success');
  }

  async shareJob() {
    if (!this.job) return;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: this.job.title,
          text: `Check out this job opportunity: ${this.job.title} at ${this.job.business?.business_name}`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Share cancelled or failed');
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      this.showToastMessage('Share link copied to clipboard!', 'success');
      // You could implement clipboard copy functionality here
    }
  }

  // Utility Methods
  retryLoad() {
    this.loadJobDetails();
  }

  private getFriendlyErrorMessage(error: any, context: string): string {
    if (error.status === 0) {
      return `Network error: Unable to load ${context}. Please check your internet connection.`;
    } else if (error.status === 401) {
      return 'Authentication failed. Please login again.';
    } else if (error.status === 403) {
      return 'You do not have permission to access this resource.';
    } else if (error.status === 404) {
      return `${context} not found.`;
    } else if (error.status === 422) {
      return 'Validation failed. Please check your input.';
    } else if (error.status >= 500) {
      return 'Server error. Please try again later.';
    } else if (error.error?.message) {
      return error.error.message;
    }

    return `Failed to load ${context}. Please try again.`;
  }

  showToastMessage(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    this.toastMessage = message;
    this.toastColor = color;
    this.showToast = true;
  }
}