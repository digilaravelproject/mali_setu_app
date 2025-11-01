import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, catchError, throwError, tap, of } from 'rxjs';

export interface Business {
  id: number;
  user_id: number;
  business_name: string;
  business_type: string;
  description?: string;
  contact_email: string;
  contact_phone: string;
  verification_status: string;
  subscription_status: string;
  photo?: string;
  website?: string;
  user?: {
    id: number;
    name: string;
    email: string;
    phone: string;
    age: number | null;
    address: string;
    city: string;
    state: string;
    user_type: string;
  };
  category?: {
    id: number;
    name: string;
  };
  products?: any[];
  services?: any[];
}

@Injectable({
  providedIn: 'root'
})
export class BusinessService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('auth_token') || localStorage.getItem('authToken');
    let headers = new HttpHeaders({
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    });
    
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    
    return headers;
  }

  // ✅ Get ALL businesses (for general users and admin view)
  getAllBusinesses(): Observable<any> {
    const url = `https://greenyellow-grouse-707123.hostingersite.com/public/api/business`;
    console.log('🔍 Fetching ALL businesses from:', url);
    
    return this.http.get<any>(url, { 
      headers: this.getHeaders()
    }).pipe(
      tap(response => {
        console.log('✅ ALL Businesses API Response:', response);
        console.log('✅ Response Structure:', {
          hasData: !!response.data,
          dataIsArray: Array.isArray(response.data),
          dataLength: Array.isArray(response.data) ? response.data.length : 'N/A',
          hasSuccess: response.success !== undefined,
          hasMessage: !!response.message
        });
      }),
      catchError(this.handleError)
    );
  }

  // ✅ Get MY businesses (current logged-in user)
  getMyBusinesses(): Observable<any> {
    const url = `https://greenyellow-grouse-707123.hostingersite.com/public/api/my-businesses`;
    console.log('🔍 Fetching MY businesses from:', url);
    
    return this.http.get<any>(url, { 
      headers: this.getHeaders()
    }).pipe(
      tap(response => {
        console.log('✅ My Businesses API Response:', response);
      }),
      catchError((error: HttpErrorResponse) => {
        if (error.status === 404) {
          console.log('ℹ️ My-businesses endpoint not available, using fallback');
          // Fallback to getting all businesses and filtering client-side
          return this.getAllBusinesses();
        }
        return this.handleError(error);
      })
    );
  }

  // Search businesses
  searchBusinesses(searchTerm: string): Observable<any> {
    let params = new HttpParams();
    if (searchTerm && searchTerm.trim() !== '') {
      params = params.set('search', searchTerm.trim());
    }

    const url = `https://greenyellow-grouse-707123.hostingersite.com/public/api/business`;
    console.log('🔍 Searching businesses from:', url);

    return this.http.get<any>(url, { 
      headers: this.getHeaders(),
      params: params 
    }).pipe(
      tap(response => {
        console.log('✅ Business search response:', response);
      }),
      catchError(this.handleError)
    );
  }

  getBusinessById(id: number): Observable<any> {
    if (!id || id <= 0) {
      return throwError(() => new Error('Invalid business ID'));
    }
    
    const url = `https://greenyellow-grouse-707123.hostingersite.com/public/api/business/${id}`;
    console.log('🔍 Fetching business details from:', url);
    
    return this.http.get<any>(url, { headers: this.getHeaders() })
      .pipe(
        tap(response => {
          console.log('✅ Business Details Response:', response);
        }),
        catchError(this.handleError)
      );
  }

  getBusinessLeads(businessId: number): Observable<any> {
    const url = `${this.apiUrl}/api/business/${businessId}/leads`;
    console.log('🔍 Fetching business leads from:', url);
    
    return this.http.get<any>(url, { headers: this.getHeaders() }).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 404) {
          console.warn('Leads endpoint not available, returning fallback data');
          return of({ 
            success: true, 
            message: 'Using demo data - endpoint not available',
            data: [] 
          });
        }
        return this.handleError(error);
      }),
      tap(response => {
        console.log('✅ Business Leads Response:', response);
      })
    );
  }

  private handleError(error: HttpErrorResponse) {
    console.error('API Error:', error);
    
    let errorMessage = 'An unexpected error occurred';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Client error: ${error.error.message}`;
    } else {
      errorMessage = `Server error: ${error.status} - ${error.message}`;
      if (error.error && error.error.message) {
        errorMessage = error.error.message;
      } else if (error.error && typeof error.error === 'string') {
        errorMessage = error.error;
      }
    }
    return throwError(() => new Error(errorMessage));
  }
}