import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IonicModule, AlertController, LoadingController, ToastController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterLink } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  businessOutline, 
  trashOutline, 
  refreshOutline, 
  warningOutline,
  checkmarkCircleOutline,
  timeOutline,
  closeCircleOutline,
  arrowBackOutline
} from 'ionicons/icons';
import { BusinessMixService, Business, Category } from '../../services/business-mix.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-business-edit',
  templateUrl: './business-edit.page.html',
  styleUrls: ['./business-edit.page.scss'],
  imports: [IonicModule, CommonModule, FormsModule, ReactiveFormsModule, RouterLink]
})
export class BusinessEditPage implements OnInit {
  businessForm: FormGroup;
  business: Business | null = null;
  categories: Category[] = [];
  loading = true;
  updateLoading = false;
  error: string | null = null;
  businessId!: number;

  constructor(
    private formBuilder: FormBuilder,
    private businessMixService: BusinessMixService,
    private authService: AuthService,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private toastController: ToastController,
    private route: ActivatedRoute,
    private router: Router
  ) {
    addIcons({ 
      businessOutline, 
      trashOutline, 
      refreshOutline, 
      warningOutline,
      checkmarkCircleOutline,
      timeOutline,
      closeCircleOutline,
      arrowBackOutline
    });
    
    this.businessForm = this.createForm();
  }

  ngOnInit(): void {
    this.getBusinessIdFromRoute();
    this.loadBusinessDetails();
  }

  private createForm(): FormGroup {
    return this.formBuilder.group({
      business_name: ['', [Validators.required, Validators.minLength(2)]],
      business_type: ['', [Validators.required]],
      category_id: ['', [Validators.required, Validators.min(1)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      contact_email: ['', [Validators.required, Validators.email]],
      contact_phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10,15}$/)]],
      website: ['']
    });
  }

  private getBusinessIdFromRoute(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id && !isNaN(+id) && +id > 0) {
        this.businessId = +id;
        console.log('✅ Business ID from route:', this.businessId);
      } else {
        this.error = 'Invalid business ID';
        this.loading = false;
      }
    });
  }

  async loadBusinessDetails(): Promise<void> {
    if (!this.businessId) return;

    try {
      const businessData = await this.businessMixService.getBusinessById(this.businessId).toPromise();
      
      if (businessData) {
        this.business = businessData;
        this.patchFormValues();
        await this.loadCategories();
      } else {
        this.error = 'Business not found';
      }
      
    } catch (error: any) {
      this.error = error.message || 'Failed to load business details';
      console.error('❌ Error loading business:', error);
    } finally {
      this.loading = false;
    }
  }

  private patchFormValues(): void {
    if (!this.business) return;

    this.businessForm.patchValue({
      business_name: this.business.business_name,
      business_type: this.business.business_type,
      category_id: this.business.category_id,
      description: this.business.description,
      contact_email: this.business.contact_email,
      contact_phone: this.business.contact_phone,
      website: this.business.website || ''
    });
  }

  private async loadCategories(): Promise<void> {
    try {
      this.categories = [
        { id: 1, name: 'Retail', description: 'Retail business', photo: '', is_active: true, created_at: '', updated_at: '' },
        { id: 2, name: 'Services', description: 'Service business', photo: '', is_active: true, created_at: '', updated_at: '' },
        { id: 3, name: 'Manufacturing', description: 'Manufacturing business', photo: '', is_active: true, created_at: '', updated_at: '' },
        { id: 4, name: 'Technology', description: 'Technology business', photo: '', is_active: true, created_at: '', updated_at: '' },
        { id: 5, name: 'Healthcare', description: 'Healthcare business', photo: '', is_active: true, created_at: '', updated_at: '' }
      ];
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }

  // UPDATED: onSubmit method with success popup and redirect
  async onSubmit(): Promise<void> {
    if (!this.validateForm()) return;

    this.updateLoading = true;
    const loading = await this.loadingController.create({
      message: 'Updating business...',
      spinner: 'crescent'
    });
    
    await loading.present();

    try {
      const formData = this.prepareFormData();
      console.log('📤 Updating business with data:', formData);

      const response = await this.businessMixService.updateBusiness(this.businessId, formData).toPromise();
      
      await loading.dismiss();
      this.updateLoading = false;
      
      console.log('✅ Business update response:', response);
      
      // ✅ SUCCESS: Show success popup
      await this.showSuccessPopup('Business Updated Successfully!', 'Your business details have been updated successfully.');
      
    } catch (error: any) {
      await loading.dismiss();
      this.updateLoading = false;
      
      console.error('❌ Business update error:', error);
      this.showError(error.message || 'Failed to update business. Please try again.');
    }
  }

  // NEW: Show success popup with automatic redirect
  private async showSuccessPopup(title: string, message: string): Promise<void> {
    const alert = await this.alertController.create({
      header: title,
      message: message,
      buttons: [
        {
          text: 'OK',
          handler: () => {
            // ✅ REDIRECT: Navigate to business-list after user clicks OK
            this.redirectToBusinessList();
          }
        }
      ],
      backdropDismiss: false, // User must click OK
      cssClass: 'success-alert'
    });

    await alert.present();

    // ✅ AUTO REDIRECT: Also redirect automatically after 3 seconds if user doesn't click
    setTimeout(() => {
      alert.dismiss().then(() => {
        this.redirectToBusinessList();
      });
    }, 3000);
  }

  // NEW: Redirect to business list with refresh
  private redirectToBusinessList(): void {
    console.log('🔄 Redirecting to business list...');
    this.router.navigate(['/business-list'], {
      queryParams: { 
        refresh: new Date().getTime(),
        updated: true 
      }
    });
  }

  // UPDATED: Delete business with success popup and redirect
  async deleteBusiness(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirm Delete',
      message: `Are you sure you want to delete "${this.business?.business_name}"? This action cannot be undone and all associated products and services will be lost.`,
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

  // UPDATED: Confirm delete with success popup
  private async confirmDelete(): Promise<void> {
    const loading = await this.loadingController.create({
      message: 'Deleting business...',
      spinner: 'crescent'
    });
    
    await loading.present();

    try {
      const response = await this.businessMixService.deleteBusiness(this.businessId).toPromise();
      
      await loading.dismiss();
      
      console.log('✅ Business delete response:', response);
      
      // ✅ SUCCESS: Show success popup for delete
      await this.showSuccessPopup('Business Deleted Successfully!', 'The business has been deleted successfully.');
      
    } catch (error: any) {
      await loading.dismiss();
      
      console.error('❌ Business deletion error:', error);
      this.showError(error.message || 'Failed to delete business. Please try again.');
    }
  }

  // Helper Methods
  private validateForm(): boolean {
    if (this.businessForm.invalid) {
      this.markFormGroupTouched();
      this.showError('Please fill all required fields correctly.');
      return false;
    }
    return true;
  }

  private prepareFormData(): any {
    const formValue = this.businessForm.value;

    const businessData = {
      business_name: formValue.business_name,
      business_type: formValue.business_type,
      category_id: formValue.category_id,
      description: formValue.description,
      contact_phone: formValue.contact_phone,
      contact_email: formValue.contact_email,
      website: formValue.website || null
    };

    console.log('📦 Business update data prepared:', businessData);
    return businessData;
  }

  private markFormGroupTouched(): void {
    Object.keys(this.businessForm.controls).forEach(key => {
      this.businessForm.get(key)?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.businessForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.businessForm.get(fieldName);
    if (!field?.errors) return '';

    if (field.errors['required']) return 'This field is required';
    if (field.errors['minlength']) return `Minimum ${field.errors['minlength'].requiredLength} characters required`;
    if (field.errors['min']) return `Minimum value is ${field.errors['min'].min}`;
    if (field.errors['email']) return 'Please enter a valid email address';
    if (field.errors['pattern']) return 'Please enter a valid phone number';

    return 'Invalid field';
  }

  canSubmit(): boolean {
    return this.businessForm.valid && !this.updateLoading;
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

  // NEW: Show success toast (for non-critical success messages)
  private async showSuccessToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      position: 'bottom',
      color: 'success',
      cssClass: 'success-toast'
    });
    await toast.present();
  }

  // Error alert method
  private async showError(message: string): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Error',
      message: message,
      buttons: ['OK'],
      cssClass: 'error-alert'
    });
    await alert.present();
  }

  // Refresh when page is accessed
  ionViewWillEnter(): void {
    console.log('🔄 Business Edit Page - Refreshing data...');
    this.loadBusinessDetails();
  }
}