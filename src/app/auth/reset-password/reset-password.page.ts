import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonInput, 
  IonButton, 
  IonIcon, 
  IonButtons, 
  IonBackButton,
  IonSpinner,
  AlertController
} from '@ionic/angular/standalone';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { addIcons } from 'ionicons';
import { chevronBack, eye, eyeOff, warningOutline } from 'ionicons/icons';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.page.html',
  styleUrls: ['./reset-password.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonInput, 
    IonButton, 
    IonIcon, 
    IonButtons, 
    IonBackButton,
    IonSpinner,
    CommonModule, 
    FormsModule
  ]
})
export class ResetPasswordPage implements OnInit {
  email: string = '';
  otp: string = '';
  newPassword: string = '';
  confirmPassword: string = '';
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  isLoading: boolean = false;
  passwordError: string = '';
  confirmPasswordError: string = '';
  apiError: string = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private alertController: AlertController
  ) {
    addIcons({ chevronBack, eye, eyeOff, warningOutline });
  }

  ngOnInit() {
    // Get email and OTP from navigation state
    const navigation = this.router.getCurrentNavigation();
    this.email = navigation?.extras?.state?.['email'] || '';
    this.otp = navigation?.extras?.state?.['otp'] || '';
    
    if (!this.email || !this.otp) {
      this.goBackToVerify();
      return;
    }
  }

  get hasMinLength(): boolean {
    return this.newPassword.length >= 8;
  }

  get hasUpperCase(): boolean {
    return /[A-Z]/.test(this.newPassword);
  }

  get hasLowerCase(): boolean {
    return /[a-z]/.test(this.newPassword);
  }

  get hasNumber(): boolean {
    return /[0-9]/.test(this.newPassword);
  }

  get hasSpecialChar(): boolean {
    return /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(this.newPassword);
  }

  validatePassword(): boolean {
    this.passwordError = '';
    
    if (!this.newPassword) {
      this.passwordError = 'Password is required';
      return false;
    }

    if (!this.hasMinLength) {
      this.passwordError = 'Password must be at least 8 characters long';
      return false;
    }

    if (!this.hasUpperCase) {
      this.passwordError = 'Password must contain at least one uppercase letter';
      return false;
    }

    if (!this.hasLowerCase) {
      this.passwordError = 'Password must contain at least one lowercase letter';
      return false;
    }

    if (!this.hasNumber) {
      this.passwordError = 'Password must contain at least one number';
      return false;
    }

    if (!this.hasSpecialChar) {
      this.passwordError = 'Password must contain at least one special character';
      return false;
    }

    return true;
  }

  validateConfirmPassword(): boolean {
    this.confirmPasswordError = '';
    
    if (!this.confirmPassword) {
      this.confirmPasswordError = 'Please confirm your password';
      return false;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.confirmPasswordError = 'Passwords do not match';
      return false;
    }

    return true;
  }

  isFormValid(): boolean {
    return this.validatePassword() && this.validateConfirmPassword();
  }

  async resetPassword() {
    if (!this.validatePassword() || !this.validateConfirmPassword()) {
      return;
    }

    this.isLoading = true;
    this.apiError = '';

    try {
      const response = await this.authService.resetPassword(
        this.email,
        this.otp,
        this.newPassword,
        this.confirmPassword
      ).toPromise();
      
      if (response.success) {
        await this.showSuccessAlert();
        this.router.navigate(['/login']);
      } else {
        this.apiError = response.message || 'Failed to reset password';
      }
    } catch (error: any) {
      console.error('Reset password error:', error);
      this.apiError = error.message || 'An error occurred. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  async showSuccessAlert() {
    const alert = await this.alertController.create({
      header: 'Success!',
      message: 'Your password has been reset successfully. You can now login with your new password.',
      buttons: ['OK'],
      cssClass: 'success-alert'
    });

    await alert.present();
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  goBack() {
    this.router.navigate(['/verify-otp']);
  }

  goBackToVerify() {
    this.router.navigate(['/verify-otp']);
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  goToSignup() {
    this.router.navigate(['/signup']);
  }
}