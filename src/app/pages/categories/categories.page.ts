import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { Category, CategoryService } from '../../services/category.service';
import { addIcons } from 'ionicons';
import { arrowBack } from 'ionicons/icons';

@Component({
  selector: 'app-categories',
  templateUrl: './categories.page.html',
  styleUrls: ['./categories.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule]
})
export class CategoriesPage implements OnInit, OnDestroy {
  categories: Category[] = [];
  currentPage = 1;
  totalPages = 1;
  isLoading = false;
  errorMessage = '';
  
  private categoriesSubscription: Subscription | null = null;

  constructor(
    private categoryService: CategoryService,
    private router: Router
  ) {
    addIcons({
      arrowBack

    })
  }

  ngOnInit() {
    this.loadCategories();
  }

  ngOnDestroy() {
    if (this.categoriesSubscription) {
      this.categoriesSubscription.unsubscribe();
    }
  }

  loadCategories(page: number = 1) {
    this.isLoading = true;
    this.errorMessage = '';

    this.categoriesSubscription = this.categoryService.getAllCategories(page).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.categories = response.data.data;
        this.currentPage = response.data.current_page;
        this.totalPages = response.data.last_page;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.message || 'Failed to load categories';
        console.error('Error loading categories:', error);
      }
    });
  }

  loadNextPage() {
    if (this.currentPage < this.totalPages) {
      this.loadCategories(this.currentPage + 1);
    }
  }

  loadPreviousPage() {
    if (this.currentPage > 1) {
      this.loadCategories(this.currentPage - 1);
    }
  }

  viewCategoryDetails(category: Category) {
    this.router.navigate(['/category-details', category.id]);
  }

  getImageUrl(photoPath: string): string {
    return this.categoryService.getFullImageUrl(photoPath);
  }

  refreshCategories(event: any) {
    this.loadCategories(1);
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  // ADD THESE MISSING METHODS:

  /**
   * Handle image loading errors
   */
  handleImageError(event: any) {
    console.log('Image loading error, using placeholder');
    event.target.src = 'assets/images/category-placeholder.png';
    
    // If placeholder also fails, use a data URL as fallback
    event.target.onerror = () => {
      event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjhjY2UxIi8+CiAgPGcgZmlsbD0iI0M2MkQ4NiI+CiAgICA8Y2lyY2xlIGN4PSIxMDAiIGN5PSI4MCIgcj0iMjAiLz4KICAgIDxwYXRoIGQ9Ik0xMDAgMTIwIEE0MCA0MCAwIDAgMSAxMDAgMTYwIEE0MCA0MCAwIDAgMSAxMDAgMTIwIFoiLz4KICA8L2c+CiAgPHRleHQgeD0iMTAwIiB5PSIxOTAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNDNjJEODYiIGZvbnQtc2l6ZT0iMTQiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiI+Q2F0ZWdvcnk8L3RleHQ+Cjwvc3ZnPg==';
    };
  }

  /**
   * Format date for display
   */
  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid Date';
    }
  }

  /**
   * Format time for display
   */
  formatTime(dateString: string): string {
    if (!dateString) return 'N/A';
    
    try {
      return new Date(dateString).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      console.error('Error formatting time:', error);
      return 'Invalid Time';
    }
  }
}