import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonCard, 
  IonCardContent,
  IonButton,
  IonButtons,
  IonBackButton,
  IonInput,
  IonTextarea,
  IonLabel,
  IonIcon,
  AlertController,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  closeCircleOutline, 
  arrowBackOutline, 
  cameraOutline, 
  checkmarkCircleOutline, 
  warningOutline,
  bagOutline,
  businessOutline, informationCircleOutline } from 'ionicons/icons';
import { BusinessMixService } from '../../services/business-mix.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-create-product',
  templateUrl: './create-product.page.html',
  styleUrls: ['./create-product.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    ReactiveFormsModule,
    RouterModule,
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonCard, 
    IonCardContent,
    IonButton,
    IonButtons,
    IonBackButton,
    IonInput,
    IonTextarea,
    IonLabel,
    IonIcon
  ]
})
export class CreateProductPage implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef;

  productForm: FormGroup;
  productImages: File[] = [];
  imagePreviews: string[] = [];
  businessId!: number;
  businessName: string = '';

  constructor(
    private formBuilder: FormBuilder,
    private businessMixService: BusinessMixService,
    public authService: AuthService, // ✅ Change from private to public
    private alertController: AlertController,
    private loadingController: LoadingController,
    private toastController: ToastController,
    private router: Router,
    private route: ActivatedRoute
  ) {
    addIcons({businessOutline,warningOutline,closeCircleOutline,cameraOutline,informationCircleOutline,bagOutline,arrowBackOutline,checkmarkCircleOutline});
    this.productForm = this.createForm();
  }

  ngOnInit(): void {
    this.getBusinessInfo();
  }

  private getBusinessInfo(): void {
    // Get business ID from route parameters or query params
    this.route.paramMap.subscribe(params => {
      const id = params.get('businessId');
      if (id && !isNaN(+id)) {
        this.businessId = +id;
        this.loadBusinessDetails();
      }
    });

    // Also check query params
    this.route.queryParams.subscribe(params => {
      if (params['businessId'] && !isNaN(+params['businessId'])) {
        this.businessId = +params['businessId'];
        this.loadBusinessDetails();
      }
      if (params['businessName']) {
        this.businessName = params['businessName'];
      }
    });

    // If no business ID found, try to get from state
    if (!this.businessId) {
      const navigation = this.router.getCurrentNavigation();
      if (navigation?.extras?.state?.['businessId']) {
        this.businessId = navigation.extras.state['businessId'];
        this.businessName = navigation.extras.state['businessName'] || '';
      }
    }
  }

  private loadBusinessDetails(): void {
    if (this.businessId) {
      this.businessMixService.getBusinessById(this.businessId).subscribe({
        next: (business) => {
          this.businessName = business.business_name;
          console.log('✅ Loaded business:', this.businessName);
        },
        error: (error) => {
          console.error('❌ Failed to load business details:', error);
        }
      });
    }
  }

  private createForm(): FormGroup {
    return this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
      cost: ['', [Validators.required, Validators.min(1), Validators.max(999999)]]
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

    if (this.productImages.length + imageFiles.length > 5) {
      this.showError('You can only upload up to 5 images.');
      return;
    }

    imageFiles.forEach(file => {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.showError(`File ${file.name} is too large. Maximum size is 5MB.`);
        return;
      }

      this.productImages.push(file);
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
    this.productImages.splice(index, 1);
  }

  // Form Submission
  async onSubmit(): Promise<void> {
    if (!this.validateForm()) return;

    const loading = await this.loadingController.create({
      message: 'Creating product...',
      spinner: 'crescent',
      duration: 15000
    });
    
    await loading.present();

    try {
      const productData = this.prepareProductData();
      
      this.businessMixService.createProduct(productData).subscribe({
        next: async (response) => {
          await loading.dismiss();
          await this.showSuccess(response.message || 'Product created successfully!');
          this.resetForm();
          this.navigateBack();
        },
        error: async (error) => {
          await loading.dismiss();
          console.error('Product creation error:', error);
          this.showError(error.message || 'Failed to create product. Please try again.');
        }
      });
      
    } catch (error: any) {
      await loading.dismiss();
      console.error('Unexpected error:', error);
      this.showError('An unexpected error occurred. Please try again.');
    }
  }

  private validateForm(): boolean {
    // Check if user is authenticated
    if (!this.authService.isLoggedIn()) {
      this.showError('Please login to create products.');
      return false;
    }

    // Check if we have business ID
    if (!this.businessId || this.businessId <= 0) {
      this.showError('Invalid business information. Please go back and try again.');
      return false;
    }

    // Validate form
    if (this.productForm.invalid) {
      this.markFormGroupTouched();
      this.showError('Please fill all required fields correctly.');
      return false;
    }

    return true;
  }

  private prepareProductData(): any {
    const formValue = this.productForm.value;
    
    const productData = {
      business_id: this.businessId,
      name: formValue.name.trim(),
      description: formValue.description.trim(),
      cost: formValue.cost.toString(),
      image: '[]' // Since your API expects this field
    };

    console.log('📤 Product data to send:', productData);
    return productData;
  }

  // Helper Methods
  private markFormGroupTouched(): void {
    Object.keys(this.productForm.controls).forEach(key => {
      this.productForm.get(key)?.markAsTouched();
    });
  }

  private resetForm(): void {
    this.productForm.reset();
    this.productImages = [];
    this.imagePreviews = [];
  }

  private navigateBack(): void {
    // Navigate back to business details page
    setTimeout(() => {
      this.router.navigate(['/business-data', this.businessId]);
    }, 1500);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.productForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.productForm.get(fieldName);
    if (!field?.errors) return '';

    if (field.errors['required']) return 'This field is required';
    if (field.errors['minlength']) return `Minimum ${field.errors['minlength'].requiredLength} characters required`;
    if (field.errors['maxlength']) return `Maximum ${field.errors['maxlength'].requiredLength} characters allowed`;
    if (field.errors['min']) return `Minimum value is ${field.errors['min'].min}`;
    if (field.errors['max']) return `Maximum value is ${field.errors['max'].max}`;

    return 'Invalid field';
  }

  canSubmit(): boolean {
    return this.productForm.valid && 
           this.authService.isLoggedIn() &&
           this.businessId > 0;
  }

  // Alert Methods
  private async showSuccess(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'bottom',
      color: 'success',
      buttons: [
        {
          text: 'OK',
          role: 'cancel'
        }
      ]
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

  // Go back to business details
  goBack(): void {
    if (this.businessId) {
      this.router.navigate(['/business-data', this.businessId]);
    } else {
      this.router.navigate(['/business-list']);
    }
  }
}