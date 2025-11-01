import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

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


export interface Job {
  id: number;
  business_id: number;
  title: string;
  description: string;
  requirements: string;
  salary_range: string;
  job_type: string;
  location: string;
  experience_level: string;
  employment_type: string;
  category: string;
  skills_required: string[];
  benefits: string[];
  application_deadline: string;
  status: string;
  is_active: boolean;
  expires_at: string;
  created_at: string;
  updated_at: string;
  applications: any[];
}


export interface BusinessJobsResponse {
  success: boolean;
  data: {
    jobs: Job[];
  };
}

export interface JobDetailResponse {
  success: boolean;
  data: {
    job: Job;
    has_applied: boolean;
    similar_jobs: Job[];
  };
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
  verified_by: number;
  rejection_reason: string | null;
  status: string;
  user: any;
  category: any;
  products: Product[];
  services: Service[];
    jobs?: Job[];

}

export interface BusinessListResponse {
  success: boolean;
  data: {
    current_page: number;
    data: Business[];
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

export interface BusinessProductsResponse {
  success: boolean;
  data: {
    products: Product[];
  };
}

export interface BusinessServicesResponse {
  success: boolean;
  data: {
    services: Service[];
  };
}

@Injectable({
  providedIn: 'root'
})
export class BusinessDataService {
  formatPhoneNumber(phone: string): string {
    throw new Error('Method not implemented.');
  }
  getVerificationStatusColor(status: string): string {
    throw new Error('Method not implemented.');
  }
  getStatusBadgeColor(status: string): string {
    throw new Error('Method not implemented.');
  }
  formatDate(dateString: string): string {
    throw new Error('Method not implemented.');
  }
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}



  // Enhanced error handling
  private handleError(error: HttpErrorResponse, context: string): Observable<never> {
    let errorMessage = 'An error occurred';

    if (error.status === 0) {
      errorMessage = `Network error: Unable to fetch ${context}. Please check your internet connection and API URL.`;
      console.error('🌐 Network error details:', {
        url: error.url,
        message: error.message
      });
    } else if (error.status === 401) {
      errorMessage = 'Authentication failed. Please login again.';
      this.authService.logout();
    } else if (error.status === 403) {
      errorMessage = 'Access forbidden. You do not have permission to access this resource.';
    } else if (error.status === 404) {
      errorMessage = `${context} not found. The endpoint may not exist.`;
    } else if (error.status >= 500) {
      errorMessage = 'Server error. Please try again later.';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    }

    console.error(`❌ ${context} fetch error:`, {
      message: errorMessage,
      status: error.status,
      url: error.url,
      error: error.error
    });
    
    return throwError(() => new Error(errorMessage));
  }

  // Test API connectivity
  testApiConnectivity(): Observable<any> {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const testUrl = `${this.apiUrl}/api/business`;
    console.log('🧪 Testing API connectivity to:', testUrl);

    return this.http.get(testUrl, { headers, observe: 'response' }).pipe(
      map(response => {
        console.log('✅ API connectivity test successful:', response.status);
        return { 
          success: true, 
          status: response.status, 
          url: testUrl,
          data: response.body 
        };
      }),
      catchError(error => {
        console.error('❌ API connectivity test failed:', {
          url: testUrl,
          status: error.status,
          message: error.message,
          error: error.error
        });
        return throwError(() => new Error(`Cannot connect to ${testUrl}. Status: ${error.status}`));
      })
    );
  }

  // Add CORS test method
  testCors(): Observable<any> {
    console.log('🌐 Testing CORS configuration...');
    const testUrl = `${this.apiUrl}/api/business`;
    
    return this.http.get(testUrl, { 
      observe: 'response',
      headers: {
        'Accept': 'application/json'
      }
    }).pipe(
      map(response => {
        console.log('✅ CORS test successful - Server allows cross-origin requests');
        return { success: true, status: response.status };
      }),
      catchError(error => {
        console.error('❌ CORS test failed - Server may block cross-origin requests');
        return throwError(() => new Error('CORS Error: Server blocks cross-origin requests'));
      })
    );
  }


  // In your BusinessDataService, update the URLs:

// Get all businesses
getAllBusinesses(): Observable<Business[]> {
  const token = this.authService.getToken();
  
  if (!token) {
    return throwError(() => new Error('Authentication required'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  // ✅ USE YOUR ACTUAL API URL
  const url = `https://greenyellow-grouse-707123.hostingersite.com/public/api/business`;
  console.log('🔄 Fetching businesses from:', url);

  return this.http.get<BusinessListResponse>(url, { headers }).pipe(
    map(response => {
      console.log('✅ Businesses API Response:', response);
      
      if (response && response.success && response.data) {
        const businesses = response.data.data || [];
        console.log(`✅ Found ${businesses.length} businesses`);
        return businesses;
      } else {
        console.warn('⚠️ Unexpected businesses response format:', response);
        return [];
      }
    }),
    catchError(error => this.handleError(error, 'businesses'))
  );
}

// Get business products
getBusinessProducts(businessId: number): Observable<Product[]> {
  const token = this.authService.getToken();
  
  if (!token) {
    return throwError(() => new Error('Authentication required'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  // ✅ USE YOUR ACTUAL API URL
  const url = `https://greenyellow-grouse-707123.hostingersite.com/public/api/business/${businessId}/products`;
  console.log('🔄 Fetching products from:', url);

  return this.http.get<BusinessProductsResponse>(url, { headers }).pipe(
    map(response => {
      console.log('✅ Products API Response:', response);
      
      if (response && response.success && response.data) {
        const products = response.data.products || [];
        console.log(`✅ Found ${products.length} products`);
        return products;
      } else {
        console.warn('⚠️ Unexpected products response format:', response);
        return [];
      }
    }),
    catchError(error => this.handleError(error, 'products'))
  );
}

// Get business services
getBusinessServices(businessId: number): Observable<Service[]> {
  const token = this.authService.getToken();
  
  if (!token) {
    return throwError(() => new Error('Authentication required'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  // ✅ USE YOUR ACTUAL API URL
  const url = `https://greenyellow-grouse-707123.hostingersite.com/public/api/business/${businessId}/services`;
  console.log('🔄 Fetching services from:', url);

  return this.http.get<BusinessServicesResponse>(url, { headers }).pipe(
    map(response => {
      console.log('✅ Services API Response:', response);
      
      if (response && response.success && response.data) {
        const services = response.data.services || [];
        console.log(`✅ Found ${services.length} services`);
        return services;
      } else {
        console.warn('⚠️ Unexpected services response format:', response);
        return [];
      }
    }),
    catchError(error => this.handleError(error, 'services'))
  );
}



getBusinessJobs(businessId: number): Observable<Job[]> {
  const token = this.authService.getToken();
  
  if (!token) {
    return throwError(() => new Error('Authentication required'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  const url = `https://greenyellow-grouse-707123.hostingersite.com/public/api/business/${businessId}/jobs`;
  console.log('🔄 Fetching jobs from:', url);

  return this.http.get<BusinessJobsResponse>(url, { headers }).pipe(
    map(response => {
      console.log('✅ Jobs API Response:', response);
      
      if (response && response.success && response.data) {
        const jobs = response.data.jobs || [];
        console.log(`✅ Found ${jobs.length} jobs`);
        return jobs;
      } else {
        console.warn('⚠️ Unexpected jobs response format:', response);
        return [];
      }
    }),
    catchError(error => this.handleError(error, 'jobs'))
  );
}

getJobDetails(jobId: number): Observable<JobDetailResponse> {
  const token = this.authService.getToken();
  
  if (!token) {
    return throwError(() => new Error('Authentication required'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  const url = `https://greenyellow-grouse-707123.hostingersite.com/public/api/jobs/${jobId}`;
  console.log('🔄 Fetching job details from:', url);

  return this.http.get<JobDetailResponse>(url, { headers }).pipe(
    catchError(error => this.handleError(error, 'job details'))
  );
}
}