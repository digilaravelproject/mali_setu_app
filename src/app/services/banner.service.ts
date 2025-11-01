// services/banner.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Banner {
  id: number;
  image_url: string;
  alt_text?: string;
  title?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BannerService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Get all banners from backend
  getAllBanners(): Observable<Banner[]> {
    const token = localStorage.getItem('authToken');
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const url = `${this.apiUrl}/api/banner`;
    console.log('🔄 Fetching banners from:', url);

    return this.http.get<any>(url, { headers }).pipe(
      map(response => {
        console.log('✅ Raw banner API response:', response);
        
        // Extract banners array from response
        let banners: Banner[] = [];
        
        if (response.data && Array.isArray(response.data)) {
          banners = response.data;
        } else if (Array.isArray(response)) {
          banners = response;
        } else if (response.banners && Array.isArray(response.banners)) {
          banners = response.banners;
        } else {
          console.warn('⚠️ Unexpected banner response format:', response);
          banners = [];
        }

        // Process banners (remove duplicates and format)
        const processedBanners = this.processBanners(banners);
        console.log('📊 Processed banners:', processedBanners);
        
        return processedBanners;
      }),
      catchError(error => {
        console.error('❌ Error fetching banners:', error);
        return of([]);
      })
    );
  }

  // Process banners - remove duplicates and format
  private processBanners(banners: Banner[]): Banner[] {
    if (!banners || !Array.isArray(banners)) {
      return [];
    }

    // Remove duplicates based on image_url
    const uniqueBanners = this.removeDuplicateBanners(banners);
    
    // Map to consistent format with full image URLs
    return uniqueBanners.map(banner => this.mapBanner(banner));
  }

  // Remove duplicate banners based on image_url
  private removeDuplicateBanners(banners: Banner[]): Banner[] {
    const seen = new Map<string, Banner>();
    
    banners.forEach(banner => {
      if (!banner.image_url) return;
      
      // Clean and normalize the image URL for comparison
      const cleanUrl = this.cleanImageUrl(banner.image_url);
      
      if (!seen.has(cleanUrl)) {
        seen.set(cleanUrl, banner);
        console.log('✅ Keeping banner:', banner.image_url);
      } else {
        console.log('🚫 Removing duplicate banner:', banner.image_url);
      }
    });
    
    return Array.from(seen.values());
  }

  // Clean image URL for duplicate detection
  private cleanImageUrl(url: string): string {
    if (!url) return '';
    
    let cleanUrl = url;
    
    // Remove query parameters and fragments
    cleanUrl = cleanUrl.split('?')[0].split('#')[0];
    
    // Normalize slashes
    cleanUrl = cleanUrl.replace(/\/+/g, '/').replace(/\/+$/, '');
    
    return cleanUrl.toLowerCase();
  }

  // Map banner to consistent format with full image URLs
  private mapBanner(banner: any): Banner {
    // Construct full image URL
    const fullImageUrl = this.getFullImageUrl(banner.image_url);
    
    return {
      id: banner.id || Math.random(),
      image_url: fullImageUrl, // Use the full URL
      alt_text: banner.alt_text || banner.title || 'Banner Image',
      title: banner.title || 'Banner',
      is_active: banner.is_active !== undefined ? banner.is_active : true,
      created_at: banner.created_at,
      updated_at: banner.updated_at
    };
  }

  // Get full image URL - FIXED METHOD
  getFullImageUrl(imagePath: string): string {
    if (!imagePath) {
      return 'assets/icon/sale.jpg'; // Fallback image
    }

    // If it's already a full URL, return as is
    if (imagePath.startsWith('http')) {
      return imagePath;
    }

    // Remove any leading slashes from the path
    const cleanPath = imagePath.replace(/^\/+/, '');

    // Construct full URL - IMPORTANT: Use the correct storage path structure
    // Your working URL shows: https://greenyellow-grouse-707123.hostingersite.com/storage/app/public/hero_images/...
    const fullUrl = `${this.apiUrl.replace('/public', '')}/storage/app/public/${cleanPath}`;
    
    console.log('🖼️ Image URL transformation:', {
      original: imagePath,
      clean: cleanPath,
      final: fullUrl
    });
    
    return fullUrl;
  }

  // Alternative method if the above doesn't work
  getFullImageUrlAlternative(imagePath: string): string {
    if (!imagePath) {
      return 'assets/icon/sale.jpg';
    }

    if (imagePath.startsWith('http')) {
      return imagePath;
    }

    const cleanPath = imagePath.replace(/^\/+/, '');
    
    // Try different URL structures
    const baseUrl = 'https://greenyellow-grouse-707123.hostingersite.com';
    
    // Option 1: Direct storage path (as shown in your working URL)
    const url1 = `${baseUrl}/storage/app/public/${cleanPath}`;
    
    // Option 2: Public path
    const url2 = `${baseUrl}/public/storage/${cleanPath}`;
    
    // Option 3: Direct from public folder
    const url3 = `${baseUrl}/public/${cleanPath}`;
    
    console.log('🖼️ Alternative URL options:', { url1, url2, url3 });
    
    return url1; // Return the one that matches your working URL
  }


  /**
 * Enhanced Google Login with platform detection


/**
 * Enhanced Facebook Login with platform detection
 */

}