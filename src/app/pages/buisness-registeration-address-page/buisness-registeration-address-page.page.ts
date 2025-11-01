import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { IonicModule, Platform } from '@ionic/angular';
import { RouterModule } from '@angular/router';

import {  FormBuilder, FormGroup, Validators } from '@angular/forms';
@Component({
  selector: 'app-buisness-registeration-address-page',
  templateUrl: './buisness-registeration-address-page.page.html',
  styleUrls: ['./buisness-registeration-address-page.page.scss'],
  standalone: true,
  imports: [IonicModule,CommonModule, FormsModule,RouterModule,ReactiveFormsModule]
})
export class BuisnessRegisterationAddressPagePage implements OnInit {
 addressForm: FormGroup;

  constructor(private formBuilder: FormBuilder) {
    this.addressForm = this.formBuilder.group({
      businessAddress: ['', Validators.required],
      roadNumber: ['', Validators.required],
      locality: ['', Validators.required],
      pincode: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]],
      state: ['', Validators.required],
      city: ['', Validators.required],
      district: ['', Validators.required]
    });
  }

  ngOnInit() {
  }

  onSubmit() {
    if (this.addressForm.valid) {
      console.log('Form submitted:', this.addressForm.value);
      // Process form data here
    } else {
      console.log('Form is invalid');
      // Mark all fields as touched to show validation errors
      Object.keys(this.addressForm.controls).forEach(key => {
        this.addressForm.get(key)?.markAsTouched();
      });
    }
  }



}
