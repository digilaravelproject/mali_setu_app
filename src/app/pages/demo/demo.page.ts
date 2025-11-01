import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent, 
  IonCard, 
  IonBackButton, 
  IonButtons,
  IonIcon,
  IonButton
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  arrowBack, 
  searchOutline, 
  closeCircle, 
  heart, 
  star, 
  locationOutline,
  businessOutline
} from 'ionicons/icons';

interface Business {
  id: number;
  title: string;
  description: string;
  image: string;
  category: string;
  city: string;
  state: string;
  rating: number;
  reviews: number;
  amenities: string[];
  isFavorite: boolean;
}
@Component({
  selector: 'app-demo',
  templateUrl: './demo.page.html',
  styleUrls: ['./demo.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonBackButton,
    IonButtons,
    IonIcon,
    IonButton
  ]})
export class DemoPage implements OnInit {
 searchQuery: string = '';
  selectedIndex: number = -1;
  
  businesses: Business[] = [
    {
      id: 1,
      title: 'Tech Solutions Inc.',
      description: 'Leading technology consulting firm specializing in digital transformation and cloud solutions.',
      image: 'assets/shape.svg',
      category: 'Technology',
      city: 'San Francisco',
      state: 'CA',
      rating: 4.8,
      reviews: 124,
      amenities: ['WiFi', 'Parking', 'Conference Room', 'Coffee'],
      isFavorite: true
    },
    {
      id: 2,
      title: 'Urban Cafe & Workspace',
      description: 'Cozy cafe with dedicated workspace, perfect for remote workers and meetings.',
      image: 'assets/business2.jpg',
      category: 'Food & Beverage',
      city: 'New York',
      state: 'NY',
      rating: 4.5,
      reviews: 89,
      amenities: ['WiFi', 'Outdoor Seating', 'Power Outlets', 'Vegetarian'],
      isFavorite: true
    },
    {
      id: 3,
      title: 'Green Thumb Nursery',
      description: 'Family-owned plant nursery with rare species and gardening supplies.',
      image: 'assets/business3.jpg',
      category: 'Retail',
      city: 'Portland',
      state: 'OR',
      rating: 4.9,
      reviews: 67,
      amenities: ['Delivery', 'Workshops', 'Landscaping', 'Organic'],
      isFavorite: false
    },
    {
      id: 4,
      title: 'FitLife Gym Center',
      description: 'Modern fitness center with state-of-the-art equipment and personal training.',
      image: 'assets/business4.jpg',
      category: 'Fitness',
      city: 'Austin',
      state: 'TX',
      rating: 4.6,
      reviews: 203,
      amenities: ['Pool', 'Sauna', 'Personal Training', 'Group Classes'],
      isFavorite: true
    },
    {
      id: 5,
      title: 'Creative Design Studio',
      description: 'Boutique design agency focused on branding and digital experiences.',
      image: 'assets/business5.jpg',
      category: 'Design',
      city: 'Los Angeles',
      state: 'CA',
      rating: 4.7,
      reviews: 56,
      amenities: ['Consultation', 'Portfolio Review', 'Design Tools', 'Print Services'],
      isFavorite: false
    }
  ];

  filteredBusinesses: Business[] = [];

  constructor() {
    addIcons({ 
      arrowBack, 
      searchOutline, 
      closeCircle, 
      heart, 
      star, 
      locationOutline,
      businessOutline
    });
  }

  ngOnInit() {
    this.filteredBusinesses = [...this.businesses];
  }

  filterBusinesses() {
    if (!this.searchQuery.trim()) {
      this.filteredBusinesses = [...this.businesses];
      return;
    }

    const query = this.searchQuery.toLowerCase().trim();
    this.filteredBusinesses = this.businesses.filter(business =>
      business.title.toLowerCase().includes(query) ||
      business.description.toLowerCase().includes(query) ||
      business.category.toLowerCase().includes(query) ||
      business.city.toLowerCase().includes(query) ||
      business.state.toLowerCase().includes(query) ||
      business.amenities.some(amenity => amenity.toLowerCase().includes(query))
    );
  }

  clearSearch() {
    this.searchQuery = '';
    this.filteredBusinesses = [...this.businesses];
  }

  selectCard(index: number) {
    this.selectedIndex = this.selectedIndex === index ? -1 : index;
  }

  toggleFavorite(event: Event, index: number) {
    event.stopPropagation();
    this.businesses[index].isFavorite = !this.businesses[index].isFavorite;
    
    // Update filtered businesses if needed
    if (this.searchQuery) {
      this.filterBusinesses();
    }
  }
}