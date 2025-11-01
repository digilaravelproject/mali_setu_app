import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent, 
  IonItem, 
  IonInput, 
  IonSelect, 
  IonSelectOption, 
  IonButton, 
  IonTextarea, 
  IonLabel,
  IonSpinner,
  IonCard,
  IonCardContent,
  IonIcon,
  IonBackButton,
  IonButtons,
  AlertController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  businessOutline, 
  callOutline,
  mailOutline,
  checkmarkCircleOutline,
  chevronBack,
  closeOutline,
  gridOutline,
  listOutline,
  documentTextOutline,
  globeOutline, chevronDown } from 'ionicons/icons';
import { BusinessRegisterService, BusinessCategory, BusinessRegistrationData } from '../../services/business-register.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-business-register',
  templateUrl: './business-register.page.html',
  styleUrls: ['./business-register.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonTextarea,
    IonLabel,
    IonSpinner,
    IonCard,
    IonCardContent,
    IonIcon,
    IonBackButton,
    IonButtons
  ]
})
export class BusinessRegisterPage implements OnInit {
  // Form data
  businessData: BusinessRegistrationData = {
    business_name: '',
    business_type: 'product',
    category_id: 0,
    description: '',
    contact_phone: '',
    contact_email: '',
    website: '',
    photos: []
  };

  // UI state
  categories: BusinessCategory[] = [];
  loading = false;
  submitting = false;
  error: string | null = null;
  success = false;
  successMessage = '';
  
  // Field-specific error states
  fieldErrors: { [key: string]: string } = {};
  phoneErrorMessage = 'Contact phone is required';
  emailErrorMessage = 'Contact email is required';

  // Business types
  businessTypes = [
    { value: 'product', label: 'Product Business' },
    { value: 'service', label: 'Service Business' }
  ];

  constructor(
    private businessRegisterService: BusinessRegisterService,
    private authService: AuthService,
    private router: Router,
    private alertController: AlertController
  ) {
    addIcons({businessOutline,gridOutline,chevronDown,listOutline,documentTextOutline,callOutline,mailOutline,globeOutline,checkmarkCircleOutline,chevronBack,closeOutline});
  }

  ngOnInit() {
    this.checkAuthentication();
    this.loadCategories();
  }

  checkAuthentication() {
    if (!this.authService.isLoggedIn()) {
      this.error = 'Please login to register a business';
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 2000);
      return;
    }
  }

  loadCategories() {
    this.loading = true;
    this.businessRegisterService.getBusinessCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        this.loading = false;
        console.log('✅ Loaded categories:', categories);
        
        // Auto-select first category if none selected
        if (this.categories.length > 0 && !this.businessData.category_id) {
          this.businessData.category_id = this.categories[0].id;
        }
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        this.error = 'Failed to load business categories. Using default categories.';
        this.loading = false;
        
        // Use fallback categories
        this.categories = this.businessRegisterService.getFallbackCategories();
        
        // Auto-select first category
        if (this.categories.length > 0) {
          this.businessData.category_id = this.categories[0].id;
        }
      }
    });
  }

  showError(fieldName: string): boolean {
    return !!this.fieldErrors[fieldName];
  }

  validateForm(): boolean {
    // Clear previous errors
    this.error = null;
    this.fieldErrors = {};
    this.phoneErrorMessage = 'Contact phone is required';
    this.emailErrorMessage = 'Contact email is required';

    // Business Name validation
    if (!this.businessData.business_name?.trim()) {
      this.fieldErrors['business_name'] = 'Business name is required';
    }

    // Category validation
    if (!this.businessData.category_id || this.businessData.category_id === 0) {
      this.fieldErrors['category_id'] = 'Please select a business category';
    }

    // Description validation
    if (!this.businessData.description?.trim()) {
      this.fieldErrors['description'] = 'Business description is required';
    }

    // Phone validation
    if (!this.businessData.contact_phone?.trim()) {
      this.fieldErrors['contact_phone'] = 'Contact phone is required';
      this.phoneErrorMessage = 'Contact phone is required';
    } else {
      const phoneRegex = /^\d{10}$/;
      const cleanPhone = this.businessData.contact_phone.replace(/\D/g, '');
      if (!phoneRegex.test(cleanPhone)) {
        this.fieldErrors['contact_phone'] = 'Please enter a valid 10-digit phone number';
        this.phoneErrorMessage = 'Please enter a valid 10-digit phone number';
      }
    }

    // Email validation
    if (!this.businessData.contact_email?.trim()) {
      this.fieldErrors['contact_email'] = 'Contact email is required';
      this.emailErrorMessage = 'Contact email is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(this.businessData.contact_email)) {
        this.fieldErrors['contact_email'] = 'Please enter a valid email address';
        this.emailErrorMessage = 'Please enter a valid email address';
      }
    }

    return Object.keys(this.fieldErrors).length === 0;
  }

  async onSubmit() {
    if (!this.validateForm()) {
      return;
    }

    this.submitting = true;
    this.error = null;

    console.log('📝 Submitting business registration:', this.businessData);

    // Ensure phone number is clean (only digits)
    this.businessData.contact_phone = this.businessData.contact_phone.replace(/\D/g, '');

    this.businessRegisterService.registerBusiness(this.businessData).subscribe({
      next: (response) => {
        console.log('✅ Business registration successful:', response);
        this.submitting = false;
        this.success = true;
        this.successMessage = response.message || 'Business registered successfully!';
        
        // Show success alert with "Thank You" message
        this.showSuccessAlert(response);
      },
      error: (error) => {
        console.error('❌ Business registration failed:', error);
        this.error = error.message || 'Failed to register business. Please try again.';
        this.submitting = false;
        
        // Show error alert for better visibility
        this.showErrorAlert(error.message || 'Registration failed');
      }
    });
  }

  async showSuccessAlert(response: any) {
    const alert = await this.alertController.create({
      header: 'Success! 🎉',
      message: `Your business "${this.businessData.business_name}" has been registered successfully!`,
      cssClass: 'success-popup',
      buttons: [
        {
          text: 'View Business List',
          role: 'confirm',
          cssClass: 'success-ok-btn',
          handler: () => {
            this.redirectToBusinessList();
          }
        },
        {
          text: 'Add Another Business',
          role: 'cancel',
          cssClass: 'success-add-btn',
          handler: () => {
            this.resetForm();
          }
        }
      ]
    });

    await alert.present();
  }

  async showErrorAlert(errorMessage: string) {
    const alert = await this.alertController.create({
      header: 'Registration Failed',
      message: errorMessage,
      buttons: ['OK']
    });

    await alert.present();
  }

  resetForm() {
    this.businessData = {
      business_name: '',
      business_type: 'product',
      category_id: this.categories.length > 0 ? this.categories[0].id : 0,
      description: '',
      contact_phone: '',
      contact_email: '',
      website: '',
      photos: []
    };
    this.success = false;
    this.error = null;
    this.fieldErrors = {};
  }

  // Redirect to business list page
  redirectToBusinessList() {
    this.router.navigate(['/business-list'], { 
      replaceUrl: true,
      state: { 
        showSuccessToast: true,
        message: 'Business registered successfully!' 
      }
    });
  }

  // Go back to business list (used by cancel button and back button)
  goBack() {
    this.router.navigate(['/business-list']);
  }

  onPhoneInput(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length > 10) {
      value = value.substring(0, 10);
    }
    this.businessData.contact_phone = value;
    
    // Clear phone error when user starts typing
    if (value && this.fieldErrors['contact_phone']) {
      delete this.fieldErrors['contact_phone'];
    }
  }

  clearError() {
    this.error = null;
  }
}