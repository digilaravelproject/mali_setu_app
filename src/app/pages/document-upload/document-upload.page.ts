import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-document-upload',
  templateUrl: './document-upload.page.html',
  styleUrls: ['./document-upload.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class DocumentUploadPage {
  @ViewChild('ostPhotoInput') ostPhotoInput!: ElementRef;

  gstNumber: string = '';
  fssaiNumber: string = '';
  fssaiExpiryDate: string = '';
  agreementChecked: boolean = false;
  ostPhotoName: string = '';

  constructor() {}

  selectOSTPhoto() {
    this.ostPhotoInput.nativeElement.click();
  }

  onOSTPhotoSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.ostPhotoName = file.name;
      // Here you would typically handle the file upload
      console.log('Selected OST photo:', file);
    }
  }

  openDatePicker() {
    // In a real app, you would open a proper date picker
    // For now, we'll use a simple text input
    const date = prompt('Enter FSSAI expiration date (YYYY-MM-DD):');
    if (date) {
      this.fssaiExpiryDate = date;
    }
  }

  isFormValid(): boolean {
    return this.gstNumber.trim() !== '' && 
           this.fssaiNumber.trim() !== '' && 
           this.fssaiExpiryDate.trim() !== '' && 
           this.agreementChecked &&
           this.ostPhotoName !== '';
  }

  continue() {
    if (this.isFormValid()) {
      // Process the form data
      const formData = {
        gstNumber: this.gstNumber,
        fssaiNumber: this.fssaiNumber,
        fssaiExpiryDate: this.fssaiExpiryDate,
        ostPhoto: this.ostPhotoName
      };
      
      console.log('Form data:', formData);
      
      // Here you would typically send the data to your backend
      alert('Documents submitted successfully!');
      
      // Reset form or navigate to next page
      // this.resetForm();
    }
  }

  resetForm() {
    this.gstNumber = '';
    this.fssaiNumber = '';
    this.fssaiExpiryDate = '';
    this.agreementChecked = false;
    this.ostPhotoName = '';
  }
}