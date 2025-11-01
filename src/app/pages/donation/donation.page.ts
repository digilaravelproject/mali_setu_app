import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-donation',
  templateUrl: './donation.page.html',
  styleUrls: ['./donation.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class DonationPage {
  donationAmount: string = '';
  agreementChecked: boolean = false;
  navCtrl: any;

  constructor() {}
goBack() {
  // Replace this with your own navigation logic
  this.navCtrl.back(); // or use Angular router: this.router.navigate(['/']);
}

  onAmountChange(event: any) {
    // Remove any non-numeric characters except decimal point
    let value = event.target.value.replace(/[^0-9.]/g, '');
    
    // Ensure only one decimal point
    const decimalCount = value.split('.').length - 1;
    if (decimalCount > 1) {
      value = value.substring(0, value.lastIndexOf('.'));
    }
    
    this.donationAmount = value;
  }

  isFormValid(): boolean {
    return this.agreementChecked && 
           this.donationAmount !== '' && 
           parseFloat(this.donationAmount) > 0;
  }

  processDonation() {
    if (this.isFormValid()) {
      // Here you would typically integrate with a payment gateway
      console.log('Processing donation:', this.donationAmount);
      
      // Show success message or redirect to payment page
      alert(`Thank you for your donation of ₹${this.donationAmount}!`);
      
      // Reset form
      this.donationAmount = '';
      this.agreementChecked = false;
    }
  }
}