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
  IonSpinner
} from '@ionic/angular/standalone';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { addIcons } from 'ionicons';
import { chevronBack, warningOutline } from 'ionicons/icons';

@Component({
  selector: 'app-verify-otp',
  templateUrl: './verify-otp.page.html',
  styleUrls: ['./verify-otp.page.scss'],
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
export class VerifyOtpPage implements OnInit {
  email: string = '';
  otpCode: string[] = ['', '', '', '', '', ''];
  isLoading: boolean = false;
  apiError: string = '';
  resendTimer: number = 30;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {
    addIcons({ chevronBack, warningOutline });
  }

  ngOnInit() {
    // Get email from navigation state
    const navigation = this.router.getCurrentNavigation();
    this.email = navigation?.extras?.state?.['email'] || '';
    
    if (!this.email) {
      this.goBackToEmail();
      return;
    }

    this.startResendTimer();
  }

  startResendTimer() {
    const timer = setInterval(() => {
      this.resendTimer--;
      if (this.resendTimer <= 0) {
        clearInterval(timer);
      }
    }, 1000);
  }

  onOtpInput(event: any, index: number) {
    const input = event.target;
    const value = input.value;
    
    // Only allow numbers
    if (!/^\d*$/.test(value)) {
      input.value = '';
      this.otpCode[index] = '';
      return;
    }

    if (value && index < 5) {
      const nextInput = document.querySelectorAll('.otp-input')[index + 1] as HTMLInputElement;
      if (nextInput) {
        nextInput.focus();
      }
    }
  }

  onOtpKeyDown(event: KeyboardEvent, index: number) {
    if (event.key === 'Backspace' && !this.otpCode[index] && index > 0) {
      const prevInput = document.querySelectorAll('.otp-input')[index - 1] as HTMLInputElement;
      if (prevInput) {
        prevInput.focus();
      }
    }
  }

  onOtpPaste(event: ClipboardEvent) {
    event.preventDefault();
    const pasteData = event.clipboardData?.getData('text').slice(0, 6);
    
    if (pasteData && /^\d+$/.test(pasteData)) {
      for (let i = 0; i < pasteData.length; i++) {
        if (i < 6) {
          this.otpCode[i] = pasteData[i];
        }
      }
      
      // Focus last input
      const lastInput = document.querySelectorAll('.otp-input')[Math.min(pasteData.length - 1, 5)] as HTMLInputElement;
      if (lastInput) {
        lastInput.focus();
      }
    }
  }

  isOtpComplete(): boolean {
    return this.otpCode.every(digit => digit !== '');
  }

  async verifyOtp() {
    if (!this.isOtpComplete()) {
      return;
    }

    this.isLoading = true;
    this.apiError = '';

    try {
      const otp = this.otpCode.join('');
      const response = await this.authService.verifyOtp(this.email, otp).toPromise();
      
      if (response.success) {
        // Navigate to reset password page
        this.router.navigate(['/reset-password'], { 
          state: { 
            email: this.email,
            otp: otp
          } 
        });
      } else {
        this.apiError = response.message || 'Invalid verification code';
      }
    } catch (error: any) {
      console.error('Verify OTP error:', error);
      this.apiError = error.message || 'An error occurred. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  async resendCode() {
    if (this.resendTimer > 0) {
      return;
    }

    this.isLoading = true;
    this.apiError = '';

    try {
      const response = await this.authService.forgotPassword(this.email).toPromise();
      
      if (response.success) {
        this.resendTimer = 30;
        this.startResendTimer();
        this.apiError = ''; // Clear any previous errors
      } else {
        this.apiError = response.message || 'Failed to resend code';
      }
    } catch (error: any) {
      console.error('Resend code error:', error);
      this.apiError = error.message || 'An error occurred. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  goBack() {
    this.router.navigate(['/forgot-password']);
  }

  goBackToEmail() {
    this.router.navigate(['/forgot-password']);
  }

  goToSignup() {
    this.router.navigate(['/signup']);
  }
}