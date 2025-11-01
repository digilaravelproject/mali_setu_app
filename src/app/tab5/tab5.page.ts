import { Component, OnInit, Renderer2, Inject, PLATFORM_ID, OnDestroy } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonHeader, 
  IonToolbar, 
  IonButtons, 
  IonBackButton, 
  IonContent, 
  IonList, 
  IonItem, 
  IonCard, 
  IonCardContent, 
  IonIcon, 
  IonButton,
  NavController,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { RouterModule, Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  arrowBack, 
  arrowForward, 
  chevronBack,
  personOutline,
  languageOutline,
  checkmarkCircleOutline,
  peopleOutline,
  businessOutline,
  checkmarkDoneOutline,
  pricetagsOutline,
  bookmarkOutline,
  heartOutline,
  checkmarkDoneCircleOutline,
  downloadOutline,
  shieldCheckmarkOutline,
  documentTextOutline,
  shareSocialOutline,
  documentOutline,
  logOutOutline
} from 'ionicons/icons';
import { ThemeService } from '../services/theme.service';
import { AuthService } from '../services/auth.service';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-tab5',
  templateUrl: './tab5.page.html',
  styleUrls: ['./tab5.page.scss'],
  standalone: true,
  imports: [
    IonButton, 
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonContent,
    IonList,
    IonItem,
    IonCard,
    IonCardContent,
    IonIcon,
    CommonModule,
    FormsModule,
    RouterModule,
    HttpClientModule
  ]
})
export class Tab5Page implements OnInit, OnDestroy {
  private isDarkMode: boolean = false;
  private darkModeListener: any;
  displayName: string = 'Loading...';
  userEmail: string = 'Loading...';
  isLoading: boolean = true;

  constructor(
    private themeService: ThemeService,
    private renderer: Renderer2,
    private authService: AuthService,
    private http: HttpClient,
    private navCtrl: NavController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: any
  ) {
    addIcons({ 
      arrowBack, 
      chevronBack, 
      arrowForward,
      personOutline,
      languageOutline,
      checkmarkCircleOutline,
      peopleOutline,
      businessOutline,
      checkmarkDoneOutline,
      pricetagsOutline,
      bookmarkOutline,
      heartOutline,
      checkmarkDoneCircleOutline,
      downloadOutline,
      shieldCheckmarkOutline,
      documentTextOutline,
      shareSocialOutline,
      documentOutline,
      logOutOutline
    });
  }

  ngOnInit() {
    // Set initial theme based on service
    if (this.themeService.isDark()) {
      this.renderer.addClass(document.body, 'dark');
    }
    
    // Check for dark mode preference
    this.checkDarkMode();
    
    // Load user data
    this.loadUserData();
  }

  async loadUserData() {
    this.isLoading = true;
    
    try {
      // Get user data from localStorage first (fast)
      const userData = localStorage.getItem('userData');
      if (userData) {
        try {
          const user = JSON.parse(userData);
          this.displayName = user.name || user.username || 'User';
          this.userEmail = user.email || 'No email provided';
          console.log('✅ User data loaded from localStorage:', this.displayName, this.userEmail);
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }

      // Then try to get fresh data from API
      await this.loadProfileData();
      
    } catch (error) {
      console.error('Error loading user data:', error);
      // Fallback to default values if both methods fail
      if (!this.displayName || this.displayName === 'Loading...') {
        this.displayName = 'User';
      }
      if (!this.userEmail || this.userEmail === 'Loading...') {
        this.userEmail = 'No email provided';
      }
    } finally {
      this.isLoading = false;
    }
  }

  async loadProfileData(): Promise<void> {
    const token = this.authService.getToken();
    
    // Check if using mock token
    if (token && token.startsWith('mock_token_')) {
      console.log('🎭 Using mock profile data for demo');
      
      // Create realistic mock profile data
      const mockProfile = {
        id: 1,
        name: 'Welcome ',
        email: this.extractEmailFromMockToken(token),
        phone: '+1 (555) 123-4567',
        address: '123 Demo Street',
        city: 'Demo City',
        state: 'Demo State',
        zip_code: '12345',
        country: 'Demo Country',
        about: 'This is a demo profile using mock authentication.',
        profile_image: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      this.displayName = mockProfile.name;
      this.userEmail = mockProfile.email;
      
      // Store in localStorage for consistency
      localStorage.setItem('userData', JSON.stringify(mockProfile));
      
      console.log('✅ Mock profile data loaded successfully');
      return;
    }

    // Original API call for real tokens
    try {
      const response: any = await this.authService.getProfile().toPromise();
      
      const profileData = (response as any)?.data?.user || (response as any)?.user || (response as any)?.data || response;
      
      if (profileData) {
        this.displayName = profileData.name || profileData.username || 'User';
        this.userEmail = profileData.email || 'No email provided';
        
        // Update localStorage with fresh data
        localStorage.setItem('userData', JSON.stringify(profileData));
        
        console.log('✅ Real profile data loaded successfully:', this.displayName, this.userEmail);
      }
    } catch (error: any) {
      console.error('Profile load error:', error);
      // Don't show error to user, just use existing localStorage data
      console.log('⚠️ Using cached user data due to API error');
    }
  }

  private extractEmailFromMockToken(token: string): string {
    try {
      const base64Part = token.split('_')[2];
      return atob(base64Part) || 'demo@example.com';
    } catch (e) {
      return 'demo@example.com';
    }
  }

  // Logout method



  myprofile() {
    this.router.navigate(['/profile']);
  }

  ngOnDestroy() {
    if (this.darkModeListener && isPlatformBrowser(this.platformId)) {
      window.matchMedia('(prefers-color-scheme: dark)')
        .removeEventListener('change', this.darkModeListener);
    }
  }

  checkDarkMode() {
    if (isPlatformBrowser(this.platformId)) {
      // Check if dark mode is enabled
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
      this.isDarkMode = prefersDark.matches;
      this.updateDarkModeClass();
      
      // Listen for changes
      this.darkModeListener = (mediaQuery: MediaQueryListEvent) => {
        this.isDarkMode = mediaQuery.matches;
        this.updateDarkModeClass();
      };
      
      prefersDark.addEventListener('change', this.darkModeListener);
    }
  }

  updateDarkModeClass() {
    if (this.isDarkMode) {
      this.renderer.addClass(document.body, 'dark');
    } else {
      this.renderer.removeClass(document.body, 'dark');
    }
  }












   showLogoutPopup = false;

  // Update your logout method
  async logout() {
    console.log('👋 Showing logout confirmation');
    
    // Show logout confirmation popup
    this.showLogoutPopup = true;
  }

  // Add confirm logout method
  async confirmLogout() {
    console.log('👋 Logging out user');
    this.showLogoutPopup = false;
    
    const loading = await this.loadingCtrl.create({
      message: 'Logging out...',
      spinner: 'crescent'
    });
    
    await loading.present();

    try {
      // Call the logout API
      const response: any = await this.http.post(`${this.authService.getApiUrl()}/auth/logout`, {}, {
        headers: {
          'Authorization': `Bearer ${this.authService.getToken()}`,
          'Accept': 'application/json'
        }
      }).toPromise();

      // Clear local storage
      this.authService.logout();
      localStorage.removeItem('userData');
      this.displayName = 'User';
      this.userEmail = '';

      // Show success message
      const toast = await this.toastCtrl.create({
        message: response?.message || 'Logged out successfully',
        duration: 2000,
        position: 'bottom',
        color: 'success'
      });
      await toast.present();

      // Navigate to login page
      this.router.navigate(['/login'], { replaceUrl: true });

    } catch (error: any) {
      console.error('Logout error:', error);
      
      // Even if API call fails, clear local storage and logout
      this.authService.logout();
      localStorage.removeItem('userData');
      this.displayName = 'User';
      this.userEmail = '';

      const toast = await this.toastCtrl.create({
        message: 'Logged out successfully',
        duration: 2000,
        position: 'bottom',
        color: 'success'
      });
      await toast.present();

      this.router.navigate(['/login'], { replaceUrl: true });

    } finally {
      await loading.dismiss();
    }
  }

  // Add cancel logout method
  cancelLogout() {
    this.showLogoutPopup = false;
    console.log('❌ Logout cancelled');
  }
}