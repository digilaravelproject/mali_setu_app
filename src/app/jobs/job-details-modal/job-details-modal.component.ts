import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonButtons, 
  IonButton, 
  IonIcon, 
  IonContent, 
  IonCard, 
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonBadge,
  IonChip,
  IonLabel,
  ModalController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  closeOutline,
  briefcaseOutline,
  locationOutline,
  cashOutline,
  timeOutline,
  calendarOutline,
  schoolOutline,
  businessOutline,
  peopleOutline,
  checkmarkCircleOutline, documentTextOutline, constructOutline, giftOutline, paperPlaneOutline, bookmarkOutline, warningOutline } from 'ionicons/icons';
import { Job, Business } from '../../services/business.data.service';

@Component({
  selector: 'app-job-details-modal',
  templateUrl: './job-details-modal.component.html',
  styleUrls: ['./job-details-modal.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonBadge,
    IonChip,
    IonLabel
  ]
})
export class JobDetailsModalComponent {
  @Input() job!: Job;
  @Input() business!: Business;

  constructor(private modalController: ModalController) {
    addIcons({closeOutline,businessOutline,locationOutline,briefcaseOutline,cashOutline,timeOutline,calendarOutline,schoolOutline,documentTextOutline,checkmarkCircleOutline,constructOutline,giftOutline,paperPlaneOutline,bookmarkOutline,warningOutline,peopleOutline});
  }

  dismiss() {
    this.modalController.dismiss();
  }

  getJobTypeColor(jobType: string): string {
    switch (jobType?.toLowerCase()) {
      case 'remote': return 'secondary';
      case 'hybrid': return 'tertiary';
      case 'on-site': return 'primary';
      default: return 'medium';
    }
  }

  getExperienceLevelColor(level: string): string {
    switch (level?.toLowerCase()) {
      case 'entry': return 'success';
      case 'mid': return 'warning';
      case 'senior': return 'danger';
      default: return 'medium';
    }
  }

  getEmploymentTypeColor(type: string): string {
    switch (type?.toLowerCase()) {
      case 'full-time': return 'primary';
      case 'part-time': return 'secondary';
      case 'contract': return 'tertiary';
      case 'internship': return 'success';
      default: return 'medium';
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  }

  isJobActive(): boolean {
    if (!this.job.is_active) return false;
    if (this.job.expires_at) {
      return new Date(this.job.expires_at) > new Date();
    }
    return true;
  }
}