import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonBackButton, 
  IonButtons, 
  IonGrid, 
  IonRow, 
  IonCol, 
  IonList, 
  IonItem, 
  IonLabel, 
  IonInput, 
  IonTextarea, 
  IonCheckbox, 
  IonButton, 
  IonIcon,
  IonCard,
  IonCardContent 
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-edit-service',
  templateUrl: './edit-service.page.html',
  styleUrls: ['./edit-service.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonBackButton,
    IonButtons,
    IonGrid,
    IonRow,
    IonCol,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonCheckbox,
    IonButton,
    IonIcon,
    IonCard,
    IonCardContent
  ]
})
export class EditServicePage implements OnInit {
  serviceName: string = 'serviceName';
  serviceDetails: string = 'serviceDetails';
  servicePrice: string = '';
  contactNumber: string = 'serviceContactNo';
  showAdvancedFields: boolean = true;
  serviceImage: string | null = null;
  
  serviceInfoOptions = [
    { value: 'compUpdatesService' },
    { value: 'compUpdatesService' },
    { value: 'compUpdatesService' },
    { value: 'compUpdatesService' }
  ];

  constructor() { }

  ngOnInit() {
    // In a real app, you would fetch service data from a service
  }

  changePhoto() {
    // Logic to change the service photo
    console.log('Change photo clicked');
    // This would typically open a camera or file selector
  }

  updateService() {
    // Logic to update the service
    console.log('Updating service:', {
      name: this.serviceName,
      details: this.serviceDetails,
      price: this.servicePrice,
      contact: this.contactNumber,
      info: this.serviceInfoOptions.map(opt => opt.value)
    });
    
    // After update, navigate back or show success message
  }
}