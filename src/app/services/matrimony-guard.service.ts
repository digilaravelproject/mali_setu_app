// create a new service: matrimony-guard.service.ts
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MatrimonyGuard implements CanActivate {
  
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  async canActivate(): Promise<boolean> {
    // Check if user is logged in
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return false;
    }

    // Check if user already has matrimony profile
    try {
      const profileCheck = await firstValueFrom(this.authService.checkMatrimonyProfile());
      
      if (profileCheck.exists) {
        console.log('✅ User already has matrimony profile, redirecting to matches');
        this.router.navigate(['/tabs/tab1']);
        return false;
      }
      
      return true; // Allow access to registration page
      
    } catch (error) {
      console.error('Error checking profile in guard:', error);
      return true; // Allow access if check fails
    }
  }
}