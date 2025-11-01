import { Component, OnInit, Renderer2, Inject, PLATFORM_ID, OnDestroy, AfterViewInit } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Platform } from '@ionic/angular';
import { BannerService, Banner } from '../services/banner.service';
import { CategoryService, Category } from '../services/category.service'; // ADD THIS IMPORT

import { 
  IonContent, 
  IonHeader,
  IonButton,
  IonIcon, 
  IonCard,
  IonBadge,
  IonSpinner,
  AlertController,
  ToastController, IonChip } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  notificationsOutline,
  locationOutline,
  searchOutline,
  closeOutline,
  checkmarkDoneOutline,
  trashOutline,
  businessOutline,
  starOutline,
  timeOutline, notificationsOffOutline, chevronForward, warningOutline, reload, gridOutline } from 'ionicons/icons';
import { Router, RouterModule } from '@angular/router';
import { ThemeService } from '../services/theme.service';
import { NotificationService, Notification } from '../services/notification.service';
import { BusinessService, Business } from '../services/business.service';
import { AuthService } from '../services/auth.service';
import { ProfileStorageService } from '../services/profile-storage.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: true,
  imports: [IonChip, 
    IonContent,
    IonHeader,
    CommonModule,
    FormsModule,
    IonButton,
    IonIcon,
    IonBadge,
    IonSpinner,
    RouterModule,
    IonCard
  ]
})
export class Tab3Page implements OnInit, AfterViewInit, OnDestroy {
  userProfile: any = null;
  isLoadingProfile = false;
  isScrolled: boolean = false;
  searchText: string = '';
  isDarkMode: boolean = false;
  headerHidden: boolean = false;
  currentSlide = 0;
  
  banners: Banner[] = [];
  isLoadingBanners = false;
  
  // Categories properties - ADD THIS SECTION
  categories: Category[] = [];
  isLoadingCategories = false;
  categoriesError = '';
  
  // Notification properties
  showNotifications = false;
  notifications: Notification[] = [];
  unreadCount = 0;
  isLoadingNotifications = false;
  
  // Business search properties
  businesses: any[] = [];
  filteredBusinesses: any[] = [];
  isSearching: boolean = false;
  hasSearched: boolean = false;
  searchError: string = '';
  
  private lastScrollTop = 0;
  private scrollThreshold = 20;
  private headerHeight = 60;
  private darkModeListener: any;
  private slideInterval: any;
  private scrollTimeout: any = null;
  private authSubscription!: Subscription;

  // REMOVE THE STATIC CATEGORIES ARRAY
  // categories = [
  //   { label: 'Healthcare', icon: 'assets/icon/healthcare.png' },
  //   { label: 'Beauty', icon: 'assets/icon/makeup.png' },
  //   { label: 'Food', icon: 'assets/icon/diet.png' },
  //   { label: 'Repair & Service', icon: 'assets/icon/repair-tools.png' },
  //   { label: 'Packers & Movers', icon: 'assets/icon/moving-home.png' },
  //   { label: 'Gym', icon: 'assets/icon/weightlifting.png' },
  //   { label: 'Education', icon: 'assets/icon/education.png' },
  //   { label: 'Others', icon: 'assets/icon/menu.png' },
  // ];

  selectedIndex = 0;
  alertController: any;

  constructor(
    private renderer: Renderer2, 
    private platform: Platform,
    private router: Router,
    private themeService: ThemeService,
    private notificationService: NotificationService,
    private businessService: BusinessService,
    private bannerService: BannerService,
    private categoryService: CategoryService, // ADD THIS
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private authService: AuthService,
    private profileStorage: ProfileStorageService,
    @Inject(PLATFORM_ID) private platformId: any
  ) {
    addIcons({notificationsOutline,checkmarkDoneOutline,trashOutline,closeOutline,notificationsOffOutline,searchOutline,chevronForward,businessOutline,warningOutline,reload,gridOutline,locationOutline,starOutline,timeOutline});
  
  
  }



  // Update the handleCategoryImageError method in tab3.page.ts
handleCategoryImageError(event: any, category: Category) {
  console.error('❌ Failed to load category image:', category.photo);
  
  // Try alternative URL
  const alternativeUrl = this.categoryService.getFullImageUrlAlternative(category.photo);
  console.log('🔄 Trying alternative category URL:', alternativeUrl);
  
  event.target.src = alternativeUrl;
  
  // If alternative also fails, use fallback
  event.target.onerror = () => {
    console.log('🔄 Using fallback category image');
    event.target.src = 'assets/icon/menu.png';
    
    // If fallback also fails, use a simple colored background
    event.target.onerror = () => {
      const target = event.target as HTMLElement;
      target.style.display = 'none';
      const sibling = target.nextElementSibling as HTMLElement | null;
      if (sibling) {
        sibling.style.display = 'block'; // Show fallback text
      }
    };
  };
}
// Add this method to handle banner image loading errors
handleBannerImageError(event: any, banner: any) {
  console.error('❌ Failed to load banner image:', banner.image_url);
  
  // Try alternative URL
  const alternativeUrl = this.bannerService.getFullImageUrlAlternative(banner.image_url);
  console.log('🔄 Trying alternative URL:', alternativeUrl);
  
  event.target.src = alternativeUrl;
  
  // If alternative also fails, use fallback
  event.target.onerror = () => {
    console.log('🔄 Using fallback image');
    event.target.src = 'assets/icon/sale.jpg';
  };
}
  ngOnInit() {
    // Set initial theme based on service
    if (this.themeService.isDark()) {
      document.body.classList.add('dark');
    }
    this.loadUserProfile();

    this.loadBanners();
    this.loadCategories(); // ADD THIS
    
    // Check for dark mode preference
    this.checkDarkMode();
    
    // Start the simple CSS slider
    this.startSlider();
    
    this.setupAuthSubscription();
    this.testBannerApi();

    // Subscribe to notification updates
    this.setupNotificationSubscriptions();
    
    // Load notifications if user is authenticated
    this.loadNotifications();
    
    // Load initial businesses
    this.loadInitialBusinesses();
    
    this.testAllApiEndpoints();
  }

  // ADD THIS METHOD TO LOAD CATEGORIES

  // ADD THIS METHOD FOR FALLBACK CATEGORIES
  private useFallbackCategories() {
    console.log('🔄 Using fallback categories');
    this.categories = [
      {
        id: 1,
        name: 'Healthcare',
        description: 'Healthcare services',
        photo: 'assets/icon/healthcare.png',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 2,
        name: 'Beauty',
        description: 'Beauty and cosmetics',
        photo: 'assets/icon/makeup.png',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];
  }

  // UPDATE THE openCat METHOD
  openCat(category: Category) {
    console.log('Category clicked:', category);
    this.router.navigate(['/category-details', category.id]);
  }

  // ADD THIS METHOD TO GET CATEGORY IMAGE URL
  getCategoryImageUrl(category: Category): string {
    if (!category.photo) {
      return 'assets/icon/menu.png'; // Default fallback icon
    }
    return this.categoryService.getFullImageUrl(category.photo);
  }

  // ADD THIS METHOD TO HANDLE IMAGE ERRORS
 testCategoryImages() {
  console.log('🧪 Testing category image URLs...');
  
  this.categories.forEach((category, index) => {
    const fullUrl = this.categoryService.getFullImageUrl(category.photo);
    const altUrl = this.categoryService.getFullImageUrlAlternative(category.photo);
    
    console.log(`Category ${index + 1}: ${category.name}`);
    console.log('   Original photo:', category.photo);
    console.log('   Full URL:', fullUrl);
    console.log('   Alternative URL:', altUrl);
    
    // Test if image loads
    this.testImageLoad(fullUrl, `Full URL for ${category.name}`);
    this.testImageLoad(altUrl, `Alternative URL for ${category.name}`);
  });
}

private testImageLoad(url: string, label: string) {
  const img = new Image();
  img.onload = () => console.log(`✅ ${label} - Loads successfully`);
  img.onerror = () => console.log(`❌ ${label} - Failed to load`);
  img.src = url;
}
  
loadCategories() {
  this.isLoadingCategories = true;
  this.categoriesError = '';

  this.categoryService.getAllCategories().subscribe({
    next: (response) => {
      this.isLoadingCategories = false;
      this.categories = response.data.data;
      console.log('✅ Categories loaded:', this.categories);
      
      // Test image URLs
      setTimeout(() => {
        this.testCategoryImages();
      }, 1000);
    },
    error: (error) => {
      this.isLoadingCategories = false;
      this.categoriesError = error.message || 'Failed to load categories';
      console.error('❌ Error loading categories:', error);
      this.useFallbackCategories();
    }
  });
}
  // UPDATE THE viewAll METHOD
  viewAll() {
    console.log('View all categories clicked');
    // You can navigate to a full categories list page if you have one
    // this.router.navigate(['/categories']);
    this.showToast('View all categories feature coming soon!', 'primary');
  }

  // ... REST OF YOUR EXISTING METHODS REMAIN THE SAME ...
  private setupAuthSubscription(): void {
    this.authSubscription = this.authService.isAuthenticated$.subscribe(isAuthenticated => {
      console.log('🔐 Auth state changed:', isAuthenticated);
      
      if (isAuthenticated) {
        // User logged in, load fresh data
        this.loadUserProfile();
        this.loadCategories(); // Reload categories when auth state changes
      } else {
        // User logged out, clear data
        this.clearUserProfile();
      }
    });
  }

  loadUserProfile() {
    if (!this.authService.isLoggedIn()) {
      this.clearUserProfile();
      return;
    }

    this.isLoadingProfile = true;
    
    const cachedProfile = this.profileStorage.getProfileData();
    const currentUser = this.authService.getCurrentUser();
    
    if (cachedProfile && currentUser && cachedProfile.id === currentUser.id) {
      this.userProfile = cachedProfile;
      this.isLoadingProfile = false;
      console.log('✅ Using cached profile for user:', currentUser.id);
      return;
    }

    this.authService.getProfile().subscribe({
      next: (response: any) => {
        this.isLoadingProfile = false;
        const profileData = response?.data?.user || response?.user || response?.data || response;
        
        if (profileData) {
          this.userProfile = profileData;
          this.profileStorage.setProfileData(profileData);
          console.log('✅ API profile loaded for user:', profileData.id);
        }
      },
      error: (error: any) => {
        this.isLoadingProfile = false;
        console.error('Failed to load user profile:', error);
        this.userProfile = {
          name: 'User Name',
          occupation: 'Profession'
        };
      }
    });
  }

  private clearUserProfile(): void {
    this.userProfile = null;
    console.log('🧹 User profile cleared due to logout');
  }

  getDisplayName(): string {
    if (!this.userProfile) return 'Sonia Sawant';
    return this.userProfile.name || 'User Name';
  }

  getDisplayOccupation(): string {
    if (!this.userProfile) return 'Java Developer';
    return this.userProfile.occupation || 'Profession';
  }

  navigateToProfile() {
    this.router.navigate(['/profile']);
  }

  loadBanners() {
    this.isLoadingBanners = true;
    
    this.bannerService.getAllBanners().subscribe({
      next: (banners: Banner[]) => {
        this.isLoadingBanners = false;
        const finalBanners = this.removeClientSideDuplicates(banners);
        this.banners = finalBanners;
        
        console.log('✅ Final banners after client-side processing:', this.banners.length);
        
        if (this.banners.length === 0) {
          this.useFallbackBanners();
        } else {
          this.startSlider();
        }
      },
      error: (error: any) => {
        this.isLoadingBanners = false;
        console.error('❌ Failed to load banners:', error);
        this.useFallbackBanners();
      }
    });
  }

  private removeClientSideDuplicates(banners: Banner[]): Banner[] {
    const seen = new Set<string>();
    const uniqueBanners: Banner[] = [];

    banners.forEach(banner => {
      const normalizedUrl = banner.image_url
        .toLowerCase()
        .replace(/\/+/g, '/')
        .replace(/\/+$/, '')
        .split('?')[0]
        .split('#')[0];

      if (!seen.has(normalizedUrl)) {
        seen.add(normalizedUrl);
        uniqueBanners.push(banner);
      } else {
        console.log('🚫 Client-side duplicate removed:', banner.image_url);
      }
    });

    return uniqueBanners;
  }

  private useFallbackBanners() {
    console.log('🔄 Using fallback banners');
    this.banners = [
      { 
        id: 1,
        image_url: 'assets/icon/sale.jpg', 
        alt_text: 'Super Sale',
        title: 'Super Sale'
      },
      { 
        id: 2,
        image_url: 'assets/marvel-honeymoon.jpeg', 
        alt_text: 'Marvel Honeymoon',
        title: 'Marvel Honeymoon'
      }
    ];
    
    this.startSlider();
  }

  goToSlide(index: number) {
    if (this.banners.length > 0) {
      this.currentSlide = index % this.banners.length;
      if (this.slideInterval) {
        clearInterval(this.slideInterval);
        this.startSlider();
      }
    }
  }

  startSlider() {
    if (this.banners.length === 0) return;
    
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
    }
    
    this.slideInterval = setInterval(() => {
      this.currentSlide = (this.currentSlide + 1) % this.banners.length;
    }, 5000);
  }

  loadInitialBusinesses() {
    this.businessService.getAllBusinesses().subscribe({
      next: (response: any) => {
        console.log('✅ Initial businesses loaded:', response);
        this.processBusinessResponse(response);
      },
      error: (error: any) => {
        console.error('❌ Error loading initial businesses:', error);
        this.searchError = 'Failed to load businesses';
        this.businesses = this.getFallbackBusinesses();
        this.filteredBusinesses = [...this.businesses];
      }
    });
  }

  onSearchChange() {
    if (this.searchText.trim() === '') {
      this.filteredBusinesses = [...this.businesses];
      this.hasSearched = false;
      return;
    }

    this.isSearching = true;
    this.searchError = '';
    this.hasSearched = true;

    console.log('🔍 Searching for:', this.searchText);

    this.businessService.searchBusinesses(this.searchText).subscribe({
      next: (response: any) => {
        this.isSearching = false;
        this.processBusinessResponse(response);
        console.log('✅ Search completed. Results:', this.filteredBusinesses.length);
      },
      error: (error: any) => {
        this.isSearching = false;
        this.searchError = error.message || 'Search failed';
        console.error('❌ Search error:', error);
        this.showToast('Search failed: ' + this.searchError, 'danger');
        
        this.filteredBusinesses = this.businesses.filter(business => 
          business.name?.toLowerCase().includes(this.searchText.toLowerCase()) ||
          business.business_name?.toLowerCase().includes(this.searchText.toLowerCase())
        );
      }
    });
  }

  private processBusinessResponse(response: any) {
    if (!response) {
      this.businesses = this.getFallbackBusinesses();
      this.filteredBusinesses = [...this.businesses];
      return;
    }

    let businessesArray: any[] = [];

    if (Array.isArray(response)) {
      businessesArray = response;
    } else if (response.data && Array.isArray(response.data)) {
      businessesArray = response.data;
    } else if (response.businesses && Array.isArray(response.businesses)) {
      businessesArray = response.businesses;
    } else if (response.data && typeof response.data === 'object') {
      const data = response.data;
      if (data.businesses && Array.isArray(data.businesses)) {
        businessesArray = data.businesses;
      } else if (data.data && Array.isArray(data.data)) {
        businessesArray = data.data;
      } else {
        businessesArray = [data];
      }
    } else {
      businessesArray = [response];
    }

    this.businesses = businessesArray.map(business => this.mapBusiness(business));
    
    if (this.searchText.trim() === '') {
      this.filteredBusinesses = [...this.businesses];
    } else {
      this.filteredBusinesses = this.businesses.filter(business => 
        business.name?.toLowerCase().includes(this.searchText.toLowerCase()) ||
        business.business_name?.toLowerCase().includes(this.searchText.toLowerCase())
      );
    }

    console.log('📊 Processed businesses:', this.businesses.length);
    console.log('📊 Filtered businesses:', this.filteredBusinesses.length);
  }

  private mapBusiness(data: any): any {
    return {
      id: data.id || Math.random(),
      name: data.name || data.business_name || 'Unknown Business',
      business_name: data.business_name || data.name,
      description: data.description || data.about || '',
      location: data.location || data.address || data.city || 'Location not specified',
      address: data.address || data.location,
      city: data.city || '',
      image: data.image || data.profile_image || data.logo || 'assets/missing-image.jpeg',
      profile_image: data.profile_image || data.image,
      category: data.category || data.business_type || 'General',
      rating: data.rating || data.avg_rating || 0,
      amenities: data.amenities || data.features || data.tags || []
    };
  }

  private getFallbackBusinesses(): any[] {
    return [
      { 
        id: 1, 
        name: 'Restaurant Collection', 
        business_name: 'Restaurant Collection',
        location: 'Downtown City', 
        image: 'assets/missing-image.jpeg', 
        category: 'Food & Dining',
        rating: 4.5,
        amenities: ['WiFi', 'Parking', 'Outdoor Seating']
      }
    ];
  }

  clearSearch() {
    this.searchText = '';
    this.filteredBusinesses = [...this.businesses];
    this.hasSearched = false;
    this.searchError = '';
  }

  viewBusiness(business: any) {
    console.log('Viewing business:', business);
    this.showToast(`Viewing ${business.name}`, 'primary');
  }

  private setupNotificationSubscriptions() {
    this.notificationService.notifications$.subscribe(
      (notifications: Notification[]) => {
        console.log('📱 Notifications updated:', notifications);
        this.notifications = notifications || [];
      }
    );
    
    this.notificationService.unreadCount$.subscribe(
      (count: number) => {
        console.log('📱 Unread count updated:', count);
        this.unreadCount = count || 0;
      }
    );
  }

  loadNotifications() {
    const token = localStorage.getItem('authToken');
    if (token) {
      this.isLoadingNotifications = true;
      this.notificationService.refreshNotifications();
      
      setTimeout(() => {
        this.isLoadingNotifications = false;
      }, 1500);
    }
  }

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
    if (this.showNotifications) {
      this.loadNotifications();
    }
  }

  async markAsRead(notification: Notification) {
    if (!notification.is_read) {
      try {
        await this.notificationService.markAsRead(notification.id).toPromise();
        this.showToast('Notification marked as read', 'success');
      } catch (error) {
        console.error('Error marking notification as read:', error);
        this.showToast('Failed to mark as read', 'danger');
      }
    }
  }

  async markAllAsRead() {
    if (this.unreadCount > 0 && this.notifications.length > 0) {
      try {
        await this.markAllIndividually();
      } catch (error) {
        console.error('Error marking all as read:', error);
        this.showToast('Failed to mark all as read', 'danger');
      }
    } else {
      this.showToast('No unread notifications', 'primary');
    }
  }

  private async markAllIndividually() {
    const unreadNotifications = this.notifications.filter(n => !n.is_read);
    if (unreadNotifications.length === 0) {
      this.showToast('No unread notifications', 'primary');
      return;
    }

    let successCount = 0;
    let errorCount = 0;

    for (const notification of unreadNotifications) {
      try {
        await this.notificationService.markAsRead(notification.id).toPromise();
        successCount++;
      } catch (error) {
        console.error(`Failed to mark notification ${notification.id} as read:`, error);
        errorCount++;
      }
    }

    if (successCount > 0) {
      this.showToast(`${successCount} notifications marked as read`, 'success');
    }
    if (errorCount > 0) {
      this.showToast(`Failed to mark ${errorCount} notifications`, 'warning');
    }
  }

  formatTime(dateString: string): string {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      
      return date.toLocaleDateString();
    } catch (error) {
      return 'Recently';
    }
  }

  async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      position: 'bottom',
      color,
      cssClass: 'custom-toast'
    });
    await toast.present();
  }

  ngAfterViewInit() {
    // Removed Swiper initialization
  }

  ngOnDestroy() {
    if (this.darkModeListener && isPlatformBrowser(this.platformId)) {
      window.matchMedia('(prefers-color-scheme: dark)')
        .removeEventListener('change', this.darkModeListener);
    }
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
    }
    
    if (this.scrollTimeout) {
      clearTimeout(this.scrollTimeout);
    }
  }

  checkDarkMode() {
    if (isPlatformBrowser(this.platformId)) {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
      this.isDarkMode = prefersDark.matches;
      this.updateDarkModeClass();
      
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

  startNow() {
    this.router.navigate(['/matrimony-register']);
  }

  onScroll(event: any) {
    const scrollTop = event.detail?.scrollTop ?? 0;
    if (this.scrollTimeout) clearTimeout(this.scrollTimeout);
    this.scrollTimeout = setTimeout(() => {
      if (scrollTop <= this.scrollThreshold) {
        this.headerHidden = false;
      } else if (scrollTop > this.lastScrollTop + 5) {
        this.headerHidden = true;
      } else if (scrollTop < this.lastScrollTop - 5) {
        this.headerHidden = false;
      }
      this.lastScrollTop = scrollTop;
    }, 50);
  }

  selectCard(index: number) {
    this.selectedIndex = index;
  }

  trackByNotificationId(index: number, notification: Notification): number {
    return notification.id;
  }

  trackByBusinessId(index: number, business: any): any {
    return business.id || index;
  }

  trackByCategoryId(index: number, category: Category): number {
    return category.id;
  }

  private testAllApiEndpoints(): void {
    console.log('🚀 Testing all notification API endpoints...');
    setTimeout(() => {
      this.notificationService.testAllEndpoints();
    }, 2000);
  }

  async deleteNotification(notification: Notification) {
    console.log('🗑️ Delete notification called:', notification);
    
    const alert = await this.alertCtrl.create({
      header: 'Delete Notification',
      message: `Are you sure you want to delete "${notification.title || 'this notification'}"?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            try {
              await this.notificationService.deleteNotification(notification.id).toPromise();
              this.showToast(`"${notification.title || 'Notification'}" deleted successfully`, 'success');
            } catch (error: any) {
              console.error('Error deleting notification:', error);
              if (error.status === 404) {
                this.showToast('Notification not found or already deleted', 'warning');
              } else {
                this.showToast('Failed to delete notification', 'danger');
              }
            }
          }
        }
      ]
    });
    
    await alert.present();
  }

  async deleteAllNotifications() {
    if (this.notifications.length === 0) {
      this.showToast('No notifications to delete', 'primary');
      return;
    }
    
    const alert = await this.alertCtrl.create({
      header: 'Delete All Notifications',
      message: `Are you sure you want to delete all ${this.notifications.length} notifications? This action cannot be undone.`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Delete All',
          role: 'destructive',
          handler: async () => {
            try {
              await this.notificationService.deleteAllNotifications().toPromise();
              this.showToast(`All ${this.notifications.length} notifications deleted successfully`, 'success');
            } catch (error: any) {
              console.error('Error deleting all notifications:', error);
              if (error.status === 404) {
                this.showToast('No notifications found to delete', 'warning');
              } else {
                this.showToast('Failed to delete all notifications', 'danger');
              }
            }
          }
        }
      ]
    });
    
    await alert.present();
  }

  testBannerApi() {
    console.log('🧪 Testing banner API directly...');
    
    const testUrl = 'https://greenyellow-grouse-707123.hostingersite.com/public/api/banner';
    console.log('🔗 Testing URL:', testUrl);
    
    this.bannerService.getAllBanners().subscribe({
      next: (banners) => {
        console.log('🎉 API Test Successful! Banners:', banners);
        if (banners.length > 0) {
          console.log('📸 First banner image URL:', banners[0].image_url);
        }
      },
      error: (error) => {
        console.error('💥 API Test Failed:', error);
      }
    });
  }


  private checkUserAccess(): boolean {
  const userType = this.authService.getCurrentUserType();
  
  // Allow general, individual, and matrimony users
  if (userType === 'general' || userType === 'individual' || userType === 'matrimony') {
    return true;
  }
  
  // Restrict business and volunteer users
  if (userType === 'business' || userType === 'volunteer') {
    this.showAccessRestrictedAlert();
    return false;
  }
  
  return true;
}

private async showAccessRestrictedAlert() {
  const alert = await this.alertController.create({
    header: 'Access Restricted',
    message: 'Your user type does not have access to Home features. Please register as a Matrimony user to access this section.',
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
}