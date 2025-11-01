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
  IonLabel 
} from '@ionic/angular/standalone';
import { Router, RouterModule } from '@angular/router'; // ✅ ADD THIS IMPORT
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
  helpCircleOutline,
  checkmarkCircleOutline,
  cardOutline,
  trendingUpOutline,
  checkmarkCircle, arrowForwardOutline } from 'ionicons/icons';
import { AuthService } from '../../services/auth.service';
import { BusinessDataService, Product, Service } from 'src/app/services/business.data.service';

export interface Business {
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
  verified_at: string;
  photo: string | null;
  subscription_status: string;
  subscription_expires_at: string | null;
  job_posting_limit: number;
  created_at: string;
  updated_at: string;
  verified_by: number;
  rejection_reason: string | null;
  status: string;
  user: any;
  category: any;
  products: Product[];
  services: Service[];
}

@Component({
  selector: 'app-total-business',
  templateUrl: './total-business.page.html',
  styleUrls: ['./total-business.page.scss'],
  standalone: true,
  imports: [
    IonLabel, 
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
    IonCardSubtitle,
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
    IonToast
  ]
})
export class TotalBusinessPage implements OnInit {
  businesses: Business[] = [];
  selectedBusiness: Business | null = null;
  
  loading = true;
  error: string | null = null;
  activeSegment: 'products' | 'services' = 'products';

  showToast = false;
  toastMessage = '';
  toastColor = 'success';

  constructor(
    private businessDataService: BusinessDataService,
    private authService: AuthService,
    private router: Router // ✅ ADD ROUTER INJECTION
  ) {
    addIcons({refreshOutline,warningOutline,businessOutline,bagOutline,constructOutline,cashOutline,mailOutline,callOutline,globeOutline,calendarOutline,arrowForwardOutline,helpCircleOutline,checkmarkCircleOutline,cardOutline,trendingUpOutline,checkmarkCircle});
  }

  ngOnInit() {
    this.loadBusinesses();
  }

  async loadBusinesses() {
    this.loading = true;
    this.error = null;
    
    try {
      await this.loadBusinessesData();
      this.loading = false;
      this.showToastMessage(`Loaded ${this.businesses.length} businesses`, 'success');
      
    } catch (error: any) {
      this.error = error.message;
      this.loading = false;
      console.error('❌ Failed to load businesses:', error);
      this.showToastMessage(error.message, 'danger');
    }
  }

  private async loadBusinessesData(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.businessDataService.getAllBusinesses().subscribe({
        next: (businesses) => {
          this.businesses = businesses;
          console.log(`✅ Loaded ${businesses.length} businesses`);
          resolve();
        },
        error: (error) => {
          reject(new Error(this.getFriendlyErrorMessage(error, 'businesses')));
        }
      });
    });
  }

  // ✅ FIXED: Update selectBusiness method to navigate


  // New helper methods for stats
  getTotalProducts(): number {
    return this.businesses.reduce((total, business) => total + (business.products?.length || 0), 0);
  }

  getTotalServices(): number {
    return this.businesses.reduce((total, business) => total + (business.services?.length || 0), 0);
  }

  getActiveBusinesses(): number {
    return this.businesses.filter(business => business.status === 'active').length;
  }

  formatPhoneNumber(phone: string): string {
    if (!phone) return 'N/A';
    // Format phone number for better display
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
    }
    return phone;
  }

  getVerificationStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved': return 'approved';
      case 'pending': return 'pending';
      case 'rejected': return 'rejected';
      default: return 'pending';
    }
  }

  getSubscriptionStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'active': return 'active';
      case 'trial': return 'trial';
      case 'expired': return 'rejected';
      default: return 'pending';
    }
  }

  getBusinessAge(business: Business): string {
    if (!business.created_at) return 'N/A';
    
    try {
      const created = new Date(business.created_at);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - created.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 30) return `${diffDays}d`;
      if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo`;
      return `${Math.floor(diffDays / 365)}y`;
    } catch (error) {
      return 'N/A';
    }
  }

  backToBusinessList() {
    this.selectedBusiness = null;
    this.activeSegment = 'products';
  }

  private getFriendlyErrorMessage(error: any, dataType: string): string {
    if (error.message?.includes('Network error') || error.status === 0) {
      return `Unable to fetch ${dataType}. Please check your internet connection.`;
    } else if (error.message?.includes('CORS')) {
      return `Server connection error. Please try again later.`;
    } else if (error.message?.includes('Authentication')) {
      return 'Your session has expired. Please login again.';
    } else if (error.message?.includes('not found')) {
      return `No ${dataType} found.`;
    } else {
      return error.message || `Failed to load ${dataType}. Please try again.`;
    }
  }

  segmentChanged(event: any) {
    this.activeSegment = event.detail.value;
  }

  retryLoad() {
    if (this.selectedBusiness) {
      this.loadBusinesses();
      this.selectedBusiness = null;
    } else {
      this.loadBusinesses();
    }
  }

  formatPrice(price: string): string {
    const amount = parseFloat(price);
    return isNaN(amount) ? '₹0.00' : `₹${amount.toFixed(2)}`;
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

  getStatusBadgeColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'active': return 'success';
      case 'inactive': return 'warning';
      case 'pending': return 'secondary';
      default: return 'medium';
    }
  }

  getVerificationBadgeColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'danger';
      default: return 'medium';
    }
  }

  getSubscriptionBadgeColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'active': return 'success';
      case 'trial': return 'primary';
      case 'expired': return 'danger';
      default: return 'medium';
    }
  }

  calculateTotalValue(business: Business): string {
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
    
    return this.formatPrice(total.toString());
  }

  showToastMessage(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    this.toastMessage = message;
    this.toastColor = color;
    this.showToast = true;
  }

  // In total-business.page.ts - selectBusiness method
selectBusiness(business: Business) {
  console.log('🔄 Navigating to business details:', {
    id: business.id,
    name: business.business_name,
    route: `/total-business-data/${business.id}`
  });
  this.router.navigate(['/total-business-data', business.id]);
}
}