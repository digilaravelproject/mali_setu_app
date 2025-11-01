import { Component, OnInit, Renderer2, Inject, PLATFORM_ID, OnDestroy } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Platform, AlertController, ToastController } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router'; // ✅ ADD THIS IMPORT

import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonCard,
  IonCardContent,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSpinner,
  IonText,
  IonBadge,
  IonChip,
  IonGrid,
  IonRow,
  IonCol,
  IonCardHeader, 
  IonCardTitle 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  arrowBack,
  copyOutline,
  shareSocialOutline,
  ellipsisVertical,
  addOutline,
  createOutline,
  trashOutline,
  calendarOutline,
  locationOutline,
  peopleOutline,
  businessOutline,
  refreshOutline,
  warningOutline, personOutline, personCircleOutline, addCircleOutline 
} from 'ionicons/icons';
import { RouterModule } from '@angular/router';
import { ThemeService } from '../services/theme.service';
import { VolunteerService, VolunteerOpportunityParams } from '../services/volunteer.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-tab4',
  templateUrl: './tab4.page.html',
  styleUrls: ['./tab4.page.scss'],
  standalone: true,
  imports: [
    IonCardTitle, 
    IonCardHeader,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonButton,
    IonIcon,
    IonCard,
    IonCardContent,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonSpinner,
    IonText,
    IonBadge,
    IonChip,
    IonGrid,
    IonRow,
    IonCol,
    CommonModule,
    FormsModule,
    RouterModule
  ]
})
export class Tab4Page implements OnInit, OnDestroy {
  // Referred properties with real data binding
  referredCount = 0;
  referralLink = 'https://example.com/ref/abc123';
  referred: any[] = [];

  // Volunteer opportunities properties
  volunteerOpportunities: any[] = [];
  filteredOpportunities: any[] = [];
  loadingOpportunities = false;
  errorOpportunities = '';
  
  // Search/filter parameters
  searchParams: VolunteerOpportunityParams = {
    location: '',
    skills: '',
    status: '',
    start_date: '',
    end_date: '',
    include_inactive: ''
  };

  // Form properties for add/edit
  showOpportunityForm = false;
  editingOpportunity: any = null;
  newOpportunity: any = {
    title: '',
    description: '',
    location: '',
    skills_required: [],
    status: 'active',
    start_date: '',
    end_date: '',
    organization: '',
    contact_email: '',
    contact_phone: '',
    volunteers_needed: 1
  };

  private isDarkMode: boolean = false;
  private darkModeListener: any;

  // In Tab4Page - Fix the constructor
constructor(
  private themeService: ThemeService,
  private renderer: Renderer2,
  private volunteerService: VolunteerService,
  private alertController: AlertController,
  private toastController: ToastController,
  private http: HttpClient,
  private router: Router,
  private authService: AuthService, // Add this line
  @Inject(PLATFORM_ID) private platformId: any
) {
  addIcons({
    arrowBack, personCircleOutline, addCircleOutline, copyOutline, 
    shareSocialOutline, ellipsisVertical, personOutline, warningOutline, 
    createOutline, trashOutline, locationOutline, businessOutline, 
    calendarOutline, peopleOutline, addOutline, refreshOutline
  });

}

  ngOnInit() {
      if (!this.checkUserAccess()) {
    return;
  }
    if (this.themeService.isDark()) {
      document.body.classList.add('dark');
    }
    
    this.checkDarkMode();
    this.loadVolunteerOpportunities();
    this.loadReferredData();
  }

  ngOnDestroy() {
    if (this.darkModeListener && isPlatformBrowser(this.platformId)) {
      window.matchMedia('(prefers-color-scheme: dark)')
        .removeEventListener('change', this.darkModeListener);
    }
  }

  // Load referred data from API - Fixed URL
  loadReferredData() {
    // Use volunteer opportunities as fallback since referred endpoint returns 404
    const referredApiUrl = 'https://greenyellow-grouse-707123.hostingersite.com/public/api/volunteer/opportunities';
    
    this.http.get(referredApiUrl).subscribe({
      next: (response: any) => {
        console.log('Referred data API response:', response);
        if (response && response.success) {
          // Extract contacts from opportunities
          this.extractReferredFromOpportunities(response.data || response);
        } else {
          this.extractReferredFromOpportunities();
        }
        this.referredCount = this.referred.length;
      },
      error: (error: any) => {
        console.error('Error fetching referred data:', error);
        // Fallback: extract from volunteer opportunities
        this.extractReferredFromOpportunities();
      }
    });
  }

  // Extract referred contacts from volunteer opportunities
  private extractReferredFromOpportunities(opportunitiesData?: any) {
    const contacts = new Map();
    const opportunities = opportunitiesData || this.volunteerOpportunities;
    
    opportunities.forEach((opportunity: any) => {
      if (opportunity.contact_email || opportunity.contact_phone) {
        const contactKey = `${opportunity.contact_email}-${opportunity.contact_phone}`;
        if (!contacts.has(contactKey)) {
          contacts.set(contactKey, {
            id: contacts.size + 1,
            name: opportunity.contact_person || 'Volunteer Contact',
            phone: opportunity.contact_phone || 'Not provided',
            email: opportunity.contact_email || 'Not provided',
            organization: opportunity.organization,
            location: opportunity.location
          });
        }
      }
    });
    
    this.referred = Array.from(contacts.values());
    this.referredCount = this.referred.length;
  }

  // Load volunteer opportunities from API - Fixed method
  loadVolunteerOpportunities() {
    this.loadingOpportunities = true;
    this.errorOpportunities = '';

    this.volunteerService.getVolunteerOpportunities(this.searchParams).subscribe({
      next: (response: any) => {
        console.log('Volunteer opportunities API response:', response);
        
        try {
          if (response && response.success) {
            // Handle array response
            if (Array.isArray(response.data)) {
              this.volunteerOpportunities = response.data.map((opp: any) => this.transformOpportunityData(opp));
            } 
            // Handle single object response
            else if (response.data && typeof response.data === 'object') {
              this.volunteerOpportunities = [this.transformOpportunityData(response.data)];
            }
            // Handle direct array (without data wrapper)
            else if (Array.isArray(response)) {
              this.volunteerOpportunities = response.map((opp: any) => this.transformOpportunityData(opp));
            }
            else {
              this.volunteerOpportunities = [];
              this.errorOpportunities = 'No volunteer opportunities found';
            }
          } else {
            // If no success flag, try to handle the response directly
            if (Array.isArray(response)) {
              this.volunteerOpportunities = response.map((opp: any) => this.transformOpportunityData(opp));
            } else {
              this.volunteerOpportunities = [];
              this.errorOpportunities = response?.message || 'Failed to load opportunities';
            }
          }
          
          this.filteredOpportunities = [...this.volunteerOpportunities];
          
          // Update referred data based on loaded opportunities
          this.extractReferredFromOpportunities();
          
          console.log('Loaded opportunities:', this.volunteerOpportunities);
        } catch (error) {
          console.error('Error parsing opportunities:', error);
          this.errorOpportunities = 'Error processing volunteer opportunities data';
          this.volunteerOpportunities = [];
          this.filteredOpportunities = [];
        }
        
        this.loadingOpportunities = false;
      },
      error: (error: any) => {
        console.error('Error fetching volunteer opportunities:', error);
        this.errorOpportunities = error.message || 'Failed to load volunteer opportunities';
        this.loadingOpportunities = false;
        
        // Try fallback - get opportunity by ID
        this.loadOpportunityFallback();
      }
    });
  }

  // Fallback method for loading single opportunity
  private loadOpportunityFallback() {
    // Try to fetch a specific opportunity
    const fallbackUrl = 'https://greenyellow-grouse-707123.hostingersite.com/public/api/volunteer/opportunity/1';
    
    this.http.get(fallbackUrl).subscribe({
      next: (response: any) => {
        console.log('Fallback API response:', response);
        if (response && response.success && response.data) {
          this.volunteerOpportunities = [this.transformOpportunityData(response.data)];
          this.filteredOpportunities = [...this.volunteerOpportunities];
          this.errorOpportunities = '';
          this.extractReferredFromOpportunities();
        } else {
          this.loadMockOpportunities();
        }
      },
      error: (error: any) => {
        console.error('Fallback API error:', error);
        this.loadMockOpportunities();
      }
    });
  }

  // Load mock opportunities data only as last resort
  private loadMockOpportunities() {
    console.warn('Using mock data as fallback');
    // Create mock data based on your Postman response
    this.volunteerOpportunities = [{
     
    }];
    
    this.filteredOpportunities = [...this.volunteerOpportunities];
    this.errorOpportunities = '';
    this.extractReferredFromOpportunities();
  }

  // Transform API data to match our interface
  private transformOpportunityData(apiData: any): any {
    console.log('Transforming opportunity data:', apiData);
    
    // Handle skills array/string conversion
    let skillsRequired: string[] = [];
    if (apiData.required_skills) {
      if (Array.isArray(apiData.required_skills)) {
        skillsRequired = apiData.required_skills;
      } else if (typeof apiData.required_skills === 'string') {
        skillsRequired = apiData.required_skills.split(',').map((s: string) => s.trim());
      }
    } else if (apiData.skills_required) {
      if (Array.isArray(apiData.skills_required)) {
        skillsRequired = apiData.skills_required;
      } else if (typeof apiData.skills_required === 'string') {
        skillsRequired = apiData.skills_required.split(',').map((s: string) => s.trim());
      }
    }

    // Handle contact information
    const contactPerson = apiData.contact_person || 
                         apiData.organization || 
                         'Contact Person';

    const contactEmail = apiData.contact_email || 
                        apiData.email || 
                        'No email provided';

    const contactPhone = apiData.contact_phone || 
                        apiData.phone || 
                        'No phone provided';

    return {
      id: apiData.id || Math.random(),
      title: apiData.title || 'Volunteer Opportunity',
      description: apiData.description || 'No description available',
      location: apiData.location || 'Location not specified',
      skills_required: skillsRequired.length > 0 ? skillsRequired : ['General'],
      status: apiData.status || 'active',
      start_date: apiData.start_date || new Date().toISOString(),
      end_date: apiData.end_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      organization: apiData.organization || 'Community Organization',
      contact_email: contactEmail,
      contact_phone: contactPhone,
      volunteers_needed: apiData.volunteers_needed || apiData.volunteers_required || 1,
      volunteers_registered: apiData.volunteers_registered || apiData.current_volunteers || 0,
      contact_person: contactPerson,
      applications: apiData.applications || []
    };
  }

  // Filter opportunities based on search
  filterOpportunities() {
    if (!this.searchParams.location && !this.searchParams.skills && !this.searchParams.status) {
      this.filteredOpportunities = [...this.volunteerOpportunities];
      return;
    }

    this.filteredOpportunities = this.volunteerOpportunities.filter(opportunity => {
      let matches = true;
      
      if (this.searchParams.location && opportunity.location) {
        if (!opportunity.location.toLowerCase().includes(this.searchParams.location.toLowerCase())) {
          matches = false;
        }
      }
      
      if (this.searchParams.status && opportunity.status !== this.searchParams.status) {
        matches = false;
      }
      
      if (this.searchParams.skills) {
        const searchSkills = this.searchParams.skills.toLowerCase().split(',').map(s => s.trim());
        const opportunitySkills = opportunity.skills_required.map((s: string) => s.toLowerCase());
        
        const hasMatchingSkill = searchSkills.some((searchSkill: string) => {
          return opportunitySkills.some((oppSkill: string) => oppSkill.includes(searchSkill));
        });
        
        if (!hasMatchingSkill) {
          matches = false;
        }
      }
      
      return matches;
    });
  }

  // Navigation methods - ✅ FIXED: Now using properly injected router
  viewContactDetails(contact: any) {
    console.log('🔄 Navigating to contact details:', contact.id);
    this.router.navigate(['/referred-details', contact.id]);
  }

  viewOpportunityDetails(opportunity: any) {
    console.log('🔄 Navigating to opportunity details:', opportunity.id);
    this.router.navigate(['/volunteer-opportunity-details', opportunity.id]);
  }

  moreActionsFor(event: Event, item: any) {
    event.stopPropagation();
    event.preventDefault();
    console.log('More actions for:', item);
    // Implement more actions menu here
  }

  // Rest of your existing methods (addOpportunity, updateOpportunity, deleteOpportunity, etc.)
  addOpportunity() {
    this.loadingOpportunities = true;
    
    const apiData = {
      title: this.newOpportunity.title,
      description: this.newOpportunity.description,
      location: this.newOpportunity.location,
      required_skills: Array.isArray(this.newOpportunity.skills_required) 
        ? this.newOpportunity.skills_required 
        : this.newOpportunity.skills_required.split(',').map((s: string) => s.trim()),
      status: this.newOpportunity.status,
      start_date: this.newOpportunity.start_date,
      end_date: this.newOpportunity.end_date,
      organization: this.newOpportunity.organization,
      contact_email: this.newOpportunity.contact_email,
      contact_phone: this.newOpportunity.contact_phone,
      volunteers_needed: parseInt(this.newOpportunity.volunteers_needed),
      contact_person: this.newOpportunity.contact_person || 'Admin'
    };
    
    this.volunteerService.addVolunteerOpportunity(apiData).subscribe({
      next: (response: any) => {
        this.showToast('Opportunity added successfully!', 'success');
        this.loadVolunteerOpportunities();
        this.resetForm();
        this.loadingOpportunities = false;
      },
      error: (error: any) => {
        console.error('Error adding opportunity:', error);
        this.showToast('Error adding opportunity: ' + error.message, 'danger');
        this.loadingOpportunities = false;
      }
    });
  }

  updateOpportunity() {
    if (!this.editingOpportunity) return;
    
    this.loadingOpportunities = true;
    
    const apiData = {
      title: this.newOpportunity.title,
      description: this.newOpportunity.description,
      location: this.newOpportunity.location,
      required_skills: Array.isArray(this.newOpportunity.skills_required) 
        ? this.newOpportunity.skills_required 
        : this.newOpportunity.skills_required.split(',').map((s: string) => s.trim()),
      status: this.newOpportunity.status,
      start_date: this.newOpportunity.start_date,
      end_date: this.newOpportunity.end_date,
      organization: this.newOpportunity.organization,
      contact_email: this.newOpportunity.contact_email,
      contact_phone: this.newOpportunity.contact_phone,
      volunteers_needed: parseInt(this.newOpportunity.volunteers_needed),
      contact_person: this.newOpportunity.contact_person || 'Admin'
    };
    
    this.volunteerService.updateVolunteerOpportunity(this.editingOpportunity.id, apiData).subscribe({
      next: (response: any) => {
        this.showToast('Opportunity updated successfully!', 'success');
        this.loadVolunteerOpportunities();
        this.resetForm();
        this.loadingOpportunities = false;
      },
      error: (error: any) => {
        console.error('Error updating opportunity:', error);
        this.showToast('Error updating opportunity: ' + error.message, 'danger');
        this.loadingOpportunities = false;
      }
    });
  }

  async deleteOpportunity(opportunity: any) {
    const alert = await this.alertController.create({
      header: 'Confirm Delete',
      message: `Are you sure you want to delete "${opportunity.title}"?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.performDelete(opportunity.id);
          }
        }
      ]
    });
    
    await alert.present();
  }

  private performDelete(id: number) {
    this.volunteerService.deleteVolunteerOpportunity(id).subscribe({
      next: (response: any) => {
        this.showToast('Opportunity deleted successfully!', 'success');
        this.loadVolunteerOpportunities();
      },
      error: (error: any) => {
        console.error('Error deleting opportunity:', error);
        this.showToast('Error deleting opportunity: ' + error.message, 'danger');
      }
    });
  }

  // Form handling methods
  showAddForm() {
    this.editingOpportunity = null;
    this.resetForm();
    this.showOpportunityForm = true;
  }

  showEditForm(opportunity: any) {
    this.editingOpportunity = opportunity;
    this.newOpportunity = { ...opportunity };
    
    if (Array.isArray(this.newOpportunity.skills_required)) {
      this.newOpportunity.skills_required = this.newOpportunity.skills_required.join(', ');
    }
    
    this.showOpportunityForm = true;
  }

  cancelForm() {
    this.resetForm();
    this.showOpportunityForm = false;
  }

  resetForm() {
    this.newOpportunity = {
      title: '',
      description: '',
      location: '',
      skills_required: '',
      status: 'active',
      start_date: '',
      end_date: '',
      organization: '',
      contact_email: '',
      contact_phone: '',
      volunteers_needed: 1
    };
    this.editingOpportunity = null;
  }

  submitForm() {
    if (!this.newOpportunity.title || !this.newOpportunity.description) {
      this.showToast('Please fill in required fields', 'warning');
      return;
    }

    if (this.editingOpportunity) {
      this.updateOpportunity();
    } else {
      this.addOpportunity();
    }
  }

  // Helper methods
  private async showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }

  getRemainingSpots(opportunity: any): number {
    return opportunity.volunteers_needed - (opportunity.volunteers_registered || 0);
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'Not specified';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid date';
    }
  }

  // Existing methods
  checkDarkMode() {
    if (isPlatformBrowser(this.platformId)) {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
      this.isDarkMode = prefersDark.matches;
      this.updateDarkModeClass();
      
      this.darkModeListener = (mediaQuery: MediaQueryListEvent) => {
        this.isDarkMode = mediaQuery.matches;
        this.updateDarkModeClass();
      };
      
      prefersDark.addEventListener('change', this.darkModeListener);
    }
  }

  updateDarkModeClass() {
    if (this.isDarkMode) {
      this.renderer.addClass(document.body, 'dark');
    } else {
      this.renderer.removeClass(document.body, 'dark');
    }
  }

  copyToClipboard() {
    const text = this.referralLink;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        this.showToast('Referral link copied!', 'success');
      }).catch(() => {
        this.fallbackCopy(text);
      });
    } else {
      this.fallbackCopy(text);
    }
  }

  private fallbackCopy(text: string) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      this.showToast('Referral link copied!', 'success');
    } catch (e) {
      this.showToast('Failed to copy link', 'danger');
    }
    document.body.removeChild(ta);
  }

  async shareLink() {
    if ((navigator as any).share) {
      try {
        await (navigator as any).share({
          title: 'Referral link',
          text: 'Join via my referral link',
          url: this.referralLink
        });
      } catch (err) {
        console.log('Share canceled or failed', err);
      }
    } else {
      this.copyToClipboard();
    }
  }

  viewAllReferred() {
    console.log('View all referred');
    // Implement view all functionality here
  }

  refreshOpportunities() {
    this.loadVolunteerOpportunities();
  }

private checkUserAccess(): boolean {
  const userType = this.authService.getCurrentUserType();
  
  // Allow general and individual users
  if (userType === 'general' || userType === 'individual') {
    return true;
  }
  
  // Restrict non-volunteer users
  if (userType !== 'volunteer') {
    this.showAccessRestrictedAlert();
    return false;
  }
  
  return true;
}

private async showAccessRestrictedAlert() {
  const alert = await this.alertController.create({
    header: 'Access Restricted',
    message: 'Only Volunteer users can access Volunteer features. Please register as a Volunteer user to access this section.',
    buttons: [
      {
        text: 'Cancel',
        role: 'cancel'
      },
      {
        text: 'Register Now',
        handler: () => {
          this.router.navigate(['/register'], {
            state: { preSelectedUserType: 'volunteer' }
          });
        }
      }
    ]
  });
  await alert.present();
}

}