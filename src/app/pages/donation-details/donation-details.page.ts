import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonCard,
  IonCardContent,
  IonSpinner,
  IonGrid,
  IonRow,
  IonCol,
  IonCardHeader,
  IonCardTitle,
  IonBadge,
  IonChip,
  IonText,
  IonItem,
  IonLabel,
  IonList
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBack, heartOutline, calendarOutline, locationOutline, businessOutline, callOutline, mailOutline, peopleOutline, warningOutline } from 'ionicons/icons';

import { DonationService, DonationCause } from '../../services/donation.service';

@Component({
  selector: 'app-donation-details',
  templateUrl: './donation-details.page.html',
  styleUrls: ['./donation-details.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonButton,
    IonIcon,
    IonCard,
    IonCardContent,
    IonSpinner,
    IonGrid,
    IonRow,
    IonCol,
    IonCardHeader,
    IonCardTitle,
    IonBadge,
    IonChip,
    IonText,
    IonItem,
    IonLabel,
    IonList,
    CommonModule,
    FormsModule
  ]
})
export class DonationDetailsPage implements OnInit {
  donationCause: DonationCause | null = null;
  loading = true;
  error = '';
  causeId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private donationService: DonationService
  ) {
    addIcons({ 
      arrowBack, heartOutline, calendarOutline, locationOutline, 
      businessOutline, callOutline, mailOutline, peopleOutline, warningOutline 
    });
  }

  ngOnInit() {
    this.causeId = Number(this.route.snapshot.paramMap.get('id'));
    console.log('🎯 DonationDetailsPage initialized with ID:', this.causeId);
    this.loadDonationCause();
  }

  loadDonationCause() {
    if (!this.causeId) {
      this.error = 'Invalid donation cause ID';
      this.loading = false;
      return;
    }

    this.loading = true;
    this.error = '';

    this.donationService.getDonationCauseById(this.causeId).subscribe({
      next: (cause) => {
        console.log('✅ Successfully loaded donation cause:', cause);
        this.donationCause = cause;
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Error loading donation cause:', error);
        this.error = error.message;
        this.loading = false;
      }
    });
  }

  calculateProgress(raised: string, target: string): number {
    return this.donationService.calculateProgress(raised, target);
  }

  formatCurrency(amount: string): string {
    return this.donationService.formatCurrency(amount);
  }

  getUrgencyColor(urgency: string): string {
    return this.donationService.getUrgencyColor(urgency);
  }

  getStatusColor(status: string): string {
    return this.donationService.getStatusColor(status);
  }

  getDaysRemaining(endDate: string): number {
    const end = new Date(endDate);
    const today = new Date();
    const diffTime = end.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return daysRemaining > 0 ? daysRemaining : 0;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  contactViaPhone() {
    if (this.donationCause?.contact_info) {
      console.log('📞 Calling:', this.donationCause.contact_info);
      window.open(`tel:${this.donationCause.contact_info}`, '_system');
    }
  }

  makeDonation() {
    console.log('💰 Make donation for:', this.donationCause?.title);
    // You can integrate with payment gateway here
    // For now, just show an alert
    alert(`Redirecting to donation page for: ${this.donationCause?.title}`);
  }

  goBack() {
    console.log('⬅️ Going back to donation list');
    this.router.navigate(['/donation-list']);
  }
}