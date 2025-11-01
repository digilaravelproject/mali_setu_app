import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButtons, 
  IonBackButton, 
  IonChip, 
  IonLabel,
  IonInput
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-leads',
  templateUrl: './leads.page.html',
  styleUrls: ['./leads.page.scss'],
  standalone: true,
  imports: [
    IonLabel, 
    IonChip, 
    IonBackButton, 
    IonButtons, 
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonInput,
    CommonModule, 
    FormsModule
  ]
})
export class LeadsPage implements OnInit {
  isDarkMode = false;
  leads = [
    { name: '[visitor_name]', location: '[visitorLocation]', date: 'Date' },
    { name: '[visitor_name]', location: '[visitorLocation]', date: 'Date' },
    { name: '[visitor_name]', location: '[visitorLocation]', date: 'Date' },
    { name: '[visitor_name]', location: '[visitorLocation]', date: 'Date' },
    { name: '[visitor_name]', location: '[visitorLocation]', date: 'Date' },
    { name: '[visitor_name]', location: '[visitorLocation]', date: 'Date' },
    { name: '[visitor_name]', location: '[visitorLocation]', date: 'Date' },
    { name: '[visitor_name]', location: '[visitorLocation]', date: 'Date' }
  ];

  constructor(@Inject(PLATFORM_ID) private platformId: any) { }

  ngOnInit() {
    this.checkDarkMode();
  }

  checkDarkMode() {
    if (isPlatformBrowser(this.platformId)) {
      // Check if dark mode is enabled
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
      this.isDarkMode = prefersDark.matches;
      
      // Add/remove dark class based on mode
      if (this.isDarkMode) {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }
      
      // Listen for changes
      prefersDark.addEventListener('change', (mediaQuery) => {
        this.isDarkMode = mediaQuery.matches;
        if (this.isDarkMode) {
          document.body.classList.add('dark');
        } else {
          document.body.classList.remove('dark');
        }
      });
    }
  }

  // called when user taps the tag
  onSeeDetail(lead: any) {
    console.log('See detail clicked', lead);
    // navigate / open modal etc
  }
}