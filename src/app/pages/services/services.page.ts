import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IonicModule, AlertController, LoadingController, ToastController } from '@ionic/angular';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { addIcons } from 'ionicons';
import { closeCircle, arrowBack, camera, close, checkmarkCircle, warning, businessOutline } from 'ionicons/icons';
import { AuthBusinessService } from '../../services/auth-business.service';
import { BusinessMixService } from '../../services/business-mix.service';

@Component({
  selector: 'app-services',
  templateUrl: './services.page.html',
  styleUrls: ['./services.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, ReactiveFormsModule,RouterModule]
})
export class ServicesPage implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef;

  serviceForm: FormGroup;
  serviceImages: File[] = [];
  imagePreviews: string[] = [];
  loading = false;
  debugMode = true; // Set to false in production

  // Business data from query params
  businessData: { businessId: number; businessName: string } | null = null;
businessId: any;

  constructor(
    private formBuilder: FormBuilder,
    public authService: AuthBusinessService,
    private businessMixService: BusinessMixService,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private toastController: ToastController,
    private route: ActivatedRoute,
    public router: Router
  ) {
    addIcons({ closeCircle, arrowBack, camera, close, checkmarkCircle, warning, businessOutline });
    this.serviceForm = this.createForm();
  }

  ngOnInit(): void {
    this.checkAuthentication();
    this.getBusinessDataFromQueryParams();
  }

  private createForm(): FormGroup {
    return this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      cost: ['', [Validators.required, Validators.min(1)]]
    });
  }

  private checkAuthentication(): void {
    console.log('🔐 Checking authentication for service creation...');
    this.authService.debugAuthStatus();
  }

  private getBusinessDataFromQueryParams(): void {
    this.route.queryParams.subscribe(params => {
      const businessId = params['businessId'];
      const businessName = params['businessName'];

      if (businessId && businessName) {
        this.businessData = {
          businessId: +businessId,
          businessName: businessName
        };
        console.log('✅ Business data from query params:', this.businessData);
      } else {
        console.warn('⚠️ No business data provided in query params');
        // You might want to redirect or show an error
        this.showError('No business selected. Please go back and select a business.');
      }
    });
  }

  // File Upload Methods
  triggerFileInput(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input?.files?.length) return;

    const files = Array.from(input.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      this.showError('Please select valid image files only.');
      return;
    }

    if (this.serviceImages.length + imageFiles.length > 5) {
      this.showError('You can only upload up to 5 images.');
      return;
    }

    imageFiles.forEach(file => {
      this.serviceImages.push(file);
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreviews.push(e.target.result);
      };
      reader.readAsDataURL(file);
    });

    input.value = '';
  }

  removeImage(index: number): void {
    this.imagePreviews.splice(index, 1);
    this.serviceImages.splice(index, 1);
  }

  // Form Submission
  async onSubmit(): Promise<void> {
    if (!this.validateForm()) return;

    this.loading = true;
    const loading = await this.loadingController.create({
      message: 'Creating service...',
      spinner: 'crescent'
    });
    
    await loading.present();

    try {
      const formData = this.prepareFormData();
      console.log('📤 Submitting service data:', formData);

      const response = await this.businessMixService.createService(formData).toPromise();
      
      await loading.dismiss();
      this.loading = false;
      
      console.log('✅ Service creation response:', response);
    
await this.showSuccess('Service created successfully!');
this.resetForm();

// ✅ Wait 1.5s before redirect to let toast show
setTimeout(() => {
  if (this.businessData?.businessId) {
    console.log('➡️ Redirecting to business-data with ID:', this.businessData.businessId);
    // Navigate to the business data page with the specific business ID
    this.router.navigate(['/business-data', this.businessData.businessId]);
  } else {
    console.log('➡️ Redirecting to general business-data page');
    this.router.navigate(['/business-data']);
  }
}, 1500);


    } catch (error: any) {
      await loading.dismiss();
      this.loading = false;
      
      console.error('❌ Service creation error:', error);
      this.showError(error.message || 'Failed to create service. Please try again.');
    }
  }

  goToBusinessData(): void {
  this.router.navigate(['/business-data']);
}


  private validateForm(): boolean {
    if (!this.authService.isTokenValidForAPI()) {
      this.showReLoginPrompt();
      return false;
    }

    if (!this.businessData) {
      this.showError('No business selected. Please go back and select a business.');
      return false;
    }

    if (this.serviceForm.invalid) {
      this.markFormGroupTouched();
      this.showError('Please fill all required fields correctly.');
      return false;
    }

    if (this.serviceImages.length === 0) {
      this.showError('Please upload at least one service image.');
      return false;
    }

    return true;
  }

  private prepareFormData(): any {
    const formValue = this.serviceForm.value;

    // Prepare the data exactly as your API expects
    const serviceData = {
      business_id: this.businessData!.businessId,
      name: formValue.name,
      description: formValue.description,
      cost: formValue.cost.toString(),
      image: "[]" // As per your API example
    };

    console.log('📦 Service data prepared:', serviceData);
    return serviceData;
  }

  private async showReLoginPrompt(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Authentication Required',
      message: 'You need to login with valid credentials to create services.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Login Now',
          handler: () => {
            this.authService.logout();
            this.router.navigate(['/login']);
          }
        }
      ]
    });
    await alert.present();
  }

  // Helper Methods
  private markFormGroupTouched(): void {
    Object.keys(this.serviceForm.controls).forEach(key => {
      this.serviceForm.get(key)?.markAsTouched();
    });
  }

  private resetForm(): void {
    this.serviceForm.reset();
    this.serviceImages = [];
    this.imagePreviews = [];
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.serviceForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.serviceForm.get(fieldName);
    if (!field?.errors) return '';

    if (field.errors['required']) return 'This field is required';
    if (field.errors['minlength']) return `Minimum ${field.errors['minlength'].requiredLength} characters required`;
    if (field.errors['min']) return `Minimum value is ${field.errors['min'].min}`;

    return 'Invalid field';
  }

  canSubmit(): boolean {
    return this.serviceForm.valid && 
           this.serviceImages.length > 0 && 
           this.authService.isTokenValidForAPI() &&
           this.businessData !== null &&
           !this.loading;
  }

  // Alert Methods
  private async showSuccess(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'bottom',
      color: 'success'
    });
    await toast.present();
  }

  private async showError(message: string): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Error',
      message: message,
      buttons: ['OK']
    });
    await alert.present();
  }

  // Test method with proper data
  async testServiceCreation(): Promise<void> {
    console.log('🧪 Testing service creation...');
    
    if (!this.authService.isTokenValidForAPI()) {
      this.showError('Please login first with valid credentials');
      return;
    }

    if (!this.businessData) {
      this.showError('No business data available');
      return;
    }

    // Set test data that matches your API requirements
    this.serviceForm.patchValue({
      name: 'Professional Consultation',
      description: 'A comprehensive professional consultation service to help you achieve your business goals.',
      cost: '2999'
    });

    // Add a test image if needed
    if (this.serviceImages.length === 0) {
      // Create a dummy image file for testing
      const canvas = document.createElement('canvas');
      canvas.width = 100;
      canvas.height = 100;
      const context = canvas.getContext('2d');
      if (context) {
        context.fillStyle = '#C62D86';
        context.fillRect(0, 0, 100, 100);
        context.fillStyle = '#FFFFFF';
        context.font = '20px Arial';
        context.fillText('Test', 30, 50);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const testFile = new File([blob], 'test-service-image.jpg', { type: 'image/jpeg' });
            this.serviceImages.push(testFile);
            
            const reader = new FileReader();
            reader.onload = (e: any) => {
              this.imagePreviews.push(e.target.result);
            };
            reader.readAsDataURL(testFile);
          }
        }, 'image/jpeg');
      }
    }
    
    console.log('✅ Service form ready for submission:', this.serviceForm.value);
    console.log('✅ Business ID:', this.businessData.businessId);
    console.log('✅ Images count:', this.serviceImages.length);
    
    this.showSuccess('Test data loaded! Click "Create Service" to submit.');
  }
}