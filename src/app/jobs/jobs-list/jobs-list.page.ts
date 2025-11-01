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
  IonCardSubtitle,
  IonLabel,
  IonItem,
  IonBadge,
  IonChip,
  IonIcon,
  IonButton,
  IonSpinner,
  IonGrid,
  IonRow,
  IonCol,
  IonButtons,
  IonBackButton,
  IonRefresher, 
  IonRefresherContent 
} from '@ionic/angular/standalone';
import { Router, RouterModule } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  businessOutline, 
  locationOutline, 
  cashOutline, 
  calendarOutline,
  timeOutline,
  briefcaseOutline,
  eyeOutline,
  arrowBackOutline
} from 'ionicons/icons';
import { JobApiService, Job } from '../../services/job-api.service';

@Component({
  selector: 'app-jobs-list',
  templateUrl: './jobs-list.page.html',
  styleUrls: ['./jobs-list.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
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
    IonLabel,
    IonItem,
    IonBadge,
    IonChip,
    IonIcon,
    IonButton,
    IonSpinner,
    IonGrid,
    IonRow,
    IonCol,
    IonButtons,
    IonBackButton,
    IonRefresher,
    IonRefresherContent
  ]
})
export class JobsListPage implements OnInit {
  jobs: Job[] = [];
  loading = true;
  error: string | null = null;
  businessId: number | null = null;

  constructor(
    private jobApiService: JobApiService,
    private router: Router
  ) {
    addIcons({
      businessOutline,
      locationOutline,
      cashOutline,
      calendarOutline,
      timeOutline,
      briefcaseOutline,
      eyeOutline,
      arrowBackOutline
    });
  }

  ngOnInit() {
    this.loadJobs();
  }

  // Simple method to load all jobs
  loadJobs() {
    console.log('🔄 Loading jobs...');
    this.loading = true;
    this.error = null;

    this.jobApiService.getMyJobs().subscribe({
      next: (response) => {
        console.log('✅ Jobs loaded successfully:', response);
        
        // FIXED: Check if response is successful and has data
        if (response.success && response.data && response.data.data.length > 0) {
          this.jobs = response.data.data;
          console.log(`📊 Found ${this.jobs.length} jobs`);
        } else {
          this.jobs = [];
          console.log('ℹ️ No jobs found or empty response');
        }
        
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Failed to load jobs:', error);
        this.error = error.message || 'Failed to load jobs';
        this.loading = false;
        this.jobs = [];
      }
    });
  }

  // Filter jobs by business ID if needed
  loadJobsByBusiness(businessId: number) {
    console.log(`🔄 Loading jobs for business: ${businessId}`);
    this.loading = true;
    this.businessId = businessId;

    this.jobApiService.getJobsByBusiness(businessId).subscribe({
      next: (response) => {
        console.log('✅ Business jobs loaded:', response);
        
        if (response.success && response.data.data.length > 0) {
          this.jobs = response.data.data;
          console.log(`📊 Found ${this.jobs.length} jobs for business ${businessId}`);
        } else {
          this.jobs = [];
          console.log(`ℹ️ No jobs found for business ${businessId}`);
        }
        
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Failed to load business jobs:', error);
        this.error = error.message || 'Failed to load jobs';
        this.loading = false;
        this.jobs = [];
      }
    });
  }

  // View job details
  viewJobDetails(jobId: number) {
    this.router.navigate(['/job-details', jobId]);
  }

  // Get status color
  getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'active': return 'success';
      case 'pending': return 'warning';
      case 'closed': return 'danger';
      case 'draft': return 'medium';
      default: return 'primary';
    }
  }

  // Get status text
  getStatusText(status: string): string {
    return status?.charAt(0).toUpperCase() + status?.slice(1) || 'Unknown';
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

  // Get active jobs count
  getActiveJobsCount(): number {
    return this.jobs.filter(job => job.is_active).length;
  }

  // Refresh jobs
  refreshJobs(event: any) {
    this.loadJobs();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  // Retry loading
  retryLoad() {
    this.loadJobs();
  }
}