import { Component, ViewChild, ElementRef } from '@angular/core';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButtons, 
  IonBackButton, 
  IonIcon, 
  IonItem, 
  IonLabel, 
  IonInput, 
  IonTextarea, 
  IonFooter, 
  IonButton,
  IonSelect,
  IonSelectOption 
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { addIcons } from 'ionicons';
import { cameraOutline, chevronBack } from 'ionicons/icons';

@Component({
  selector: 'app-buisness-registeration-page',
  templateUrl: './buisness-registeration-page.page.html',
  styleUrls: ['./buisness-registeration-page.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonButtons, 
    IonBackButton, 
    IonIcon, 
    IonItem, 
    IonLabel, 
    IonInput, 
    IonTextarea, 
    IonFooter, 
    IonButton,
    IonSelect,
    IonSelectOption,
    CommonModule, 
    FormsModule
  ]
})
export class BuisnessRegisterationPagePage {
  @ViewChild('thumbnailInput') thumbnailInput!: ElementRef<HTMLInputElement>;
  @ViewChild('bannerInput') bannerInput!: ElementRef<HTMLInputElement>;

  thumbnailPreview: string | null = null;
  bannerPreview: string | null = null;

  thumbnailError: string | null = null;
  bannerError: string | null = null;

  businessName: string = '';
  businessDesc: string = '';
  businessContact: string = '';
  businessEmail: string = '';
  selectedCategory: string = '';
  amenities: string = '';
  businessSubCategory: string = '';
  selectedBusinessType: string = '';
  websiteUrl: string = '';

  constructor() {
    addIcons({ cameraOutline,chevronBack });
  }

  onThumbnailClick() {
    this.thumbnailInput.nativeElement.click();
  }

  onBannerClick() {
    this.bannerInput.nativeElement.click();
  }

  onThumbnailUpload(event: any) {
    this.validateImage(event, 'thumbnail');
  }

  onBannerUpload(event: any) {
    this.validateImage(event, 'banner');
  }

  private validateImage(event: any, type: 'thumbnail' | 'banner') {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      this.setError(type, 'Only PNG & JPG allowed');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      const img = new Image();
      img.src = e.target.result;
      img.onload = () => {
        const ratio = img.width / img.height;
        if (type === 'thumbnail' && Math.abs(ratio - 1) > 0.1) {
          this.setError(type, 'Thumbnail must be ratio 1:1');
          return;
        }
        if (type === 'banner' && Math.abs(ratio - 16 / 9) > 0.1) {
          this.setError(type, 'Banner must be ratio 16:9');
          return;
        }

        // Passed validation
        this.clearError(type);
        if (type === 'thumbnail') this.thumbnailPreview = e.target.result;
        if (type === 'banner') this.bannerPreview = e.target.result;
      };
    };
    reader.readAsDataURL(file);
  }

  private setError(type: 'thumbnail' | 'banner', message: string) {
    if (type === 'thumbnail') {
      this.thumbnailError = message;
      this.thumbnailPreview = null;
    }
    if (type === 'banner') {
      this.bannerError = message;
      this.bannerPreview = null;
    }
  }

  private clearError(type: 'thumbnail' | 'banner') {
    if (type === 'thumbnail') this.thumbnailError = null;
    if (type === 'banner') this.bannerError = null;
  }

  onContinue() {
    if (!this.thumbnailPreview || !this.bannerPreview || !this.businessName) {
      alert('Please complete all required fields before continuing.');
      return;
    }

    console.log('Business Data:', {
      thumbnail: this.thumbnailPreview,
      banner: this.bannerPreview,
      name: this.businessName,
      description: this.businessDesc,
      contact: this.businessContact,
      email: this.businessEmail,
      category: this.selectedCategory,
      amenities: this.amenities,
      subCategory: this.businessSubCategory,
      businessType: this.selectedBusinessType,
      website: this.websiteUrl
    });

    // Next: Send to backend API
  }
}