import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButtons, 
  IonBackButton, 
  IonItem, 
  IonLabel, 
  IonInput, 
  IonButton,
  IonSelect,
  IonSelectOption
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-edit-details',
  templateUrl: './edit-details.page.html',
  styleUrls: ['./edit-details.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonButton, 
    IonInput, 
    IonLabel, 
    IonItem, 
    IonBackButton, 
    IonButtons,   
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar,
    IonSelect, 
    IonSelectOption
  ]
})
export class EditDetailsPage implements OnInit {

  constructor() { }

  ngOnInit() { }

}
