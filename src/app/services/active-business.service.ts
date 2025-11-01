import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map, tap, timeout, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Business {
  id?: number;
  user_id?: number;
  business_name: string;
  business_type: string;
  category_id: number;
  description: string;
  contact_phone: string;
  contact_email: string;
  website: string;
  verification_status?: string;
  verified_at?: string;
  photo?: string | null;
  subscription_status?: string;
  subscription_expires_at?: string | null;
  job_posting_limit?: number;
  created_at?: string;
  updated_at?: string;
  verified_by?: number | null;
  rejection_reason?: string | null;
  status?: string;
  products?: any[];
  services?: any[];
  category?: any;
}

@Injectable({
  providedIn: 'root'
})
export class ActiveBusinessService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ✅ FIXED: Complete DELETE method implementation
  deleteBusiness(businessId: number): Observable<any> {
    const token = this.getToken();
    
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    });

    // Try multiple endpoint variations
    const endpoints = [
      `${this.apiUrl}/api/businesses/${businessId}`,
      `${this.apiUrl}/api/business/${businessId}`,
      `${this.apiUrl}/businesses/${businessId}`,
      `${this.apiUrl}/business/${businessId}`
    ];

    console.log(`🗑️ Attempting to delete business ${businessId}`);

    const tryEndpoint = (index: number): Observable<any> => {
      if (index >= endpoints.length) {
        console.error('❌ All delete endpoints failed');
        return throwError(() => new Error('Business delete endpoint not found'));
      }

      const url = endpoints[index];
      console.log(`🔄 Trying DELETE endpoint: ${url}`);

      return this.http.delete(url, { headers, observe: 'response' }).pipe(
        timeout(15000),
        tap((response) => {
          console.log(`✅ DELETE successful for endpoint: ${url}`, response.status);
        }),
        map((response: any) => {
          return {
            success: true,
            message: 'Business deleted successfully',
            data: response.body
          };
        }),
        catchError((error: HttpErrorResponse) => {
          console.error(`❌ DELETE failed for ${url}`, error.status);
          
          if (error.status === 401) {
            this.clearAuthState();
            return throwError(() => new Error('Session expired. Please login again.'));
          } else if (error.status === 404) {
            // Try next endpoint
            console.log(`🔄 Endpoint ${url} returned 404, trying next...`);
            return tryEndpoint(index + 1);
          } else if (error.status === 0) {
            // Network error
            console.error('🌐 Network error - check CORS and connectivity');
            return throwError(() => new Error('Network error. Please check your connection.'));
          } else {
            return throwError(() => new Error(`Delete failed: ${error.message}`));
          }
        })
      );
    };

    return tryEndpoint(0);
  }

  // ✅ FIXED: Complete CREATE method
  createBusiness(businessData: any): Observable<any> {
    const token = this.getToken();
    
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    });

    // Try multiple endpoint variations for creation
    const endpoints = [
      `${this.apiUrl}/api/businesses`,
      `${this.apiUrl}/api/business`,
      `${this.apiUrl}/businesses`,
      `${this.apiUrl}/business`
    ];

    console.log('➕ Creating new business with data:', businessData);

    const tryEndpoint = (index: number): Observable<any> => {
      if (index >= endpoints.length) {
        return throwError(() => new Error('Business creation endpoint not found'));
      }

      const url = endpoints[index];
      console.log(`🔄 Trying POST endpoint: ${url}`);

      return this.http.post(url, businessData, { headers, observe: 'response' }).pipe(
        timeout(15000),
        tap((response) => {
          console.log(`✅ CREATE successful for endpoint: ${url}`, response.status);
        }),
        map((response: any) => {
          const responseBody = response.body || response;
          return {
            success: true,
            message: 'Business created successfully',
            data: responseBody.data || responseBody,
            business: responseBody.business || responseBody.data
          };
        }),
        catchError((error: HttpErrorResponse) => {
          console.error(`❌ CREATE failed for ${url}`, error.status);
          
          if (error.status === 401) {
            this.clearAuthState();
            return throwError(() => new Error('Session expired. Please login again.'));
          } else if (error.status === 404 || error.status === 405) {
            // Try next endpoint
            return tryEndpoint(index + 1);
          } else if (error.status === 422) {
            // Validation errors
            const validationErrors = error.error?.errors;
            const errorMessage = validationErrors ? 
              Object.values(validationErrors).flat().join(', ') : 
              'Validation failed';
            return throwError(() => new Error(errorMessage));
          } else {
            return throwError(() => new Error(`Create failed: ${error.message}`));
          }
        })
      );
    };

    return tryEndpoint(0);
  }

  // ✅ FIXED: Complete UPDATE method
  updateBusiness(businessId: number, businessData: any): Observable<any> {
    const token = this.getToken();
    
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    });

    // Try multiple endpoint variations for update
    const endpoints = [
      `${this.apiUrl}/api/businesses/${businessId}`,
      `${this.apiUrl}/api/business/${businessId}`,
      `${this.apiUrl}/businesses/${businessId}`,
      `${this.apiUrl}/business/${businessId}`
    ];

    console.log(`✏️ Updating business ${businessId} with data:`, businessData);

    const tryEndpoint = (index: number): Observable<any> => {
      if (index >= endpoints.length) {
        return throwError(() => new Error('Business update endpoint not found'));
      }

      const url = endpoints[index];
      console.log(`🔄 Trying PUT endpoint: ${url}`);

      return this.http.put(url, businessData, { headers, observe: 'response' }).pipe(
        timeout(15000),
        tap((response) => {
          console.log(`✅ UPDATE successful for endpoint: ${url}`, response.status);
        }),
        map((response: any) => {
          const responseBody = response.body || response;
          return {
            success: true,
            message: 'Business updated successfully',
            data: responseBody.data || responseBody,
            business: responseBody.business || responseBody.data
          };
        }),
        catchError((error: HttpErrorResponse) => {
          console.error(`❌ UPDATE failed for ${url}`, error.status);
          
          if (error.status === 401) {
            this.clearAuthState();
            return throwError(() => new Error('Session expired. Please login again.'));
          } else if (error.status === 404) {
            // Try next endpoint
            return tryEndpoint(index + 1);
          } else if (error.status === 422) {
            // Validation errors
            const validationErrors = error.error?.errors;
            const errorMessage = validationErrors ? 
              Object.values(validationErrors).flat().join(', ') : 
              'Validation failed';
            return throwError(() => new Error(errorMessage));
          } else {
            return throwError(() => new Error(`Update failed: ${error.message}`));
          }
        })
      );
    };

    return tryEndpoint(0);
  }

  // ✅ FIXED: Token validation method
 // ✅ FIXED: Proper Laravel Sanctum token validation
checkTokenValidity(): boolean {
  const token = this.getToken();
  if (!token) {
    console.warn('🚫 No token found');
    return false;
  }

  // Check if it's a mock token
  if (token.startsWith('mock_token_')) {
    console.warn('⚠️ Mock token detected - limited functionality');
    return false;
  }

  // Accept Laravel Sanctum tokens (format: "id|random_string")
  const isSanctumToken = /^\d+\|[a-zA-Z0-9]+$/.test(token);
  
  // Also accept JWT tokens (format: "header.payload.signature")
  const isJWTToken = token.split('.').length === 3;

  const isValid = token.length > 10 && (isSanctumToken || isJWTToken);
  
  console.log(`🔐 Token validation:`, {
    length: token.length,
    isSanctumToken,
    isJWTToken,
    isValid
  });

  return isValid;
}

// In your getMyBusinesses method, update the endpoints array:
getMyBusinesses(): Observable<Business[]> {
  const token = this.getToken();

  if (!token) {
    console.error('🚫 No authentication token found');
    return throwError(() => new Error('Please login to access your businesses'));
  }

  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/json'
  });

  // Updated endpoints - use the ones that match your backend
  const endpoints = [
    `${this.apiUrl}/api/business/my-businesses`, // Primary endpoint
    `${this.apiUrl}/api/businesses`, // Fallback endpoint
  ];

  console.log('🌐 Fetching businesses from API...');

  const tryEndpoint = (index: number): Observable<Business[]> => {
    if (index >= endpoints.length) {
      return throwError(() => new Error('No business endpoints available. Please contact support.'));
    }

    const url = endpoints[index];
    console.log(`🔄 Trying endpoint: ${url}`);

    return this.http.get<any>(url, { headers }).pipe(
      timeout(15000),
      map((response) => {
        console.log('✅ API Response received:', response);
        
        // Handle the response format from our new backend
        if (response && response.success && response.data) {
          const businesses = response.data.businesses || response.data || [];
          console.log(`📊 Found ${businesses.length} businesses`);
          return businesses;
        } else if (Array.isArray(response)) {
          console.log(`📊 Found ${response.length} businesses`);
          return response;
        } else {
          console.warn('⚠️ Unexpected API response format:', response);
          return [];
        }
      }),
      catchError((error) => {
        console.error(`❌ Endpoint failed: ${url}`, error.status);
        
        if (error.status === 401) {
          this.clearAuthState();
          return throwError(() => new Error('Session expired. Please login again.'));
        } else if (error.status === 404) {
          // Try next endpoint
          console.log(`🔄 Endpoint ${url} not found, trying next...`);
          return tryEndpoint(index + 1);
        } else {
          return throwError(() => new Error(`Failed to load businesses: ${error.message}`));
        }
      })
    );
  };

  return tryEndpoint(0);
}

debugTokenDetails(): void {
  const token = this.getToken();
  console.log('🔍 Token Details:', {
    token: token,
    length: token?.length,
    type: this.getTokenType(token),
    isValid: this.checkTokenValidity()
  });
}

private getTokenType(token: string | null): string {
  if (!token) return 'none';
  if (token.startsWith('mock_token_')) return 'mock';
  if (token.split('.').length === 3) return 'jwt';
  if (/^\d+\|[a-zA-Z0-9]+$/.test(token)) return 'sanctum';
  return 'unknown';
}
  // ... keep your existing getMyBusinesses() method and other methods

  private clearMockToken(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('mock_token');
    console.log('🧹 Mock tokens cleared');
  }

  private clearAuthState(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
  }

  private getToken(): string | null {
    return localStorage.getItem('authToken');
  }
  testBusinessEndpoint(): Observable<any> {
  const token = this.getToken();
  if (!token) {
    return throwError(() => new Error('No token available'));
  }

  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/json'
  });

  const testUrl = `${this.apiUrl}/api/test-business`;
  console.log('🧪 Testing business endpoint:', testUrl);

  return this.http.get(testUrl, { headers }).pipe(
    timeout(10000),
    tap(response => console.log('✅ Business endpoint test successful:', response)),
    catchError(error => {
      console.error('❌ Business endpoint test failed:', error);
      return throwError(() => new Error('Business endpoint test failed: ' + error.message));
    })
  );
}

  debugAuthStatus(): void {
    const token = this.getToken();
    console.log('🔐 Auth Status:', {
      hasToken: !!token,
      isMockToken: token?.startsWith('mock_token_'),
      tokenLength: token?.length,
      tokenPreview: token ? token.substring(0, 20) + '...' : null
    });
  }

  testApiConnection(): Observable<any> {
    const token = this.getToken();
    if (!token) {
      return throwError(() => new Error('No token available'));
    }

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    });

    const testEndpoints = [
      `${this.apiUrl}/api/business/my-businesses`,
      `${this.apiUrl}/api/user`,
      `${this.apiUrl}/api/auth/user`
    ];

    const tryTestEndpoint = (index: number): Observable<any> => {
      if (index >= testEndpoints.length) {
        return throwError(() => new Error('No test endpoints responded'));
      }

      const url = testEndpoints[index];
      console.log('🧪 Testing API connection to:', url);

      return this.http.get(url, { headers }).pipe(
        timeout(10000),
        tap(response => console.log('✅ API connection successful:', response)),
        catchError(error => {
          console.error(`❌ Test endpoint ${url} failed:`, error.status);
          if (error.status === 404 || error.status === 0) {
            return tryTestEndpoint(index + 1);
          }
          return throwError(() => new Error(`API test failed: ${error.message}`));
        })
      );
    };

    return tryTestEndpoint(0);
  }
}