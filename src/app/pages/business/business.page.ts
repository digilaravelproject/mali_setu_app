import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButton, 
  IonIcon, 
  IonButtons 
} from '@ionic/angular/standalone';
import { HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';

// 👉 Import icons
import { addIcons } from 'ionicons';
import { 
  arrowBack, 
  arrowForward, 
  arrowUp, 
  arrowDown,
  chevronBack, 
  chevronForward, 
  chevronUp, 
  chevronDown,
  caretBack, 
  caretForward, 
  caretUp, 
  caretDown,
  arrowBackCircle, 
  arrowForwardCircle, 
  arrowUpCircle, 
  arrowDownCircle,
  returnDownBack, 
  returnDownForward, 
  returnUpBack, 
  returnUpForward, 
  personOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-business',
  templateUrl: './business.page.html',
  styleUrls: ['./business.page.scss'],
  standalone: true,
  imports: [
    IonButtons, 
    IonIcon, 
    IonContent, 
    IonHeader, 
    IonToolbar, 
    IonButton,
    CommonModule, 
    FormsModule,
    RouterModule
  ]
})
export class BusinessPage implements OnInit {
  // Sample data - in a real app, this would come from a service
  recentLeads = [
    { name: 'Sarah Johnson', location: 'New York, NY', date: '2 hours ago' },
    { name: 'Michael Chen', location: 'San Francisco, CA', date: '5 hours ago' },
    { name: 'Emily Rodriguez', location: 'Chicago, IL', date: 'Yesterday' },
    { name: 'David Kim', location: 'Boston, MA', date: '2 days ago' }
  ];

  leadStats = {
    total: 12,
    conversionRate: '42%',
    avgResponseTime: '2.5h'
  };
  router: any;

//   constructor(router:Router) {     addIcons({ arrowBack, personOutline });
// }
goBack() {
    this.router.navigate(['/tabs/tab1']); // Navigate to tab1
  }
  ngOnInit() {
  }

  viewAllLeads() {
    // Navigation logic would go here
    console.log('View all leads clicked');
  }

  viewLeadDetails(lead: any) {
    // Navigation to lead details would go here
    console.log('View details for:', lead.name);
  }

  constructor(router:Router) {
    addIcons({
      personOutline,
      arrowBack,
      arrowForward,
      arrowUp,
      arrowDown,
      chevronBack,
      chevronForward,
      chevronUp,
      chevronDown,
      caretBack,
      caretForward,
      caretUp,
      caretDown,
      arrowBackCircle,
      arrowForwardCircle,
      arrowUpCircle,
      arrowDownCircle,
      returnDownBack,
      returnDownForward,
      returnUpBack,
      returnUpForward
    });
  }
}