import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonBackButton,
  IonContent,
  IonList,
  IonItem,
  IonIcon,
  IonSpinner,
  IonLabel,
  IonNote,
  IonBadge,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonChip,
  NavController,
  LoadingController,
  ToastController,
  AlertController,
  RefresherCustomEvent
} from '@ionic/angular/standalone';
import { Router, RouterModule } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  arrowBack,
  businessOutline,
  callOutline,
  mailOutline,
  globeOutline,
  createOutline,
  trashOutline,
  addOutline,
  refreshOutline,
  bugOutline,
  informationCircleOutline,
  pricetagOutline,
  listOutline,
  calendarOutline,
  checkmarkCircleOutline,
  timeOutline,
  closeCircleOutline,
  eyeOutline,
  storefrontOutline,
  warningOutline
} from 'ionicons/icons';
import { ActiveBusinessService, Business } from '../../services/active-business.service';

@Component({
  selector: 'app-active-business',
  templateUrl: './active-business.page.html',
  styleUrls: ['./active-business.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonBackButton,
    IonContent,
    IonList,
    IonItem,
    IonIcon,
    IonSpinner,
    IonLabel,
    IonNote,
    IonBadge,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonChip,
    RouterModule
  ]
})
export class ActiveBusinessPage implements OnInit {
  businesses: Business[] = [];
  isLoading: boolean = true;
  isRefreshing: boolean = false;
  hasApiError: boolean = false;

  constructor(
    private navCtrl: NavController,
    private businessService: ActiveBusinessService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
    private router:Router
  ) {
    addIcons({
      arrowBack,
      businessOutline,
      callOutline,
      mailOutline,
      globeOutline,
      createOutline,
      trashOutline,
      addOutline,
      refreshOutline,
      bugOutline,
      informationCircleOutline,
      pricetagOutline,
      listOutline,
      calendarOutline,
      checkmarkCircleOutline,
      timeOutline,
      closeCircleOutline,
      eyeOutline,
      storefrontOutline,
      warningOutline
    });
  }

  ngOnInit() {
    this.loadBusinesses();
  }

  // In ActiveBusinessPage - add login method
async loginWithRealCredentials() {
  const alert = await this.alertCtrl.create({
    header: 'Login with Real Account',
    message: 'Mock tokens cannot access real API. Please login with real credentials.',
    inputs: [
      {
        name: 'email',
        type: 'email',
        placeholder: 'Your email'
      },
      {
        name: 'password',
        type: 'password',
        placeholder: 'Your password'
      }
    ],
    buttons: [
      {
        text: 'Cancel',
        role: 'cancel'
      },
      {
        text: 'Login',
        handler: (data) => {
          if (data.email && data.password) {
            this.performRealLogin(data);
          }
          return false;
        }
      }
    ]
  });

  await alert.present();
}

private async performRealLogin(credentials: { email: string, password: string }) {
  const loading = await this.loadingCtrl.create({
    message: 'Logging in...',
    spinner: 'crescent'
  });
  await loading.present();

  try {
    // You need to import AuthService for this
    // const authService = inject(AuthService);
    // const result = await authService.login(credentials).toPromise();
    
    // For now, just clear mock token
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    
    await loading.dismiss();
    this.showToast('Please login with real credentials to access API', 'warning');
    this.router.navigate(['/login']);
    
  } catch (error: any) {
    await loading.dismiss();
    this.showToast('Login failed: ' + error.message, 'danger');
  }
}




// Add this method to your ActiveBusinessPage to clear mock tokens
async clearMockTokenAndLogin() {
  const alert = await this.alertCtrl.create({
    header: 'Authentication Required',
    message: 'You are currently using demo mode. To access real business data, please login with real credentials.',
    buttons: [
      {
        text: 'Cancel',
        role: 'cancel'
      },
      {
        text: 'Login Now',
        handler: () => {
          this.forceRealLogin();
        }
      }
    ]
  });
  await alert.present();
}

private forceRealLogin() {
  // Clear all authentication data
  localStorage.removeItem('authToken');
  localStorage.removeItem('userData');
  localStorage.removeItem('auth_token');
  localStorage.removeItem('token');
  localStorage.removeItem('userToken');
  
  console.log('🧹 Cleared all mock tokens and authentication data');
  
  // Navigate to login page
  this.router.navigate(['/login'], { 
    replaceUrl: true,
    queryParams: { returnUrl: '/active-business' }
  });
}
  async createNewBusiness() {
    if (this.hasApiError) {
      this.showToast('Cannot create business while API connection is unavailable', 'danger');
      return;
    }

    console.log('➕ Creating new business');
    
    const alert = await this.alertCtrl.create({
      header: 'Create New Business',
      inputs: [
        {
          name: 'business_name',
          type: 'text',
          placeholder: 'Business Name *',
          attributes: {
            required: true
          }
        },
        {
          name: 'business_type',
          type: 'text',
          placeholder: 'Business Type *',
          value: 'product',
          attributes: {
            required: true
          }
        },
        {
          name: 'category_id',
          type: 'number',
          placeholder: 'Category ID *',
          value: '1',
          attributes: {
            required: true
          }
        },
        {
          name: 'description',
          type: 'textarea',
          placeholder: 'Business Description',
          value: 'NA'
        },
        {
          name: 'contact_phone',
          type: 'tel',
          placeholder: 'Contact Phone *',
          value: '1234567890',
          attributes: {
            required: true
          }
        },
        {
          name: 'contact_email',
          type: 'email',
          placeholder: 'Contact Email *',
          value: 'test@example.com',
          attributes: {
            required: true
          }
        },
        {
          name: 'website',
          type: 'url',
          placeholder: 'Website URL',
          value: 'https://example.com'
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Create',
          handler: (data) => {
            if (this.validateBusinessData(data)) {
              this.confirmCreateBusiness(data);
            }
            return false; // Keep alert open if validation fails
          }
        }
      ]
    });

    await alert.present();
  }

  private validateBusinessData(data: any): boolean {
    if (!data.business_name?.trim()) {
      this.showToast('Business name is required', 'warning');
      return false;
    }
    if (!data.business_type?.trim()) {
      this.showToast('Business type is required', 'warning');
      return false;
    }
    if (!data.category_id) {
      this.showToast('Category ID is required', 'warning');
      return false;
    }
    if (!data.contact_phone?.trim()) {
      this.showToast('Contact phone is required', 'warning');
      return false;
    }
    if (!data.contact_email?.trim()) {
      this.showToast('Contact email is required', 'warning');
      return false;
    }
    return true;
  }

  async confirmCreateBusiness(businessData: any) {
    const loading = await this.loadingCtrl.create({
      message: 'Creating business...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      // Ensure data types are correct
      const processedData = {
        ...businessData,
        category_id: Number(businessData.category_id),
        description: businessData.description || 'NA'
      };

      await this.businessService.createBusiness(processedData);
      
      await loading.dismiss();
      this.showToast('Business created successfully!', 'success');
      
      // Reload the list
      await this.loadBusinesses();
      
    } catch (error: any) {
      await loading.dismiss();
      console.error('Error creating business:', error);
      this.showToast(error.message || 'Failed to create business', 'danger');
    }
  }

  // MISSING METHOD: Edit Business
  async editBusiness(business: Business) {
    console.log('✏️ Editing business:', business.id);
    
    const alert = await this.alertCtrl.create({
      header: `Edit ${business.business_name}`,
      inputs: [
        {
          name: 'business_name',
          type: 'text',
          placeholder: 'Business Name *',
          value: business.business_name,
          attributes: {
            required: true
          }
        },
        {
          name: 'business_type',
          type: 'text',
          placeholder: 'Business Type *',
          value: business.business_type,
          attributes: {
            required: true
          }
        },
        {
          name: 'category_id',
          type: 'number',
          placeholder: 'Category ID *',
          value: business.category_id.toString(),
          attributes: {
            required: true
          }
        },
        {
          name: 'description',
          type: 'textarea',
          placeholder: 'Description',
          value: business.description
        },
        {
          name: 'contact_phone',
          type: 'tel',
          placeholder: 'Contact Phone *',
          value: business.contact_phone,
          attributes: {
            required: true
          }
        },
        {
          name: 'contact_email',
          type: 'email',
          placeholder: 'Contact Email *',
          value: business.contact_email,
          attributes: {
            required: true
          }
        },
        {
          name: 'website',
          type: 'url',
          placeholder: 'Website',
          value: business.website
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Update',
          handler: (data) => {
            if (this.validateBusinessData(data)) {
              this.confirmUpdateBusiness(business.id!, data);
            }
            return false;
          }
        }
      ]
    });

    await alert.present();
  }

  // MISSING METHOD: Confirm Update Business
  async confirmUpdateBusiness(businessId: number, businessData: any) {
    const loading = await this.loadingCtrl.create({
      message: 'Updating business...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      // Ensure data types are correct
      const processedData = {
        ...businessData,
        category_id: Number(businessData.category_id),
        description: businessData.description || 'NA'
      };

      await this.businessService.updateBusiness(businessId, processedData);
      
      await loading.dismiss();
      this.showToast('Business updated successfully!', 'success');
      
      // Reload the list
      await this.loadBusinesses();
      
    } catch (error: any) {
      await loading.dismiss();
      console.error('Error updating business:', error);
      this.showToast(error.message || 'Failed to update business', 'danger');
    }
  }

  // MISSING METHOD: Delete Business
  async deleteBusiness(business: Business) {
    const alert = await this.alertCtrl.create({
      header: 'Confirm Delete',
      message: `Are you sure you want to delete "${business.business_name}"? This action cannot be undone. All associated products and services will also be deleted.`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.confirmDelete(business.id!);
          }
        }
      ]
    });

    await alert.present();
  }

  // MISSING METHOD: Confirm Delete
  async confirmDelete(businessId: number) {
    const loading = await this.loadingCtrl.create({
      message: 'Deleting business...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      await this.businessService.deleteBusiness(businessId);
      
      await loading.dismiss();
      
      // Remove from local array immediately
      this.businesses = this.businesses.filter(b => b.id !== businessId);
      
      this.showToast('Business deleted successfully', 'success');
      
    } catch (error: any) {
      await loading.dismiss();
      console.error('Error deleting business:', error);
      this.showToast(error.message || 'Failed to delete business', 'danger');
    }
  }

  // MISSING METHOD: View Business Details
  viewBusinessDetails(business: Business) {
    console.log('👁️ Viewing business details:', business.id);
    
    // Show business details in an alert
    this.alertCtrl.create({
      header: business.business_name,
      message: `
        <p><strong>Type:</strong> ${business.business_type}</p>
        <p><strong>Description:</strong> ${business.description}</p>
        <p><strong>Phone:</strong> ${business.contact_phone}</p>
        <p><strong>Email:</strong> ${business.contact_email}</p>
        <p><strong>Website:</strong> ${business.website}</p>
        <p><strong>Status:</strong> ${business.verification_status}</p>
        <p><strong>Products:</strong> ${this.getProductsCount(business)}</p>
        <p><strong>Services:</strong> ${this.getServicesCount(business)}</p>
        <p><strong>Created:</strong> ${new Date(business.created_at!).toLocaleDateString()}</p>
      `,
      buttons: ['OK']
    }).then(alert => alert.present());
  }

  // MISSING METHOD: Get Verification Icon
  getVerificationIcon(status: string): string {
    switch (status) {
      case 'approved': return 'checkmark-circle-outline';
      case 'pending': return 'time-outline';
      case 'rejected': return 'close-circle-outline';
      default: return 'time-outline';
    }
  }

  // MISSING METHOD: Get Verification Color
  getVerificationColor(status: string): string {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'danger';
      default: return 'medium';
    }
  }

  // MISSING METHOD: Get Products Count
  getProductsCount(business: Business): number {
    return business.products?.length || 0;
  }

  // MISSING METHOD: Get Services Count
  getServicesCount(business: Business): number {
    return business.services?.length || 0;
  }

  // MISSING METHOD: Handle Refresh
  async handleRefresh(event: any) {
    console.log('🔄 Manual refresh triggered');
    this.isRefreshing = true;
    await this.loadBusinesses();
    
    if (event && event.target) {
      event.target.complete();
    }
  }

  // MISSING METHOD: View Products
  viewProducts(business: Business) {
    console.log('📦 Viewing products for business:', business.id);
    this.showToast(`Viewing ${this.getProductsCount(business)} products for ${business.business_name}`, 'primary');
    // this.navCtrl.navigateForward(['/business-products', business.id]);
  }

  // MISSING METHOD: View Services
  viewServices(business: Business) {
    console.log('🛠️ Viewing services for business:', business.id);
    this.showToast(`Viewing ${this.getServicesCount(business)} services for ${business.business_name}`, 'primary');
    // this.navCtrl.navigateForward(['/business-services', business.id]);
  }

  // MISSING METHOD: Check Storage
  checkStorage() {
    console.log('🔍 Storage Check:');
    console.log('authToken:', localStorage.getItem('authToken'));
    console.log('auth_token:', localStorage.getItem('auth_token'));
    console.log('token:', localStorage.getItem('token'));
    console.log('userToken:', localStorage.getItem('userToken'));
    
    this.showToast('Check browser console for storage details', 'medium');
  }

  // MISSING METHOD: Go Back
  goBack() {
    this.navCtrl.back();
  }

  // MISSING METHOD: Show Toast
  private async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 3000,
      position: 'bottom',
      color: color
    });
    await toast.present();
  }

  // Test API connection
  async testApiConnection() {
    const loading = await this.loadingCtrl.create({
      message: 'Testing API connection...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      await this.businessService.testApiConnection().toPromise();
      await loading.dismiss();
      this.showToast('API connection test successful!', 'success');
    } catch (error: any) {
      await loading.dismiss();
      this.showToast('API connection test failed: ' + error.message, 'danger');
    }
  }

  async loadBusinesses() {
  this.isLoading = true;
  this.hasApiError = false;
  
  try {
    this.businessService.debugAuthStatus();
        this.businessService.debugTokenDetails(); // Add this line

    
    // Check token validity first
    const isValidToken = this.businessService.checkTokenValidity();
    
    if (!isValidToken) {
      throw new Error('Invalid authentication token');
    }
    
    this.businesses = (await this.businessService.getMyBusinesses().toPromise()) ?? [];
    
    console.log(`✅ Loaded ${this.businesses.length} businesses`);
    
    if (this.businesses.length === 0) {
      this.showToast('No businesses found. Create your first business!', 'warning');
    } else {
      this.showToast(`Successfully loaded ${this.businesses.length} businesses`, 'success');
    }
    
  } catch (error: any) {
    console.error('💥 Error loading businesses:', error);
    this.hasApiError = true;
    
    // More specific error messages
    if (error.message.includes('Network error') || error.message.includes('CORS')) {
      this.showToast('Network connection issue. Please check your internet and CORS settings.', 'warning');
    } else if (error.message.includes('token') || error.message.includes('authentication')) {
      this.showToast('Authentication issue. Please login again.', 'warning');
      this.forceRealLogin();
    } else {
      this.showToast('Cannot connect to business service: ' + error.message, 'warning');
    }
    
    this.businesses = [];
  } finally {
    this.isLoading = false;
    this.isRefreshing = false;
  }
}
}