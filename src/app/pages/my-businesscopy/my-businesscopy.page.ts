// my-businesscopy.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonBackButton, 
  IonButtons,
  IonCard,
  IonCardContent,
  IonButton,
  IonIcon
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { analytics, person, arrowUp, chevronForward } from 'ionicons/icons';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-my-businesscopy',
  templateUrl: './my-businesscopy.page.html',
  styleUrls: ['./my-businesscopy.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonBackButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonButton,
    IonIcon,
    RouterModule
  ]
})
export class MyBusinesscopyPage implements OnInit {
  recentLeads = [
    { name: 'John Smith', location: 'New York, NY', date: '2023-10-15' },
    { name: 'Emma Johnson', location: 'Los Angeles, CA', date: '2023-10-14' },
    { name: 'Michael Brown', location: 'Chicago, IL', date: '2023-10-13' },
    { name: 'Sarah Williams', location: 'Houston, TX', date: '2023-10-12' },
    { name: 'Robert Jones', location: 'Phoenix, AZ', date: '2023-10-11' },
    { name: 'Jessica Garcia', location: 'Philadelphia, PA', date: '2023-10-10' },
    { name: 'Thomas Miller', location: 'San Antonio, TX', date: '2023-10-09' },
    { name: 'Jennifer Davis', location: 'San Diego, CA', date: '2023-10-08' }
  ];

  constructor() { 
    addIcons({
      analytics,
      person,
      arrowUp,
      chevronForward
    });
  }

  ngOnInit() {
    // In a real app, you would fetch dashboard data from a service
  }
}