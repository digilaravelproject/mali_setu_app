// jobs.data.service.ts - FIXED VERSION
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { AuthService } from './auth.service';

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
  business?: {
    id: number;
    business_name: string;
    business_type: string;
    contact_email: string;
    contact_phone: string;
    website: string;
    verification_status: string;
    status: string;
    user?: {
      id: number;
      name: string;
      email: string;
      phone: string;
    };
  };
}

export interface JobsResponse {
  success: boolean;
  data: {
    current_page: number;
    data: Job[];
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
  filters?: {
    categories: string[];
    locations: string[];
    experience_levels: string[];
    employment_types: string[];
  };
}

export interface JobResponse {
  success: boolean;
  data: Job;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class JobsDataService {
  private apiUrl = 'https://greenyellow-grouse-707123.hostingersite.com/public/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  // Get all jobs with optional filters
  getAllJobs(filters?: any, page: number = 1): Observable<JobsResponse> {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    let params = new HttpParams().set('page', page.toString());

    // Add filters to params
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = filters[key];
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value.toString());
        }
      });
    }

    const url = `${this.apiUrl}/jobs`;
    console.log('🔄 Fetching jobs from:', url, { filters, page });

    return this.http.get<JobsResponse>(url, { headers, params }).pipe(
      tap(response => {
        console.log('✅ Jobs API Response:', {
          success: response.success,
          total: response.data?.total,
          current_page: response.data?.current_page,
          jobs_count: response.data?.data?.length,
          jobs_data: response.data?.data
        });
      }),
      map(response => {
        if (response && response.success && response.data) {
          return response;
        } else {
          throw new Error('Invalid response structure from jobs API');
        }
      }),
      catchError(error => this.handleError(error, 'jobs'))
    );
  }

  // FIXED: Get job by ID - Using the reliable method
  getJobById(jobId: number): Observable<JobResponse> {
    console.log('🔄 Getting job by ID:', jobId);
    
    // First try the direct endpoint
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const url = `${this.apiUrl}/jobs/${jobId}`;
    console.log('🔍 Trying direct endpoint:', url);

    return this.http.get<any>(url, { headers }).pipe(
      tap(response => {
        console.log('📡 Direct endpoint response:', response);
      }),
      map(response => {
        // Handle different response structures
        if (response && response.success) {
          if (response.data) {
            return { success: true, data: response.data };
          } else if (response.job) {
            return { success: true, data: response.job };
          }
        }
        
        // If direct endpoint doesn't work, fall back to filtering
        throw new Error('Direct endpoint failed, using fallback');
      }),
      catchError(directError => {
        console.log('⚠️ Direct endpoint failed, using fallback method:', directError);
        return this.getJobByIdAlternative(jobId);
      })
    );
  }

  // Reliable alternative method - Filter from all jobs
  getJobByIdAlternative(jobId: number): Observable<JobResponse> {
    console.log('🔄 Using alternative method for job ID:', jobId);
    
    return this.getAllJobs().pipe(
      map(response => {
        console.log('🔍 Searching in', response.data.data.length, 'jobs');
        
        const job = response.data.data.find(j => j.id === jobId);
        if (job) {
          console.log('✅ Job found via alternative method:', job);
          return {
            success: true,
            data: job
          };
        } else {
          console.error('❌ Job not found in all jobs list');
          throw new Error(`Job with ID ${jobId} not found`);
        }
      }),
      catchError(error => {
        console.error('❌ Alternative method failed:', error);
        return throwError(() => error);
      })
    );
  }

  // Get jobs by business ID
  getJobsByBusiness(businessId: number, page: number = 1): Observable<JobsResponse> {
    console.log(`🔄 Getting jobs for business ID: ${businessId}`);
    return this.getAllJobs({ business_id: businessId }, page);
  }

  private handleError(error: any, context: string): Observable<never> {
    let errorMessage = 'An error occurred';

    if (error.status === 0) {
      errorMessage = `Network error: Unable to ${context}. Please check your internet connection.`;
    } else if (error.status === 401) {
      errorMessage = 'Authentication failed. Please login again.';
    } else if (error.status === 403) {
      errorMessage = 'You do not have permission to access this resource.';
    } else if (error.status === 404) {
      errorMessage = `${context} not found.`;
    } else if (error.status === 422) {
      errorMessage = 'Validation failed. Please check your input.';
    } else if (error.status >= 500) {
      errorMessage = 'Server error. Please try again later.';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    console.error(`❌ ${context} error:`, errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  // Utility methods
  isJobActive(job: Job): boolean {
    if (!job.is_active) return false;
    if (job.expires_at) {
      return new Date(job.expires_at) > new Date();
    }
    return true;
  }

  getExperienceLevelColor(level: string): string {
    switch (level?.toLowerCase()) {
      case 'entry': return 'success';
      case 'mid': return 'warning';
      case 'senior': return 'danger';
      default: return 'medium';
    }
  }

  // Add to jobs.data.service.ts
applyForJob(jobId: number, applicationData: any): Observable<any> {
  const token = this.authService.getToken();
  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  const url = `${this.apiUrl}/jobs/apply`;
  const payload = {
    job_posting_id: jobId,
    ...applicationData
  };

  console.log('🔄 Applying for job:', jobId, payload);

  return this.http.post<any>(url, payload, { headers }).pipe(
    tap(response => {
      console.log('✅ Application response:', response);
    }),
    catchError(error => this.handleError(error, 'job application'))
  );
}

// Add method to check if user has already applied
checkApplicationStatus(jobId: number): Observable<any> {
  const token = this.authService.getToken();
  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  const url = `${this.apiUrl}/jobs/application-status/${jobId}`;

  return this.http.get<any>(url, { headers }).pipe(
    catchError(error => {
      // If endpoint doesn't exist, return not applied
      if (error.status === 404) {
        return of({ success: true, data: { applied: false } });
      }
      return throwError(() => error);
    })
  );
}
}