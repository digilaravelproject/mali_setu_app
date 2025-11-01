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
  IonGrid,
  IonRow,
  IonCol,
  IonIcon
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { create, trash } from 'ionicons/icons';

@Component({
  selector: 'app-my-services',
  templateUrl: './my-services.page.html',
  styleUrls: ['./my-services.page.scss'],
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
    IonGrid,
    IonRow,
    IonCol,
    IonIcon
  ]
})
export class MyServicesPage implements OnInit {
  services = [
    { 
      name: 'Web Development', 
      type: 'IT Service', 
      details: 'Professional website development with modern technologies', 
      createdBy: 'sematchify' 
    },
    { 
      name: 'Mobile App Development', 
      type: 'IT Service', 
      details: 'Cross-platform mobile app development', 
      createdBy: 'sematchify' 
    },
    { 
      name: 'Digital Marketing', 
      type: 'Marketing', 
      details: 'Complete digital marketing solutions', 
      createdBy: 'sematchify' 
    },
    { 
      name: 'Graphic Design', 
      type: 'Design', 
      details: 'Creative graphic design services', 
      createdBy: 'sematchify' 
    },
    { 
      name: 'SEO Optimization', 
      type: 'Marketing', 
      details: 'Search engine optimization services', 
      createdBy: 'sematchify' 
    },
    { 
      name: 'Content Writing', 
      type: 'Writing', 
      details: 'Professional content writing services', 
      createdBy: 'sematchify' 
    },
    { 
      name: 'Social Media Management', 
      type: 'Marketing', 
      details: 'Complete social media management', 
      createdBy: 'sematchify' 
    },
    { 
      name: 'UI/UX Design', 
      type: 'Design', 
      details: 'User interface and experience design', 
      createdBy: 'sematchify' 
    }
  ];

  constructor() {
    addIcons({ create, trash });
  }

  ngOnInit() {
    // In a real app, you would fetch services from a service
  }

  editService(service: any) {
    console.log('Edit service:', service);
  }

  deleteService(service: any) {
    console.log('Delete service:', service);
  }
}