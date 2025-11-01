import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  IonContent, IonHeader, IonToolbar, IonBackButton, IonButtons,
  IonIcon, IonTitle, IonCard, IonCardHeader, IonCardTitle,
  IonCardContent, IonBadge, IonButton, IonSpinner,
  AlertController, LoadingController, ToastController,
  ModalController
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router } from '@angular/router';
import { BusinessDetailsService } from '../../services/business-details.service';
import { BusinessDetails, Product, Service } from '../../interfaces/business.interface';
import { addIcons } from 'ionicons';
import { 
  mail, call, location,
  add,
  arrowBack, logoWhatsapp, earth, book, bookmark,
  createOutline, trashOutline, addOutline } from 'ionicons/icons';
import { BusinessRegisterPage } from '../business-register/business-register.page';

@Component({
  selector: 'app-business-details',
  templateUrl: './business-details.page.html',
  styleUrls: ['./business-details.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonTitle, IonContent, IonHeader, IonToolbar, IonBackButton,
    IonButtons, IonIcon, IonCard, IonCardHeader, IonCardTitle,
    IonCardContent, IonBadge, IonButton, IonSpinner
  ]
})
export class BusinessDetailsPage implements OnInit {
  businessId: number = 1;
  business: BusinessDetails | null = null;
  products: Product[] = [];
  services: Service[] = [];
  isLoading: boolean = true;
  hasError: boolean = false;

  constructor(
    private businessDetailsService: BusinessDetailsService,
    private route: ActivatedRoute,
    private router: Router,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private modalCtrl: ModalController
  ) {
    addIcons({createOutline,trashOutline,logoWhatsapp,earth,book,location,bookmark,call,addOutline,mail,add,arrowBack});
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.businessId = +params['id'];
        console.log(`🔄 Loading business ID: ${this.businessId}`);
      }
      this.loadBusinessData();
    });
  }

  async loadBusinessData() {
    this.isLoading = true;
    this.hasError = false;

    try {
      console.log(`🔄 Loading data for business ID: ${this.businessId}`);
      
      // Load all data in parallel
      const [businessDetails, products, services] = await Promise.all([
        this.businessDetailsService.getBusinessDetails(this.businessId).toPromise(),
        this.businessDetailsService.getBusinessProducts(this.businessId).toPromise(),
        this.businessDetailsService.getBusinessServices(this.businessId).toPromise()
      ]);

      // ✅ FIXED: Handle undefined properly
      this.business = businessDetails || null;
      this.products = products || [];
      this.services = services || [];

      console.log('✅ Final data loaded:', {
        business: this.business,
        productsCount: this.products.length,
        servicesCount: this.services.length
      });

      // If business is null, show error
      if (!this.business) {
        throw new Error('Business not found');
      }

    } catch (error: any) {
      console.error('❌ Error loading business data:', error);
      this.hasError = true;
      
      // Use fallback data
      this.business = this.getDefaultBusiness();
      this.products = [];
      this.services = [];
      
      this.showToast('Using fallback data - some features may be limited', 'warning');
    } finally {
      this.isLoading = false;
    }
  }

  private getDefaultBusiness(): BusinessDetails {
    return {
      id: this.businessId,
      business_name: 'My Business',
      business_type: 'General',
      description: 'This is your business. Update your details to get started.',
      contact_phone: 'Add your phone number',
      contact_email: 'Add your email',
      website: '---',
      address: 'Add your business address',
      category: 'General',
      subcategory: 'General',
      verification_status: 'pending',
      gst_number: '---',
      fssai_number: '---',
      images: ['assets/missing-image.jpeg'],
      amenities: [],
      opening_hours: [],
      products: [],
      services: []
    };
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
        this.loadBusinessData(); // Refresh data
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
      await this.businessDetailsService.deleteBusiness(this.businessId).toPromise();
      
      await loading.dismiss();
      this.showToast('Business deleted successfully!', 'success');
      
      // Redirect to business list
      setTimeout(() => {
        this.router.navigate(['/tabs/tab2']);
      }, 1500);
      
    } catch (error: any) {
      await loading.dismiss();
      console.error('Business deletion error:', error);
      this.showToast('Failed to delete business: ' + error.message, 'danger');
    }
  }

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
          name: 'price',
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
          name: 'price',
          type: 'number',
          placeholder: 'Price *',
          attributes: { 
            required: true,
            min: '0',
            step: '0.01'
          }
        },
        {
          name: 'duration',
          type: 'text',
          placeholder: 'Duration (e.g., 1 hour)'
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
    if (!data.price || data.price <= 0) {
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
    if (!data.price || data.price <= 0) {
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
        price: Number(productData.price)
      };

      await this.businessDetailsService.createProduct(apiData).toPromise();

      await loading.dismiss();
      this.showToast('Product created successfully!', 'success');
      
      // Refresh products list
      const updatedProducts = await this.businessDetailsService.getBusinessProducts(this.businessId).toPromise();
      this.products = updatedProducts || [];
      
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
        price: Number(serviceData.price)
      };

      await this.businessDetailsService.createService(apiData).toPromise();

      await loading.dismiss();
      this.showToast('Service created successfully!', 'success');
      
      // Refresh services list
      const updatedServices = await this.businessDetailsService.getBusinessServices(this.businessId).toPromise();
      this.services = updatedServices || [];
      
    } catch (error: any) {
      await loading.dismiss();
      console.error('Service creation error:', error);
      this.showToast('Failed to create service: ' + error.message, 'danger');
    }
  }

  viewProductDetails(product: Product) {
    this.showToast(`Viewing ${product.name} - ${this.formatPrice(product.price)}`, 'primary');
  }

  viewServiceDetails(service: Service) {
    this.showToast(`Viewing ${service.name} - ${this.formatPrice(service.price)}`, 'primary');
  }

  getVerificationColor(status: string): string {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'danger';
      default: return 'medium';
    }
  }

  formatPrice(price: number): string {
    return `₹${price?.toFixed(2) || '0.00'}`;
  }

  getProductImage(product: Product): string {
    if (product.images && product.images.length > 0 && product.images[0] !== 'assets/missing-image.jpeg') {
      return product.images[0];
    }
    if (product.image && product.image !== '[]') {
      return product.image;
    }
    return 'assets/missing-image.jpeg';
  }

  getServiceImage(service: Service): string {
    if (service.images && service.images.length > 0 && service.images[0] !== 'assets/missing-image.jpeg') {
      return service.images[0];
    }
    if (service.image && service.image !== '[]') {
      return service.image;
    }
    return 'assets/missing-image.jpeg';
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
}