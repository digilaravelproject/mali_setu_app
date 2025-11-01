import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

export interface BusinessProduct {
  id?: number;
  name: string;
  description: string;
  cost: number;
  business_id: number;
  images?: string[];
}

export interface BusinessService {
  id?: number;
  name: string;
  description: string;
  cost: number;
  business_id: number;
  images?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class AuthBusinessService {
  logout() {
    throw new Error('Method not implemented.');
  }
  private apiUrl = environment.apiUrl;
  private currentUserSubject: BehaviorSubject<any>;
  public currentUser: Observable<any>;
  private tokenSubject = new BehaviorSubject<string | null>(null);

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.currentUserSubject = new BehaviorSubject<any>(null);
    this.currentUser = this.currentUserSubject.asObservable();
    this.initializeAuthState();
  }

  private initializeAuthState(): void {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    
    if (token && this.verifyToken(token)) {
      this.tokenSubject.next(token);
      if (userData) {
        this.currentUserSubject.next(JSON.parse(userData));
      }
    }
  }


  private saveAuthData(token: string, user: any): void {
    localStorage.setItem('authToken', token);
    localStorage.setItem('userData', JSON.stringify(user));
    this.tokenSubject.next(token);
    this.currentUserSubject.next(user);
  }
  getToken(): string | null {
    return this.tokenSubject.value || localStorage.getItem('authToken');
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    return !!token && this.verifyToken(token);
  }

  isTokenValidForAPI(): boolean {
    const token = this.getToken();
    return !!token && !token.startsWith('mock_token_') && this.verifyToken(token);
  }

  private verifyToken(token: string): boolean {
    return token.length > 10;
  }

  // Business Product Methods
  createProduct(productData: FormData): Observable<any> {
    const token = this.getToken();
    if (!token || !this.isTokenValidForAPI()) {
      return throwError(() => new Error('Valid authentication required'));
    }

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    });

    // Log the actual FormData content for debugging
    this.logFormDataContent(productData, 'Product');

    return this.http.post(`${this.apiUrl}/api/business/products`, productData, { headers }).pipe(
      tap((response: any) => {
        console.log('✅ Product created successfully:', response);
      }),
)
  }

  // Business Service Methods
  createService(serviceData: FormData): Observable<any> {
    const token = this.getToken();
    if (!token || !this.isTokenValidForAPI()) {
      return throwError(() => new Error('Valid authentication required'));
    }

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    });

    // Log the actual FormData content for debugging
    this.logFormDataContent(serviceData, 'Service');

    return this.http.post(`${this.apiUrl}/api/business/services`, serviceData, { headers }).pipe(
      tap((response: any) => {
        console.log('✅ Service created successfully:', response);
      }),
    );
  }

  // Helper method to log FormData content
  private logFormDataContent(formData: FormData, type: string): void {
    console.log(`📦 ${type} FormData contents:`);
    formData.forEach((value, key) => {
      const displayValue = value instanceof File ? 
        `File: ${value.name} (${value.type})` : 
        value;
      console.log(`   - ${key}:`, displayValue);
    });
  }

  // Error Handling
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message;
    } else {
      errorMessage = error.error?.message || error.message || `Error ${error.status}`;
    }
    
    console.error('API Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  // Debug method
  debugAuthStatus(): void {
    console.log('🔐 Auth Status:', {
      isLoggedIn: this.isLoggedIn(),
      hasValidToken: this.isTokenValidForAPI(),
      token: this.getToken()?.substring(0, 20) + '...'
    });
  }
}