import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router'; // Add these imports
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButtons, 
  IonBackButton, 
  IonButton,
  IonSpinner,
  IonIcon, IonCard, IonCardContent } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { shareOutline, mailOutline, callOutline } from 'ionicons/icons';
import { BusinessService } from '../../services/business.service';

interface Lead {
  id: number;
  visitor_name: string;
  visitor_email?: string;
  visitor_phone?: string;
  visitor_location: string;
  message: string;
  status: string;
  created_at: string;
  updated_at: string;
  business_id: number;
}

@Component({
  selector: 'app-lead-detail',
  templateUrl: './lead-detail.page.html',
  styleUrls: ['./lead-detail.page.scss'],
  standalone: true,
  imports: [IonCardContent, IonCard, 
    IonButton, 
    IonBackButton, 
    IonButtons, 
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonSpinner,
    IonIcon,
    CommonModule, 
    FormsModule
  ]
})
export class LeadDetailPage implements OnInit {
  isDarkMode = false;
  loading = true;
  error: string | null = null;
  leadId!: number;
  businessId!: number;
  lead: Lead | null = null;
  allLeadsCount: number = 0;

  constructor(
    @Inject(PLATFORM_ID) private platformId: any,
    private route: ActivatedRoute,
    private router: Router,
    private businessService: BusinessService
  ) {
    addIcons({ shareOutline, mailOutline, callOutline });
  }

  ngOnInit() {
    this.checkDarkMode();
    this.loadLeadData();
  }

  loadLeadData() {
    this.loading = true;
    this.error = null;

    // Get lead ID from route parameters
    this.leadId = +this.route.snapshot.paramMap.get('id')!;
    
    // Get data from navigation state or fetch from API
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras.state as {
      leadData: Lead;
      businessId: number;
    };

    if (state && state.leadData) {
      // Use data passed from previous page
      this.lead = state.leadData;
      this.businessId = state.businessId;
      this.loadAllLeadsCount();
      this.loading = false;
    } else {
      // Fetch lead data from API if not passed via state
      this.fetchLeadFromApi();
    }
  }

  fetchLeadFromApi() {
    // First get businessId from route or localStorage
    this.businessId = this.getBusinessId();
    
    if (!this.businessId) {
      this.error = 'Business ID not found';
      this.loading = false;
      return;
    }

    // Fetch lead details from API
    this.businessService.getBusinessLeads(this.businessId).subscribe({
      next: (response: any) => {
        if (response && response.success) {
          const leads = response.data || [];
          this.allLeadsCount = leads.length;
          
          // Find the specific lead by ID
          this.lead = leads.find((lead: Lead) => lead.id === this.leadId) || null;
          
          if (!this.lead) {
            this.error = 'Lead not found';
          }
        } else {
          this.error = 'Failed to load lead data';
        }
        this.loading = false;
      },
      error: (err: Error) => {
        console.error('Error fetching lead:', err);
        this.error = err.message || 'Failed to load lead data';
        this.loading = false;
      }
    });
  }

  loadAllLeadsCount() {
    if (!this.businessId) return;

    this.businessService.getBusinessLeads(this.businessId).subscribe({
      next: (response: any) => {
        if (response && response.success) {
          this.allLeadsCount = response.data?.length || 0;
        }
      },
      error: (err) => {
        console.warn('Could not load leads count:', err);
      }
    });
  }

  getBusinessId(): number {
    // Try to get businessId from various sources
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras.state as { businessId: number };
    
    if (state?.businessId) {
      return state.businessId;
    }
    
    // You might want to store the current business ID in a service or localStorage
    const storedBusinessId = localStorage.getItem('currentBusinessId');
    if (storedBusinessId) {
      return parseInt(storedBusinessId, 10);
    }
    
    return 0; // Default or handle error
  }

  checkDarkMode() {
    if (isPlatformBrowser(this.platformId)) {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
      this.isDarkMode = prefersDark.matches;
      
      if (this.isDarkMode) {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }
      
      prefersDark.addEventListener('change', (mediaQuery) => {
        this.isDarkMode = mediaQuery.matches;
        if (this.isDarkMode) {
          document.body.classList.add('dark');
        } else {
          document.body.classList.remove('dark');
        }
      });
    }
  }

  // Actions
  emailLead() {
    if (this.lead?.visitor_email) {
      window.open(`mailto:${this.lead.visitor_email}`, '_blank');
    } else {
      alert('No email address available for this lead');
    }
  }

  callLead() {
    if (this.lead?.visitor_phone) {
      window.open(`tel:${this.lead.visitor_phone}`, '_blank');
    } else {
      alert('No phone number available for this lead');
    }
  }

  shareLead() {
    if (this.lead) {
      const shareText = `Lead Details:\nName: ${this.lead.visitor_name}\nEmail: ${this.lead.visitor_email || 'N/A'}\nPhone: ${this.lead.visitor_phone || 'N/A'}\nLocation: ${this.lead.visitor_location}\nMessage: ${this.lead.message}`;
      
      if (navigator.share) {
        navigator.share({
          title: `Lead: ${this.lead.visitor_name}`,
          text: shareText
        });
      } else {
        // Fallback for browsers that don't support Web Share API
        navigator.clipboard.writeText(shareText).then(() => {
          alert('Lead details copied to clipboard!');
        });
      }
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  }
}