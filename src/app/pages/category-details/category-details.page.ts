import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { CategoryService, Category } from '../../services/category.service';
import { addIcons } from 'ionicons';
import { arrowBack, businessOutline, calendarOutline, createOutline, documentTextOutline, layersOutline, refresh, refreshOutline, shield, shieldCheckmarkOutline, statsChartOutline, timeOutline, trashOutline, warning, warningOutline } from 'ionicons/icons';

@Component({
  selector: 'app-category-details',
  templateUrl: './category-details.page.html',
  styleUrls: ['./category-details.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule]
})
export class CategoryDetailsPage implements OnInit, OnDestroy {
  category: Category | null = null;
  isLoading = false;
  errorMessage = '';
  
  private routeSubscription: Subscription | null = null;
  private categorySubscription: Subscription | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private categoryService: CategoryService
  ) {
    addIcons({
      arrowBack,refresh,warningOutline,createOutline,trashOutline,documentTextOutline,calendarOutline,shieldCheckmarkOutline,
      timeOutline,refreshOutline,businessOutline,layersOutline,statsChartOutline
      
    });
  }

  ngOnInit() {
    this.routeSubscription = this.route.paramMap.subscribe(params => {
      const categoryId = params.get('id');
      if (categoryId) {
        this.loadCategoryDetails(parseInt(categoryId, 10));
      }
    });
  }

  ngOnDestroy() {
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
    if (this.categorySubscription) {
      this.categorySubscription.unsubscribe();
    }
  }

  loadCategoryDetails(categoryId: number) {
    this.isLoading = true;
    this.errorMessage = '';

    this.categorySubscription = this.categoryService.getCategoryById(categoryId).subscribe({
      next: (category) => {
        this.isLoading = false;
        this.category = category;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.message || 'Failed to load category details';
        console.error('Error loading category details:', error);
      }
    });
  }

  goBack() {
    this.router.navigate(['/tabs/home']);
  }

  getImageUrl(photoPath: string): string {
    return this.categoryService.getFullImageUrl(photoPath);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatTime(dateString: string): string {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  handleImageError(event: any) {
    event.target.src = 'assets/images/category-placeholder.png';
  }
}