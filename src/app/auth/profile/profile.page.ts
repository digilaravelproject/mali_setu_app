import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../services/auth.service';
import { ProfileStorageService } from '../../services/profile-storage.service';
import { LoadingController, AlertController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subscription, firstValueFrom } from 'rxjs';
import { addIcons } from 'ionicons';
import { 
  alertCircleOutline, 
  cameraOutline, 
  chevronBack, 
  wifiOutline, 
  personOutline, 
  homeOutline, 
  documentTextOutline,
  createOutline,
  checkmarkOutline,
  lockClosedOutline,
  chevronDownOutline,
  chevronUpOutline,
  eyeOutline,
  eyeOffOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    IonicModule, 
    RouterModule
  ]
})
export class ProfilePage implements OnInit, OnDestroy {

    showCurrentPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;
  // Public properties (accessible in template)
  profileForm: FormGroup;
  base_url = environment.apiUrl;
  isLoading = false;
  isChangingPassword = false;
  profileData: any = null;
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  networkError = false;
  isEditMode = false;
  showPasswordSection = false;
  originalFormData: any = null;

  // Private services (not used in template)
  private profileStorage = inject(ProfileStorageService);
  private authService = inject(AuthService);
  private storageSub!: Subscription;

  constructor(
    private formBuilder: FormBuilder,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    public router: Router,
    private http: HttpClient
  ) {
    // Profile form with password fields
    this.profileForm = this.formBuilder.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      age: [''],
      phone: [''],
      occupation: [''],
      referral_code: [''],
      address: [''],
      nearby_location: [''],
      pincode: [''],
      road_number: [''],
      state: [''],
      city: [''],
      sector: [''],
      district: [''],
      destination: [''],
      about: [''],
      profile_image: [''],
      // Password fields - updated to 8 characters to match backend
      current_password: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(8)]],
      password_confirmation: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });


    // Add all required icons
    addIcons({ 
      chevronBack, 
      'camera-outline': cameraOutline,
      alertCircleOutline, 
      wifiOutline,
      personOutline,
      homeOutline,
      documentTextOutline,
      createOutline,
      checkmarkOutline,
      'lock-closed-outline': lockClosedOutline,
      'chevron-down-outline': chevronDownOutline,
      'chevron-up-outline': chevronUpOutline,
       'eye-outline': eyeOutline,        // ADD THIS
      'eye-off-outline': eyeOffOutline  // ADD THIS
    });
  }
  // Add these methods for password visibility toggle
  public toggleCurrentPasswordVisibility(): void {
    this.showCurrentPassword = !this.showCurrentPassword;
  }

  public toggleNewPasswordVisibility(): void {
    this.showNewPassword = !this.showNewPassword;
  }

  public toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }
    // Add getter methods for input types
  public getCurrentPasswordType(): string {
    return this.showCurrentPassword ? 'text' : 'password';
  }

  public getNewPasswordType(): string {
    return this.showNewPassword ? 'text' : 'password';
  }

  public getConfirmPasswordType(): string {
    return this.showConfirmPassword ? 'text' : 'password';
  }

  // Add getter methods for eye icons
  public getCurrentPasswordIcon(): string {
    return this.showCurrentPassword ? 'eye-off-outline' : 'eye-outline';
  }

  public getNewPasswordIcon(): string {
    return this.showNewPassword ? 'eye-off-outline' : 'eye-outline';
  }

  public getConfirmPasswordIcon(): string {
    return this.showConfirmPassword ? 'eye-off-outline' : 'eye-outline';
  }


  // Custom validator to check if passwords match
  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const passwordConfirmation = control.get('password_confirmation');

    if (!password || !passwordConfirmation) {
      return null;
    }

    // Only validate if password field has value
    if (password.value && password.value !== passwordConfirmation.value) {
      return { passwordMismatch: true };
    }

    return null;
  }

  async ngOnInit(): Promise<void> {
    if (!this.authService.isLoggedIn()) {
      await this.showLoginAlert();
      return;
    }
      this.clearLocalData();
    
    // ✅ LOAD FRESH DATA
    await this.loadFreshProfileData();
    
    this.setupStorageSubscription();

    this.loadCachedProfile();
    await this.loadProfileData();
  }



    private clearLocalData(): void {
    this.profileData = null;
    this.imagePreview = null;
    this.selectedImage = null;
    this.profileForm.reset();
    console.log('🧹 Local profile data cleared');
  }

  // ✅ NEW: Load fresh profile data without cache
  private async loadFreshProfileData(): Promise<void> {
    this.isLoading = true;
    this.networkError = false;

    try {
      console.log('🔄 Loading fresh profile data from API...');
      
      const response: any = await firstValueFrom(this.authService.getProfile());
      
      const profileData = (response as any)?.data?.user || (response as any)?.user || (response as any)?.data || response;
      
      if (profileData) {
        console.log('✅ Fresh profile data loaded:', profileData);
        await this.processProfileData(profileData);
      } else {
        throw new Error('No profile data received');
      }
    } catch (error: any) {
      console.error('❌ Fresh profile load error:', error);
      this.networkError = true;
      
      if (error.message?.includes('Session expired') || error.status === 401) {
        await this.handleSessionExpired();
      } else {
        await this.showErrorAlert(error.message || 'Failed to load profile.');
      }
    } finally {
      this.isLoading = false;
    }
  }

    private async processProfileData(profileData: any): Promise<void> {
    this.profileData = profileData;
    
    // Enhanced referral code handling
    const referralCode = profileData.referral_code || profileData.reffral_code || profileData.referal_code || '';
    
    console.log('📥 Processing profile data for user:', profileData.id);
    
    // Update form with fresh data
    this.profileForm.patchValue({
      name: profileData.name || '',
      email: profileData.email || '',
      age: profileData.age || '',
      phone: profileData.phone || '',
      occupation: profileData.occupation || '',
      referral_code: referralCode,
      address: profileData.address || '',
      nearby_location: profileData.nearby_location || '',
      pincode: profileData.pincode || '',
      road_number: profileData.road_number || '',
      state: profileData.state || '',
      city: profileData.city || '',
      sector: profileData.sector || '',
      district: profileData.district || '',
      destination: profileData.destination || '',
      about: profileData.about || '',
      profile_image: profileData.profile_image || ''
    });
    
    this.originalFormData = { ...this.profileForm.value };
    
    // ✅ IMMEDIATELY update storage with fresh data
    this.profileStorage.setProfileData(profileData);
    
    if (profileData.profile_image) {
      this.imagePreview = profileData.profile_image;
      this.profileStorage.setProfileImage(profileData.profile_image);
    }
    
    console.log('✅ Profile data processed and stored for user:', profileData.id);
  }

  // ✅ ENHANCED: Setup storage subscription with user verification
  private setupStorageSubscription(): void {
    this.storageSub = this.profileStorage.profileData$.subscribe(data => {
      if (data && this.verifyUserData(data)) {
        this.profileData = data;
        
        // Handle both field names when loading from storage
        const referralCode = data.referral_code || data.reffral_code || '';
        const formData = { ...data, referral_code: referralCode };
        
        this.profileForm.patchValue(formData);
        this.originalFormData = { ...this.profileForm.value };
        
        console.log('✅ Storage update received for current user');
      } else if (data) {
        console.warn('🚫 Storage data does not belong to current user, ignoring');
      }
    });
  }

  // ✅ NEW: Verify user data matches current logged-in user
  private verifyUserData(data: any): boolean {
    const currentUser = this.authService.getCurrentUser();
    return currentUser && data && currentUser.id === data.id;
  }

  // ... rest of your existing methods

  // ✅ ENHANCED: Handle successful response
  private async handleSuccessResponse(updatedData: any): Promise<void> {
    try {
      console.log('🔄 Handling success response for user:', this.profileData?.id);
      
      // STRATEGY: Always preserve the referral code from the original form
      const preservedReferralCode = this.originalFormData?.referral_code || 
                                   this.profileForm.get('referral_code')?.value;
      
      // Create the final data with preserved referral code
      const finalData = { 
        ...this.profileData, 
        ...updatedData,
        referral_code: preservedReferralCode,
        reffral_code: preservedReferralCode
      };
      
      this.profileData = finalData;
      
      // ✅ IMMEDIATELY update storage
      this.profileStorage.setProfileData(finalData);
      
      // Update form but preserve referral code
      this.profileForm.patchValue({
        ...updatedData,
        referral_code: preservedReferralCode
      });
      
      // Reset all states
      this.profileForm.markAsPristine();
      this.profileForm.markAsUntouched();
      this.profileStorage.setFormValues(null);
      this.selectedImage = null;
      this.isEditMode = false;
      this.showPasswordSection = false;
      
      // Update original data
      this.originalFormData = { ...this.profileForm.value };
      
      console.log('✅ Profile updated for user:', this.profileData.id);
      
    } catch (error) {
      console.error('❌ Error in handleSuccessResponse:', error);
      await this.showErrorAlert('Profile updated but there was an issue refreshing the display.');
    }
  }

  // PUBLIC METHODS (used in template)

  // Toggle password section visibility


  // Check if form is valid - ONLY checks profile fields, not password fields
  public isFormValid(): boolean {
    // Only validate basic profile form fields
    return !!this.profileForm.get('name')?.valid && 
           !!this.profileForm.get('email')?.valid;
  }



  // Combined submit method for profile update only (no password change)
  public async onSubmit(): Promise<void> {
    if (!this.isFormValid()) {
      this.markAllTouched();
      await this.showErrorAlert('Please fix validation errors before saving.');
      return;
    }

    const loading = await this.loadingCtrl.create({ 
      message: 'Updating profile...',
      spinner: 'crescent'
    });
    await loading.present();

    this.isLoading = true;

    try {
      // Handle profile update only - no password change here
      let imageUrl = null;
      if (this.selectedImage) {
        imageUrl = await this.uploadImage();
      }

      const formData = this.prepareFormData();
      if (imageUrl) {
        formData.profile_image = imageUrl;
      }

      console.log('🚀 Sending update request with data:', formData);

      const response: any = await firstValueFrom(
        this.authService.updateProfile(formData)
      );

      console.log('✅ Update response:', response);

      const responseData = (response as any)?.data?.user || (response as any)?.user || (response as any)?.data || formData;
      const success = (response as any)?.success !== false;

      if (success) {
        this.debugReferralCodeFlow(responseData, formData);
        await this.handleSuccessResponse(responseData);
        
        await this.showAlert('Success', 'Profile updated successfully!');
      } else {
        throw new Error((response as any)?.message || 'Update failed');
      }
    } catch (error: any) {
      console.error('❌ Update error:', error);
      await this.handleApiError(error);
    } finally {
      this.isLoading = false;
      await loading.dismiss();
    }
  }





  // Trigger file input
  public triggerFileInput(): void {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.style.display = 'none';
    fileInput.onchange = (event) => this.onFileSelected(event);
    document.body.appendChild(fileInput);
    fileInput.click();
    document.body.removeChild(fileInput);
  }

  // Go back
  public goBack(): void {
    this.router.navigate(['/tabs/more']);
  }

  // PRIVATE METHODS (only used internally)

  // Get detailed password validation errors




  // Check if password fields have data (for internal use)
  private hasPasswordData(): boolean {
    const currentPassword = this.profileForm.get('current_password')?.value;
    const newPassword = this.profileForm.get('password')?.value;
    return !!(currentPassword && newPassword);
  }



  // Load profile data from API
  public async loadProfileData(): Promise<void> {
    if (this.isLoading) return;
    this.isLoading = true;
    this.networkError = false;

    try {
      const response: any = await firstValueFrom(this.authService.getProfile());
      
      const profileData = (response as any)?.data?.user || (response as any)?.user || (response as any)?.data || response;
      
      if (profileData) {
        this.profileData = profileData;
        
        // Enhanced referral code handling
        const referralCode = profileData.referral_code || profileData.reffral_code || profileData.referal_code || '';
        
        console.log('📥 Profile data received:', profileData);
        console.log('🔤 Referral code extracted:', referralCode);
        
        this.profileForm.patchValue({
          name: profileData.name || '',
          email: profileData.email || '',
          age: profileData.age || '',
          phone: profileData.phone || '',
          occupation: profileData.occupation || '',
          referral_code: referralCode, // Store in frontend field
          address: profileData.address || '',
          nearby_location: profileData.nearby_location || '',
          pincode: profileData.pincode || '',
          road_number: profileData.road_number || '',
          state: profileData.state || '',
          city: profileData.city || '',
          sector: profileData.sector || '',
          district: profileData.district || '',
          destination: profileData.destination || '',
          about: profileData.about || '',
          profile_image: profileData.profile_image || ''
        });
        
        this.originalFormData = { ...this.profileForm.value };
        this.profileStorage.setProfileData(profileData);
        
        if (profileData.profile_image) {
          this.imagePreview = profileData.profile_image;
          this.profileStorage.setProfileImage(profileData.profile_image);
        }
        
        console.log('✅ Profile data loaded successfully');
        console.log('🔤 Final referral code in form:', this.profileForm.get('referral_code')?.value);
      }
    } catch (error: any) {
      console.error('Profile load error:', error);
      this.networkError = true;
      
      if (error.message?.includes('Session expired') || error.status === 401) {
        await this.handleSessionExpired();
      } else {
        await this.showErrorAlert(error.message || 'Failed to load profile.');
      }
    } finally {
      this.isLoading = false;
    }
  }

  // Load cached profile data
  private loadCachedProfile(): void {
    const cachedData = this.profileStorage.getProfileData();
    if (cachedData) {
      this.profileData = cachedData;
      this.profileForm.patchValue(cachedData);
      this.originalFormData = { ...this.profileForm.value };
    }

    const cachedImage = this.profileStorage.getProfileImage();
    if (cachedImage) {
      this.imagePreview = cachedImage;
    }

    const cachedForm = this.profileStorage.getFormValues();
    if (cachedForm) {
      this.profileForm.patchValue(cachedForm);
    }
  }

 
  // Prepare form data for API
  private prepareFormData(): any {
    // Create a copy of the form values
    const formValues = { ...this.profileForm.value };
    
    console.log('📝 Original form values:', formValues);
    console.log('🔤 Referral code from form:', formValues.referral_code);

    // Prepare the data for API - map frontend fields to backend fields
    const formData: any = {
      name: formValues.name,
      email: formValues.email,
      age: formValues.age || null,
      phone: formValues.phone || null,
      occupation: formValues.occupation || null,
      reffral_code: formValues.referral_code || null, // ✅ Map to backend field name
      address: formValues.address || null,
      nearby_location: formValues.nearby_location || null,
      pincode: formValues.pincode || null,
      road_number: formValues.road_number || null,
      state: formValues.state || null,
      city: formValues.city || null,
      sector: formValues.sector || null,
      district: formValues.district || null,
      destination: formValues.destination || null,
      about: formValues.about || null
    };

    // Remove empty strings and convert to null
    Object.keys(formData).forEach(key => {
      if (formData[key] === '') {
        formData[key] = null;
      }
    });

    console.log('📤 Final data being sent to API:', formData);
    console.log('🔤 Referral code being sent:', formData.reffral_code);
    console.log('🔍 All keys in formData:', Object.keys(formData));
    
    return formData;
  }

  // Debug referral code flow
  private debugReferralCodeFlow(updatedData: any, formData: any): void {
    console.log('🔍 Referral Code Flow Debug:');
    console.log('   - Form data sent:', formData.reffral_code);
    console.log('   - Response data received:', updatedData);
    console.log('   - Response referral_code:', updatedData.referral_code);
    console.log('   - Response reffral_code:', updatedData.reffral_code);
    console.log('   - Current form value:', this.profileForm.get('referral_code')?.value);
    console.log('   - Profile data referral:', this.profileData?.referral_code);
    console.log('   - All response keys:', Object.keys(updatedData));
    
    // Check if referral code fields exist in response
    console.log('   - Has referral_code field:', 'referral_code' in updatedData);
    console.log('   - Has reffral_code field:', 'reffral_code' in updatedData);
  }

  // Setup storage subscription
 

  // Upload image
  private async uploadImage(): Promise<string | null> {
    if (!this.selectedImage) return null;

    try {
      const response: any = await firstValueFrom(
        this.authService.uploadProfileImage(this.selectedImage)
      );
      
      return (response as any)?.imageUrl || 
             (response as any)?.data?.imageUrl || 
             (response as any)?.url || null;
    } catch (error) {
      console.error('Image upload error:', error);
      throw new Error('Failed to upload image. Please try again.');
    }
  }

  // File selection handler
  public onFileSelected(event: any): void {
    const file = event.target?.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.showErrorAlert('Please select a valid image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.showErrorAlert('Image size must be less than 5MB');
      return;
    }

    this.selectedImage = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result as string;
      this.profileStorage.setProfileImage(this.imagePreview);
    };
    reader.readAsDataURL(file);
  }

  // Mark all fields as touched for validation
  private markAllTouched(): void {
    Object.keys(this.profileForm.controls).forEach(key => {
      const control = this.profileForm.get(key);
      if (control?.invalid) {
        control.markAsTouched();
      }
    });
  }

  // Handle API errors
  private async handleApiError(error: any): Promise<void> {
    if (error.status === 401 || error.message?.includes('Session expired')) {
      await this.handleSessionExpired();
    } else if (error.error?.errors) {
      const validationErrors = Object.values(error.error.errors).flat();
      await this.showErrorAlert(validationErrors.join('\n'));
    } else {
      await this.showErrorAlert(error.message || 'Unknown error occurred');
    }
  }

  // Handle session expired
  public async handleSessionExpired(): Promise<void> {
    this.profileStorage.clearProfileData();
    const alert = await this.alertCtrl.create({
      header: 'Session Expired',
      message: 'Your session has expired. Please login again.',
      buttons: [{
        text: 'OK',
        handler: () => {
          this.authService.logout();
          this.router.navigate(['/login']);
        }
      }]
    });
    await alert.present();
  }

  // Show error alert
  public async showErrorAlert(message: string): Promise<void> {
    await this.showAlert('Error', message);
  }

  // Show alert
  private async showAlert(header: string, message: string): Promise<void> {
    const alert = await this.alertCtrl.create({ 
      header, 
      message, 
      buttons: ['OK'] 
    });
    await alert.present();
  }

  // Show detailed error alert with better formatting
  private async showDetailedErrorAlert(header: string, message: string): Promise<void> {
    const alert = await this.alertCtrl.create({ 
      header, 
      message,
      cssClass: 'error-alert',
      buttons: ['OK'] 
    });
    await alert.present();
  }

  // Show success alert
  private async showSuccessAlert(header: string, message: string): Promise<void> {
    const alert = await this.alertCtrl.create({ 
      header, 
      message,
      cssClass: 'success-alert',
      buttons: ['OK'] 
    });
    await alert.present();
  }

  // Show login alert
  public async showLoginAlert(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Authentication Required',
      message: 'You need to login to access your profile.',
      buttons: [
        { 
          text: 'Cancel', 
          role: 'cancel', 
          handler: () => this.router.navigate(['/tabs']) 
        },
        { 
          text: 'Login', 
          handler: () => this.router.navigate(['/login']) 
        }
      ]
    });
    await alert.present();
  }

  // Check for unsaved changes
  public hasUnsavedChanges(): boolean {
    return this.profileForm.dirty;
  }

  // Force refresh profile
  public async forceRefreshProfile(): Promise<void> {
    console.log('🔄 Force refreshing profile data...');
    await this.loadProfileData();
  }

  // Test backend referral code
  public async testBackendReferralCode(): Promise<void> {
    console.log('🧪 Testing backend referral code behavior...');
    
    const testData = {
      name: this.profileData.name,
      reffral_code: 'TEST_REFERRAL_123'
    };
    
    try {
      const response: any = await firstValueFrom(
        this.authService.updateProfile(testData)
      );
      
      const responseData = (response as any)?.data?.user || (response as any)?.user || (response as any)?.data || response;
      
      console.log('🔬 Backend test response:', responseData);
      console.log('🔬 Backend test - reffral_code in response:', responseData.reffral_code);
      console.log('🔬 Backend test - referral_code in response:', responseData.referral_code);
      
    } catch (error) {
      console.error('❌ Backend test failed:', error);
    }
  }

  // Cleanup on destroy
  ngOnDestroy(): void {
    if (this.storageSub) {
      this.storageSub.unsubscribe();
    }
    
    if (this.profileForm.dirty) {
      this.profileStorage.setFormValues(this.profileForm.value);
    }
  }


























  // Add these missing methods to your ProfilePage class:

public togglePasswordSection(): void {
  this.showPasswordSection = !this.showPasswordSection;
  
  // Reset password fields when closing the section
  if (!this.showPasswordSection) {
    this.resetPasswordFields();
  }
}

// Enable edit mode - don't affect password section
public enableEditMode(): void {
  this.isEditMode = true;
  this.originalFormData = { ...this.profileForm.value };
  // Don't automatically show/hide password section
}

// Cancel edit mode - don't affect password section
public cancelEditMode(): void {
  this.isEditMode = false;
  this.profileForm.patchValue(this.originalFormData);
  this.selectedImage = null;
  this.imagePreview = this.profileData?.profile_image || null;
  this.profileForm.markAsPristine();
  // Don't reset password section here
}

// Reset password fields method
private resetPasswordFields(): void {
  this.profileForm.patchValue({
    current_password: '',
    password: '',
    password_confirmation: ''
  });
  
  // Reset visibility states
  this.showCurrentPassword = false;
  this.showNewPassword = false;
  this.showConfirmPassword = false;
  
  // Reset validation
  this.profileForm.get('current_password')?.setErrors(null);
  this.profileForm.get('password')?.setErrors(null);
  this.profileForm.get('password_confirmation')?.setErrors(null);
  this.profileForm.updateValueAndValidity();
}

// Enhanced password change method with better error handling
// Enhanced password change method with better error handling
public async onPasswordChange(): Promise<void> {
  // Reset previous errors
  this.resetPasswordErrors();

  if (!this.isPasswordFormValid()) {
    this.markPasswordFormTouched();
    
    // Show specific validation errors
    const errors = this.getPasswordValidationErrors();
    if (errors.length > 0) {
      await this.showErrorAlert(errors.join('\n'));
    } else {
      await this.showErrorAlert('Please fix validation errors before changing password.');
    }
    return;
  }

  this.isChangingPassword = true;

  const loading = await this.loadingCtrl.create({ 
    message: 'Changing password...',
    spinner: 'crescent'
  });
  await loading.present();

  try {
    const passwordData = {
      current_password: this.profileForm.get('current_password')?.value?.trim(),
      password: this.profileForm.get('password')?.value?.trim(),
      password_confirmation: this.profileForm.get('password_confirmation')?.value?.trim()
    };

    console.log('🔐 Changing password with data:', { 
      ...passwordData, 
      current_password: '***', 
      password: '***', 
      password_confirmation: '***' 
    });

    const response: any = await firstValueFrom(
      this.authService.changePassword(passwordData)
    );

    console.log('✅ Password change response:', response);

    if (response.success || response.message?.includes('success')) {
      await this.showSuccessAlert('Success', 'Password changed successfully!');
      this.resetPasswordFields();
      this.showPasswordSection = false;
      
    } else {
      throw new Error(response.message || 'Password change failed');
    }
  } catch (error: any) {
    console.error('❌ Password change error:', error);
    await this.handlePasswordError(error);
  } finally {
    this.isChangingPassword = false;
    await loading.dismiss();
  }
}

// Enhanced password error handler
private async handlePasswordError(error: any): Promise<void> {
  let errorMessage = 'Failed to change password';
  let fieldErrors: { [key: string]: any } = {};

  // Parse different types of errors
  if (error.error?.errors) {
    // Backend validation errors
    const backendErrors = error.error.errors;
    
    if (backendErrors.current_password) {
      errorMessage = Array.isArray(backendErrors.current_password) 
        ? backendErrors.current_password[0] 
        : backendErrors.current_password;
      fieldErrors['current_password'] = { incorrect: true };
    }
    
    if (backendErrors.password) {
      const passwordError = Array.isArray(backendErrors.password) 
        ? backendErrors.password[0] 
        : backendErrors.password;
      errorMessage += `\n${passwordError}`;
      fieldErrors['password'] = { backendError: true };
    }
  } 
  else if (error.message?.includes('Current password is incorrect') || 
           error.message?.includes('current_password') ||
           error.status === 400 && error.error?.message?.includes('current password')) {
    
    errorMessage = 'The current password you entered is incorrect. Please try again.';
    fieldErrors['current_password'] = { incorrect: true };
  } 
  else if (error.message?.includes('Network error') || error.status === 0) {
    errorMessage = 'Network error: Unable to connect to server. Please check your internet connection.';
  } 
  else if (error.status === 422) {
    errorMessage = 'Validation failed. Please check your input and try again.';
  }
  else {
    errorMessage = error.message || 'An unexpected error occurred. Please try again.';
  }

  // Apply field-specific errors
  Object.keys(fieldErrors).forEach(field => {
    this.profileForm.get(field)?.setErrors(fieldErrors[field]);
  });

  // Show detailed error alert
  await this.showDetailedErrorAlert('Password Change Failed', errorMessage);
}

// Helper method to mark password fields as touched
private markPasswordFormTouched(): void {
  const passwordFields = ['current_password', 'password', 'password_confirmation'];
  passwordFields.forEach(field => {
    const control = this.profileForm.get(field);
    if (control?.invalid) {
      control.markAsTouched();
    }
  });
}

// Enhanced password form validation
public isPasswordFormValid(): boolean {
  const currentPassword = this.profileForm.get('current_password')?.value?.trim();
  const newPassword = this.profileForm.get('password')?.value?.trim();
  const confirmPassword = this.profileForm.get('password_confirmation')?.value?.trim();

  // Check if all fields have values
  if (!currentPassword || !newPassword || !confirmPassword) {
    return false;
  }

  // Check new password meets length requirement
  if (newPassword.length < 8) {
    return false;
  }

  // Check if passwords match
  if (newPassword !== confirmPassword) {
    return false;
  }

  return true;
}

// Reset password error states
public resetPasswordErrors(): void {
  this.profileForm.get('current_password')?.setErrors(null);
  this.profileForm.get('password')?.setErrors(null);
  this.profileForm.get('password_confirmation')?.setErrors(null);
  this.profileForm.updateValueAndValidity();
}

// Get detailed password validation errors
private getPasswordValidationErrors(): string[] {
  const errors: string[] = [];
  const currentPassword = this.profileForm.get('current_password');
  const newPassword = this.profileForm.get('password');
  const confirmPassword = this.profileForm.get('password_confirmation');

  if (currentPassword?.errors?.['required'] && currentPassword.touched) {
    errors.push('• Current password is required');
  }

  if (newPassword?.errors?.['required'] && newPassword.touched) {
    errors.push('• New password is required');
  } else if (newPassword?.errors?.['minlength'] && newPassword.touched) {
    errors.push('• Password must be at least 8 characters long');
  }

  if (confirmPassword?.errors?.['required'] && confirmPassword.touched) {
    errors.push('• Please confirm your new password');
  }

  if (this.profileForm.hasError('passwordMismatch') && 
      newPassword?.touched && 
      confirmPassword?.touched) {
    errors.push('• New password and confirmation do not match');
  }

  return errors;
}
}