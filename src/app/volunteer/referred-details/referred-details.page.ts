import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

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
  IonItem,
  IonLabel,
  IonList,
  IonSpinner,
  IonText,
  IonBadge,
  IonChip,
  IonGrid,
  IonRow,
  IonCol,
  IonCardHeader,
  IonCardTitle,
  AlertController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBack, callOutline, mailOutline, personOutline, locationOutline, calendarOutline, warningOutline, businessOutline } from 'ionicons/icons';

@Component({
  selector: 'app-referred-details',
  templateUrl: './referred-details.page.html',
  styleUrls: ['./referred-details.page.scss'],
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
    IonItem,
    IonLabel,
    IonList,
    IonSpinner,
    IonText,
    IonBadge,
    IonChip,
    IonGrid,
    IonRow,
    IonCol,
    IonCardHeader,
    IonCardTitle,
    CommonModule,
    FormsModule
  ]
})
export class ReferredDetailsPage implements OnInit {
  contactId: number | null = null;
  contact: any = null;
  loading = true;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({arrowBack, warningOutline, personOutline, callOutline, mailOutline, locationOutline, calendarOutline, businessOutline});
  }

  ngOnInit() {
    this.contactId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadContactDetails();
  }

  loadContactDetails() {
    if (!this.contactId) {
      this.error = 'Invalid contact ID';
      this.loading = false;
      return;
    }

    this.loading = true;
    
    // Since referred endpoint returns 404, use volunteer opportunities
    const apiUrl = 'https://greenyellow-grouse-707123.hostingersite.com/public/api/volunteer/opportunities';
    
    this.http.get(apiUrl).subscribe({
      next: (response: any) => {
        if (response && (response.success || Array.isArray(response))) {
          const allContacts = this.extractContactsFromOpportunities(response.data || response);
          this.contact = allContacts.find((c: any) => c.id === this.contactId);
          
          if (!this.contact) {
            this.error = 'Contact not found';
          }
        } else {
          this.error = 'Unable to load contact details';
        }
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error loading contact details:', error);
        this.error = 'Failed to load contact details';
        this.loading = false;
      }
    });
  }

  private extractContactsFromOpportunities(opportunities: any[]): any[] {
    const contacts = new Map();
    let contactId = 1;
    
    if (!Array.isArray(opportunities)) {
      return [];
    }
    
    opportunities.forEach((opportunity: any) => {
      if (opportunity.contact_email || opportunity.contact_phone) {
        const contactKey = `${opportunity.contact_email}-${opportunity.contact_phone}`;
        if (!contacts.has(contactKey)) {
          contacts.set(contactKey, {
            id: contactId++,
            name: opportunity.contact_person || 'Volunteer Contact',
            phone: opportunity.contact_phone || 'Not provided',
            email: opportunity.contact_email || 'Not provided',
            organization: opportunity.organization || 'No organization',
            location: opportunity.location || 'Location not specified',
            opportunities: [] // Will store related opportunities
          });
        }
        
        // Add opportunity to contact's opportunities list
        const contact = contacts.get(contactKey);
        if (opportunity.id && opportunity.title) {
          contact.opportunities.push({
            id: opportunity.id,
            title: opportunity.title,
            status: opportunity.status || 'active',
            start_date: opportunity.start_date,
            end_date: opportunity.end_date
          });
        }
      }
    });
    
    return Array.from(contacts.values());
  }

  async contactViaPhone() {
    if (this.contact?.phone && this.contact.phone !== 'Not provided') {
      const alert = await this.alertController.create({
        header: 'Call Contact',
        message: `Do you want to call ${this.contact.phone}?`,
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel'
          },
          {
            text: 'Call',
            handler: () => {
              window.open(`tel:${this.contact.phone}`, '_system');
            }
          }
        ]
      });
      await alert.present();
    } else {
      this.showToast('Phone number not available', 'warning');
    }
  }

  async contactViaEmail() {
    if (this.contact?.email && this.contact.email !== 'Not provided') {
      const alert = await this.alertController.create({
        header: 'Email Contact',
        message: `Do you want to email ${this.contact.email}?`,
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel'
          },
          {
            text: 'Email',
            handler: () => {
              window.open(`mailto:${this.contact.email}`, '_system');
            }
          }
        ]
      });
      await alert.present();
    } else {
      this.showToast('Email not available', 'warning');
    }
  }

  viewOpportunity(opportunityId: number) {
    this.router.navigate(['/volunteer-opportunity-details', opportunityId]);
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'Not specified';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid date';
    }
  }

  private async showToast(message: string, color: string = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color: color as any,
      position: 'bottom'
    });
    await toast.present();
  }

  goBack() {
    this.router.navigate(['/tabs/volunteer']);
  }
}