import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface Category {
  id: number;
  name: string;
  description: string;
  photo: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CategoriesResponse {
  success: boolean;
  data: {
    current_page: number;
    data: Category[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: any[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
  };
}

export interface CategoryDetailResponse {
  success: boolean;
  data: {
    business_category: Category;
  };
}

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getAllCategories(page: number = 1): Observable<CategoriesResponse> {
    const token = this.authService.getToken();
    
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const params = new HttpParams().set('page', page.toString());

    return this.http.get<CategoriesResponse>(`${this.apiUrl}/api/category`, { 
      headers, 
      params 
    }).pipe(
      map(response => {
        // Process categories to ensure full image URLs
        if (response.data && response.data.data) {
          response.data.data = response.data.data.map(category => ({
            ...category,
            photo: this.getFullImageUrl(category.photo)
          }));
        }
        return response;
      }),
      catchError(error => {
        console.error('Error fetching categories:', error);
        return throwError(() => new Error('Failed to fetch categories'));
      })
    );
  }

  getCategoryById(id: number): Observable<Category> {
    const token = this.authService.getToken();
    
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    return this.http.get<CategoryDetailResponse>(`${this.apiUrl}/api/category/${id}`, { 
      headers 
    }).pipe(
      map(response => ({
        ...response.data.business_category,
        photo: this.getFullImageUrl(response.data.business_category.photo)
      })),
      catchError(error => {
        console.error('Error fetching category details:', error);
        return throwError(() => new Error('Failed to fetch category details'));
      })
    );
  }

  getFullImageUrl(photoPath: string): string {
    if (!photoPath) {
      return 'assets/icon/menu.png'; // Default fallback icon
    }

    // If it's already a full URL, return as is
    if (photoPath.startsWith('http')) {
      return photoPath;
    }

    // Remove any leading slashes from the path
    const cleanPath = photoPath.replace(/^\/+/, '');

    // Construct full URL - IMPORTANT: Use the correct storage path structure
    // Based on your working banner URL structure
    const fullUrl = `${this.apiUrl.replace('/public', '')}/storage/app/public/${cleanPath}`;
    
    console.log('🖼️ Category Image URL transformation:', {
      original: photoPath,
      clean: cleanPath,
      final: fullUrl
    });
    
    return fullUrl;
  }

  // Alternative method if the above doesn't work
  getFullImageUrlAlternative(photoPath: string): string {
    if (!photoPath) {
      return 'assets/icon/menu.png';
    }

    if (photoPath.startsWith('http')) {
      return photoPath;
    }

    const cleanPath = photoPath.replace(/^\/+/, '');
    
    // Try different URL structures
    const baseUrl = 'https://greenyellow-grouse-707123.hostingersite.com';
    
    // Option 1: Direct storage path (as shown in your working banner URL)
    const url1 = `${baseUrl}/storage/app/public/${cleanPath}`;
    
    // Option 2: Public path
    const url2 = `${baseUrl}/public/storage/${cleanPath}`;
    
    // Option 3: Direct from public folder
    const url3 = `${baseUrl}/public/${cleanPath}`;
    
    console.log('🖼️ Category Alternative URL options:', { url1, url2, url3 });
    
    return url1; // Return the one that matches your working URL structure
  }
}