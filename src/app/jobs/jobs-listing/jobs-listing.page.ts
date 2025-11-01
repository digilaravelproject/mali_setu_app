// jobs-listing.page.ts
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
  IonSpinner,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonBadge,
  IonButton,
  IonButtons,
  IonBackButton,
  IonToast,
  IonChip,
  IonLabel,
  InfiniteScrollCustomEvent,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent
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
  arrowForwardOutline,
  refreshOutline,
  warningOutline
} from 'ionicons/icons';
import { JobsDataService,Job } from 'src/app/services/jobs-data.service';
// import { JobsDataService, Job } from '../../services/jobs.data.service';

@Component({
  selector: 'app-jobs-listing',
  templateUrl: './jobs-listing.page.html',
  styleUrls: ['./jobs-listing.page.scss'],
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
    IonSpinner,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonBadge,
    IonButton,
    IonButtons,
    IonBackButton,
    IonToast,
    IonChip,
    IonLabel,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonRefresher,
    IonRefresherContent
  ]
})
export class JobsListingPage implements OnInit {
  jobs: Job[] = [];
  businessId: number | null = null;
  businessName: string = 'Business';
  
  loading = true;
  error: string | null = null;
  
  currentPage = 1;
  totalPages = 1;
  totalJobs = 0;
  
  showToast = false;
  toastMessage = '';
  toastColor = 'success';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private jobsDataService: JobsDataService
  ) {
    addIcons({
      briefcaseOutline,
      locationOutline,
      businessOutline,
      timeOutline,
      calendarOutline,
      schoolOutline,
      cashOutline,
      arrowForwardOutline,
      refreshOutline,
      warningOutline
    });
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      const name = params.get('name');
      
      if (id) {
        this.businessId = parseInt(id, 10);
        this.businessName = name || 'Business';
        this.loadJobs();
      } else {
        this.error = 'No business ID provided';
        this.loading = false;
      }
    });
  }

  loadJobs(page: number = 1, event?: any) {
    if (!this.businessId) {
      this.error = 'Invalid business ID';
      this.loading = false;
      return;
    }

    if (page === 1) {
      this.loading = true;
      this.jobs = [];
    }

    this.jobsDataService.getJobsByBusiness(this.businessId, page).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          if (page === 1) {
            this.jobs = response.data.data;
          } else {
            this.jobs = [...this.jobs, ...response.data.data];
          }
          
          this.currentPage = response.data.current_page;
          this.totalPages = response.data.last_page;
          this.totalJobs = response.data.total;
          
          console.log(`✅ Loaded ${this.jobs.length} jobs for business ${this.businessId}`);
        }
        
        this.loading = false;
        this.completeEvent(event);
        
        if (page === 1) {
          this.showToastMessage(`Loaded ${this.jobs.length} jobs`, 'success');
        }
      },
      error: (error: any) => {
        this.error = error.message;
        this.loading = false;
        this.completeEvent(event);
        this.showToastMessage(error.message, 'danger');
        console.error('❌ Failed to load jobs:', error);
      }
    });
  }

  loadMoreJobs(event: any) {
    if (this.currentPage < this.totalPages) {
      this.loadJobs(this.currentPage + 1, event);
    } else {
      (event as InfiniteScrollCustomEvent).target.complete();
    }
  }

  refreshJobs(event: any) {
    this.loadJobs(1, event);
  }

  private completeEvent(event: any) {
    if (event) {
      if (event.target?.complete) {
        // Infinite scroll event
        event.target.complete();
      } else if (event.target?.complete) {
        // Refresher event
        event.target.complete();
      }
    }
  }

  viewJobDetails(job: Job) {
    this.router.navigate(['/job-details', job.id]);
  }

  // Helper methods
  isJobActive(job: Job): boolean {
    return this.jobsDataService.isJobActive(job);
  }

  getExperienceLevelColor(level: string): string {
    return this.jobsDataService.getExperienceLevelColor(level);
  }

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

  showToastMessage(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    this.toastMessage = message;
    this.toastColor = color;
    this.showToast = true;
  }
}