import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonInput, IonButton, IonIcon, IonButtons, IonBackButton, IonSpinner, AlertController } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { addIcons } from 'ionicons';
import { chevronBack, eye, eyeOff } from 'ionicons/icons';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.page.html',
  styleUrls: ['./change-password.page.scss'],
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
export class ChangePasswordPage implements OnInit {
  currentPassword: string = '';
  newPassword: string = '';
  confirmPassword: string = '';
  showCurrentPassword: boolean = false;
  showNewPassword: boolean = false;
  showConfirmPassword: boolean = false;
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private alertController: AlertController
  ) {
    addIcons({ chevronBack, eye, eyeOff });
  }

  ngOnInit() {}

  async changePassword() {
    // Reset messages
    this.errorMessage = '';
    this.successMessage = '';

    // Validation
    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    if (this.newPassword.length < 6) {
      this.errorMessage = 'New password must be at least 6 characters long';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'New passwords do not match';
      return;
    }

    if (this.currentPassword === this.newPassword) {
      this.errorMessage = 'New password must be different from current password';
      return;
    }

    this.isLoading = true;

    try {
      const passwordData = {
        current_password: this.currentPassword,
        password: this.newPassword,
        password_confirmation: this.confirmPassword
      };

      const response = await this.authService.changePassword(passwordData).toPromise();
      
      if (response.success) {
        this.successMessage = response.message || 'Password changed successfully!';
        
        // Show success alert
        const alert = await this.alertController.create({
          header: 'Success',
          message: 'Your password has been changed successfully!',
          buttons: [
            {
              text: 'OK',
              handler: () => {
                // Redirect to login page or profile page
                this.router.navigate(['/login']);
              }
            }
          ]
        });
        
        await alert.present();
      } else {
        this.errorMessage = response.message || 'Failed to change password';
      }
    } catch (error: any) {
      console.error('Change password error:', error);
      this.errorMessage = error.message || 'An error occurred. Please try again.';
      
      // Show error alert
      const alert = await this.alertController.create({
        header: 'Error',
        message: this.errorMessage,
        buttons: ['OK']
      });
      
      await alert.present();
    } finally {
      this.isLoading = false;
    }
  }

  toggleCurrentPasswordVisibility() {
    this.showCurrentPassword = !this.showCurrentPassword;
  }

  toggleNewPasswordVisibility() {
    this.showNewPassword = !this.showNewPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  getPasswordType(field: string): string {
    switch (field) {
      case 'current': return this.showCurrentPassword ? 'text' : 'password';
      case 'new': return this.showNewPassword ? 'text' : 'password';
      case 'confirm': return this.showConfirmPassword ? 'text' : 'password';
      default: return 'password';
    }
  }

  getPasswordIcon(field: string): string {
    switch (field) {
      case 'current': return this.showCurrentPassword ? 'eye-off' : 'eye';
      case 'new': return this.showNewPassword ? 'eye-off' : 'eye';
      case 'confirm': return this.showConfirmPassword ? 'eye-off' : 'eye';
      default: return 'eye';
    }
  }
}