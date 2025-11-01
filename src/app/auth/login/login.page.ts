import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { 
  IonButton, 
  IonInput, 
  IonContent, 
  IonSpinner, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonButtons, 
  IonIcon, 
  IonAlert,
  ToastController, 
  IonLoading,
  LoadingController
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { addIcons } from 'ionicons';
import { chevronBack, logInOutline, logoFacebook, checkmarkCircle, star, heart, rocket, eyeOffOutline, eyeOutline, logoGoogle, mail } from 'ionicons/icons';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonLoading, 
    CommonModule, 
    ReactiveFormsModule, 
    RouterModule, 
    IonContent, 
    IonHeader, 
    IonToolbar, 
    IonTitle, 
    IonButtons, 
    IonButton, 
    IonInput, 
    IonIcon, 
    IonSpinner, 
    IonAlert
  ]
})
export class LoginPage {
  loginForm: FormGroup;
  isLoading = false;
  showErrorAlert = false;
  errorMessage = '';
  returnUrl = '/tabs/home';
  showPassword = false;
  showSuccessPopup = false;

  alertButtons = [
    {
      text: 'OK',
      role: 'cancel',
      handler: () => {
        this.onAlertDismiss();
      }
    }
  ];
  private toastController = inject(ToastController);
  private loadingController = inject(LoadingController);

  constructor(
    private fb: FormBuilder, 
    private authService: AuthService, 
    private router: Router,
    private route: ActivatedRoute
  ) {
    addIcons({
      chevronBack, checkmarkCircle, logInOutline, star, heart, rocket, 
      eyeOffOutline, eyeOutline, logoGoogle, logoFacebook, mail
    });

    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/tabs/home';
  }

  // Toggle password visibility
  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  // Main login method with comprehensive error handling
  onSubmit() {
    if (this.loginForm.invalid) {
      this.markFormTouched();
      this.handleFormValidationErrors();
      return;
    }

    this.isLoading = true;
    const credentials = this.loginForm.value;

    console.log('🚀 Starting login process...', {
      email: credentials.email,
      passwordLength: credentials.password?.length,
      formValid: this.loginForm.valid
    });

    this.authService.login(credentials).subscribe({
      next: (res) => {
        console.log('✅ Login successful response:', res);
        this.isLoading = false;
        
        if (res.success) {
          this.handleLoginSuccess(res);
        } else {
          this.handleBackendError(res.message || 'Login failed unexpectedly');
        }
      },
      error: (err: any) => {
        console.error('💥 Login error:', err);
        this.isLoading = false;
        this.handleLoginError(err);
      }
    });
  }

  // Handle successful login
  private handleLoginSuccess(response: any): void {
    const userType = response.user?.user_type || 'general';
    console.log('👤 User type detected:', userType);
    
    // Show success popup
    this.showSuccessPopup = true;
    
    // Redirect based on user type after 2 seconds
    setTimeout(() => {
      this.redirectBasedOnUserType(userType);
    }, 2000);
  }

  // Comprehensive error handling
  private handleLoginError(error: any): void {
    console.group('🔴 LOGIN ERROR HANDLER');
    console.log('Raw error:', error);
    console.log('Error name:', error?.name);
    console.log('Error message:', error?.message);
    console.log('HTTP status:', error?.status);
    console.log('Error response:', error?.error);
    console.groupEnd();

    let userFriendlyMessage = 'Login failed. Please try again.';

    // Priority 1: Direct error message from AuthService/HTTP
    if (error?.message) {
      userFriendlyMessage = this.extractUserFriendlyMessage(error.message);
    }
    // Priority 2: Backend error response with message
    else if (error?.error?.message) {
      userFriendlyMessage = this.extractUserFriendlyMessage(error.error.message);
    }
    // Priority 3: Backend error response (string or object)
    else if (error?.error) {
      if (typeof error.error === 'string') {
        userFriendlyMessage = this.extractUserFriendlyMessage(error.error);
      } else if (error.error.success === false && error.error.message) {
        userFriendlyMessage = this.extractUserFriendlyMessage(error.error.message);
      }
    }
    // Priority 4: HTTP status codes
    else if (error?.status) {
      userFriendlyMessage = this.getHttpStatusMessage(error.status);
    }
    // Priority 5: Network errors
    else if (error?.status === 0) {
      userFriendlyMessage = 'Network error: Cannot connect to server. Please check your internet connection.';
    }

    this.showError(userFriendlyMessage);
  }

  // Handle backend errors (when success: false but HTTP 200)
  private handleBackendError(message: string): void {
    const userFriendlyMessage = this.extractUserFriendlyMessage(message);
    this.showError(userFriendlyMessage);
  }

  // Extract user-friendly messages from backend responses
  private extractUserFriendlyMessage(message: string): string {
    if (!message) return 'Login failed. Please try again.';

    const messageLower = message.toLowerCase();

    // Common backend error messages and their user-friendly versions
    const errorMappings: { [key: string]: string } = {
      'invalid credentials': 'Invalid email or password. Please check your credentials.',
      'invalid email or password': 'Invalid email or password. Please check your credentials.',
      'user not found': 'No account found with this email address.',
      'account not verified': 'Your account is not verified. Please check your email for verification instructions.',
      'account suspended': 'Your account has been suspended. Please contact support.',
      'cast verification status is not approved': 'Your account cast verification is pending. Please wait for approval or contact support.',
      'email not verified': 'Please verify your email address before logging in.',
      'too many attempts': 'Too many login attempts. Please try again later.',
      'network error': 'Network connection failed. Please check your internet connection.',
      'internal server error': 'Server is temporarily unavailable. Please try again later.',
      'service unavailable': 'Service is temporarily unavailable. Please try again later.'
    };

    // Find matching error message
    for (const [key, value] of Object.entries(errorMappings)) {
      if (messageLower.includes(key)) {
        return value;
      }
    }

    // Default: clean up technical details
    return this.cleanTechnicalDetails(message);
  }

  // Clean technical details from error messages
  private cleanTechnicalDetails(message: string): string {
    return message
      .replace(/Error:|Exception:|at\s+.+\.(java|php|ts|js).*|\[.*\]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^[a-z]/, (char) => char.toUpperCase()); // Capitalize first letter
  }

  // Get HTTP status-based messages
  private getHttpStatusMessage(status: number): string {
    const statusMessages: { [key: number]: string } = {
      0: 'Network error: Cannot connect to server.',
      400: 'Invalid request. Please check your input.',
      401: 'Invalid email or password.',
      403: 'Access denied. Your account may not have permission.',
      404: 'Service not found. Please contact support.',
      422: 'Invalid input data. Please check your email and password format.',
      429: 'Too many login attempts. Please try again later.',
      500: 'Server error. Please try again later.',
      502: 'Server is temporarily unavailable.',
      503: 'Service is temporarily unavailable.'
    };

    return statusMessages[status] || `Login failed (Error ${status}). Please try again.`;
  }

  // Handle form validation errors
  private handleFormValidationErrors(): void {
    const emailControl = this.loginForm.get('email');
    const passwordControl = this.loginForm.get('password');

    if (emailControl?.errors?.['required'] || passwordControl?.errors?.['required']) {
      this.showError('Please enter both email and password');
    } else if (emailControl?.errors?.['email']) {
      this.showError('Please enter a valid email address');
    } else if (passwordControl?.errors?.['minlength']) {
      this.showError('Password must be at least 6 characters long');
    } else {
      this.showError('Please check your input fields');
    }
  }

  // Redirect based on user type
  private redirectBasedOnUserType(userType: string): void {
    console.log('🔄 Redirecting based on user type:', userType);
    
    const routes: { [key: string]: string } = {
      'business': '/tabs/business',
      'volunteer': '/tabs/volunteer', 
      'matrimony': '/tabs/home',
      'individual': '/tabs/home',
      'general': '/tabs/home'
    };

    const targetRoute = routes[userType] || '/tabs/home';
    console.log('🎯 Target route:', targetRoute);
    
    this.router.navigateByUrl(targetRoute, { replaceUrl: true });
  }

  // Utility methods
  private markFormTouched() {
    Object.keys(this.loginForm.controls).forEach(key => {
      this.loginForm.get(key)?.markAsTouched();
    });
  }

  private showError(message: string) {
    this.errorMessage = message;
    this.showErrorAlert = true;
    console.log('📢 Displaying error to user:', message);
  }

  onAlertDismiss() {
    this.showErrorAlert = false;
  }

  private async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'bottom',
      color: color as any
    });
    await toast.present();
  }

  // Navigation methods
  goBack() {
    this.router.navigate(['/flash-screen']);
  }

  forgotPassword() {
    this.router.navigate(['/forgot-password']);
  }

  register() {
    this.router.navigate(['/register']);
  }

  // Demo and testing methods
  useDemoCredentials() {
    this.loginForm.patchValue({
      email: 'demo@example.com',
      password: 'password123'
    });
    this.showToast('Using demo credentials. Change to your actual credentials.', 'warning');
  }

  testExactLogin() {
    const exactCredentials = {
      email: 'darshankondekar01@gmail.com',
      password: 'secret1234'
    };
    
    console.log('🧪 Testing with exact API credentials');
    this.loginForm.patchValue(exactCredentials);
    this.onSubmit();
  }

  // Enhanced social login methods - ONLY THESE SHOULD REMAIN
  async loginWithGoogle() {
    const loading = await this.createLoading('Connecting to Google...');
    
    try {
      await loading.present();
      console.log('🔐 Starting Google login...');
      
      const result = await this.authService.loginWithGoogle();
      await loading.dismiss();
      
      console.log('✅ Google login successful:', result);
      this.handleSocialLoginSuccess(result);
      
    } catch (error: any) {
      await loading.dismiss();
      console.error('❌ Google login error:', error);
      this.handleSocialLoginError(error, 'Google');
    }
  }

  async loginWithFacebook() {
    const loading = await this.createLoading('Connecting to Facebook...');
    
    try {
      await loading.present();
      console.log('🔐 Starting Facebook login...');
      
      const result = await this.authService.loginWithFacebook();
      await loading.dismiss();
      
      console.log('✅ Facebook login successful:', result);
      this.handleSocialLoginSuccess(result);
      
    } catch (error: any) {
      await loading.dismiss();
      console.error('❌ Facebook login error:', error);
      this.handleSocialLoginError(error, 'Facebook');
    }
  }

  private handleSocialLoginSuccess(result: any): void {
    this.showSuccessPopup = true;
    const userType = result?.user?.user_type || 'general';
    
    console.log('🎉 Social login successful, user type:', userType);
    
    setTimeout(() => {
      this.redirectBasedOnUserType(userType);
    }, 2000);
  }

  private handleSocialLoginError(error: any, provider: string): void {
    let userFriendlyMessage = `${provider} login failed.`;
    
    // Map common social login errors
    if (error.message?.includes('cancelled by user')) {
      userFriendlyMessage = `${provider} login was cancelled.`;
    } else if (error.message?.includes('not installed')) {
      userFriendlyMessage = `${provider} app not installed. Please install the app or use email login.`;
    } else if (error.message?.includes('network error')) {
      userFriendlyMessage = 'Network error. Please check your internet connection.';
    } else if (error.message?.includes('not configured')) {
      userFriendlyMessage = `${provider} login is not properly configured. Please contact support.`;
    } else if (error.message?.includes('popup was closed')) {
      userFriendlyMessage = `${provider} login popup was closed. Please try again.`;
    } else if (error.message?.includes('was denied')) {
      userFriendlyMessage = `${provider} login was denied. Please check your permissions.`;
    } else {
      userFriendlyMessage = error.message || `${provider} login failed. Please try again.`;
    }
    
    this.showError(userFriendlyMessage);
  }

  private async createLoading(message: string): Promise<HTMLIonLoadingElement> {
    return await this.loadingController.create({
      message,
      duration: 15000, // Longer timeout for social logins
      spinner: 'crescent',
      backdropDismiss: false,
      showBackdrop: true
    });
  }
}