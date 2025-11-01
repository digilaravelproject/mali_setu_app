import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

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
  IonInput,
  IonItem,
  IonLabel,
  IonList
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBack, heartOutline, calendarOutline, locationOutline, businessOutline, peopleOutline, refreshOutline, warningOutline } from 'ionicons/icons';

import { DonationService, DonationCause } from '../../services/donation.service';

@Component({
  selector: 'app-donation-list',
  templateUrl: './donation-list.page.html',
  styleUrls: ['./donation-list.page.scss'],
  standalone: true,
  imports: [
    // Ionic Components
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
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    
    // Angular Modules
    CommonModule,
    FormsModule
  ]
})
export class DonationListPage implements OnInit {
  donationCauses: DonationCause[] = [];
  loading = true;
  error = '';
  filteredCauses: DonationCause[] = [];

  // Filter properties
  searchTerm = '';
  selectedCategory = 'all';
  selectedUrgency = 'all';
  categories: string[] = ['all'];

  constructor(
    private donationService: DonationService,
    private router: Router
  ) {
    addIcons({ 
      arrowBack, heartOutline, calendarOutline, locationOutline, 
      businessOutline, peopleOutline, refreshOutline, warningOutline 
    });
  }

  ngOnInit() {
    console.log('🎯 DonationListPage initialized');
    this.loadDonationCauses();
  }

  loadDonationCauses() {
    this.loading = true;
    this.error = '';
    console.log('🔄 Loading donation causes...');

    this.donationService.getDonationCauses().subscribe({
      next: (causes) => {
        console.log('✅ Successfully loaded donation causes:', causes);
        this.donationCauses = causes;
        this.filteredCauses = causes;
        this.extractCategories();
        this.loading = false;
        console.log(`📊 Loaded ${causes.length} donation causes`);
      },
      error: (error) => {
        console.error('❌ Error loading donation causes:', error);
        this.error = error.message;
        this.loading = false;
      }
    });
  }

  extractCategories() {
    const categoriesSet = new Set<string>();
    console.log('📋 Extracting categories from donation causes...');
    
    this.donationCauses.forEach(cause => {
      console.log(`📝 Processing cause: ${cause.title}, Category: ${cause.category}`);
      if (cause.category && cause.category !== 'NA') {
        categoriesSet.add(cause.category);
      }
    });
    
    this.categories = ['all', ...Array.from(categoriesSet)];
    console.log('✅ Available categories:', this.categories);
  }

  viewDonationDetails(cause: DonationCause) {
    console.log('🔄 Navigating to donation details:', cause.id, cause.title);
    this.router.navigate(['/donation-details', cause.id]);
  }

  filterCauses() {
    console.log('🔍 Filtering causes...', {
      searchTerm: this.searchTerm,
      category: this.selectedCategory,
      urgency: this.selectedUrgency,
      totalCauses: this.donationCauses.length
    });

    this.filteredCauses = this.donationCauses.filter(cause => {
      // Search term filter
      const matchesSearch = !this.searchTerm || 
        cause.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        cause.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        cause.organization.toLowerCase().includes(this.searchTerm.toLowerCase());

      // Category filter
      const matchesCategory = this.selectedCategory === 'all' || 
        cause.category === this.selectedCategory;

      // Urgency filter
      const matchesUrgency = this.selectedUrgency === 'all' || 
        cause.urgency === this.selectedUrgency;

      const matches = matchesSearch && matchesCategory && matchesUrgency;
      
      if (matches) {
        console.log(`✅ Cause matches filter: ${cause.title}`);
      }

      return matches;
    });

    console.log(`📊 Filter result: ${this.filteredCauses.length} causes match criteria`);
  }

  onSearchChange(event: any) {
    this.searchTerm = event.detail?.value || '';
    console.log('🔍 Search term changed:', this.searchTerm);
    this.filterCauses();
  }

  onCategoryChange(event: any) {
    this.selectedCategory = event.detail?.value || 'all';
    console.log('🏷️ Category changed:', this.selectedCategory);
    this.filterCauses();
  }

  onUrgencyChange(event: any) {
    this.selectedUrgency = event.detail?.value || 'all';
    console.log('⚡ Urgency changed:', this.selectedUrgency);
    this.filterCauses();
  }

  refreshData() {
    console.log('🔄 Refreshing data...');
    this.loadDonationCauses();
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

  getDaysRemaining(endDate: string): number {
    const end = new Date(endDate);
    const today = new Date();
    const diffTime = end.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    console.log(`📅 Days remaining for ${endDate}: ${daysRemaining} days`);
    return daysRemaining;
  }

  goBack() {
    console.log('⬅️ Going back to home');
    this.router.navigate(['/tabs/home']);
  }
}