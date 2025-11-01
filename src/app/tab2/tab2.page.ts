import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonButtons, IonButton, IonContent, IonCard, IonCardContent, IonIcon, IonTitle, IonSpinner, AlertController, IonBackButton } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  arrowBackOutline, refreshOutline, warningOutline, businessOutline, 
  chatbubbleEllipsesOutline, peopleOutline, documentTextOutline,
  callOutline, mailOutline, globeOutline, calendarOutline,
  personOutline, locationOutline, eyeOutline, searchOutline, closeCircle, checkmarkCircleOutline, analyticsOutline, pricetagsOutline, chatbubbleOutline, addCircleOutline, constructOutline, bagOutline, cashOutline } from 'ionicons/icons';
import { BusinessService } from '../services/business.service';
import { AuthService } from '../services/auth.service';
import { BusinessDataService, Business } from '../services/business.data.service';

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
  selector: 'app-tab2',
  templateUrl: './tab2.page.html',
  styleUrls: ['./tab2.page.scss'],
  standalone: true,
  imports: [IonBackButton, 
    IonHeader, IonToolbar, IonButtons, IonButton, IonContent, 
    IonCard, IonCardContent, IonIcon, IonTitle, IonSpinner,
    CommonModule, RouterModule, FormsModule
  ]
})
export class Tab2Page implements OnInit {
  businesses: Business[] = [];
  recentLeads: Lead[] = [];
  loading = true;
  error: string | null = null;
  leadsCount: number = 0;
  selectedBusiness: Business | null = null;
  searchQuery: string = '';
  filteredBusinesses: Business[] = [];
  
  // For displaying other businesses
  otherBusinesses: Business[] = [];
  
  // Simplified: Only track if user has businesses
  currentUserId: number | null = null;
  userHasBusinesses: boolean = false;

  constructor(
    private businessService: BusinessService,
    private businessDataService: BusinessDataService,
    private authService: AuthService,
    private router: Router,
    private alertController: AlertController
  ) {
    addIcons({refreshOutline,warningOutline,bagOutline,constructOutline,cashOutline,callOutline,mailOutline,globeOutline,locationOutline,businessOutline,personOutline,checkmarkCircleOutline,searchOutline,closeCircle,analyticsOutline,pricetagsOutline,chatbubbleOutline,peopleOutline,eyeOutline,addCircleOutline,arrowBackOutline,chatbubbleEllipsesOutline,documentTextOutline,calendarOutline});
  }

  ngOnInit() {
    if (!this.checkUserAccess()) {
      return;
    }
    console.log('🚀 Tab2Page initialized');
    this.loadBusinessData();
  }

  // ✅ SIMPLIFIED: Main business data loading
  loadBusinessData() {
    this.loading = true;
    this.error = null;
    
    console.log('🔄 Loading business data...');

    // Get current user ID
    this.currentUserId = this.getCurrentUserId();
    console.log('👤 Current User ID:', this.currentUserId);

    // Load all businesses using BusinessDataService (same as total-business page)
    this.loadAllBusinesses();
  }

  // ✅ Load all businesses using BusinessDataService
  loadAllBusinesses() {
    console.log('🏢 Loading ALL businesses from BusinessDataService...');
    
    this.businessDataService.getAllBusinesses().subscribe({
      next: (businesses: Business[]) => {
        console.log('✅ All Businesses Response:', businesses);
        
        this.businesses = businesses;
        this.filteredBusinesses = [...businesses];
        
        // Check if current user has any businesses
        this.checkUserBusinesses(businesses);
        
        // Set up other businesses (2nd and 3rd)
        this.setupOtherBusinesses(businesses);
        
        this.finalizeBusinessLoading();
      },
      error: (err: Error) => {
        console.error('❌ Error loading businesses:', err);
        this.handleBusinessError(err);
      }
    });
  }

  // ✅ Setup other businesses (2nd and 3rd)
  setupOtherBusinesses(businesses: Business[]) {
    if (businesses.length <= 1) {
      this.otherBusinesses = [];
      return;
    }
    
    // Get businesses 2 and 3 (index 1 and 2)
    this.otherBusinesses = businesses.slice(1, 3);
    console.log('📊 Other businesses (2nd & 3rd):', this.otherBusinesses);
    
    // Convert other businesses to lead format for display
    this.convertBusinessesToLeads();
  }

  // ✅ Convert other businesses to lead format for display
  convertBusinessesToLeads() {
    this.recentLeads = this.otherBusinesses.map((business, index) => {
      return {
        id: index + 1000, // Use high IDs to avoid conflicts with real leads
        visitor_name: business.business_name,
        visitor_email: business.contact_email,
        visitor_phone: business.contact_phone,
        visitor_location: this.getBusinessLocation(business),
        message: `Explore ${business.business_type} business opportunities`,
        status: 'active',
        created_at: business.created_at,
        updated_at: business.updated_at,
        business_id: business.id
      };
    });
    
    this.leadsCount = this.recentLeads.length;
    console.log(`✅ Converted ${this.leadsCount} businesses to leads format`);
  }

  // ✅ Check if user has businesses
  checkUserBusinesses(businesses: Business[]) {
    if (this.currentUserId && businesses.length > 0) {
      const userBusinesses = businesses.filter(business => business.user_id === this.currentUserId);
      this.userHasBusinesses = userBusinesses.length > 0;
      
      if (this.userHasBusinesses) {
        // Use the first business as selected business
        this.selectedBusiness = userBusinesses[0];
        console.log('✅ User has businesses:', userBusinesses.length);
        console.log('✅ Selected business:', this.selectedBusiness?.business_name);
      } else {
        // If user has no businesses, use the first available business
        this.selectedBusiness = businesses[0];
        console.log('ℹ️ User has no businesses, using first available business');
      }
    } else {
      this.userHasBusinesses = false;
      if (businesses.length > 0) {
        this.selectedBusiness = businesses[0];
      }
      console.log('ℹ️ No businesses found or no user ID');
    }
  }

  // ✅ Finalize business loading
  finalizeBusinessLoading() {
    console.log('🎯 Final business counts:', {
      total: this.businesses.length,
      filtered: this.filteredBusinesses.length,
      currentUserId: this.currentUserId,
      userHasBusinesses: this.userHasBusinesses,
      otherBusinesses: this.otherBusinesses.length,
      recentLeads: this.recentLeads.length
    });

    this.loading = false;
  }

  // ✅ Handle business loading errors
  handleBusinessError(err: Error) {
    console.error('❌ Error fetching businesses:', err);
    this.error = err.message || 'Failed to load business data. Please try again.';
    this.loading = false;
    this.businesses = [];
    this.filteredBusinesses = [];
    this.otherBusinesses = [];
    this.recentLeads = [];
  }

  // ✅ Get current user ID
  getCurrentUserId(): number | null {
    // Method 1: AuthService
    const currentUser = this.authService.getCurrentUser();
    if (currentUser && currentUser.id) {
      console.log('✅ User ID from AuthService:', currentUser.id);
      return currentUser.id;
    }

    // Method 2: localStorage userData
    const userData = localStorage.getItem('userData');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        const userId = user.id || user.user_id;
        console.log('✅ User ID from localStorage:', userId);
        return userId;
      } catch (e) {
        console.error('Error parsing user data for ID:', e);
      }
    }

    console.warn('⚠️ Could not determine current user ID');
    return null;
  }

  // Navigation methods
  navigateToBusinessData() {
    if (this.userHasBusinesses && this.filteredBusinesses.length > 0) {
      this.showAlert('Business Management', 'Business management feature coming soon!');
    } else {
      this.router.navigate(['/business-register']);
    }
  }

  navigateToTotalBusiness() {
    this.router.navigate(['/total-business']);
  }

  // Search functionality
  filterBusinesses() {
    if (!this.searchQuery.trim()) {
      this.filteredBusinesses = [...this.businesses];
      return;
    }

    const query = this.searchQuery.toLowerCase().trim();
    this.filteredBusinesses = this.businesses.filter(business =>
      business.business_name.toLowerCase().includes(query) ||
      business.business_type.toLowerCase().includes(query) ||
      business.description.toLowerCase().includes(query) ||
      (business.user?.city && business.user.city.toLowerCase().includes(query)) ||
      (business.user?.state && business.user.state.toLowerCase().includes(query)) ||
      (business.category?.name && business.category.name.toLowerCase().includes(query))
    );
  }

  clearSearch() {
    this.searchQuery = '';
    this.filteredBusinesses = [...this.businesses];
  }

  // Business management methods
  getCurrentBusiness(): Business {
    // Return selected business or default
    if (this.selectedBusiness) {
      return this.selectedBusiness;
    }
    return this.getDefaultBusiness();
  }

  getDefaultBusiness(): Business {
    return {
      id: 0,
      user_id: 0,
      business_name: 'No Business Available',
      business_type: '',
      category_id: 0,
      contact_email: '',
      contact_phone: '',
      description: '',
      status: '',
      verification_status: '',
      subscription_status: '',
      created_at: '',
      updated_at: '',
      website: '',
      verified_at: '',
      photo: null,
      subscription_expires_at: null,
      job_posting_limit: 0,
      verified_by: 0,
      rejection_reason: null,
      user: null,
      category: null,
      products: [],
      services: []
    };
  }

  getBusinessStats() {
    const business = this.getCurrentBusiness();
    return {
      productsCount: business.products?.length || 0,
      servicesCount: business.services?.length || 0,
      contactInfo: {
        phone: business.contact_phone,
        email: business.contact_email,
        website: business.website
      },
      verification: business.verification_status,
      subscription: business.subscription_status
    };
  }

  // UI interaction methods
  viewAllLeads() {
    console.log('📋 View all leads clicked');
    // Navigate to total business page to see all businesses
    this.router.navigate(['/total-business']);
  }

  contactBusiness() {
    const business = this.getCurrentBusiness();
    const stats = this.getBusinessStats();
    this.showAlert(
      `Contact ${business.business_name}`,
      `📞 Phone: ${stats.contactInfo.phone}\n📧 Email: ${stats.contactInfo.email}${stats.contactInfo.website ? `\n🌐 Website: ${stats.contactInfo.website}` : ''}`
    );
  }

  retryLoad() {
    console.log('🔄 Retrying load...');
    this.error = null;
    this.loadBusinessData();
  }

  viewBusinessDetails(business: Business) {
    console.log('🏢 View business details:', business);
    
    this.showAlert(
      business.business_name,
      `Type: ${business.business_type}\n\n` +
      `Description: ${business.description || 'No description available'}\n\n` +
      `Contact: ${business.contact_phone} | ${business.contact_email}\n\n` +
      `Location: ${this.getBusinessLocation(business)}\n\n` +
      `Status: ${business.verification_status} | ${business.subscription_status}`
    );
  }

  getBusinessImage(business: Business): string {
    return business.photo || 'assets/missing-image.jpeg';
  }

  getBusinessLocation(business: Business): string {
    if (business.user) {
      return `${business.user.city || ''}, ${business.user.state || ''}`.trim();
    }
    return 'Location not available';
  }

  getDaysSinceCreated(): string {
    const business = this.getCurrentBusiness();
    if (!business.created_at) return 'N/A';
    
    const created = new Date(business.created_at);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - created.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return `${diffDays} days ago`;
  }

  getStatusBadgeClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'new': return 'status-new';
      case 'active': return 'status-contacted';
      case 'pending': return 'status-converted';
      default: return 'status-default';
    }
  }

  viewLeadDetail(lead: Lead) {
    console.log('🔍 View lead detail:', lead);
    
    // Find the corresponding business
    const business = this.otherBusinesses.find(b => b.id === lead.business_id) || 
                    this.businesses.find(b => b.id === lead.business_id);
    
    if (business) {
      this.showAlert(
        `Business: ${business.business_name}`,
        `Type: ${business.business_type}\n\n` +
        `Description: ${business.description || 'No description available'}\n\n` +
        `Contact: ${business.contact_phone} | ${business.contact_email}\n\n` +
        `Location: ${this.getBusinessLocation(business)}\n\n` +
        `Status: ${business.verification_status} | ${business.subscription_status}`
      );
    } else {
      this.showAlert(
        `Lead: ${lead.visitor_name}`,
        `Status: ${lead.status}\n\n` +
        `Location: ${lead.visitor_location}\n\n` +
        `Message: ${lead.message}\n\n` +
        `Contact: ${lead.visitor_phone || 'N/A'} | ${lead.visitor_email || 'N/A'}`
      );
    }
  }

  // Helper method to show alerts
  private showAlert(title: string, message: string) {
    const alert = this.alertController.create({
      header: title,
      message: message,
      buttons: ['OK']
    });
    alert.then(alert => alert.present());
  }

  private checkUserAccess(): boolean {
    const userType = this.authService.getCurrentUserType();
    
    // Allow general and individual users
    if (userType === 'general' || userType === 'individual') {
      return true;
    }
    
    // Restrict non-business users
    if (userType !== 'business') {
      this.showAccessRestrictedAlert();
      return false;
    }
    
    return true;
  }

  private async showAccessRestrictedAlert() {
    const alert = await this.alertController.create({
      header: 'Access Restricted',
      message: 'Only Business users can access Business features. Please register as a Business user to access this section.',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Register Now',
          handler: () => {
            this.router.navigate(['/register'], {
              state: { preSelectedUserType: 'business' }
            });
          }
        }
      ]
    });
    await alert.present();
  }


  // Add these methods to your Tab2Page class

// Helper method to get business type from business ID
getBusinessTypeFromId(businessId: number): string {
  const business = this.businesses.find(b => b.id === businessId);
  return business?.business_type || 'General';
}

// Helper method to format date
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

// Method to navigate to business details
navigateToBusinessDetails(businessId: number) {
  console.log('🔄 Navigating to business details:', businessId);
  this.router.navigate(['/business-data', businessId]);
}

// Method to handle business card click
selectBusiness(business: Business) {
  console.log('🏢 Business selected:', business.business_name);
  this.navigateToBusinessDetails(business.id);
}

// Method to handle lead/business click in the list
selectLeadBusiness(lead: Lead) {
  console.log('🏢 Lead business selected:', lead.visitor_name);
  this.navigateToBusinessDetails(lead.business_id);
}
}