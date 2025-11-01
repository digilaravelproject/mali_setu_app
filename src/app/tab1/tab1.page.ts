import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavController, ToastController, LoadingController, AlertController, IonicModule } from '@ionic/angular';
import { IonHeader, IonToolbar, IonAvatar, IonTitle, IonButtons, IonButton, IonIcon, IonContent, IonSpinner, IonBadge } from '@ionic/angular/standalone';
import { NgIf, NgFor } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FilterDataService } from '../services/filter-data.service';

import { addIcons } from 'ionicons';
import { 
  optionsOutline, 
  logoWhatsapp, 
  close, 
  checkmark, 
  imagesOutline,
  star,
  chatbubble,
  hourglassOutline,
  personAddOutline,
  timeOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  arrowUndoOutline
} from 'ionicons/icons';
import { AuthService } from '../services/auth.service';
import { MatrimonyConnectionService } from '../services/matrimony-connection.service';
import { catchError, firstValueFrom, Observable, of, tap, throwError, timeout } from 'rxjs';
import { chatbubbleOutline } from 'ionicons/icons';
import { Router, RouterModule } from '@angular/router';

interface Profile {
  id: number;
  user_id: number;
  age: number;
  height: string;
  weight: string;
  complexion: string;
  physical_status: string;
  personal_details: {
    hobbies: string[];
    marital_status: string;
    languages_known: string[];
    name?: string;
    dob?: string;
    annual_income?: string;
    occupation?: string;
    profile_created_by?: string;
    language?: string;
    citizenship?: string;
    employment_type?: string;
    family_type?: string;
    religion?: string[];
    star_details?: string[];
    dosh?: string;
  };
  family_details: {
    father_name?: string;
    mother_name?: string;
    siblings?: number;
    family_type?: string;
    father?: string;
    mother?: string;
    family_class?: string;
    family_value?: string;
  };
  education_details: {
    highest_qualification: string;
    university: string;
    year_of_passing: number;
    college?: string;
  };
  professional_details: {
    occupation: string;
    company_name: string;
    annual_income: string;
    job_title?: string;
    company?: string;
  };
  lifestyle_details: {
    diet: string;
    smoking: string;
    drinking: string;
    interests: string[];
  };
  location_details: {
    city: string;
    state: string;
    country: string;
  };
  partner_preferences: {
    age_range: number[] | string;
    height_range: string[] | string;
    education: string;
    occupation: string;
    location_preference: string;
  };
  privacy_settings: {
    profile_visibility: string;
    contact_visibility: string;
    photo_visibility: string;
    show_photos?: string;
    show_contact?: string;
  };
  approval_status: string;
  status: string;
  created_at: string;
  updated_at: string;
  user?: {
    id: number;
    name: string;
    email: string;
    phone: string;
    user_type: string;
    status: string;
  };
  // Add optional properties for similarity matching
  similarityScore?: number;
  isHighMatch?: boolean;
  matchCriteria?: string[];
}

@Component({
  selector: 'app-tab1',
  templateUrl: './tab1.page.html',
  styleUrls: ['./tab1.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonAvatar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonSpinner,
    NgIf,
    NgFor,
    RouterModule,
    IonBadge
  ]
})
export class Tab1Page implements OnInit {
  activeTab: string = 'matches';
  isDarkMode = false;
  loading = false;
  isSendingRequest = false;
  
  profiles: Profile[] = [];
  newlyJoinedProfiles: Profile[] = [];
  currentProfileIndex: number = 0;
  currentNewlyJoinedIndex: number = 0;
  hasMatrimonyProfile: boolean = false;
  profileCheckCompleted: boolean = false;
  registrationCompleted: boolean = false;
  isRedirecting: boolean = false;

  private apiUrl = 'https://greenyellow-grouse-707123.hostingersite.com/public/api';
  sentConnectionRequests: Map<number, {status: string, timestamp: Date, requestId?: number}> = new Map();

  // Similarity matching properties
  similarityScores: Map<number, number> = new Map();
  matchCriteria: Map<number, string[]> = new Map();

  constructor(
    private navCtrl: NavController,
    private http: HttpClient,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private authService: AuthService,
    private matrimonyService: MatrimonyConnectionService,
    private alertController: AlertController,
    private filterDataService: FilterDataService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: any
  ) {
    addIcons({ 
      'options-outline': optionsOutline,
      'logo-whatsapp': logoWhatsapp,
      'close': close,
      'checkmark': checkmark,
      'images-outline': imagesOutline,
      'star': star,
      'chatbubble-outline': chatbubbleOutline,
      'hourglass-outline': hourglassOutline,
      'person-add-outline': personAddOutline,
       'time-outline': timeOutline,
  'checkmark-circle-outline': checkmarkCircleOutline, 
  'close-circle-outline': closeCircleOutline,
  'arrow-undo-outline': arrowUndoOutline,
    });
  }

  // Add this method to your component
getConnectionButtonIcon(profile: any): string {
  const connectionStatus = this.getConnectionStatus(profile);
  
  switch (connectionStatus) {
    case 'pending':
      return 'time-outline';
    case 'accepted':
      return 'checkmark-circle-outline';
    case 'rejected':
      return 'close-circle-outline';
    case 'withdrawn':
      return 'arrow-undo-outline';
    default:
      return 'person-add-outline';
  }
}

// Ensure you have these icons added

  // Remove or modify these methods in Tab1Page to prevent duplicate alerts


// Remove these alert methods from Tab1 as they should only show in Filter page
/*
private async showSingleProfileAlert() { ... }
private async showExcellentMatchesAlert() { ... }
private async showGoodMatchesAlert() { ... }
private async showAutoRedirectAlert() { ... }
*/

// Add method for single profile alert
private async showSingleProfileAlert() {
  const alert = await this.alertController.create({
    header: 'Profile Found! 🎯',
    message: 'Profile loaded successfully! You can now view the profile details and send connection requests.',
    buttons: [
      {
        text: 'View Profile',
        role: 'confirm',
        cssClass: 'success-button',
        handler: () => {
          console.log('✅ User viewing single profile');
        }
      }
    ],
    cssClass: 'success-alert'
  });
  await alert.present();
}
  // === FILTERED DATA HANDLING ===
  handleFilteredData(filteredData: any) {
    console.log('🎯 Received filtered data in tab1:', filteredData);
    
    if (filteredData && filteredData.filteredProfiles) {
      // Process profiles with similarity scores
      this.profiles = filteredData.filteredProfiles.map((profile: any) => {
        // Store similarity data for UI display
        if (profile.similarityScore !== undefined) {
          this.similarityScores.set(profile.id, profile.similarityScore);
        }
        if (profile.matchCriteria) {
          this.matchCriteria.set(profile.id, profile.matchCriteria);
        }
        
        return profile;
      });
      
      this.currentProfileIndex = 0;
      
      console.log(`✅ Loaded ${this.profiles.length} filtered profiles with similarity scoring`);
      
      // Show enhanced success message
      const highMatchCount = this.profiles.filter(p => p.isHighMatch).length;
      const totalCount = filteredData.totalRecords || this.profiles.length;
      
      if (this.profiles.length > 0) {
        this.showEnhancedMatchAlert(totalCount, highMatchCount);
        
        // Automatically switch to matches tab
        this.activeTab = 'matches';
      } else {
        this.showToast('No profiles found matching your criteria', 'warning');
      }
    }
  }

  // Show enhanced match alert with similarity information
  private async showEnhancedMatchAlert(totalProfiles: number, highMatches: number) {
    let message = '';
    
    if (highMatches > 0) {
      message = `🎉 Excellent! Found ${highMatches} profiles with high similarity to your preferences!`;
      
      if (totalProfiles > highMatches) {
        message += `\n\nPlus ${totalProfiles - highMatches} more profiles that match some of your criteria.`;
      }
      
      message += `\n\nShowing best matches first based on your 5 key criteria.`;
    } else if (totalProfiles > 0) {
      message = `Found ${totalProfiles} profiles matching some of your criteria.\n\nShowing the most relevant matches first.`;
    }
    
    const alert = await this.alertController.create({
      header: highMatches > 0 ? 'Great Matches Found!' : 'Matches Found',
      message: message,
      buttons: [
        {
          text: 'View Matches',
          role: 'confirm',
          cssClass: 'success-button',
          handler: () => {
            console.log('✅ User acknowledged matches');
            this.activeTab = 'matches';
          }
        }
      ],
      cssClass: 'success-alert'
    });
    await alert.present();
  }

  // Get similarity badge for UI
  getSimilarityBadge(profile: Profile): string {
    const score = this.similarityScores.get(profile.id);
    if (score && score >= 0.8) {
      return '🔥 Best Match';
    } else if (score && score >= 0.6) {
      return '⭐ High Match';
    } else if (score && score >= 0.4) {
      return '✓ Good Match';
    }
    return '';
  }

  // Get match criteria for tooltip
  getMatchCriteria(profile: Profile): string {
    const criteria = this.matchCriteria.get(profile.id);
    return criteria ? `Matches: ${criteria.join(', ')}` : '';
  }

  // Enhanced profile display with similarity info
  getProfileMatchInfo(profile: Profile): string {
    const score = this.similarityScores.get(profile.id);
    if (score) {
      const percentage = Math.round(score * 100);
      return `${percentage}% match`;
    }
    return '';
  }

  // === EXISTING METHODS ===
  async showLoginRequiredAlert() {
    const alert = await this.alertController.create({
      header: 'Login Required',
      message: 'Please login first to access matrimony features.',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {
            this.navCtrl.navigateBack('/tabs/home');
          }
        },
        {
          text: 'Login',
          handler: () => {
            this.navCtrl.navigateForward('/login');
          }
        }
      ],
      backdropDismiss: false
    });
    await alert.present();
  }

  async redirectToMatrimonyRegister() {
    if (this.isRedirecting) return;
    this.isRedirecting = true;
    
    console.log('🔄 Redirecting to matrimony registration...');
    
    const alert = await this.alertController.create({
      header: 'Profile Registration Required',
      message: 'You need to complete your matrimony profile registration to view matches. Redirecting to registration page...',
      buttons: [
        {
          text: 'Proceed Now',
          handler: () => {
            this.navigateToMatrimonyRegister();
          }
        }
      ],
      backdropDismiss: false
    });

    await alert.present();
    
    setTimeout(() => {
      alert.dismiss().then(() => {
        this.navigateToMatrimonyRegister();
      });
    }, 3000);
  }

  navigateToMatrimonyRegister() {
    console.log('📍 Navigating to matrimony registration page');
    this.navCtrl.navigateForward('/matrimony-register', {
      state: {
        redirectFromTab1: true,
        message: 'Please complete your matrimony profile to access matches and other features.'
      }
    });
  }

  openFilter() {
    if (!this.hasMatrimonyProfile) {
      this.showRegistrationRequiredAlert();
      return;
    }
    this.navCtrl.navigateForward('/filter');
  }

  private async showRegistrationRequiredAlert() {
    const alert = await this.alertController.create({
      header: 'Registration Required',
      message: 'Please complete your matrimony profile registration first.',
      buttons: [
        {
          text: 'Later',
          role: 'cancel'
        },
        {
          text: 'Register Now',
          handler: () => {
            this.navigateToMatrimonyRegister();
          }
        }
      ]
    });
    await alert.present();
  }

  getProfileImage(profile: Profile): string {
    return 'assets/default-avatar.jpg';
  }

  checkDarkMode() {
    if (isPlatformBrowser(this.platformId)) {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
      this.isDarkMode = prefersDark.matches;
      this.applyConsistentColors();
      prefersDark.addEventListener('change', (mediaQuery) => {
        this.isDarkMode = mediaQuery.matches;
        this.applyConsistentColors();
      });
    }
  }

  applyConsistentColors() {
    if (isPlatformBrowser(this.platformId)) {
      document.documentElement.style.setProperty('--background-color', '#ffffff');
      document.documentElement.style.setProperty('--text-color', '#000000');
      document.documentElement.style.setProperty('--card-background', '#ffffff');
      document.documentElement.style.setProperty('--header-background', '#ffffff');
      document.documentElement.style.setProperty('--tab-active-color', '#8B2B7C');
      document.documentElement.style.setProperty('--tab-inactive-color', '#95A1AC');
      document.documentElement.style.setProperty('--divider-color', '#23242866');
      document.documentElement.style.setProperty('--online-status-bg', '#318D01E5');
      document.documentElement.style.setProperty('--detail-text-color', '#95A1AC');
      document.documentElement.style.setProperty('--favorite-bg', '#1976D2');
      document.documentElement.style.setProperty('--counter-bg', 'rgba(0,0,0,0.6)');
      document.documentElement.style.setProperty('--whatsapp-btn-bg', '#f3f1f1e5');
      document.documentElement.style.setProperty('--reject-btn-bg', '#D9D9D9');
      document.documentElement.style.setProperty('--accept-btn-bg', '#E91624');
    }
  }

  async ionViewWillEnter() {
    console.log('🔄 Tab1 page became active, re-checking profile status');
    if (!this.hasMatrimonyProfile || this.registrationCompleted) {
      await this.checkMatrimonyProfileStatus();
    }
  }

  ionViewDidEnter() {
    console.log('🔄 Tab1 page became active');
    
    // Check for stored filter data
    const storedFilterData = localStorage.getItem('last_filter_results');
    if (storedFilterData) {
      try {
        const filterData = JSON.parse(storedFilterData);
        this.handleFilteredData(filterData);
        localStorage.removeItem('last_filter_results'); // Clear after use
      } catch (e) {
        console.error('Error parsing stored filter data:', e);
      }
    }
    
    this.loadSentRequests();
    this.loadCurrentIndex();
    
    // If we have a profile but no profiles loaded, refresh
    if (this.hasMatrimonyProfile && this.profiles.length === 0) {
      console.log('🔄 Auto-refreshing profiles on page enter');
      this.loadProfiles();
    }
  }

  private async recheckProfileStatus(): Promise<void> {
    try {
      console.log('🔄 Re-checking profile status...');
      const profileCheck = await firstValueFrom(this.authService.checkMatrimonyProfile());
      this.hasMatrimonyProfile = profileCheck.exists === true;
      
      if (this.hasMatrimonyProfile) {
        console.log('✅ Profile found after re-check, loading matches');
        await this.loadProfiles();
      } else {
        console.log('❌ Profile still not found after re-check, redirecting');
        await this.redirectToMatrimonyRegister();
      }
    } catch (error) {
      console.error('❌ Error during re-check:', error);
      await this.redirectToMatrimonyRegister();
    }
  }

  private handleProfileLoadError(error: any): void {
    if (error.status === 401) {
      console.error('🔴 Authentication failed - Token invalid or expired');
      this.showToast('Session expired. Please login again.', 'danger');
      this.authService.logout();
      this.navCtrl.navigateForward('/login');
    } else if (error.status === 403) {
      console.error('🔴 Access forbidden');
      this.showToast('Access denied. Please check your permissions.', 'danger');
    } else if (error.status === 404) {
      console.error('🔴 Endpoint not found');
      this.showToast('Profiles endpoint not found.', 'warning');
    } else if (error.status === 0) {
      console.error('🔴 Network error');
      this.showToast('Network error. Please check your connection.', 'danger');
    } else {
      console.error('🔴 Other error:', error);
      this.showToast('Failed to load profiles from server.', 'danger');
    }
  }

  private checkUserAccess(): boolean {
    const userType = this.authService.getCurrentUserType();
    
    if (userType === 'general' || userType === 'individual') {
      return true;
    }
    
    if (userType === 'business' || userType === 'volunteer') {
      this.showAccessRestrictedAlert();
      return false;
    }
    
    return true;
  }

  private async showAccessRestrictedAlert() {
    const alert = await this.alertController.create({
      header: 'Access Restricted',
      message: 'Your user type does not have access to Matrimony features. Please register as a Matrimony user to access this section.',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Register Now',
          handler: () => {
            this.router.navigate(['/register'], {
              state: { preSelectedUserType: 'matrimony' }
            });
          }
        }
      ]
    });
    await alert.present();
  }

  openMyMatrimonyProfile() {
    console.log('📍 Navigating to My Matrimony Profile page...');
    
    if (!this.hasMatrimonyProfile) {
      this.showRegistrationRequiredAlert();
      return;
    }

    this.navCtrl.navigateForward('/my-matrimony-profile');
  }

  selectTab(tab: string) {
    if (!this.hasMatrimonyProfile) {
      this.showRegistrationRequiredAlert();
      return;
    }
    
    if (tab === 'myProfile') {
      this.openMyMatrimonyProfile();
    } else {
      this.activeTab = tab;
      if (tab === 'matches' && this.profiles.length === 0) {
        this.loadProfiles();
      } else if (tab === 'newlyJoined' && this.newlyJoinedProfiles.length === 0) {
        this.loadNewlyJoinedProfiles();
      }
    }
  }

  async loadNewlyJoinedProfiles() {
    if (!this.hasMatrimonyProfile) {
      return;
    }

    this.loading = true;
    console.log('📥 Loading newly joined profiles...');

    try {
      const response: any = await firstValueFrom(
        this.matrimonyService.getNewlyJoinedProfiles()
      );

      console.log('✅ Newly Joined API Response:', response);

      if (response && response.success && response.data) {
        this.processNewlyJoinedProfilesResponse(response);
        console.log('✅ Successfully loaded newly joined profiles');
      } else {
        console.warn('⚠️ No valid newly joined profile data received');
        this.newlyJoinedProfiles = [];
      }

    } catch (error: any) {
      console.error('❌ Error loading newly joined profiles:', error);
      this.newlyJoinedProfiles = [];
    } finally {
      this.loading = false;
    }
  }

  private processSearchProfilesResponse(response: any): void {
    this.profiles = [];
    this.currentProfileIndex = 0;

    if (!response || !response.success) {
      console.warn('⚠️ Invalid search response received');
      return;
    }

    let profilesArray: any[] = [];

    // Handle the search response structure
    if (response.data && response.data.data && Array.isArray(response.data.data)) {
      profilesArray = response.data.data;
      console.log('📊 Found array of profiles in data.data:', profilesArray.length);
    } else if (Array.isArray(response.data)) {
      profilesArray = response.data;
      console.log('📊 Found array of profiles in data:', profilesArray.length);
    } else if (response.data && Array.isArray(response.data.profiles)) {
      profilesArray = response.data.profiles;
      console.log('📊 Found profiles array in data.profiles:', profilesArray.length);
    } else if (response.data) {
      profilesArray = [response.data];
      console.log('📊 Found single profile in data');
    } else {
      console.warn('⚠️ Unexpected search response format:', response);
      return;
    }

    // Filter out any null/undefined profiles
    profilesArray = profilesArray.filter(profile => profile != null);

    if (profilesArray.length === 0) {
      console.warn('⚠️ No profiles found in search response');
      return;
    }

    // Map the API response to our Profile interface using the service method
    this.profiles = profilesArray.map(profile => this.matrimonyService.mapApiProfileToInterface(profile));

    console.log(`✅ Mapped ${this.profiles.length} profiles from search`);
    
    if (this.profiles.length > 0) {
      console.log('🔍 First profile details:', this.profiles[0]);
    }
  }

  private processNewlyJoinedProfilesResponse(response: any): void {
    this.newlyJoinedProfiles = [];
    this.currentNewlyJoinedIndex = 0;

    if (!response || !response.success) {
      console.warn('⚠️ Invalid newly joined response received');
      return;
    }

    let profilesArray: any[] = [];

    if (response.data && response.data.data && Array.isArray(response.data.data)) {
      profilesArray = response.data.data;
      console.log('📊 Found array of newly joined profiles in data.data:', profilesArray.length);
    } else if (Array.isArray(response.data)) {
      profilesArray = response.data;
      console.log('📊 Found array of newly joined profiles in data:', profilesArray.length);
    } else if (response.data && Array.isArray(response.data.profiles)) {
      profilesArray = response.data.profiles;
      console.log('📊 Found newly joined profiles array in data.profiles:', profilesArray.length);
    } else if (response.data) {
      profilesArray = [response.data];
      console.log('📊 Found single newly joined profile in data');
    } else {
      console.warn('⚠️ Unexpected newly joined response format:', response);
      return;
    }

    profilesArray = profilesArray.filter(profile => profile != null);

    if (profilesArray.length === 0) {
      console.warn('⚠️ No newly joined profiles found');
      return;
    }

    this.newlyJoinedProfiles = profilesArray.map(profile => this.matrimonyService.mapApiProfileToInterface(profile));

    console.log(`✅ Mapped ${this.newlyJoinedProfiles.length} newly joined profiles`);
  }

  getProfileAge(profile: Profile): string {
    return profile.age ? profile.age.toString() : 'N/A';
  }

  getProfileEducation(profile: Profile): string {
    return profile.education_details?.highest_qualification || 
           profile.education_details?.college || 
           'Education not specified';
  }

  getProfileOccupation(profile: Profile): string {
    return profile.professional_details?.occupation || 
           profile.personal_details?.occupation || 
           'Profession not specified';
  }

  getProfileLocation(profile: Profile): string {
    return profile.location_details?.city || 'Location not specified';
  }


// New alert for excellent matches (2+ total, 1+ high matches)
private async showExcellentMatchesAlert(totalMatches: number, highMatches: number) {
  const alert = await this.alertController.create({
    header: 'Excellent Matches Found! 🎯',
    message: `We found ${totalMatches} profiles matching your criteria, including ${highMatches} with high compatibility! Start browsing your matches now.`,
    buttons: [
      {
        text: 'Start Browsing',
        role: 'confirm',
        cssClass: 'success-button',
        handler: () => {
          console.log('✅ User started browsing excellent matches');
        }
      }
    ],
    cssClass: 'excellent-match-alert'
  });
  await alert.present();
}

// New alert for good matches
private async showGoodMatchesAlert(totalMatches: number, highMatches: number) {
  const alert = await this.alertController.create({
    header: 'Matches Found',
    message: `Found ${totalMatches} profiles matching your criteria. ${highMatches > 0 ? `Including ${highMatches} high similarity matches.` : ''}`,
    buttons: [
      {
        text: 'View Matches',
        role: 'confirm',
        cssClass: 'success-button'
      }
    ],
    cssClass: 'good-match-alert'
  });
  await alert.present();
}

  shareOnWhatsApp() {
    if (!this.hasMatrimonyProfile) {
      this.showRegistrationRequiredAlert();
      return;
    }

    const currentProfile = this.getCurrentProfile();
    if (currentProfile) {
      const profileName = this.getProfileAge(currentProfile);
      const message = `Check out ${profileName}'s profile on Matrimony!`;
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
    }
  }

  getProfileCounter(): string {
    const currentProfile = this.getCurrentProfile();
    if (!currentProfile) return '0/0';
    
    if (this.activeTab === 'matches') {
      return `${this.currentProfileIndex + 1}/${this.profiles.length}`;
    } else if (this.activeTab === 'newlyJoined') {
      return `${this.currentNewlyJoinedIndex + 1}/${this.newlyJoinedProfiles.length}`;
    }
    return '0/0';
  }

  private async showSuccessAlert(title: string, message: string) {
    const alert = await this.alertController.create({
      header: title,
      message: message,
      buttons: [
        {
          text: 'OK',
          role: 'confirm',
          cssClass: 'success-button'
        }
      ],
      cssClass: 'success-alert'
    });
    await alert.present();
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'pending': return 'request sent';
      case 'accepted': return 'accepted';
      case 'rejected': return 'declined';
      default: return 'sent';
    }
  }

  private saveCurrentIndex(): void {
    localStorage.setItem('current_profile_index', this.currentProfileIndex.toString());
    localStorage.setItem('current_newly_joined_index', this.currentNewlyJoinedIndex.toString());
  }

  private loadCurrentIndex(): void {
    const savedIndex = localStorage.getItem('current_profile_index');
    const savedNewlyJoinedIndex = localStorage.getItem('current_newly_joined_index');
    
    if (savedIndex) {
      this.currentProfileIndex = parseInt(savedIndex, 10);
    }
    if (savedNewlyJoinedIndex) {
      this.currentNewlyJoinedIndex = parseInt(savedNewlyJoinedIndex, 10);
    }
  }

  async checkMatrimonyProfileStatus() {
    try {
      console.log('🔍 Checking matrimony profile status...');
      
      if (!this.authService.isLoggedIn()) {
        console.log('❌ User not authenticated');
        await this.showLoginRequiredAlert();
        this.profileCheckCompleted = true;
        return;
      }

      this.loading = true;
      
      // Check if registration was just completed
      const registrationJustCompleted = localStorage.getItem('matrimony_registration_just_completed') === 'true';
      const registrationTimestamp = localStorage.getItem('matrimony_registration_timestamp');
      
      if (registrationJustCompleted && registrationTimestamp) {
        const regTime = new Date(registrationTimestamp).getTime();
        const currentTime = new Date().getTime();
        const timeDiff = currentTime - regTime;
        
        console.log(`🕒 Registration completed ${timeDiff}ms ago`);
        
        // If registration was very recent, wait for backend to sync
        if (timeDiff < 5000) { // Less than 5 seconds ago
          console.log('🔄 Registration very recent, waiting for backend sync...');
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
      }

      // First check localStorage
      const hasProfileInStorage = this.authService.hasMatrimonyProfile();
      if (hasProfileInStorage) {
        console.log('✅ Profile found in localStorage');
        this.hasMatrimonyProfile = true;
        this.profileCheckCompleted = true;
        await this.loadProfiles();
        return;
      }

      console.log('🔄 Profile not in localStorage, checking API...');
      const profileCheck = await firstValueFrom(this.authService.checkMatrimonyProfile());
      console.log('📊 Profile check result:', profileCheck);
      
      this.hasMatrimonyProfile = profileCheck.exists === true;
      this.profileCheckCompleted = true;
      
      console.log(`✅ Profile check completed - Has profile: ${this.hasMatrimonyProfile}`);
      
      if (!this.hasMatrimonyProfile) {
        console.log('❌ No matrimony profile found');
        
        if (registrationJustCompleted) {
          console.log('🔄 Registration just completed, performing extended sync check...');
          localStorage.removeItem('matrimony_registration_just_completed');
          localStorage.removeItem('matrimony_registration_timestamp');
          
          // Try multiple times with delays
          await this.retryProfileCheck(3);
        } else {
          console.log('🔄 No profile found, redirecting to registration');
          await this.redirectToMatrimonyRegister();
        }
      } else {
        console.log('✅ User has matrimony profile, loading matches');
        // Clear registration flags if they exist
        localStorage.removeItem('matrimony_registration_just_completed');
        localStorage.removeItem('matrimony_registration_timestamp');
        await this.loadProfiles();
      }
      
    } catch (error) {
      console.error('❌ Error checking matrimony profile status:', error);
      this.profileCheckCompleted = true;
      
      // Final fallback check
      const finalCheck = this.authService.hasMatrimonyProfile();
      if (finalCheck) {
        console.log('🔄 Final fallback - Profile exists in localStorage');
        this.hasMatrimonyProfile = true;
        await this.loadProfiles();
      } else {
        console.log('❌ Final fallback - No profile found, redirecting');
        await this.redirectToMatrimonyRegister();
      }
    } finally {
      this.loading = false;
    }
  }

  private async retryProfileCheck(maxRetries: number): Promise<void> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🔄 Profile sync attempt ${attempt}/${maxRetries}`);
        
        // Wait before retry (increasing delay)
        await new Promise(resolve => setTimeout(resolve, attempt * 2000));
        
        const profileCheck = await firstValueFrom(this.authService.checkMatrimonyProfile());
        
        if (profileCheck.exists === true) {
          console.log(`✅ Profile found on attempt ${attempt}`);
          this.hasMatrimonyProfile = true;
          await this.loadProfiles();
          return;
        }
        
        console.log(`❌ Profile not found on attempt ${attempt}`);
        
      } catch (error) {
        console.error(`❌ Error on profile check attempt ${attempt}:`, error);
      }
    }
    
    // If all retries failed
    console.log('❌ All profile sync attempts failed, redirecting to registration');
    await this.redirectToMatrimonyRegister();
  }

  async loadProfiles() {
    if (!this.hasMatrimonyProfile) {
      console.log('❌ Cannot load profiles - no matrimony profile');
      return;
    }

    this.loading = true;
    console.log('📥 Loading profiles from search endpoint...');

    try {
      // Clear any cached data to ensure fresh load
      this.profiles = [];
      this.newlyJoinedProfiles = [];
      this.currentProfileIndex = 0;
      this.currentNewlyJoinedIndex = 0;

      const response: any = await firstValueFrom(
        this.matrimonyService.getAllMatches().pipe(
          timeout(30000) // 30 second timeout
        )
      );

      console.log('✅ Search API Response:', response);

      if (response && response.success && response.data) {
        this.processSearchProfilesResponse(response);
        console.log(`✅ Successfully loaded ${this.profiles.length} profiles`);
        
        // If no profiles found but we expect some, show message
        if (this.profiles.length === 0) {
          console.log('ℹ️ No profiles found in search results');
          this.showToast('No profiles found matching your criteria', 'warning');
        }
      } else {
        console.warn('⚠️ No valid profile data received from search');
        this.profiles = [];
        this.showToast('No profile data available', 'warning');
      }

    } catch (error: any) {
      console.error('❌ Error loading profiles:', error);
      this.handleProfileLoadError(error);
      this.profiles = [];
    } finally {
      this.loading = false;
    }
  }

  async manualRefreshProfiles() {
    console.log('🔄 Manual profile refresh triggered');
    if (this.hasMatrimonyProfile) {
      await this.loadProfiles();
      if (this.activeTab === 'newlyJoined') {
        await this.loadNewlyJoinedProfiles();
      }
      this.showToast('Profiles refreshed', 'success');
    }
  }

  private async loadSentRequests(): Promise<void> {
    // Load from localStorage first
    this.loadSentRequestsFromStorage();
    
    // Then sync with API to get latest status
    await this.syncConnectionRequestsFromAPI();
  }

  private loadSentRequestsFromStorage(): void {
    const savedRequests = localStorage.getItem('sent_connection_requests');
    if (savedRequests) {
      try {
        const requestsArray: [number, {status: string, timestamp: string, requestId?: number}][] = JSON.parse(savedRequests);
        this.sentConnectionRequests = new Map(
          requestsArray.map(([id, data]) => [
            id, 
            { ...data, timestamp: new Date(data.timestamp) }
          ])
        );
        console.log('📥 Loaded sent requests from storage:', this.sentConnectionRequests.size);
      } catch (e) {
        console.error('Error loading sent requests from storage:', e);
        this.sentConnectionRequests = new Map();
      }
    }
  }

  private saveSentRequests(): void {
    const requestsArray = Array.from(this.sentConnectionRequests.entries()).map(
      ([id, data]) => [id, { ...data, timestamp: data.timestamp.toISOString() }]
    );
    localStorage.setItem('sent_connection_requests', JSON.stringify(requestsArray));
  }

  isConnectionSent(profile: Profile): boolean {
    return this.sentConnectionRequests.has(profile.id);
  }

  getConnectionStatus(profile: Profile): string {
    return this.sentConnectionRequests.get(profile.id)?.status || 'not_sent';
  }

  private async showInfoAlert(title: string, message: string): Promise<void> {
    const alert = await this.alertController.create({
      header: title,
      message: message,
      buttons: ['OK'],
      cssClass: 'info-alert'
    });
    await alert.present();
  }

  private async showErrorAlert(title: string, message: string): Promise<void> {
    const alert = await this.alertController.create({
      header: title,
      message: message,
      buttons: ['OK'],
      cssClass: 'error-alert'
    });
    await alert.present();
  }

  private async dismissLoading(): Promise<void> {
    try {
      const topLoading = await this.loadingController.getTop();
      if (topLoading) {
        await this.loadingController.dismiss();
      }
    } catch (e) {
      console.log('Error dismissing loading:', e);
    }
  }

  getCurrentProfile(): Profile | null {
    if (this.activeTab === 'matches') {
      if (this.profiles.length === 0 || this.currentProfileIndex >= this.profiles.length) {
        return null;
      }
      return this.profiles[this.currentProfileIndex];
    } else if (this.activeTab === 'newlyJoined') {
      if (this.newlyJoinedProfiles.length === 0 || this.currentNewlyJoinedIndex >= this.newlyJoinedProfiles.length) {
        return null;
      }
      return this.newlyJoinedProfiles[this.currentNewlyJoinedIndex];
    }
    return null;
  }

  async showToast(message: string, color: 'success' | 'danger' | 'warning') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }

  shouldShowStatusBadge(profile: Profile): boolean {
    return this.isConnectionSent(profile) && 
           !this.isSendingRequest && 
           this.getConnectionStatus(profile) === 'pending';
  }

  getStatusBadgeContent(profile: Profile): string {
    const status = this.getConnectionStatus(profile);
    return status === 'pending' ? '!' : '';
  }

  private async handleSuccessfulConnection(profile: Profile, response: any): Promise<void> {
    const requestData = response.data.request;
    
    // Mark as sent with proper data
    this.sentConnectionRequests.set(profile.id, {
      status: requestData.status || 'pending',
      timestamp: new Date(requestData.created_at || new Date()),
      requestId: requestData.id
    });
    this.saveSentRequests();
    
    // Show success message with the exact API response
    await this.showSuccessConnectionAlert(response.message || 'Connection request sent successfully!');
    
    // Move to next profile after successful connection
    setTimeout(() => {
      this.moveToNextProfile();
    }, 2000);
  }

  private async handleConnectionError(error: any, profile: Profile): Promise<void> {
    console.error('❌ Connection request error:', error);
    
    const errorMessage = error.message || 'Failed to send connection request';
    
    if (errorMessage.includes('already sent') || errorMessage.includes('already exists')) {
      // Mark as already sent
      this.sentConnectionRequests.set(profile.id, {
        status: 'pending',
        timestamp: new Date()
      });
      this.saveSentRequests();
      
      await this.showInfoAlert(
        'Connection Already Sent', 
        'You have already sent a connection request to this profile. Please wait for their response.'
      );
    } else {
      this.showToast(errorMessage, 'danger');
    }
  }

  private async showSuccessConnectionAlert(message: string): Promise<void> {
    const alert = await this.alertController.create({
      header: '✅ Connection Sent Successfully!',
      message: message,
      buttons: [
        {
          text: 'Great!',
          role: 'confirm',
          cssClass: 'success-button',
          handler: () => {
            console.log('✅ User acknowledged successful connection');
          }
        }
      ],
      cssClass: 'success-alert'
    });
    await alert.present();
  }

  private getConnectionStatusText(status: string): string {
    switch (status) {
      case 'pending': return 'request sent';
      case 'accepted': return 'accepted';
      case 'rejected': return 'declined';
      default: return 'sent';
    }
  }

  isConnectionButtonDisabled(profile: Profile): boolean {
    if (!profile) return true;
    
    // Only disable if currently sending request
    return this.isSendingRequest;
  }

  getConnectionButtonText(profile: Profile): string {
    if (!this.isConnectionSent(profile)) {
      return 'Send Connection';
    }
    
    const status = this.getConnectionStatus(profile);
    switch (status) {
      case 'pending': return 'Request Sent ✓';
      case 'accepted': return 'Connected ✓';
      case 'rejected': return 'Declined ✗';
      default: return 'Send Connection';
    }
  }

 

  getConnectionButtonColor(profile: Profile): string {
    if (!this.isConnectionSent(profile)) {
      return 'primary';
    }
    
    const status = this.getConnectionStatus(profile);
    switch (status) {
      case 'pending': return 'warning';
      case 'accepted': return 'success';
      case 'rejected': return 'danger';
      default: return 'primary';
    }
  }

  async sendConnectionRequest() {
    if (!this.hasMatrimonyProfile) {
      this.showRegistrationRequiredAlert();
      return;
    }

    const currentProfile = this.getCurrentProfile();
    if (!currentProfile) {
      this.showToast('No profile available', 'warning');
      return;
    }

    // Check if connection already exists - show status instead of blocking
    if (this.isConnectionSent(currentProfile)) {
      const connectionInfo = this.sentConnectionRequests.get(currentProfile.id);
      const statusText = this.getConnectionStatusText(connectionInfo?.status || 'pending');
      
      // Show info about current status instead of blocking
      await this.showInfoAlert(
        'Connection Status', 
        `Your connection request is currently ${statusText}.`
      );
      return;
    }

    this.isSendingRequest = true;
    
    try {
      console.log('📤 Sending connection request to profile:', currentProfile.id);
      
      const loading = await this.loadingController.create({
        message: 'Sending connection request...',
        spinner: 'crescent',
        duration: 15000,
        cssClass: 'connection-loading'
      });
      await loading.present();

      // Send new connection request
      const response: any = await firstValueFrom(
        this.matrimonyService.sendConnectionRequest(currentProfile.id, 'Hello')
      );

      await loading.dismiss();

      console.log('✅ Connection request successful:', response);
      
      if (response.success && response.data && response.data.request) {
        // SUCCESS: Update local state
        await this.handleSuccessfulConnection(currentProfile, response);
      } else {
        throw new Error(response.message || 'Failed to send connection request');
      }
      
    } catch (error: any) {
      await this.dismissLoading();
      await this.handleConnectionError(error, currentProfile);
    } finally {
      this.isSendingRequest = false;
    }
  }

  private async syncConnectionRequestsFromAPI(): Promise<void> {
    try {
      const response = await firstValueFrom(this.matrimonyService.getSentConnectionRequests());
      
      if (response.success && Array.isArray(response.data)) {
        // Clear existing requests first
        this.sentConnectionRequests.clear();
        
        response.data.forEach((request: any) => {
          const receiverId = request.receiver_id;
          if (receiverId) {
            this.sentConnectionRequests.set(receiverId, {
              status: request.status || 'pending',
              timestamp: new Date(request.created_at || new Date()),
              requestId: request.id
            });
          }
        });
        
        console.log('🔄 Synced connection requests from API:', this.sentConnectionRequests.size);
        this.saveSentRequests();
        
        // Debug: Log all synced requests
        console.log('📋 All synced connection requests:', Array.from(this.sentConnectionRequests.entries()));
      } else {
        console.log('ℹ️ No connection requests data from API');
      }
    } catch (error) {
      console.log('ℹ️ Could not sync connection requests (endpoint may not exist)');
    }
  }





















// Update ngOnInit to handle auto-redirects
async ngOnInit() {
  if (!this.checkUserAccess()) {
    return;
  }
  this.checkDarkMode();
  
  this.registrationCompleted = localStorage.getItem('registration_completed') === 'true';
  if (this.registrationCompleted) {
    console.log('✅ Registration completed flag detected');
    localStorage.removeItem('registration_completed');
  }
  
  // Check for auto-redirect data first
  const navigation = this.router.getCurrentNavigation();
  if (navigation?.extras?.state) {
    const state = navigation.extras.state as any;
    if (state.autoRedirected && state.filteredProfiles) {
      console.log('🚀 Handling auto-redirect with filtered data');
      this.handleAutoRedirectData(state);
      return;
    }
  }
  
  // Then check filter service
  const filterData = this.filterDataService.getFilteredData();
  if (filterData.profiles.length > 0) {
    console.log('🔄 Loading profiles from filter service');
    this.handleFilteredData({
      filteredProfiles: filterData.profiles,
      filterCriteria: filterData.criteria,
      totalRecords: filterData.profiles.length
    });
    return;
  }
  
  await this.checkMatrimonyProfileStatus();
  this.loadSentRequests();
}

// Add this method to your Tab1Page class
async rejectProfile() {
  if (!this.hasMatrimonyProfile) {
    this.showRegistrationRequiredAlert();
    return;
  }

  const currentProfile = this.getCurrentProfile();
  if (!currentProfile) {
    this.showToast('No profiles to reject', 'warning');
    return;
  }

  console.log('❌ Profile rejected:', this.getProfileAge(currentProfile));
  
  // Add swipe animation effect
  this.animateSwipeRejection();
  
  // Wait for animation to complete before moving to next profile
  setTimeout(() => {
    this.moveToNextProfile();
  }, 300);
}

// Add swipe animation method
private animateSwipeRejection(): void {
  const profileCard = document.querySelector('.profile-card') as HTMLElement;
  if (profileCard) {
    // Add rejection animation class
    profileCard.classList.add('swipe-reject-animation');
    
    // Remove animation class after completion
    setTimeout(() => {
      profileCard.classList.remove('swipe-reject-animation');
    }, 300);
  }
}

// Enhanced moveToNextProfile with better transitions
moveToNextProfile() {
  // Add fade out animation
  const profileCard = document.querySelector('.profile-card') as HTMLElement;
  if (profileCard) {
    profileCard.classList.add('fade-out');
    
    setTimeout(() => {
      if (this.activeTab === 'matches') {
        this.currentProfileIndex++;
        if (this.currentProfileIndex >= this.profiles.length) {
          this.currentProfileIndex = 0;
          this.showToast('✨ No more profiles available', 'warning');
        }
      } else if (this.activeTab === 'newlyJoined') {
        this.currentNewlyJoinedIndex++;
        if (this.currentNewlyJoinedIndex >= this.newlyJoinedProfiles.length) {
          this.currentNewlyJoinedIndex = 0;
          this.showToast('✨ No more profiles available', 'warning');
        }
      }
      
      // Remove fade out class and add fade in
      profileCard.classList.remove('fade-out');
      profileCard.classList.add('fade-in');
      
      setTimeout(() => {
        profileCard.classList.remove('fade-in');
      }, 300);
      
    }, 200);
  } else {
    // Fallback without animation
    if (this.activeTab === 'matches') {
      this.currentProfileIndex++;
      if (this.currentProfileIndex >= this.profiles.length) {
        this.currentProfileIndex = 0;
        this.showToast('✨ No more profiles available', 'warning');
      }
    } else if (this.activeTab === 'newlyJoined') {
      this.currentNewlyJoinedIndex++;
      if (this.currentNewlyJoinedIndex >= this.newlyJoinedProfiles.length) {
        this.currentNewlyJoinedIndex = 0;
        this.showToast('✨ No more profiles available', 'warning');
      }
    }
  }
  
  this.saveCurrentIndex();
}
// Special alert for auto-redirects
private async showAutoRedirectAlert(highMatches: number, totalProfiles: number) {
  let message = '';
  let header = '';
  
  if (highMatches >= 5) {
    header = 'Perfect Matches Found! 🎯';
    message = `We automatically found ${highMatches} profiles with excellent compatibility! `;
    message += `These matches align closely with your preferences.`;
    
    if (totalProfiles > highMatches) {
      message += `\n\nPlus ${totalProfiles - highMatches} additional good matches to explore.`;
    }
    
    message += `\n\nStart connecting with your best matches now!`;
  }
  
  const alert = await this.alertController.create({
    header: header,
    message: message,
    buttons: [
      {
        text: 'Start Browsing',
        role: 'confirm',
        cssClass: 'excellent-match-button',
        handler: () => {
          console.log('✅ User started browsing excellent matches');
        }
      }
    ],
    cssClass: 'excellent-match-alert'
  });
  await alert.present();
}


// Remove or modify these methods in Tab1Page to prevent duplicate alerts

private handleAutoRedirectData(autoRedirectData: any) {
  console.log('🎯 Processing auto-redirect data in Tab1:', autoRedirectData);
  
  if (autoRedirectData && autoRedirectData.filteredProfiles) {
    const profiles = autoRedirectData.filteredProfiles;
    const highMatchCount = autoRedirectData.highMatchCount || 0;
    const totalMatches = autoRedirectData.totalRecords || profiles.length;
    const isSingleProfile = autoRedirectData.isSingleProfile || false;
    
    console.log(`📊 Auto-redirect data in Tab1: ${totalMatches} total, ${highMatchCount} high matches`);
    
    // Process profiles with similarity scores
    this.profiles = profiles.map((profile: any) => {
      if (profile.similarityScore !== undefined) {
        this.similarityScores.set(profile.id, profile.similarityScore);
      }
      if (profile.matchCriteria) {
        this.matchCriteria.set(profile.id, profile.matchCriteria);
      }
      return profile;
    });
    
    this.currentProfileIndex = 0;
    
    console.log(`✅ Loaded ${this.profiles.length} profiles in Tab1 from auto-redirect`);
    
    // NO ALERTS in Tab1 - All alerts should be in Filter page
    // Automatically switch to matches tab
    this.activeTab = 'matches';
    
    // Show subtle toast instead of alert
    if (totalMatches > 0) {
      this.showToast(`Loaded ${totalMatches} matches`, 'success');
    }
  }
}

// Remove these alert methods from Tab1 as they should only show in Filter page
/*
private async showSingleProfileAlert() { ... }
private async showExcellentMatchesAlert() { ... }
private async showGoodMatchesAlert() { ... }
private async showAutoRedirectAlert() { ... }
*/
  
}