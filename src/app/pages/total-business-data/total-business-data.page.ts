import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlertController } from '@ionic/angular';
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
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonBackButton,
  IonToast, 
  IonLabel,
  IonChip,
  ModalController
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  bagOutline, 
  constructOutline, 
  cashOutline, 
  calendarOutline,
  refreshOutline,
  warningOutline, 
  callOutline,
  mailOutline,
  globeOutline,
  businessOutline,
  checkmarkCircleOutline,
  pricetagsOutline,
  informationCircleOutline,
  statsChartOutline,
  arrowForwardOutline,
  briefcaseOutline,
  locationOutline,
  timeOutline,
  schoolOutline,
  businessSharp,
  peopleOutline, createOutline, chatbubbleOutline, addOutline, filterOutline, swapVerticalOutline, bookmarkOutline, shareSocialOutline, eyeOutline, trashOutline, playCircleOutline, shareOutline, downloadOutline, settingsOutline, documentTextOutline, checkmarkOutline, chevronForwardOutline } from 'ionicons/icons';
import { BusinessDataService, Business, Product, Service, Job } from '../../services/business.data.service';
// import { JobsDataService, JobsResponse } from '../../services/jobs.data.service'; // ADD THIS IMPORT
import { JobDetailsModalComponent } from 'src/app/jobs/job-details-modal/job-details-modal.component';
import { JobsDataService,JobsResponse } from 'src/app/services/jobs-data.service';

@Component({
  selector: 'app-total-business-data',
  templateUrl: './total-business-data.page.html',
  styleUrls: ['./total-business-data.page.scss'],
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
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonSegment,
    IonSegmentButton,
    IonBadge,
    IonButton,
    IonButtons,
    IonBackButton,
    IonToast,
    IonLabel,
    IonChip,
    RouterModule
  ]
})
export class TotalBusinessDataPage implements OnInit {
  business: Business | null = null;
  businessId: number | null = null;
  
  loading = true;
  error: string | null = null;
  activeSegment: 'products' | 'services' | 'info' | 'jobs' = 'products';

  showToast = false;
  toastMessage = '';
  toastColor = 'success';
  // Application state

  // Application state
  applyingJobs: Set<number> = new Set();
  userApplications: Map<number, boolean> = new Map();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private businessDataService: BusinessDataService,
    private jobsDataService: JobsDataService, // ADD THIS
    private modalController: ModalController,
    private alertController: AlertController,
  private loadingController: AlertController
  ) {
    addIcons({warningOutline,refreshOutline,bagOutline,calendarOutline,constructOutline,documentTextOutline,briefcaseOutline,locationOutline,businessOutline,timeOutline,checkmarkOutline,chevronForwardOutline,mailOutline,callOutline,globeOutline,statsChartOutline,informationCircleOutline,pricetagsOutline,checkmarkCircleOutline,arrowForwardOutline,addOutline,playCircleOutline,eyeOutline,shareOutline,downloadOutline,settingsOutline,filterOutline,swapVerticalOutline,bookmarkOutline,shareSocialOutline,schoolOutline,createOutline,trashOutline,chatbubbleOutline,cashOutline,businessSharp,peopleOutline});
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.businessId = parseInt(id, 10);
        this.loadBusinessData();
      } else {
        this.error = 'No business ID provided';
        this.loading = false;
      }
    });
  }

  private async loadAllBusinesses(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.businessDataService.getAllBusinesses().subscribe({
        next: (businesses) => {
          const foundBusiness = businesses.find(b => b.id === this.businessId);
          if (foundBusiness) {
            this.business = foundBusiness;
            console.log(`✅ Found business: ${this.business.business_name}`);
            resolve();
          } else {
            reject(new Error(`Business with ID ${this.businessId} not found`));
          }
        },
        error: (error) => {
          reject(new Error(this.getFriendlyErrorMessage(error, 'business')));
        }
      });
    });
  }


  private loadProducts(): Promise<Product[]> {
    return new Promise((resolve) => {
      if (!this.businessId) {
        resolve([]);
        return;
      }

      this.businessDataService.getBusinessProducts(this.businessId).subscribe({
        next: (products) => {
          console.log(`✅ Loaded ${products.length} products`);
          resolve(products);
        },
        error: (error) => {
          console.warn('⚠️ Failed to load products:', error);
          resolve([]);
        }
      });
    });
  }

  private loadServices(): Promise<Service[]> {
    return new Promise((resolve) => {
      if (!this.businessId) {
        resolve([]);
        return;
      }

      this.businessDataService.getBusinessServices(this.businessId).subscribe({
        next: (services) => {
          console.log(`✅ Loaded ${services.length} services`);
          resolve(services);
        },
        error: (error) => {
          console.warn('⚠️ Failed to load services:', error);
          resolve([]);
        }
      });
    });
  }

  // FIXED: Use JobsDataService to get jobs by business ID
  private loadJobs(): Promise<Job[]> {
    return new Promise((resolve) => {
      if (!this.businessId) {
        resolve([]);
        return;
      }

      console.log(`🔄 Loading jobs for business ID: ${this.businessId}`);
      
      this.jobsDataService.getJobsByBusiness(this.businessId).subscribe({
        next: (response: JobsResponse) => {
          console.log('✅ Jobs API Response:', response);
          
          if (response && response.success && response.data && response.data.data) {
            const jobs = response.data.data.map(job => ({
              ...job,
              applications: [] // Add missing applications property
            }));
            console.log(`✅ Loaded ${jobs.length} jobs for business ${this.businessId}:`, jobs);
            resolve(jobs);
          } else {
            console.warn('⚠️ No jobs data in response or invalid structure:', response);
            resolve([]);
          }
        },
        error: (error) => {
          console.warn('⚠️ Failed to load jobs:', error);
          // Don't reject, just return empty array to prevent breaking the page
          resolve([]);
        }
      });
    });
  }

  // Add this method to test the jobs API directly
  async testJobsApi() {
    if (!this.businessId) return;
    
    console.log('🧪 Testing Jobs API directly for business:', this.businessId);
    
    this.jobsDataService.getJobsByBusiness(this.businessId).subscribe({
      next: (response: JobsResponse) => {
        console.log('🧪 Direct Jobs API Test Result:', {
          success: response.success,
          total_jobs: response.data?.total,
          current_page: response.data?.current_page,
          jobs_count: response.data?.data?.length,
          jobs: response.data?.data,
          filters: response.filters
        });
        
        if (response.data?.data) {
          console.log('🧪 First job sample:', response.data.data[0]);
        }
      },
      error: (error) => {
        console.error('🧪 Direct Jobs API Test Error:', error);
      }
    });
  }

  // Update the loadBusinessData method
  async loadBusinessData() {
    if (!this.businessId) {
      this.error = 'Invalid business ID';
      this.loading = false;
      return;
    }

    this.loading = true;
    this.error = null;
    
    console.log('🔄 Loading business data for ID:', this.businessId);
    
    try {
      await this.loadAllBusinesses();
      
      if (this.business) {
        console.log('✅ Business found, loading additional data...');
        await this.loadAdditionalData();
        
        // Log the final business data to verify jobs are loaded
        console.log('📊 Final business data:', {
          business: this.business.business_name,
          products: this.business.products?.length || 0,
          services: this.business.services?.length || 0,
          jobs: this.business.jobs?.length || 0,
          jobs_data: this.business.jobs
        });
        
        // Test the jobs API to see what's happening
        this.testJobsApi();
      } else {
        this.error = `Business with ID ${this.businessId} not found`;
      }
      
      this.loading = false;
      this.showToastMessage(`Loaded business details successfully`, 'success');
      
    } catch (error: any) {
      this.error = error.message;
      this.loading = false;
      console.error('❌ Failed to load business data:', error);
      this.showToastMessage(error.message, 'danger');
    }
  }

  // Enhanced segment change with scroll logic
  segmentChanged(event: any) {
    this.activeSegment = event.detail.value;

    // Scroll logic for responsive design
    setTimeout(() => {
      const segment = document.querySelector('.custom-segment');
      const buttons = segment?.querySelectorAll('ion-segment-button');
      
      if (!segment || !buttons?.length) return;

      const buttonArray = Array.from(buttons);
      const index = buttonArray.findIndex(btn => btn.getAttribute('value') === this.activeSegment);

      let targetLeft = 0;

      if (index <= 1) {
        targetLeft = 0;
      } else if (index === 2) {
        targetLeft = buttonArray[1].offsetLeft;
      } else if (index >= 3) {
        targetLeft = buttonArray[2].offsetLeft;
      }

      (segment as HTMLElement).scrollTo({
        left: targetLeft,
        behavior: 'smooth'
      });
    }, 100);
  }



  
  // Existing helper methods
  formatPhoneNumber(phone: string): string {
    if (!phone) return 'N/A';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
    }
    return phone;
  }

  formatPrice(price: string): string {
    const amount = parseFloat(price);
    return isNaN(amount) ? '₹0.00' : `₹${amount.toFixed(2)}`;
  }


  getStatusBadgeColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'active': return 'success';
      case 'inactive': return 'warning';
      case 'pending': return 'secondary';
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

  getVerificationStatusIcon(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved': return 'checkmark-circle-outline';
      case 'pending': return 'time-outline';
      case 'rejected': return 'close-circle-outline';
      default: return 'help-circle-outline';
    }
  }

  calculateTotalValue(business: Business): number {
    let total = 0;
    
    if (business.products && business.products.length > 0) {
      total += business.products.reduce((sum, product) => 
        sum + parseFloat(product.cost || '0'), 0
      );
    }
    
    if (business.services && business.services.length > 0) {
      total += business.services.reduce((sum, service) => 
        sum + parseFloat(service.cost || '0'), 0
      );
    }
    
    return total;
  }


  private getFriendlyErrorMessage(error: any, dataType: string): string {
    if (error.message?.includes('Network error') || error.status === 0) {
      return `Unable to fetch ${dataType}. Please check your internet connection.`;
    } else if (error.message?.includes('CORS')) {
      return `Server connection error. Please try again later.`;
    } else if (error.message?.includes('Authentication')) {
      return 'Your session has expired. Please login again.';
    } else if (error.message?.includes('not found')) {
      return `${dataType} not found.`;
    } else {
      return error.message || `Failed to load ${dataType}. Please try again.`;
    }
  }



  viewAllJobs() {
    if (this.business) {
      this.router.navigate(['/jobs-listing', this.business.id, this.business.business_name]);
    }
  }





























  // Add method to check application status
  private async checkAllApplicationStatus(): Promise<void> {
    if (!this.business?.jobs) return;

    for (const job of this.business.jobs) {
      try {
        const response = await this.jobsDataService.checkApplicationStatus(job.id).toPromise();
        this.userApplications.set(job.id, response.data?.applied || false);
      } catch (error) {
        console.warn(`⚠️ Could not check application status for job ${job.id}:`, error);
        this.userApplications.set(job.id, false);
      }
    }
  }






















    // Job related methods
  getJobTypeColor(jobType: string): string {
    switch (jobType?.toLowerCase()) {
      case 'remote': return 'secondary';
      case 'hybrid': return 'tertiary';
      case 'on-site': return 'primary';
      default: return 'medium';
    }
  }



  getEmploymentTypeColor(type: string): string {
    switch (type?.toLowerCase()) {
      case 'full-time': return 'primary';
      case 'part-time': return 'secondary';
      case 'contract': return 'tertiary';
      case 'internship': return 'success';
      default: return 'medium';
    }
  }



 


  






































    // Job application methods
  async applyForJob(job: Job) {
    // Check if job is active
    if (!this.isJobActive(job)) {
      this.showToastMessage('This job is no longer active or has expired', 'warning');
      return;
    }

    // Check if already applied
    if (this.hasUserApplied(job.id)) {
      this.showToastMessage('You have already applied for this job', 'warning');
      return;
    }

    // Show confirmation alert
    const alert = await this.alertController.create({
      header: 'Apply for Job',
      message: `Are you sure you want to apply for <strong>${job.title}</strong> at ${this.business?.business_name}?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Apply Now',
          handler: () => {
            this.submitJobApplication(job);
          }
        }
      ]
    });

    await alert.present();
  }

  private async submitJobApplication(job: Job) {
    const loading = await this.loadingController.create({
      message: 'Submitting application...',
    });
    
    await loading.present();
    this.applyingJobs.add(job.id);

    const applicationData = {
      cover_letter: `I am excited to apply for the ${job.title} position at ${this.business?.business_name}. My skills and experience align well with your requirements.`,
      resume_url: null,
      additional_info: 'Available for interview at your convenience.'
    };

    this.jobsDataService.applyForJob(job.id, applicationData).subscribe({
      next: (response) => {
        loading.dismiss();
        this.applyingJobs.delete(job.id);
        
        if (response.success) {
          this.userApplications.set(job.id, true);
          this.showToastMessage('Application submitted successfully!', 'success');
          console.log('✅ Application successful');
        } else {
          this.showToastMessage(response.message || 'Failed to submit application', 'danger');
        }
      },
      error: (error: any) => {
        loading.dismiss();
        this.applyingJobs.delete(job.id);
        console.error('❌ Application error:', error);
        
        if (error.message?.includes('already applied')) {
          this.userApplications.set(job.id, true);
          this.showToastMessage('You have already applied for this job', 'warning');
        } else {
          this.showToastMessage(error.message || 'Failed to submit application. Please try again.', 'danger');
        }
      }
    });
  }

  // Check if user has applied for a job
  hasUserApplied(jobId: number): boolean {
    return this.userApplications.get(jobId) || false;
  }

  // Check if job is active and not expired
  isJobActive(job: Job): boolean {
    if (!job.is_active || job.status !== 'approved') {
      return false;
    }
    
    // Check expiration date
    if (job.expires_at) {
      const now = new Date();
      const expiresAt = new Date(job.expires_at);
      return expiresAt > now;
    }
    
    // Check application deadline
    if (job.application_deadline) {
      const now = new Date();
      const deadline = new Date(job.application_deadline);
      return deadline > now;
    }
    
    return true;
  }

  // Get button state and text
  getApplyButtonState(job: Job): { disabled: boolean; text: string; color: string } {
    if (this.applyingJobs.has(job.id)) {
      return { disabled: true, text: 'Applying...', color: 'medium' };
    }

    if (this.hasUserApplied(job.id)) {
      return { disabled: true, text: 'Applied', color: 'success' };
    }

    if (!this.isJobActive(job)) {
      return { disabled: true, text: 'Closed', color: 'warning' };
    }

    return { 
      disabled: false, 
      text: 'Apply Now', 
      color: 'primary'
    };
  }

  // Enhanced job expiration check
  getDaysUntilExpiry(job: Job): number {
    if (!job.expires_at && !job.application_deadline) return -1;
    
    const expiryDate = job.expires_at || job.application_deadline;
    if (!expiryDate) return -1;
    
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }

  // Job type colors
  getExperienceLevelColor(level: string): string {
    switch (level?.toLowerCase()) {
      case 'entry': return 'success';
      case 'mid': return 'warning';
      case 'senior': return 'danger';
      default: return 'medium';
    }
  }

  // Format date
  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  }

  // Navigation
  async openJobDetails(job: Job) {
    this.router.navigate(['/job-details', job.id]);
  }

  retryLoad() {
    this.loadBusinessData();
  }

  // Toast messages
  showToastMessage(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    this.toastMessage = message;
    this.toastColor = color;
    this.showToast = true;
  }
   private async loadAdditionalData(): Promise<void> {
    if (!this.businessId || !this.business) return;

    try {
      // Load jobs
      const jobs = await this.loadJobs();
      if (jobs) {
        this.business.jobs = jobs;
        // Check application status for each job
        await this.checkAllApplicationStatus();
      }
    } catch (error) {
      console.warn('⚠️ Could not load additional data:', error);
    }
  }

}