import { Component, EnvironmentInjector, inject, OnInit, Renderer2 } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, AlertController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { heart, storefront, home, people, ellipsisHorizontalCircle } from 'ionicons/icons';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, CommonModule],
})
export class TabsPage implements OnInit {
  public environmentInjector = inject(EnvironmentInjector);
  isDarkMode = false;
  currentUserType: string = 'general';

  constructor(
    private renderer: Renderer2,
    private authService: AuthService,
    private alertController: AlertController,
    private router: Router
  ) {
    addIcons({
      heart,
      storefront,
      home,
      people,
      ellipsisHorizontalCircle
    });
  }

  ngOnInit() {
    this.checkDarkMode();
    this.loadUserType();
  }

  loadUserType() {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser && currentUser.user_type) {
      this.currentUserType = currentUser.user_type;
    } else {
      const userData = localStorage.getItem('userData');
      if (userData) {
        try {
          const user = JSON.parse(userData);
          this.currentUserType = user.user_type || 'general';
        } catch (e) {
          this.currentUserType = 'general';
        }
      }
    }
    console.log('👤 Current User Type:', this.currentUserType);
  }

// In tabs.page.ts - Update the showUpgradeAlert method
private async showUpgradeAlert(tabName: string) {
  const requiredType = this.getRequiredUserType(tabName);
  const tabDisplayName = this.getTabDisplayName(tabName);
  
  const alert = await this.alertController.create({
    header: 'Feature Access Required',
    message: `The "${tabDisplayName}" features are available to ${requiredType} users. Your current account type (${this.currentUserType}) doesn't have access to this section.`,
    buttons: [
      {
        text: 'OK',
        role: 'cancel'
      },
      {
        text: 'View Profile',
        handler: () => {
          this.router.navigate(['/tabs/more']);
        }
      }
    ],
    cssClass: 'upgrade-alert'
  });
  
  await alert.present();
}

  // Method to check if tab is accessible for current user type

  // In tabs.page.ts - Update the onTabClick method
async onTabClick(tabName: string, event: Event) {
  console.log(`🖱️ Tab clicked: ${tabName}, User type: ${this.currentUserType}`);
  
  // Check if tab is accessible for current user type
  if (!this.isTabAccessible(tabName)) {
    event.preventDefault();
    event.stopPropagation();
    
    console.log(`🚫 Access denied for ${this.currentUserType} to ${tabName}`);
    await this.showUpgradeAlert(tabName);
    return false;
  }
  
  console.log(`✅ Access granted for ${this.currentUserType} to ${tabName}`);
  return true;
}

  // Show upgrade alert directly (no click counting)

isTabAccessible(tabName: string): boolean {
  const userType = this.currentUserType;
  
  console.log(`🔍 Checking access: ${userType} -> ${tabName}`);
  
  // Access rules for each user type
  const accessRules: Record<string, string[]> = {
    'business': ['business', 'more'],           // Business users: only business & more tabs
    'volunteer': ['volunteer', 'more'],         // Volunteer users: only volunteer & more tabs
    'matrimony': ['matrimony', 'home', 'more'], // Matrimony users: matrimony, home & more tabs
    'individual': ['home', 'matrimony', 'business', 'volunteer', 'more'], // Individual: all tabs
    'general': ['home', 'matrimony', 'business', 'volunteer', 'more']     // General: all tabs
  };

  const allowedTabs = accessRules[userType] || [];
  const isAllowed = allowedTabs.includes(tabName);
  
  console.log(`📋 Allowed tabs for ${userType}:`, allowedTabs);
  console.log(`✅ ${tabName} access:`, isAllowed);
  
  return isAllowed;
}
  // Get required user type for a tab
  private getRequiredUserType(tabName: string): string {
    switch(tabName) {
      case 'matrimony':
      case 'home':
        return 'matrimony';
      case 'business':
        return 'business';
      case 'volunteer':
        return 'volunteer';
      default:
        return 'general';
    }
  }

  // Get display name for tab
  private getTabDisplayName(tabName: string): string {
    switch(tabName) {
      case 'matrimony': return 'Matrimony';
      case 'business': return 'Business';
      case 'home': return 'Home';
      case 'volunteer': return 'Volunteer';
      case 'more': return 'More';
      default: return tabName;
    }
  }

  // Navigate to registration with pre-selected user type
  private navigateToRegistration(userType: string) {
    console.log(`🔄 Navigating to registration for user type: ${userType}`);
    this.router.navigate(['/register'], {
      state: { 
        preSelectedUserType: userType,
        redirectReason: `To access ${userType} features` 
      }
    });
  }

  // Remove all disabled styling and lock icons - tabs will always look normal
  getTabButtonClass(tabName: string): string {
    return ''; // Always return empty string - no disabled styling
  }

  // Remove disabled attribute - tabs will always be clickable
  isTabDisabled(tabName: string): boolean {
    return false; // Always return false - no disabled state
  }

  checkDarkMode() {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
      this.isDarkMode = prefersDark.matches;
      this.updateDarkModeClass();
      
      const darkModeListener = (mediaQuery: MediaQueryListEvent) => {
        this.isDarkMode = mediaQuery.matches;
        this.updateDarkModeClass();
      };
      
      prefersDark.addEventListener('change', darkModeListener);
    }
  }

  updateDarkModeClass() {
    if (this.isDarkMode) {
      this.renderer.addClass(document.body, 'dark');
      this.renderer.removeClass(document.body, 'light');
    } else {
      this.renderer.addClass(document.body, 'light');
      this.renderer.removeClass(document.body, 'dark');
    }
  }
}