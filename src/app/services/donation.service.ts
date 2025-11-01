import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface DonationCause {
  id: number;
  title: string;
  description: string;
  category: string;
  target_amount: string;
  raised_amount: string;
  urgency: string;
  location: string;
  organization: string;
  contact_info: string;
  image_url: string;
  start_date: string;
  end_date: string;
  status: string;
  created_at: string;
  updated_at: string;
  donations: any[];
}

export interface DonationResponse {
  success: boolean;
  data: {
    current_page: number;
    data: DonationCause[];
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
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DonationService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('authToken');
    let headers = new HttpHeaders({
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    });
    
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    
    return headers;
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
      }
    }
    
    return throwError(() => new Error(errorMessage));
  }

  // Get all donation causes - FIXED for paginated response
  getDonationCauses(): Observable<DonationCause[]> {
    const url = `${this.apiUrl}/api/donation/causes`;
    console.log('Fetching donation causes from:', url);
    
    return this.http.get<DonationResponse>(url, { 
      headers: this.getHeaders()
    }).pipe(
      tap(response => console.log('Donation causes API response:', response)),
      map(response => {
        if (response.success && response.data && response.data.data) {
          console.log('✅ Found donation causes:', response.data.data);
          return response.data.data; // Extract from paginated response
        } else {
          console.warn('⚠️ No donation causes found in response');
          return [];
        }
      }),
      catchError(error => {
        console.error('Error fetching donation causes:', error);
        return throwError(() => new Error('Failed to load donation causes'));
      })
    );
  }

  // Get single donation cause by ID - FIXED
  getDonationCauseById(id: number): Observable<DonationCause> {
    const url = `${this.apiUrl}/api/donation/cause/${id}`;
    console.log('Fetching donation cause from:', url);
    
    return this.http.get<any>(url, { 
      headers: this.getHeaders()
    }).pipe(
      tap(response => console.log('Donation cause API response:', response)),
      map(response => {
        if (response.success && response.data) {
          console.log('✅ Found donation cause:', response.data);
          return response.data as DonationCause;
        }
        throw new Error('Donation cause not found');
      }),
      catchError(error => {
        console.error('Error fetching donation cause:', error);
        return throwError(() => new Error('Failed to load donation cause details'));
      })
    );
  }

  // Calculate progress percentage
  calculateProgress(raised: string, target: string): number {
    const raisedNum = parseFloat(raised) || 0;
    const targetNum = parseFloat(target) || 1;
    const progress = Math.min(Math.round((raisedNum / targetNum) * 100), 100);
    console.log(`📊 Progress calculation: ${raisedNum}/${targetNum} = ${progress}%`);
    return progress;
  }

  // Format currency
  formatCurrency(amount: string): string {
    const num = parseFloat(amount) || 0;
    const formatted = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num);
    console.log(`💰 Currency format: ${amount} -> ${formatted}`);
    return formatted;
  }

  // Get urgency color
  getUrgencyColor(urgency: string): string {
    const color = this.determineUrgencyColor(urgency);
    console.log(`🎨 Urgency color for '${urgency}': ${color}`);
    return color;
  }

  private determineUrgencyColor(urgency: string): string {
    switch (urgency?.toLowerCase()) {
      case 'high': return '#ff4444';
      case 'medium': return '#ffaa00';
      case 'low': return '#00c851';
      default: return '#C62D86';
    }
  }

  // Get status color
  getStatusColor(status: string): string {
    const color = this.determineStatusColor(status);
    console.log(`🎨 Status color for '${status}': ${color}`);
    return color;
  }

  private determineStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'active': return '#00c851';
      case 'completed': return '#C62D86';
      case 'cancelled': return '#ff4444';
      case 'pending': return '#ffaa00';
      default: return '#666666';
    }
  }
}