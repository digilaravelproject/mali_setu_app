import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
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
  IonBadge,
  AlertController,
  IonRefresher,
  IonRefresherContent,
  IonItem,
  IonLabel,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonChip,
  ToastController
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
  searchOutline,
  refreshOutline,
  chevronForwardOutline,
  eyeOutline
} from 'ionicons/icons';
import { JobApplicationsService, JobApplication } from '../../services/job-applications.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-job-applications',
  templateUrl: './job-applications.page.html',
  styleUrls: ['./job-applications.page.scss'],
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
    IonBadge,
    IonRefresher,
    IonRefresherContent,
    IonItem,
    IonLabel,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonChip,
    RouterModule
  ]
})
export class JobApplicationsPage implements OnInit {
  applications: JobApplication[] = [];
  loading = false;
  error: string | null = null;
  totalApplications = 0;
  currentPage = 1;
  hasMorePages = false;
  refreshing = false;
businessId: any;
  activeSegment: any;

  constructor(
    private jobApplicationsService: JobApplicationsService,
    private authService: AuthService,
    private router: Router,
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
      searchOutline,
      refreshOutline,
      chevronForwardOutline,
      eyeOutline
    });
  }

  ngOnInit() {
    console.log('🔄 Job Applications Page Initializing...');
    this.checkAuthentication();
  }

  ionViewWillEnter() {
    console.log('🔄 Job Applications Page Entering...');
    this.loadApplications();
  }
getBackButtonHref(): string {
  // Get the current navigation state
  const navigation = this.router.getCurrentNavigation();
  
  // Try multiple ways to get the previous URL
  let previousUrl = '';
  
  // Method 1: From navigation state
  if (navigation?.previousNavigation?.finalUrl?.toString()) {
    previousUrl = navigation.previousNavigation.finalUrl.toString();
  }
  
  // Method 2: From browser history (more reliable)
  if (!previousUrl) {
    previousUrl = document.referrer || '';
  }
  
  console.log('🔙 Back button navigation:', {
    previousUrl,
    hasPrevious: !!previousUrl,
    currentPath: this.router.url
  });

  // If coming from jobs-listing or specific job pages, go back to jobs tab
  if (previousUrl.includes('/jobs-listing') || 
      previousUrl.includes('/job-details') || 
      previousUrl.includes('/job-application-details')) {
    return '/tabs/jobs';
  }
  
  // If coming from business listings, go back to business tab
  if (previousUrl.includes('/business-listing') || 
      previousUrl.includes('/business-category')) {
    return '/tabs/business';
  }
  
  // Default fallback based on current context
  if (this.activeSegment === 'jobs') {
    return '/tabs/jobs';
  }
  
  return '/tabs/business';
}
  checkAuthentication() {
    if (!this.authService.isLoggedIn()) {
      this.error = 'Please login to view your job applications';
      this.showAuthError();
      return;
    }
    console.log('✅ User is authenticated');
  }

  async showAuthError() {
    const alert = await this.alertController.create({
      header: 'Authentication Required',
      message: 'Please login to access your job applications.',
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

  loadApplications(page: number = 1) {
    if (!this.authService.isLoggedIn()) {
      this.error = 'Please login to view your job applications';
      return;
    }

    this.loading = true;
    this.error = null;
    
    // Don't clear applications during refresh to avoid flickering
    if (!this.refreshing) {
      if (page === 1) {
        this.applications = [];
      }
    }

    console.log(`🔄 Loading job applications page ${page}...`);

    this.jobApplicationsService.getMyApplications(page).subscribe({
      next: (response) => {
        this.loading = false;
        this.refreshing = false;
        console.log('✅ Applications loaded successfully:', response);

        if (response.success && response.data) {
          if (page === 1) {
            // Replace applications for first page
            this.applications = response.data.data || [];
          } else {
            // Append applications for subsequent pages
            this.applications = [...this.applications, ...(response.data.data || [])];
          }
          
          this.totalApplications = response.data.total || this.applications.length;
          this.currentPage = response.data.current_page || 1;
          
          // Calculate if there are more pages
          this.hasMorePages = !!response.data.next_page_url;
          
          console.log(`📊 Loaded ${response.data.data?.length || 0} applications, total: ${this.totalApplications}, page: ${this.currentPage}, has more: ${this.hasMorePages}`);
          
          if (this.applications.length === 0) {
            this.error = 'No applications found. You haven\'t applied to any jobs yet.';
          }
        } else {
          this.error = response.message || 'Failed to load applications';
          console.warn('⚠️ API returned unsuccessful response:', response);
        }
      },
      error: (error) => {
        this.loading = false;
        this.refreshing = false;
        this.error = error.message || 'Failed to load job applications';
        console.error('❌ Error loading applications:', error);
      }
    });
  }
  
// Add this method to your TotalBusinessDataPage
goBack() {
  const navigation = this.router.getCurrentNavigation();
  const previousUrl = navigation?.previousNavigation?.finalUrl?.toString();
  
  console.log('🔙 Custom back navigation:', { previousUrl });

  if (previousUrl && previousUrl.includes('/total-business-data')) {
    // If coming from job applications, go back there
    this.router.navigate(['/total-business-data']);
  } else if (this.activeSegment === 'jobs') {
    // If currently viewing jobs segment, go to jobs tab
    this.router.navigate(['/total-business']);
  } else {
    // Default to business tab
    this.router.navigate(['/total-business']);
  }
}
  loadMore() {
    if (this.hasMorePages && !this.loading) {
      const nextPage = this.currentPage + 1;
      this.loadApplications(nextPage);
    }
  }

  refreshApplications(event?: any) {
    console.log('🔄 Refreshing applications...');
    this.refreshing = true;
    this.loadApplications(1); // Always load page 1 on refresh
    
    // Complete pull-to-refresh if event exists
    if (event) {
      event.target.complete();
    }
  }

  async showSuccessToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'bottom',
      color: 'success',
      icon: 'checkmark-circle'
    });
    await toast.present();
  }

  async showErrorToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 5000,
      position: 'bottom',
      color: 'danger',
      icon: 'warning'
    });
    await toast.present();
  }

  async showErrorAlert(errorMessage: string) {
    const alert = await this.alertController.create({
      header: 'Load Failed',
      message: errorMessage,
      buttons: [
        {
          text: 'OK',
          role: 'cancel'
        },
        {
          text: 'Retry',
          handler: () => {
            this.loadApplications();
          }
        }
      ]
    });
    await alert.present();
  }

  viewApplicationDetails(application: JobApplication) {
    if (!application.job_posting_id) {
      console.error('❌ Invalid job ID:', application.job_posting_id);
      this.showErrorToast('Invalid job application');
      return;
    }
    
    console.log('🔍 Viewing application details for job:', application.job_posting_id);
    this.router.navigate(['/job-application-details', application.job_posting_id]);
  }

  // Safe getter methods to prevent template errors
  getJobTitle(application: JobApplication): string {
    return application.job_posting?.title || 'Untitled Job';
  }

  getBusinessName(application: JobApplication): string {
    return application.job_posting?.business?.business_name || 'Unknown Business';
  }

  getEmploymentType(application: JobApplication): string {
    const type = application.job_posting?.employment_type;
    if (!type) return 'Not specified';
    return this.jobApplicationsService.getEmploymentTypeDisplay(type);
  }

  hasLocation(application: JobApplication): boolean {
    return !!application.job_posting?.location;
  }

  getLocation(application: JobApplication): string {
    return application.job_posting?.location || '';
  }

  hasSalary(application: JobApplication): boolean {
    return !!application.job_posting?.salary_range;
  }

  getSalary(application: JobApplication): string {
    const salary = application.job_posting?.salary_range;
    if (!salary) return '₹0';
    return `₹${salary}`;
  }

  hasJobType(application: JobApplication): boolean {
    return !!application.job_posting?.job_type;
  }

  getJobType(application: JobApplication): string {
    return application.job_posting?.job_type || '';
  }

  hasCoverLetter(application: JobApplication): boolean {
    return !!application.cover_letter;
  }

  formatDate(dateString: string): string {
    return this.jobApplicationsService.formatDate(dateString);
  }

  getStatusColor(status: string): string {
    return this.jobApplicationsService.getStatusColor(status);
  }

  getStatusDisplay(status: string): string {
    return this.jobApplicationsService.getStatusDisplay(status);
  }

  navigateToJobs() {
    this.router.navigate(['/tabs/jobs']);
  }

  // Helper to check if we have data
  hasApplications(): boolean {
    return this.applications && this.applications.length > 0;
  }

  // Helper to check if we're in error state
  isErrorState(): boolean {
    return !!this.error && !this.loading;
  }

  // Helper to check if we're in empty state
  isEmptyState(): boolean {
    return !this.loading && !this.error && this.applications.length === 0;
  }

  // Get skills as array
  getSkills(application: JobApplication): string[] {
    if (!application.job_posting?.skills_required) return [];
    
    if (Array.isArray(application.job_posting.skills_required)) {
      return application.job_posting.skills_required;
    }
    
    return [];
  }

  // Get truncated description
  getTruncatedDescription(description: string, maxLength: number = 100): string {
    if (!description) return '';
    if (description.length <= maxLength) return description;
    return description.substring(0, maxLength) + '...';
  }
}