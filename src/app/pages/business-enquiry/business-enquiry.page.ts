import { Component, OnInit, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButtons, 
  IonBackButton, 
  IonCard, 
  IonCardContent, 
  IonIcon 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personCircleOutline } from 'ionicons/icons';

@Component({
  selector: 'app-business-enquiry',
  templateUrl: './business-enquiry.page.html',
  styleUrls: ['./business-enquiry.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonButtons, 
    IonBackButton, 
    IonCard, 
    IonCardContent, 
    IonIcon,
    CommonModule, 
    RouterModule
  ]
})
export class BusinessEnquiryPage implements OnInit, OnDestroy {
  enquiries = [
    { name: 'John Smith', desc: 'Interested in bulk order for retail store', date: 'Today, 10:30 AM', status: 'new' },
    { name: 'Sarah Johnson', desc: 'Requesting product catalog and pricing', date: 'Yesterday, 2:15 PM', status: 'pending' },
    { name: 'Robert Williams', desc: 'Following up on previous inquiry about partnership', date: 'Oct 12, 2023', status: 'closed' },
    { name: 'Emily Davis', desc: 'Need custom solution for business needs', date: 'Oct 10, 2023', status: 'new' }
  ];

  isDarkMode = false;
  private darkModeListener: any;

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: any
  ) {
    addIcons({ personCircleOutline });
  }

  ngOnInit() {
    this.checkDarkMode();
  }

  ngOnDestroy() {
    if (this.darkModeListener && isPlatformBrowser(this.platformId)) {
      window.matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', this.darkModeListener);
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
    if (isPlatformBrowser(this.platformId)) {
      if (this.isDarkMode) {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }
    }
  }

  goBack() {
    this.router.navigate(['/tabs/business']);
  }

  onViewAll() {
    this.router.navigate(['/business-enquiry']);
  }

  onSeeDetail(enquiry: any) {
    console.log('See detail', enquiry);
  }
}