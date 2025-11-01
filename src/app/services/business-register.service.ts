import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface BusinessCategory {
  id: number;
  name: string;
  description: string;
  photo: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BusinessRegistrationData {
  business_name: string;
  business_type: 'product' | 'service' | 'both';
  category_id: number;
  description: string;
  contact_phone: string;
  contact_email: string;
  website?: string;
  photos?: File[];
}

export interface BusinessRegistrationResponse {
  success: boolean;
  message: string;
  data?: {
    business: any;
    id: number;
  };
  business?: any;
}

@Injectable({
  providedIn: 'root'
})
export class BusinessRegisterService {
  // CORRECT PATH: Use this API URL with the correct endpoint
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  // Get all business categories - USING FALLBACK SINCE CATEGORIES ENDPOINT RETURNS 404
  getBusinessCategories(): Observable<BusinessCategory[]> {
    console.log('🔄 Loading fallback business categories...');
    
    // Use fallback categories since /api/business/categories returns 404
    return of(this.getFallbackCategories());
  }

  // Fallback categories since API endpoint returns 404
  getFallbackCategories(): BusinessCategory[] {
    return [
      { id: 1, name: 'Retail', description: 'Retail business', photo: '', is_active: true, created_at: '', updated_at: '' },
      { id: 2, name: 'Food & Beverage', description: 'Restaurants and food services', photo: '', is_active: true, created_at: '', updated_at: '' },
      // { id: 3, name: 'Technology', description: 'Tech products and services', photo: '', is_active: true, created_at: '', updated_at: '' },
      // { id: 4, name: 'Healthcare', description: 'Healthcare services', photo: '', is_active: true, created_at: '', updated_at: '' },
      // { id: 5, name: 'Education', description: 'Educational services', photo: '', is_active: true, created_at: '', updated_at: '' },
      // { id: 6, name: 'Automotive', description: 'Automotive services', photo: '', is_active: true, created_at: '', updated_at: '' },
      // { id: 7, name: 'Real Estate', description: 'Real estate services', photo: '', is_active: true, created_at: '', updated_at: '' },
      // { id: 8, name: 'Beauty & Wellness', description: 'Beauty and wellness services', photo: '', is_active: true, created_at: '', updated_at: '' }
    ];
  }

  // CORRECT PATH: Register new business - FIXED VERSION WITH ALL REQUIRED FIELDS
  registerBusiness(businessData: BusinessRegistrationData): Observable<BusinessRegistrationResponse> {
    const token = this.authService.getToken();
    
    if (!token) {
      return throwError(() => new Error('Authentication required. Please login first.'));
    }

    // Create JSON data with ALL required fields as per Postman successful request
    const requestData = {
      business_name: businessData.business_name.trim(),
      business_type: businessData.business_type,
      category_id: businessData.category_id,
      description: businessData.description.trim(),
      contact_phone: businessData.contact_phone.replace(/\D/g, ''), // Clean phone number
      contact_email: businessData.contact_email.trim(),
      website: businessData.website?.trim() || ''
      // photos array is optional
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    console.log('📤 Registering business with data:', requestData);
    console.log('🔗 CORRECT PATH:', `${this.apiUrl}/api/business/register`);

    // CORRECT PATH: Use POST with JSON data to the correct endpoint
    return this.http.post<BusinessRegistrationResponse>(
      `${this.apiUrl}/api/business/register`, // CORRECT PATH
      requestData,
      { headers }
    ).pipe(
      map(response => {
        console.log('✅ Business registration successful:', response);
        return response;
      }),
      catchError(this.handleError)
    );
  }

  // Error handling
  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('❌ Business service error details:', error);
    
    let errorMessage = 'An error occurred';

    if (error.status === 0) {
      errorMessage = 'Network error: Unable to connect to server. Please check your internet connection.';
    } else if (error.status === 401) {
      errorMessage = 'Authentication failed. Please login again.';
    } else if (error.status === 422) {
      // Handle Laravel validation errors
      const validationErrors = error.error?.errors;
      if (validationErrors) {
        // Get the first validation error
        const firstErrorKey = Object.keys(validationErrors)[0];
        const firstError = validationErrors[firstErrorKey];
        if (Array.isArray(firstError)) {
          errorMessage = firstError[0];
        } else {
          errorMessage = String(firstError);
        }
      } else if (error.error?.message) {
        errorMessage = error.error.message;
      } else {
        errorMessage = 'Validation failed. Please check your input.';
      }
    } else if (error.status === 404) {
      errorMessage = 'Requested resource not found. Please check the API endpoint.';
    } else if (error.status >= 500) {
      errorMessage = 'Server error. Please try again later.';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    }

    console.error('❌ Business service error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  // Other methods...
  getAllBusinesses(): Observable<any> {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    return this.http.get<any>(
      `${this.apiUrl}/api/business`,
      { headers }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getBusinessById(id: number): Observable<any> {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    return this.http.get<any>(
      `${this.apiUrl}/api/business/${id}`,
      { headers }
    ).pipe(
      catchError(this.handleError)
    );
  }
}