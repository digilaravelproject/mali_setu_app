import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';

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
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonItem,
  IonChip,
  AlertController,
  LoadingController,
  ToastController,
  ModalController
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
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
  checkmarkCircleOutline,
  timeOutline,
  closeCircleOutline,
  callOutline,
  mailOutline,
  globeOutline, 
  createOutline,
  trashOutline,
  addOutline,
  helpCircleOutline,
  briefcaseOutline,
  locationOutline,
  personOutline,
  eyeOutline,
  eyeOffOutline, statsChartOutline, informationCircleOutline, pricetagsOutline, bugOutline, analyticsOutline } from 'ionicons/icons';
import { BusinessMixService, Business } from '../../services/business-mix.service';
import { AuthService } from '../../services/auth.service';
import { BusinessRegisterPage } from '../business-register/business-register.page';
import { JobService } from '../../services/job.service';
import { TruncatePipe } from 'src/app/services/truncate.pipe';
import { throwError, firstValueFrom } from 'rxjs';
import { JobApiService } from 'src/app/services/job-api.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-business-data',
  templateUrl: './business-data.page.html',
  styleUrls: ['./business-data.page.scss'],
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
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonItem,
    IonChip,
    TruncatePipe // ✅ ADD THIS IMPORT
  ]
})
export class BusinessDataPage implements OnInit {
  business: Business | null = null;
  loading = true;
  error: string | null = null;
  activeSegment: 'products' | 'services' | 'jobs' | 'info' = 'products';
  businessId!: number;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private businessMixService: BusinessMixService,
  private jobApiService: JobApiService, // ← Use new service
    private authService: AuthService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private modalCtrl: ModalController,
        private http: HttpClient // ✅ PROPERLY INJECT HttpClient

  ) {
    addIcons({refreshOutline,warningOutline,businessOutline,bagOutline,constructOutline,briefcaseOutline,calendarOutline,createOutline,trashOutline,locationOutline,timeOutline,personOutline,mailOutline,callOutline,globeOutline,statsChartOutline,informationCircleOutline,pricetagsOutline,bugOutline,analyticsOutline,cashOutline,arrowBackOutline,checkmarkCircleOutline,closeCircleOutline,addOutline,helpCircleOutline,eyeOutline,eyeOffOutline});
  }

// Add this method to your business-data.page.ts
testJobsEndpoints() {
  console.log('🧪 Testing all jobs endpoints...');
  this.jobApiService.debugEndpoints();
}
  checkAvailableBusinesses() {
    this.businessMixService.getMyBusinesses().subscribe({
      next: (response: any) => {
        if (response.data && response.data.businesses) {
          const businesses = response.data.businesses;
          console.log('📊 Available businesses:', businesses);
          console.log('📊 Available business IDs:', businesses.map((b: any) => b.id));
          
          if (businesses.length > 0) {
            const firstBusiness = businesses[0];
            console.log('💡 Suggestion: Try navigating to business ID:', firstBusiness.id);
          }
        }
      },
      error: (error) => {
        console.error('❌ Failed to check available businesses:', error);
      }
    });
  }

  checkAuthentication() {
    if (!this.authService.isLoggedIn()) {
      this.error = 'Please login to view business details';
      this.loading = false;
      return;
    }
  }

  // Alternative method using query parameters
  viewBusinessDetailsWithQuery(business: Business) {
    if (business.id && business.id > 0) {
      console.log('✅ Navigating with query params, ID:', business.id);
      this.router.navigate(['/business-data'], { 
        queryParams: { id: business.id } 
      });
    } else {
      console.error('❌ Invalid business ID:', business.id);
    }
  }

  loadBusinessDetails() {
    this.loading = true;
    this.error = null;

    console.log('🔄 Loading business details for ID:', this.businessId);

    this.businessMixService.getBusinessById(this.businessId).subscribe({
      next: (business: Business) => {
        console.log('✅ Full business data received:', business);
        
        if (business) {
          this.business = {
            ...business,
            products: business.products || [],
            services: business.services || [],
            jobs: business.jobs || [], // ✅ NOW VALID - jobs property exists in interface
            category: business.category || { id: 0, name: 'Unknown', description: '', photo: '', is_active: true, created_at: '', updated_at: '' }
          };
          
          console.log('✅ Business details loaded successfully:', this.business.business_name);
          
          this.loadBusinessProducts();
          this.loadBusinessServices();
          this.loadBusinessJobs();
          
        } else {
          this.error = 'Business data not found';
          console.error('❌ Business data is null or undefined');
          this.loading = false;
        }
      },
      error: (error: any) => {
        this.error = error.message || 'Failed to load business details';
        this.loading = false;
        console.error('❌ Failed to load business details:', error);
      }
    });
  }

  loadBusinessProducts() {
    console.log('🔄 Loading products for business ID:', this.businessId);
    
    this.businessMixService.getBusinessProducts(this.businessId).subscribe({
      next: (products: any[]) => {
        console.log('✅ Products loaded:', products.length);
        
        if (this.business) {
          this.business.products = products;
          console.log('✅ Updated business products:', this.business.products.length);
        }
        
        this.checkLoadingComplete();
      },
      error: (error: any) => {
        console.error('❌ Failed to load products:', error);
        if (this.business) {
          this.business.products = [];
        }
        this.checkLoadingComplete();
      }
    });
  }

  loadBusinessServices() {
    console.log('🔄 Loading services for business ID:', this.businessId);
    
    this.businessMixService.getBusinessServices(this.businessId).subscribe({
      next: (services: any[]) => {
        console.log('✅ Services loaded:', services.length);
        
        if (this.business) {
          this.business.services = services;
          console.log('✅ Updated business services:', this.business.services.length);
        }
        
        this.checkLoadingComplete();
      },
      error: (error: any) => {
        console.error('❌ Failed to load services:', error);
        if (this.business) {
          this.business.services = [];
        }
        this.checkLoadingComplete();
      }
    });
  }


  private handleError(error: HttpErrorResponse) {
  console.error('❌ Job service error:', error);
  
  let errorMessage = 'An error occurred while processing your request';
  
  if (error.error instanceof ErrorEvent) {
    // Client-side error
    errorMessage = error.error.message;
  } else {
    // Server-side error
    if (error.status === 0) {
      errorMessage = 'Network error: Unable to connect to server';
    } else if (error.status === 401) {
      errorMessage = 'Session expired. Please login again';
    } else if (error.status === 403) {
      errorMessage = 'You do not have permission to perform this action';
    } else if (error.status === 404) {
      errorMessage = 'Requested resource not found';
    } else if (error.status === 422) {
      // Handle validation errors
      const validationErrors = error.error?.errors;
      if (validationErrors) {
        const allErrors: string[] = [];
        Object.values(validationErrors).forEach((errorArray: any) => {
          if (Array.isArray(errorArray)) {
            allErrors.push(...errorArray);
          } else {
            allErrors.push(String(errorArray));
          }
        });
        errorMessage = allErrors.join(', ');
      } else if (error.error?.message) {
        errorMessage = error.error.message;
      } else {
        errorMessage = 'Validation failed. Please check your input';
      }
    } else if (error.status >= 500) {
      errorMessage = 'Server error. Please try again later';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    }
  }
  
  console.error('🔴 Error details:', {
    status: error.status,
    message: errorMessage,
    url: error.url
  });
  
  return throwError(() => new Error(errorMessage));
}


  checkLoadingComplete() {
    setTimeout(() => {
      this.loading = false;
      console.log('✅ All data loaded for business:', this.business?.business_name);
      console.log('✅ Final products count:', this.business?.products?.length);
      console.log('✅ Final services count:', this.business?.services?.length);
      console.log('✅ Final jobs count:', this.business?.jobs?.length);
    }, 500);
  }

  getTotalRevenue(): number {
    if (!this.business) return 0;
    
    const productsRevenue = (this.business.products || []).reduce((sum: number, product: any) => 
      sum + parseFloat(product.cost || '0'), 0
    );
    const servicesRevenue = (this.business.services || []).reduce((sum: number, service: any) => 
      sum + parseFloat(service.cost || '0'), 0
    );
    return productsRevenue + servicesRevenue;
  }

  retryLoad() {
    this.loadBusinessDetails();
  }

  segmentChanged(event: any) {
    this.activeSegment = event.detail.value;
    console.log(`🔄 Switched to: ${this.activeSegment}`);
  }

  // Job Management Methods
  viewJobDetails(jobId: number) {
    this.router.navigate(['/job-details', jobId]);
  }

  async editJob(event: Event, job: any) {
    event.stopPropagation();
    this.router.navigate(['/edit-job', job.id], {
      queryParams: { businessId: this.businessId }
    });
  }


  async deleteJob(event: Event, job: any) {
    event.stopPropagation();
    
    const alert = await this.alertCtrl.create({
      header: 'Confirm Delete',
      message: `Are you sure you want to delete "${job.title}"? This action cannot be undone.`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.confirmJobDelete(job.id);
          }
        }
      ]
    });

    await alert.present();
  }

  private async confirmJobDelete(jobId: number) {
    const loading = await this.loadingCtrl.create({
      message: 'Deleting job...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      // deleteJob is typed as void in the service; cast to any/Observable so firstValueFrom compiles.
      await firstValueFrom(this.jobApiService.deleteJob(jobId) as any);
      
      await loading.dismiss();
      this.showToast('Job deleted successfully!', 'success');
      
      // Refresh jobs list
      this.loadBusinessJobs();
      
    } catch (error: any) {
      await loading.dismiss();
      console.error('Job deletion error:', error);
      this.showToast('Failed to delete job: ' + error.message, 'danger');
    }
  }

  // Edit Business
  async editBusiness() {
    if (!this.business) return;

    const modal = await this.modalCtrl.create({
      component: BusinessRegisterPage,
      componentProps: {
        businessData: { ...this.business },
        isEditMode: true
      }
    });

    modal.onDidDismiss().then((result) => {
      if (result.data && result.data.success) {
        this.showToast('Business updated successfully!', 'success');
        this.loadBusinessDetails();
      }
    });

    await modal.present();
  }

  // Delete Business
  async deleteBusiness() {
    const alert = await this.alertCtrl.create({
      header: 'Confirm Delete',
      message: `Are you sure you want to delete "${this.business?.business_name}"? This action cannot be undone.`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.confirmDelete();
          }
        }
      ]
    });

    await alert.present();
  }

  private async confirmDelete() {
    const loading = await this.loadingCtrl.create({
      message: 'Deleting business...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      await firstValueFrom(this.businessMixService.deleteBusiness(this.businessId));
      
      await loading.dismiss();
      this.showToast('Business deleted successfully!', 'success');
      
      setTimeout(() => {
        this.router.navigate(['/business-list']);
      }, 1500);
      
    } catch (error: any) {
      await loading.dismiss();
      console.error('Business deletion error:', error);
      this.showToast('Failed to delete business: ' + error.message, 'danger');
    }
  }

  // Add Product
  async addProduct() {
    const alert = await this.alertCtrl.create({
      header: 'Add New Product',
      inputs: [
        {
          name: 'name',
          type: 'text',
          placeholder: 'Product Name *',
          attributes: { required: true }
        },
        {
          name: 'description',
          type: 'textarea',
          placeholder: 'Product Description'
        },
        {
          name: 'cost',
          type: 'number',
          placeholder: 'Price *',
          attributes: { 
            required: true,
            min: '0',
            step: '0.01'
          }
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Add Product',
          handler: (data) => {
            if (this.validateProductData(data)) {
              this.createProduct(data);
            }
            return false;
          }
        }
      ]
    });

    await alert.present();
  }

  // Add Service
  async addService() {
    const alert = await this.alertCtrl.create({
      header: 'Add New Service',
      inputs: [
        {
          name: 'name',
          type: 'text',
          placeholder: 'Service Name *',
          attributes: { required: true }
        },
        {
          name: 'description',
          type: 'textarea',
          placeholder: 'Service Description'
        },
        {
          name: 'cost',
          type: 'number',
          placeholder: 'Price *',
          attributes: { 
            required: true,
            min: '0',
            step: '0.01'
          }
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Add Service',
          handler: (data) => {
            if (this.validateServiceData(data)) {
              this.createService(data);
            }
            return false;
          }
        }
      ]
    });

    await alert.present();
  }

  private validateProductData(data: any): boolean {
    if (!data.name?.trim()) {
      this.showToast('Product name is required', 'warning');
      return false;
    }
    if (!data.cost || data.cost <= 0) {
      this.showToast('Valid price is required', 'warning');
      return false;
    }
    return true;
  }

  private validateServiceData(data: any): boolean {
    if (!data.name?.trim()) {
      this.showToast('Service name is required', 'warning');
      return false;
    }
    if (!data.cost || data.cost <= 0) {
      this.showToast('Valid price is required', 'warning');
      return false;
    }
    return true;
  }

  private async createProduct(productData: any) {
    const loading = await this.loadingCtrl.create({
      message: 'Creating product...',
      spinner: 'crescent'
    });
    await loading.present();

      try {
      const apiData = {
        ...productData,
        business_id: this.businessId,
        cost: Number(productData.cost)
      };

      await firstValueFrom(this.businessMixService.createProduct(apiData));

      await loading.dismiss();
      this.showToast('Product created successfully!', 'success');
      
      this.loadBusinessDetails();
      
    } catch (error: any) {
      await loading.dismiss();
      console.error('Product creation error:', error);
      this.showToast('Failed to create product: ' + error.message, 'danger');
    }
  }

  private async createService(serviceData: any) {
    const loading = await this.loadingCtrl.create({
      message: 'Creating service...',
      spinner: 'crescent'
    });
    await loading.present();

      try {
      const apiData = {
        ...serviceData,
        business_id: this.businessId,
        cost: Number(serviceData.cost)
      };

      await firstValueFrom(this.businessMixService.createService(apiData));

      await loading.dismiss();
      this.showToast('Service created successfully!', 'success');
      
      this.loadBusinessDetails();
      
    } catch (error: any) {
      await loading.dismiss();
      console.error('Service creation error:', error);
      this.showToast('Failed to create service: ' + error.message, 'danger');
    }
  }

  // Utility Methods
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

  getStatusBadgeColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'warning';
      case 'pending':
        return 'secondary';
      default:
        return 'medium';
    }
  }

  getJobStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'success';
      case 'pending':
        return 'warning';
      case 'closed':
        return 'danger';
      case 'draft':
        return 'medium';
      default:
        return 'primary';
    }
  }

  public async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 3000,
      position: 'bottom',
      color: color
    });
    await toast.present();
  }






segmentChanges(event: any) {
  this.activeSegment = event.detail.value;

  const segment = document.getElementById('businessSegment');
  const buttons = segment?.querySelectorAll('ion-segment-button');
  if (!segment || !buttons?.length) return;

  const buttonArray = Array.from(buttons);
  const index = buttonArray.findIndex(btn => btn.getAttribute('value') === this.activeSegment);

  // ✅ determine scroll position group (1–3 or 2–4)
  let targetLeft = 0;

  if (index <= 1) {
    targetLeft = 0; // show first group
  } else if (index === 2) {
    targetLeft = buttonArray[1].offsetLeft; // center group
  } else if (index >= 3) {
    targetLeft = buttonArray[2].offsetLeft; // last group
  }

  segment.scrollTo({
    left: targetLeft,
    behavior: 'smooth'
  });
}



// Update job operations to use new service
async toggleJobStatus(event: Event, job: any) {
  event.stopPropagation();
  
  const action = job.is_active ? 'Deactivate' : 'Activate';
  const message = job.is_active 
    ? `Are you sure you want to deactivate "${job.title}"? This job will no longer be visible to applicants.`
    : `Are you sure you want to activate "${job.title}"? This job will become visible to applicants.`;

  const alert = await this.alertCtrl.create({
    header: `${action} Job`,
    message: message,
    buttons: [
      {
        text: 'Cancel',
        role: 'cancel'
      },
      {
        text: action,
        handler: () => {
          this.confirmToggleStatus(job);
        }
      }
    ]
  });

  await alert.present();
}

private async confirmToggleStatus(job: any) {
  const loading = await this.loadingCtrl.create({
    message: job.is_active ? 'Deactivating job...' : 'Activating job...',
    spinner: 'crescent'
  });
  await loading.present();

  try {
    await firstValueFrom(this.jobApiService.toggleJobStatus(job.id));
    
    await loading.dismiss();
    
    if (job.is_active) {
      this.showToast('Job deactivated successfully!', 'warning');
    } else {
      this.showToast('Job activated successfully!', 'success');
    }
    
    this.loadBusinessJobs();
    
  } catch (error: any) {
    await loading.dismiss();
    console.error('Job status toggle error:', error);
    
    const action = job.is_active ? 'deactivate' : 'activate';
    this.showToast(`Failed to ${action} job: ${error.message}`, 'danger');
  }
}


// In business-data.page.ts - UPDATE the testJobsAPI method:



// In business-data.page.ts - Update loadBusinessJobs method
// In business-data.page.ts - REPLACE the loadBusinessJobs method:

// In business-data.page.ts - ADD this alternative method



// In business-data.page.ts - ADD as last resort

// Add this method to manually test the API
// In business-data.page.ts - UPDATE ngOnInit:

// In business-data.page.ts - UPDATE ngOnInit:
// In business-data.page.ts - SIMPLIFY ngOnInit
ngOnInit() {
  this.route.paramMap.subscribe(params => {
    const id = params.get('id');
    console.log('🔄 Route parameter ID:', id);
    
    if (id && !isNaN(+id) && +id > 0) {
      this.businessId = +id;
      console.log('✅ Valid business ID from ROUTE params:', this.businessId);
      this.checkAuthentication();
      
      // Load business details (this will call loadBusinessJobs internally)
      this.loadBusinessDetails();
      
    } else {
      console.log('🔄 No business ID provided, checking for available businesses');
      this.checkAvailableBusinesses();
      
      setTimeout(() => {
        this.router.navigate(['/business-list']);
      }, 2000);
    }
  });
}

// In business-data.page.ts - ADD as alternative method:



// In business-data.page.ts - REPLACE the loadBusinessJobs method:





private setEmptyJobs() {
  if (this.business) {
    this.business.jobs = [];
  }
  this.checkLoadingComplete();
}
// In business-data.page.ts - ADD this quick test method

// In business-data.page.ts - REPLACE all job loading methods with this:

// SIMPLIFIED: Use only JobApiService, remove direct HTTP calls

// In business-data.page.ts - ADD this simple test
async testEndpointDirectly() {
  console.log('🧪 Testing endpoint directly...');
  
  const loading = await this.loadingCtrl.create({
    message: 'Testing API...',
    spinner: 'crescent'
  });
  await loading.present();

  this.jobApiService.testMyJobsEndpoint().subscribe({
    next: (response) => {
      loading.dismiss();
      console.log('✅ Endpoint test successful:', response);
      this.showToast('API is working!', 'success');
    },
    error: (error) => {
      loading.dismiss();
      console.error('❌ Endpoint test failed:', error);
      this.showToast('API test failed', 'danger');
    }
  });
}// In business-data.page.ts - ADD debug method
debugJobLoading() {
  console.log('🔍 DEBUG Job Loading:');
  console.log('   - Business ID:', this.businessId);
  console.log('   - Is logged in:', this.authService.isLoggedIn());
  console.log('   - Token exists:', !!this.authService.getToken());
  console.log('   - Token preview:', this.authService.getToken()?.substring(0, 20) + '...');
  console.log('   - API URL:', environment.apiUrl);
  console.log('   - Full endpoint:', `${environment.apiUrl}/api/jobs/my-jobs`);
  
  // Test the endpoint
  this.testEndpointDirectly();
}

// In business-data.page.ts - UPDATE the loadBusinessJobs method
// Add to business-data.page.ts
async testPostEndpoint() {
  console.log('🧪 Testing POST endpoint...');
  
  const loading = await this.loadingCtrl.create({
    message: 'Testing POST API...',
    spinner: 'crescent'
  });
  await loading.present();

  this.jobApiService.testMyJobsEndpoint().subscribe({
    next: (response) => {
      loading.dismiss();
      console.log('✅ POST endpoint test successful:', response);
      this.showToast('POST API is working!', 'success');
      
      // Show job count
      const jobCount = response.data?.data?.length || 0;
      this.showToast(`Found ${jobCount} jobs via POST`, 'success');
    },
    error: (error) => {
      loading.dismiss();
      console.error('❌ POST endpoint test failed:', error);
      this.showToast('POST API test failed', 'danger');
    }
  });
}

// ADD this debug method
async debugAPIConnection() {
  console.log('🔍 DEBUG API Connection:');
  
  const loading = await this.loadingCtrl.create({
    message: 'Testing API connection...',
    spinner: 'crescent'
  });
  await loading.present();

  // Test the endpoint directly
  this.jobApiService.testMyJobsEndpoint().subscribe({
    next: (response) => {
      loading.dismiss();
      console.log('✅ Direct endpoint test successful:', response);
      this.showToast('API connection is working!', 'success');
    },
    error: (error) => {
      loading.dismiss();
      console.error('❌ Direct endpoint test failed:', error);
      
      let errorMessage = 'API connection failed: ';
      if (error.status === 0) {
        errorMessage += 'Network error - cannot connect to server';
      } else if (error.status === 401) {
        errorMessage += 'Authentication failed - please login again';
      } else if (error.status === 404) {
        errorMessage += 'Endpoint not found - check API URL';
      } else {
        errorMessage += error.message || 'Unknown error';
      }
      
      this.showToast(errorMessage, 'danger');
    }
  });
}




// In business-data.page.ts - UPDATE loadBusinessJobs method
loadBusinessJobs() {
  console.log('🔄 Loading jobs for business ID:', this.businessId);
  
  this.jobApiService.getMyJobs().subscribe({
    next: (response: any) => {
      console.log('✅ Jobs API POST response received:', response);
      
      if (this.business && response.success) {
        const allJobs = response.data?.data || [];
        console.log('📊 Total jobs received via POST:', allJobs.length);
        
        // Filter jobs by current business ID
        const businessJobs = allJobs.filter((job: any) => {
          const matches = job.business_id === this.businessId;
          console.log(`🔍 Job ${job.id} - Business: ${job.business_id}, Target: ${this.businessId}, Match: ${matches}`);
          return matches;
        });
        
        console.log(`✅ Filtered ${businessJobs.length} jobs for business ${this.businessId}`);
        this.business.jobs = businessJobs;
      } else {
        console.log('⚠️ No valid jobs data received via POST');
        if (this.business) {
          this.business.jobs = [];
        }
      }
      
      this.checkLoadingComplete();
    },
    error: (error: any) => {
      console.error('❌ Failed to load jobs via POST:', error);
      this.showToast('Failed to load jobs: ' + (error.message || 'Unknown error'), 'warning');
      this.setEmptyJobs();
    }
  });
}
}