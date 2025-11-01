import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonCard, 
  IonCardContent,
  IonLabel,
  IonItem,
  IonButton, IonButtons, IonBackButton, IonCheckbox } from '@ionic/angular/standalone';

@Component({
  selector: 'app-subscription',
  templateUrl: './subscription.page.html',
  styleUrls: ['./subscription.page.scss'],
  standalone: true,
  imports: [IonCheckbox, IonBackButton, IonButtons, 
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar,
    IonCard,
    IonCardContent,
    IonLabel,
    IonItem,
    IonButton,
    CommonModule, 
    FormsModule
  ]
})
export class SubscriptionPage implements OnInit {

  constructor() { }

  ngOnInit() {
  }

  proceedToPayment() {
    console.log('Proceeding to payment');
    // Implement payment logic here
  }
}