import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-flash-screen',
  templateUrl: './flash-screen.page.html',
  styleUrls: ['./flash-screen.page.scss'],
  standalone: true,
  imports: [IonHeader, IonContent, CommonModule, FormsModule]
})
export class FlashScreenPage implements OnInit, OnDestroy {
  imageError: boolean = false;
  progress: number = 0;
  countdown: number = 3;
  showCountdown: boolean = false;
  
  private intervalId: any;
  private countdownIntervalId: any;
  private progressIntervalId: any;

  constructor(private authService: AuthService, private router: Router) {}
  
  async ngOnInit() {
    // Start progress animation immediately
    this.startProgressAnimation();
    
    // Wait for auth state initialization
    const isLoggedIn = await this.authService.waitForAuthInit();

    // Start countdown after 1.5 seconds (when progress is around 50%)
    setTimeout(() => {
      this.showCountdown = true;
      this.startCountdown(isLoggedIn);
    }, 1500);
  }

  ngOnDestroy() {
    // Clear all timers to prevent memory leaks
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    if (this.countdownIntervalId) {
      clearInterval(this.countdownIntervalId);
    }
    if (this.progressIntervalId) {
      clearInterval(this.progressIntervalId);
    }
  }

  // Handle image loading errors
  handleImageError(event: any) {
    console.error('Error loading image:', event);
    this.imageError = true;
  }

  // Animate progress bar smoothly
  private startProgressAnimation() {
    const duration = 3000; // 3 seconds total
    const steps = 100;
    const increment = 100 / steps;
    const intervalTime = duration / steps;
    
    this.progressIntervalId = setInterval(() => {
      if (this.progress < 100) {
        this.progress += increment;
        // Ensure we don't go over 100%
        if (this.progress > 100) {
          this.progress = 100;
        }
      } else {
        clearInterval(this.progressIntervalId);
      }
    }, intervalTime);
  }

  // Start countdown timer
  private startCountdown(isLoggedIn: boolean) {
    this.countdownIntervalId = setInterval(() => {
      if (this.countdown > 1) {
        this.countdown--;
      } else {
        clearInterval(this.countdownIntervalId);
        this.navigateToDestination(isLoggedIn);
      }
    }, 1000);
  }

  // Navigate to appropriate destination
  private navigateToDestination(isLoggedIn: boolean) {
    if (isLoggedIn) {
      console.log('✅ Token found → Going to Home');
      this.router.navigateByUrl('/tabs/home', { replaceUrl: true });
    } else {
      console.log('❌ No token → Going to Login');
      this.router.navigateByUrl('/login', { replaceUrl: true });
    }
  }
}