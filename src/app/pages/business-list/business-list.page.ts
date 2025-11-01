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
  IonBadge,
  IonButton,
  IonButtons,
  IonBackButton,
  IonToast,
  IonLoading,
  IonAlert,
  AlertController,
  LoadingController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  businessOutline, 
  bagOutline, 
  constructOutline, 
  cashOutline, 
  calendarOutline,
  arrowBackOutline,
  refreshOutline,
  warningOutline,
  addCircleOutline,
  checkmarkCircleOutline,
  timeOutline,
  closeCircleOutline, 
  createOutline, 
  trashOutline, 
  mailOutline, 
  callOutline, 
  globeOutline, 
  arrowForwardOutline,
  ellipseOutline
} from 'ionicons/icons';
import { BusinessMixService, Business } from '../../services/business-mix.service';
import { AuthService } from '../../services/auth.service';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-business-list',
  templateUrl: './business-list.page.html',
  styleUrls: ['./business-list.page.scss'],
  standalone: true,
  imports: [
    RouterModule,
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
    IonBadge,
    IonButton,
    IonButtons,
    IonBackButton,
    IonToast,
    IonLoading,
    IonAlert
  ]
})
export class BusinessListPage implements OnInit {
  businesses: Business[] = [];
  loading = true;
  error: string | null = null;
  toastMessage: string = '';
  showToast: boolean = false;
  toastColor: string = 'success';
  isDeleting: boolean = false;

  constructor(
    private businessMixService: BusinessMixService,
    private authService: AuthService,
    private router: Router,
    private alertController: AlertController,
    private loadingController: LoadingController
  ) {
    addIcons({
      refreshOutline, addCircleOutline, warningOutline, businessOutline, 
      createOutline, trashOutline, bagOutline, constructOutline, 
      cashOutline, mailOutline, callOutline, globeOutline, 
      calendarOutline, arrowForwardOutline, arrowBackOutline, 
      checkmarkCircleOutline, timeOutline, closeCircleOutline,
      ellipseOutline
    });
  }

  ngOnInit() {
    this.checkAuthentication();
    this.loadBusinesses();
  }

  // ✅ Ionic lifecycle hook for page refresh
  ionViewWillEnter() {
    console.log('🔄 Business List Page - Refreshing data...');
    this.loadBusinesses();
  }

  checkAuthentication() {
    if (!this.authService.isLoggedIn()) {
      this.error = 'Please login to view your businesses';
      this.loading = false;
      return;
    }
  }

  retryLoad() {
    this.loadBusinesses();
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

  getVerificationStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'success';
      case 'pending':
        return 'warning';
      case 'rejected':
        return 'danger';
      default:
        return 'medium';
    }
  }

  getVerificationStatusIcon(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'checkmark-circle-outline';
      case 'pending':
        return 'time-outline';
      case 'rejected':
        return 'close-circle-outline';
      default:
        return 'help-circle-outline';
    }
  }

  getTotalProducts(business: Business): number {
    return business.products?.length || 0;
  }

  getTotalServices(business: Business): number {
    return business.services?.length || 0;
  }

  getTotalRevenue(business: Business): number {
    const productsRevenue = (business.products || []).reduce((sum: number, product: any) => 
      sum + parseFloat(product.cost || '0'), 0
    );
    const servicesRevenue = (business.services || []).reduce((sum: number, service: any) => 
      sum + parseFloat(service.cost || '0'), 0
    );
    return productsRevenue + servicesRevenue;
  }

  // Helper methods for template calculations
  getTotalProductsCount(): number {
    return this.businesses.reduce((total: number, business: Business) => 
      total + (business.products?.length || 0), 0
    );
  }

  getTotalServicesCount(): number {
    return this.businesses.reduce((total: number, business: Business) => 
      total + (business.services?.length || 0), 0
    );
  }

  // ✅ UPDATED: Better toast handling
  async showToastMessage(message: string, color: string = 'success') {
    this.toastMessage = message;
    this.toastColor = color;
    this.showToast = true;
    
    // Auto hide after 3 seconds
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }

  // ✅ UPDATED: Load businesses with better error handling
  loadBusinesses() {
    this.loading = true;
    this.error = null;

    console.log('🔄 Loading businesses via POST...');

    this.businessMixService.getMyBusinesses().subscribe({
      next: (response: any) => {
        console.log('✅ Full POST API Response:', response);
        
        if (response.data && response.data.businesses) {
          this.businesses = response.data.businesses;
          
          // Debug each business to verify IDs
          this.businesses.forEach((business: any, index: number) => {
            console.log(`✅ Business ${index} - ID: ${business.id}, Name: ${business.business_name}`);
          });
          
          if (this.businesses.length > 0) {
            const firstBusiness = this.businesses[0];
            console.log(`💡 Sample navigation: /business-details/${firstBusiness.id}`);
          }
        } else {
          console.log('❌ Unexpected response structure:', response);
        }
        
        this.loading = false;
        console.log(`✅ Loaded ${this.businesses.length} businesses via POST`);
      },
      error: (error: any) => {
        this.error = error.message;
        this.loading = false;
        console.error('❌ Failed to load businesses via POST:', error);
      }
    });
  }


  // ✅ IMPROVED: Confirm and execute delete with better error handling and UI update
  private async confirmDeleteBusiness(business: Business): Promise<void> {
    const loading = await this.loadingController.create({
      message: 'Deleting Business...',
      spinner: 'crescent',
      duration: 15000,
      cssClass: 'delete-loading'
    });

    await loading.present();

    try {
      // Execute delete API call
      await this.businessMixService.deleteBusiness(business.id!).toPromise();
      
      await loading.dismiss();
      
      // ✅ CRITICAL: Remove the business from the local array immediately
      this.businesses = this.businesses.filter(b => b.id !== business.id);
      
      // ✅ SUCCESS: Show success message
      this.showToastMessage(`"${business.business_name}" deleted successfully!`, 'success');
      
      console.log(`✅ Business ${business.id} deleted and removed from UI`);
      
    } catch (error: any) {
      await loading.dismiss();
      
      // ✅ ERROR: Show detailed error message
      let errorMessage = 'Failed to delete business';
      
      if (error.message?.includes('Network error')) {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (error.message?.includes('Authentication')) {
        errorMessage = 'Authentication failed. Please login again.';
      } else if (error.message?.includes('not found')) {
        errorMessage = 'Business not found. It may have been already deleted.';
        // If business not found, remove it from local array anyway
        this.businesses = this.businesses.filter(b => b.id !== business.id);
      } else {
        errorMessage = error.message || 'Unknown error occurred';
      }
      
      this.showToastMessage(errorMessage, 'danger');
      console.error('❌ Delete business error:', error);
    }
  }

  // ✅ UPDATED: View business details
  viewBusinessDetails(business: Business) {
    console.log('🔍 Viewing business details for:', business);
    
    if (business.id && business.id > 0) {
      console.log('✅ Valid ID found, navigating to /business-data/' + business.id);
      
      this.router.navigate(['/business-data', business.id], {
        queryParams: { refresh: new Date().getTime() }
      });
    } else {
      console.error('❌ Invalid business ID:', business.id);
      this.showToastMessage('Invalid business ID', 'danger');
    }
  }

  // ✅ UPDATED: Edit business
  async editBusiness(event: Event, business: Business) {
    event.stopPropagation();
    console.log('Edit business:', business);
    
    if (business.id && business.id > 0) {
      console.log('✅ Navigating to edit business:', business.id);
      
      this.router.navigate(['/business-edit', business.id], {
        queryParams: { refresh: new Date().getTime() }
      });
    } else {
      console.error('❌ Invalid business ID for editing:', business.id);
      this.showToastMessage('Cannot edit business: Invalid ID', 'danger');
    }
  }

  // ✅ ADD: Manual refresh method
  refreshBusinesses() {
    console.log('🔄 Manual refresh triggered');
    this.loadBusinesses();
    this.showToastMessage('Business list refreshed!', 'primary');
  }

  // ✅ ADD: Create new business
  createNewBusiness() {
    console.log('➕ Creating new business');
    this.router.navigate(['/business-register'], {
      queryParams: { refresh: new Date().getTime() }
    });
  }












  async deleteBusiness(event: Event, business: Business) {
  event.stopPropagation();
  
  if (!business.id || business.id <= 0) {
    this.showToastMessage('Cannot delete business: Invalid ID', 'danger');
    return;
  }

  // Show confirmation popup
  const alert = await this.alertController.create({
    header: 'Confirm Delete',
    message: `Are you sure you want to delete "<strong>${business.business_name}</strong>"?<br><br>
             <small class="text-muted">This action cannot be undone. All associated products and services will be permanently deleted.</small>`,
    buttons: [
      {
        text: 'Cancel',
        role: 'cancel',
        cssClass: 'cancel-button',
        handler: () => {
          console.log('Delete cancelled');
        }
      },
      {
        text: 'Delete',
        role: 'destructive',
        cssClass: 'delete-button',
        handler: () => {
          this.confirmDeleteBusiness(business);
          return true; // ✅ Ensures alert closes
        }
      }
    ],
    cssClass: 'delete-confirm-alert'
  });

  await alert.present();
}

}

// Add these interfaces locally for type safety
interface Product {
  id: number;
  business_id: number;
  name: string;
  description: string;
  cost: string;
  image_path: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

interface Service {
  id: number;
  business_id: number;
  name: string;
  description: string;
  cost: string;
  image_path: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}