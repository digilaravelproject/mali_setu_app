import { Component } from '@angular/core';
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
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { addIcons } from 'ionicons';
import { chevronBack, warningOutline } from 'ionicons/icons';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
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
export class ForgotPasswordPage {
  email: string = '';
  isLoading: boolean = false;
  emailError: string = '';
  apiError: string = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private alertController: AlertController
  ) {
    addIcons({ chevronBack, warningOutline });
  }

  validateEmail(): boolean {
    this.emailError = '';
    
    if (!this.email) {
      this.emailError = 'Email address is required';
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      this.emailError = 'Please enter a valid email address';
      return false;
    }

    return true;
  }

  async sendVerificationCode() {
    if (!this.validateEmail()) {
      return;
    }

    this.isLoading = true;
    this.apiError = '';

    try {
      // Call the forgot password API
      const response = await this.authService.forgotPassword(this.email).toPromise();
      
      if (response.success) {
        // Navigate to verify OTP page with email
        this.router.navigate(['/verify-otp'], { 
          state: { email: this.email } 
        });
      } else {
        this.apiError = response.message || 'Failed to send verification code';
      }
    } catch (error: any) {
      console.error('Forgot password error:', error);
      this.apiError = error.message || 'An error occurred. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  goBack() {
    this.router.navigate(['/login']);
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  goToSignup() {
    this.router.navigate(['/signup']);
  }
}