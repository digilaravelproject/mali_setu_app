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
import { create, pencil, trash } from 'ionicons/icons';

@Component({
  selector: 'app-my-product',
  templateUrl: './my-product.page.html',
  styleUrls: ['./my-product.page.scss'],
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
export class MyProductPage implements OnInit {
  products = [
    { name: '[productName]', contactNo: '[productContactNo]' },
    { name: '[productName]', contactNo: '[productContactNo]' },
    { name: '[productName]', contactNo: '[productContactNo]' },
    { name: '[productName]', contactNo: '[productContactNo]' },
    { name: '[productName]', contactNo: '[productContactNo]' },
    { name: '[productName]', contactNo: '[productContactNo]' },
    { name: '[productName]', contactNo: '[productContactNo]' },
    { name: '[productName]', contactNo: '[productContactNo]' }
  ];
constructor() {
  addIcons({
    create,  // edit icon
    trash  ,
        pencil // edit
  // delete icon
  });
}

  ngOnInit() {
    // In a real app, you would fetch products from a service
  }

    editProduct(product: any) {
    console.log('Edit product:', product);
  }

  deleteProduct(product: any) {
    console.log('Delete product:', product);
  }

}