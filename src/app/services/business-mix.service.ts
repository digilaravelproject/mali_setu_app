import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map, tap, timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface Business {
  id: number;
  user_id: number;
  business_name: string;
  business_type: string;
  category_id: number;
  description: string;
  contact_phone: string;
  contact_email: string;
  website: string;
  verification_status: string;
  verified_at: string;
  photo: string | null;
  subscription_status: string;
  subscription_expires_at: string | null;
  job_posting_limit: number;
  created_at: string;
  updated_at: string;
  verified_by: number | null;
  rejection_reason: string | null;
  status: string;
  products: any[];
  services: any[];
    jobs: any[]; // ✅ ADD THIS LINE

  category: any;
}

export interface Product {
  id: number;
  business_id: number;
  name: string;
  description: string;
  cost: string;
  image_path: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: number;
  business_id: number;
  name: string;
  description: string;
  cost: string;
  image_path: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  photo: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BusinessResponse {
  success: boolean;
  data: {
    businesses: Business[];
  };
}

export interface SingleBusinessResponse {
  success: boolean;
  data: Business;
}

@Injectable({
  providedIn: 'root'
})
export class BusinessMixService {
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  // In business-mix.service.ts - Add separate methods for products and services
getBusinessProducts(businessId: number): Observable<any[]> {
  const token = this.authService.getToken();
  if (!token) {
    return throwError(() => new Error('Authentication required'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  const url = `${this.apiUrl}/api/business/${businessId}/products`;
  console.log('🔄 Fetching business products from:', url);

  return this.http.get<any>(url, { headers }).pipe(
    timeout(15000),
    map((response) => {
      if (response.success && response.data) {
        console.log('✅ Products data received:', response.data);
        return response.data.products || response.data || [];
      } else {
        console.error('❌ Invalid products data received:', response);
        return [];
      }
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Failed to load products:', error);
      return of([]); // Return empty array on error
    })
  );
}

getBusinessServices(businessId: number): Observable<any[]> {
  const token = this.authService.getToken();
  if (!token) {
    return throwError(() => new Error('Authentication required'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  const url = `${this.apiUrl}/api/business/${businessId}/services`;
  console.log('🔄 Fetching business services from:', url);

  return this.http.get<any>(url, { headers }).pipe(
    timeout(15000),
    map((response) => {
      if (response.success && response.data) {
        console.log('✅ Services data received:', response.data);
        return response.data.services || response.data || [];
      } else {
        console.error('❌ Invalid services data received:', response);
        return [];
      }
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Failed to load services:', error);
      return of([]); // Return empty array on error
    })
  );
}

  // Register new business
  registerBusiness(businessData: any): Observable<any> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('Authentication required'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    // CORRECT PATH: Add /api/business/register to the base URL
    const url = `${this.apiUrl}/api/business/register`;
    console.log('📤 Registering business:', url, businessData);

    return this.http.post(url, businessData, { headers, observe: 'response' }).pipe(
      timeout(15000),
      map((response: any) => {
        console.log('✅ Business registered successfully:', response);
        return {
          success: true,
          message: 'Business registered successfully',
          data: response.body?.data || response.body
        };
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Business registration failed:', error);
        return this.handleError(error);
      })
    );
  }

  // Update business
  updateBusiness(businessId: number, businessData: any): Observable<any> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('Authentication required'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    // CORRECT PATH: Add /api/business/{id} to the base URL
    const url = `${this.apiUrl}/api/business/${businessId}`;
    console.log('✏️ Updating business:', url, businessData);

    return this.http.put(url, businessData, { headers, observe: 'response' }).pipe(
      timeout(15000),
      map((response: any) => {
        console.log('✅ Business updated successfully:', response);
        return {
          success: true,
          message: 'Business updated successfully',
          data: response.body?.data || response.body
        };
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Business update failed:', error);
        return this.handleError(error);
      })
    );
  }

  



  // Create service
  createService(serviceData: any): Observable<any> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('Authentication required'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    // CORRECT PATH: Add /api/business/services to the base URL
    const url = `${this.apiUrl}/api/business/services`;
    console.log('➕ Creating service:', url, serviceData);

    return this.http.post(url, serviceData, { headers, observe: 'response' }).pipe(
      timeout(15000),
      map((response: any) => {
        console.log('✅ Service created successfully:', response);
        return {
          success: true,
          message: 'Service created successfully',
          data: response.body?.data || response.body
        };
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Service creation failed:', error);
        return this.handleError(error);
      })
    );
  }

  // Get all businesses (alternative method)
  getAllBusinesses(): Observable<BusinessResponse> {
    return this.getMyBusinesses();
  }

  // Error handling
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';

    if (error.status === 0) {
      errorMessage = 'Network error: Unable to connect to server. Please check your internet connection.';
    } else if (error.status === 401) {
      errorMessage = 'Authentication failed. Please login again.';
    } else if (error.status === 422) {
      const validationErrors = error.error?.errors;
      if (validationErrors) {
        const firstError = Object.values(validationErrors)[0];
        if (Array.isArray(firstError)) {
          errorMessage = firstError[0];
        } else {
          errorMessage = String(firstError);
        }
      } else if (error.error?.message) {
        errorMessage = error.error.message;
      }
    } else if (error.status === 404) {
      errorMessage = 'Business not found. Please check if the business exists.';
    } else if (error.status >= 500) {
      errorMessage = 'Server error. Please try again later.';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    }

    console.error('❌ Business service error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }



  // In business-mix.service.ts - Update the getMyBusinesses method

// Get all businesses for the logged-in user - USING POST METHOD
getMyBusinesses(): Observable<BusinessResponse> {
  const token = this.authService.getToken();
  if (!token) {
    return throwError(() => new Error('Authentication required'));
  }

  const headers = new HttpHeaders({
    'Content-Type': 'application/json', // Add Content-Type for POST
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  // Use POST method instead of GET
  const url = `${this.apiUrl}/api/business/my-businesses`;
  console.log('🔄 Fetching businesses via POST from:', url);

  // Send empty body or any required parameters
  const requestBody = {}; // Add any required parameters here if needed

  return this.http.post<any>(url, requestBody, { headers }).pipe(
    timeout(15000),
    tap((response) => {
      console.log('✅ Raw API POST Response:', response);
      console.log('✅ Businesses data structure:', response.data);
      console.log('✅ Number of businesses:', response.data?.businesses?.length);
      
      // Debug each business
      if (response.data?.businesses) {
        response.data.businesses.forEach((business: any, index: number) => {
          console.log(`🔍 Business ${index}:`, {
            id: business.id,
            name: business.business_name,
            type: business.business_type,
            products: business.products?.length,
            services: business.services?.length
          });
        });
      }
    }),
    map((response) => {
      // Handle the response structure from your Postman
      if (response.success && response.data && Array.isArray(response.data.businesses)) {
        return {
          success: response.success,
          data: {
            businesses: response.data.businesses
          }
        };
      } else {
        console.error('❌ Invalid response structure:', response);
        throw new Error('Invalid response structure from API');
      }
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Failed to load businesses:', error);
      return this.handleError(error);
    })
  );
}








// In business-mix.service.ts - Update createProduct method
createProduct(productData: any): Observable<any> {
  const token = this.authService.getToken();
  if (!token) {
    return throwError(() => new Error('Authentication required'));
  }

  const headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  const url = `${this.apiUrl}/api/business/products`;
  console.log('➕ Creating product:', url, productData);

  return this.http.post(url, productData, { headers }).pipe(
    timeout(15000),
    map((response: any) => {
      console.log('✅ Product created successfully:', response);
      
      // Handle the response structure
      if (response.success) {
        return {
          success: true,
          message: response.message || 'Product created successfully',
          data: response.data?.product || response.data
        };
      } else {
        throw new Error(response.message || 'Invalid response from server');
      }
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Product creation failed:', error);
      
      let errorMessage = 'Failed to create product';
      if (error.status === 422) {
        // Handle validation errors
        const validationErrors = error.error?.errors;
        if (validationErrors) {
          const firstError = Object.values(validationErrors)[0];
          if (Array.isArray(firstError)) {
            errorMessage = firstError[0];
          } else {
            errorMessage = String(firstError);
          }
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        }
      } else if (error.status === 401) {
        errorMessage = 'Authentication failed. Please login again.';
      } else if (error.error?.message) {
        errorMessage = error.error.message;
      }
      
      return throwError(() => new Error(errorMessage));
    })
  );
}


// In business-mix.service.ts - Fix getBusinessById method
getBusinessById(businessId: number): Observable<Business> {
  const token = this.authService.getToken();
  if (!token) {
    return throwError(() => new Error('Authentication required'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  const url = `${this.apiUrl}/api/business/${businessId}`;
  console.log('🔄 Fetching business details via GET from:', url);

  return this.http.get<any>(url, { headers }).pipe(
    timeout(15000),
    tap((response) => {
      console.log('✅ Business details GET response:', response);
    }),
    map((response) => {
      if (response.success && response.data && response.data.business) {
        console.log('✅ Business data received:', response.data.business);
        return response.data.business as Business; // Explicit cast
      } else {
        console.error('❌ Invalid business data received:', response);
        throw new Error('Invalid business data received');
      }
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Failed to load business details:', error);
      return this.handleError(error);
    })
  );
}







// In business-mix.service.ts - Update the deleteBusiness method
deleteBusiness(businessId: number): Observable<any> {
  const token = this.authService.getToken();
  if (!token) {
    return throwError(() => new Error('Authentication required'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  // ✅ FIX: Try different API endpoint variations
  const url = `${this.apiUrl}/api/business/${businessId}`;
  console.log('🗑️ Deleting business:', url);

  return this.http.delete(url, { headers, observe: 'response' }).pipe(
    timeout(15000),
    map((response: any) => {
      console.log('✅ Business deleted successfully:', response);
      return {
        success: true,
        message: 'Business deleted successfully',
        data: response.body?.data || response.body
      };
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Business deletion failed:', error);
      
      // ✅ FIX: Try alternative endpoint if first one fails
      if (error.status === 404) {
        console.log('🔄 Trying alternative delete endpoint...');
        return this.tryAlternativeDeleteEndpoint(businessId, token);
      }
      
      return this.handleError(error);
    })
  );
}

// ✅ ADD: Alternative delete method for different endpoint
private tryAlternativeDeleteEndpoint(businessId: number, token: string): Observable<any> {
  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  // Try different endpoint variations
  const alternativeUrls = [
    `${this.apiUrl}/api/businesses/${businessId}`, // plural businesses
    `${this.apiUrl}/api/business/destroy/${businessId}`, // destroy endpoint
    `${this.apiUrl}/api/business/delete/${businessId}`, // delete endpoint
  ];

  // Try each alternative URL
  const tryDelete = (urlIndex: number): Observable<any> => {
    if (urlIndex >= alternativeUrls.length) {
      return throwError(() => new Error('Business not found. Please check if the business exists.'));
    }

    const url = alternativeUrls[urlIndex];
    console.log(`🔄 Trying alternative delete endpoint ${urlIndex + 1}:`, url);

    return this.http.delete(url, { headers, observe: 'response' }).pipe(
      map((response: any) => {
        console.log(`✅ Business deleted successfully via alternative endpoint ${urlIndex + 1}:`, response);
        return {
          success: true,
          message: 'Business deleted successfully',
          data: response.body?.data || response.body
        };
      }),
      catchError((error: HttpErrorResponse) => {
        console.error(`❌ Alternative endpoint ${urlIndex + 1} failed:`, error);
        // Try next alternative
        return tryDelete(urlIndex + 1);
      })
    );
  };

  return tryDelete(0);
}
}