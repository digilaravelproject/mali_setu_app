import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonCard, 
  IonButtons, 
  IonBackButton, 
  IonIcon 
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import { locationOutline } from 'ionicons/icons';

@Component({
  selector: 'app-saved-business',
  templateUrl: './saved-business.page.html',
  styleUrls: ['./saved-business.page.scss'],
  standalone: true,
  imports: [IonIcon, IonBackButton, IonButtons, IonCard, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule]
})
export class SavedBusinessPage implements OnInit {

  constructor() { 
    // ✅ Add icons here
    addIcons({ locationOutline });
  }

  ngOnInit() {}

  businesses = [
    { image: 'assets/missing-image.jpeg', title: 'rt', location: '[1][2][3][4]', amenities: '-' },
    { image: 'assets/missing-image.jpeg', title: 'rt', location: '[1][2][3][4]', amenities: '-' },
    { image: 'assets/missing-image.jpeg', title: 'rt', location: '[1][2][3][4]', amenities: '-' },
    { image: 'assets/missing-image.jpeg', title: 'rt', location: '[1][2][3][4]', amenities: '-' },
  ];

  selectedIndex = 0; // First card active by default

  selectCard(index: number) {
    this.selectedIndex = index;
  }
}
