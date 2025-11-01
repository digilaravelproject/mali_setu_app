// job-api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject, of, forkJoin } from 'rxjs';
import { catchError, tap, map, timeout, retry, switchMap } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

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
  applications?: any[];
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
  filters?: any;
}

export interface JobResponse {
  success: boolean;
  data: Job;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class JobApiService {
  private apiUrl = `${environment.apiUrl}/api`;
  private jobsSubject = new BehaviorSubject<Job[]>([]);
  public jobs$ = this.jobsSubject.asObservable();
  
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  // ==================== HEADERS & AUTH ====================

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    if (!token) {
      throw new Error('No authentication token available');
    }
    
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  // ==================== SMART JOB FETCHING ====================

  /**
   * Main method to get jobs - automatically finds working endpoint
   */


  /**
   * Get jobs for specific business
   */
 // In job-api.service.ts - ADD this debug method:

/**
 * Test the specific endpoint we need
 */


  // ==================== ENDPOINT DISCOVERY ====================

 // Direct HTTP call as fallback

// In job-api.service.ts - SIMPLIFY the main method
/**
 * Main method to get jobs - uses the working endpoint
 */


// REMOVE these complex methods:
// - findWorkingJobsEndpoint()
// - testEndpoint() 
// - loadJobsDirectly()
// - testAllPossibleEndpoints()

  private createEmptyResponse(): JobsResponse {
    return {
      success: true,
      data: {
        current_page: 1,
        data: [],
        first_page_url: '',
        from: 0,
        last_page: 1,
        last_page_url: '',
        links: [],
        next_page_url: null,
        path: '',
        per_page: 15,
        prev_page_url: null,
        to: 0,
        total: 0
      }
    };
  }

  // ==================== CRUD OPERATIONS ====================

  /**
   * Get single job by ID
   */
 
  

  /**
   * Create new job
   */
  createJob(jobData: any): Observable<JobResponse> {
    const headers = this.getHeaders();
    const url = `${this.apiUrl}/jobs`;

    console.log('📤 Creating job:', jobData);

    // Add expires_at if not provided
    const jobDataWithExpires = {
      ...jobData,
      expires_at: jobData.expires_at || this.calculateExpiresAt(jobData.application_deadline)
    };

    return this.http.post<JobResponse>(url, jobDataWithExpires, { headers }).pipe(
      tap((response: JobResponse) => {
        console.log('✅ Job created successfully:', response);
        if (response.data) {
          // Add to current jobs list
          const currentJobs = this.jobsSubject.value;
          this.jobsSubject.next([...currentJobs, response.data]);
        }
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Update existing job
   */

  /**
   * Toggle job status (active/inactive)
   */
  toggleJobStatus(jobId: number): Observable<JobResponse> {
    const headers = this.getHeaders();
    const url = `${this.apiUrl}/jobs/${jobId}/toggle-status`;

    console.log(`🔄 Toggling status for job ${jobId}`);

    return this.http.patch<JobResponse>(url, {}, { headers }).pipe(
      tap((response: JobResponse) => {
        console.log('✅ Job status toggled successfully:', response);
        if (response.data) {
          // Update in current jobs list
          const currentJobs = this.jobsSubject.value;
          const updatedJobs = currentJobs.map(job => 
            job.id === jobId ? response.data : job
          );
          this.jobsSubject.next(updatedJobs);
        }
      }),
      catchError(this.handleError)
    );
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Calculate expires_at date based on application_deadline
   */
  private calculateExpiresAt(applicationDeadline: string): string {
    if (!applicationDeadline) {
      // Default to 30 days from now
      const date = new Date();
      date.setDate(date.getDate() + 30);
      return date.toISOString().split('T')[0];
    }

    // Add 15 days to application deadline
    const deadline = new Date(applicationDeadline);
    deadline.setDate(deadline.getDate() + 15);
    return deadline.toISOString().split('T')[0];
  }

  /**
   * Search jobs
   */
  searchJobs(query: string, filters?: any): Observable<JobsResponse> {
    const headers = this.getHeaders();
    let params = new HttpParams().set('q', query);

    // Add filters if provided
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          params = params.set(key, filters[key]);
        }
      });
    }

    const url = `${this.apiUrl}/jobs/search`;

    return this.http.get<JobsResponse>(url, { headers, params }).pipe(
      tap(response => console.log('✅ Search results:', response)),
      catchError(this.handleError)
    );
  }

  /**
   * Get job applications
   */
  getJobApplications(jobId: number): Observable<any> {
    const headers = this.getHeaders();
    const url = `${this.apiUrl}/jobs/${jobId}/applications`;

    return this.http.get(url, { headers }).pipe(
      tap(response => console.log('✅ Job applications:', response)),
      catchError(this.handleError)
    );
  }

  // ==================== ERROR HANDLING ====================

  private handleError(error: HttpErrorResponse) {
    console.error('❌ Job API error:', error);
    
    let errorMessage = 'An error occurred while processing your request';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message;
    } else {
      if (error.status === 0) {
        errorMessage = 'Network error: Unable to connect to server';
      } else if (error.status === 401) {
        errorMessage = 'Session expired. Please login again';
        // Optional: Trigger logout
        // this.authService.logout();
      } else if (error.status === 403) {
        errorMessage = 'You do not have permission to perform this action';
      } else if (error.status === 404) {
        errorMessage = 'Requested resource not found';
      } else if (error.status === 422) {
        const validationErrors = error.error?.errors;
        if (validationErrors) {
          const allErrors: string[] = [];
          Object.values(validationErrors).forEach((errorArray: any) => {
            if (Array.isArray(errorArray)) {
              allErrors.push(...errorArray);
            } else {
              allErrors.push(String(errorArray));
            }
          });
          errorMessage = allErrors.join(', ');
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        } else {
          errorMessage = 'Validation failed. Please check your input';
        }
      } else if (error.status >= 500) {
        errorMessage = 'Server error. Please try again later';
      } else if (error.error?.message) {
        errorMessage = error.error.message;
      }
    }
    
    console.error('🔴 Error details:', {
      status: error.status,
      message: errorMessage,
      url: error.url
    });
    
    return throwError(() => new Error(errorMessage));
  }

  // ==================== DEBUG METHODS ====================

  /**
   * Test all endpoints to find which ones work
   */
  debugEndpoints(): void {
    console.log('🧪 COMPREHENSIVE ENDPOINT DEBUG STARTED');
    
    const endpoints = [
      `${this.apiUrl}/jobs/my-jobs`,
      `${this.apiUrl}/jobs`,
      `${this.apiUrl}/business/jobs`
    ];

    endpoints.forEach(endpoint => {
      console.log(`\n🔍 Testing: ${endpoint}`);
      
      this.http.get(endpoint, { 
        headers: this.getHeaders(),
        observe: 'response'
      }).subscribe({
        next: (response: any) => {
          console.log(`✅ SUCCESS: ${endpoint}`);
          console.log('   Status:', response.status);
          console.log('   Body structure:', this.analyzeResponseStructure(response.body));
        },
        error: (error: HttpErrorResponse) => {
          console.error(`❌ FAILED: ${endpoint}`);
          console.error('   Status:', error.status);
          console.error('   Message:', error.message);
        }
      });
    });
  }

  private analyzeResponseStructure(response: any): string {
    if (!response) return 'null or undefined';
    
    if (response.data?.data && Array.isArray(response.data.data)) {
      return `paginated (${response.data.data.length} items)`;
    } else if (response.data && Array.isArray(response.data)) {
      return `data array (${response.data.length} items)`;
    } else if (Array.isArray(response)) {
      return `root array (${response.length} items)`;
    } else if (response.data) {
      return 'has data object';
    } else {
      return 'unknown structure';
    }
  }

  /**
   * Clear jobs cache
   */
  clearCache(): void {
    this.jobsSubject.next([]);
    console.log('🧹 Jobs cache cleared');
  }


  // In job-api.service.ts - Update the findWorkingJobsEndpoint method


// Enhanced testEndpoint method




















// ADD this method to test authentication
testAuthentication(): Observable<boolean> {
  const token = this.authService.getToken();
  if (!token) {
    console.error('❌ No token available');
    return of(false);
  }
  
  console.log('🔐 Token available:', token.substring(0, 20) + '...');
  return of(true);
}


// In job-api.service.ts - REPLACE the entire findWorkingJobsEndpoint method section:

// ==================== ENDPOINT DISCOVERY ====================


// Enhanced testEndpoint method


// Direct HTTP call as primary method (SIMPLIFIED)
private loadJobsDirectly(): Observable<any> {
  const url = `${this.apiUrl}/jobs/my-jobs`;
  const headers = this.getHeaders();
  
  console.log('🚀 Direct API call to:', url);
  
  return this.http.get(url, { headers, observe: 'response' }).pipe(
    map((response: any) => {
      console.log('✅ Direct call successful:', response.status);
      return response.body;
    }),
    catchError(error => {
      console.error('❌ Direct call failed:', error);
      return of({ success: false, data: { data: [] } });
    })
  );
}



















// In job-api.service.ts - UPDATE the getMyJobs method:

/**
 * Main method to get jobs - uses direct call


/**
 * Get jobs for specific business - SIMPLIFIED
 */
getJobsByBusiness(businessId: number): Observable<JobsResponse> {
  console.log(`🔍 Getting jobs for business: ${businessId}`);
  
  return this.getMyJobs().pipe(
    map((response: JobsResponse) => {
      if (response.success && Array.isArray(response.data.data)) {
        const businessJobs = response.data.data.filter(job => {
          const matches = job.business_id === businessId;
          console.log(`🎯 Job ${job.id} - Business: ${job.business_id}, Target: ${businessId}, Match: ${matches}`);
          return matches;
        });
        
        console.log(`✅ Found ${businessJobs.length} jobs for business ${businessId}`);
        
        return {
          ...response,
          data: {
            ...response.data,
            data: businessJobs,
            total: businessJobs.length,
            to: businessJobs.length,
            from: businessJobs.length > 0 ? 1 : 0
          }
        };
      }
      
      console.log('⚠️ No jobs data to filter');
      return this.createEmptyResponse();
    }),
    catchError(error => {
      console.error('❌ Error filtering jobs:', error);
      return of(this.createEmptyResponse());
    })
  );
}





// In job-api.service.ts - UPDATE the processJobsResponse method:



// Add to job-api.service.ts



// In job-api.service.ts - FIX the processJobsResponse method
private processJobsResponse(response: any): JobsResponse {
  console.log('🔄 Processing jobs response:', response);
  
  let jobsData: Job[] = [];
  
  // Handle multiple possible response structures
  if (response) {
    // Structure 1: Laravel paginated (data.data array) - THIS IS YOUR CASE
    if (response.data?.data && Array.isArray(response.data.data)) {
      jobsData = response.data.data;
      console.log('📊 Found paginated data:', jobsData.length);
    }
    // Structure 2: Direct array in data
    else if (response.data && Array.isArray(response.data)) {
      jobsData = response.data;
      console.log('📊 Found direct array data:', jobsData.length);
    }
    // Structure 3: Simple array response
    else if (Array.isArray(response)) {
      jobsData = response;
      console.log('📊 Found root array data:', jobsData.length);
    }
    // Structure 4: Direct data object with jobs array
    else if (response.jobs && Array.isArray(response.jobs)) {
      jobsData = response.jobs;
      console.log('📊 Found jobs array:', jobsData.length);
    }
    // Structure 5: Success with data array
    else if (response.success && response.data && Array.isArray(response.data)) {
      jobsData = response.data;
      console.log('📊 Found success data array:', jobsData.length);
    }
    // Structure 6: Empty response but success
    else if (response.success && (!response.data || response.data.data?.length === 0)) {
      console.log('📊 Empty but successful response');
      jobsData = [];
    }
  }

  console.log('🎯 Final jobs data extracted:', jobsData.length);
  
  // Update subject
  this.jobsSubject.next(jobsData);

  // Return standardized response
  return {
    success: response.success !== false, // Use response.success if available
    data: {
      current_page: response.data?.current_page || 1,
      data: jobsData,
      first_page_url: response.data?.first_page_url || '',
      from: response.data?.from || (jobsData.length > 0 ? 1 : 0),
      last_page: response.data?.last_page || 1,
      last_page_url: response.data?.last_page_url || '',
      links: response.data?.links || [],
      next_page_url: response.data?.next_page_url || null,
      path: response.data?.path || '',
      per_page: response.data?.per_page || jobsData.length,
      prev_page_url: response.data?.prev_page_url || null,
      to: response.data?.to || jobsData.length,
      total: response.data?.total || jobsData.length
    },
    filters: response.filters || {}
  };
}








// job-api.service.ts - UPDATE the getMyJobs method
getMyJobs(): Observable<JobsResponse> {
  console.log('🧠 Getting jobs from API using POST...');
  this.loadingSubject.next(true);

  const url = `${this.apiUrl}/jobs/my-jobs`;
  
  // Get headers with proper error handling
  let headers: HttpHeaders;
  try {
    headers = this.getHeaders();
    console.log('🔑 Headers prepared successfully');
  } catch (error) {
    console.error('❌ Failed to prepare headers:', error);
    this.loadingSubject.next(false);
    return of(this.createEmptyResponse());
  }
  
  console.log('🚀 API POST Call:', url);
  
  // Use POST instead of GET
  return this.http.post(url, {}, { headers, observe: 'response' }).pipe(
    timeout(30000), // 30 second timeout
    map((response: any) => {
      console.log('✅ API POST call successful:', response.status);
      
      const processedResponse = this.processJobsResponse(response.body);
      this.loadingSubject.next(false);
      return processedResponse;
    }),
    catchError((error) => {
      console.error('❌ API POST call failed:', {
        status: error.status,
        statusText: error.statusText,
        url: error.url,
        message: error.message
      });
      
      this.loadingSubject.next(false);
      
      // Return empty response instead of throwing error
      return of(this.createEmptyResponse());
    })
  );
}

// Also update the test method to use POST
testMyJobsEndpoint(): Observable<any> {
  const url = `${this.apiUrl}/jobs/my-jobs`;
  const headers = this.getHeaders();
  
  console.log('🧪 Testing My Jobs Endpoint with POST:', url);
  
  return this.http.post(url, {}, { headers, observe: 'response' }).pipe(
    map((response: any) => {
      console.log('✅ My Jobs Endpoint POST SUCCESS:', {
        status: response.status,
        dataCount: response.body?.data?.data?.length || 0
      });
      return response.body;
    }),
    catchError(error => {
      console.error('❌ My Jobs Endpoint POST FAILED:', {
        status: error.status,
        message: error.message
      });
      return throwError(() => error);
    })
  );
}






updateJob(jobId: number, jobData: any): Observable<JobResponse> {
  const headers = this.getHeaders();
  const url = `${this.apiUrl}/jobs/${jobId}`;

  console.log(`📝 Updating job ${jobId}:`, jobData);

  return this.http.put<JobResponse>(url, jobData, { headers }).pipe(
    tap((response: JobResponse) => {
      console.log('✅ Job updated successfully:', response);
      if (response.data) {
        // Update in current jobs list
        const currentJobs = this.jobsSubject.value;
        const updatedJobs = currentJobs.map(job => 
          job.id === jobId ? response.data : job
        );
        this.jobsSubject.next(updatedJobs);
      }
    }),
    catchError(this.handleError)
  );
}

deleteJob(jobId: number): Observable<any> {
  const headers = this.getHeaders();
  const url = `${this.apiUrl}/jobs/${jobId}`;

  console.log(`🗑️ Deleting job ${jobId}`);

  return this.http.delete(url, { headers }).pipe(
    tap(() => {
      console.log('✅ Job deleted successfully');
      // Remove from current jobs list
      const currentJobs = this.jobsSubject.value;
      const filteredJobs = currentJobs.filter(job => job.id !== jobId);
      this.jobsSubject.next(filteredJobs);
    }),
    catchError(this.handleError)
  );
}
// In job-api.service.ts - UPDATE the getJobById method
getJobById(jobId: number): Observable<any> {
  const headers = this.getHeaders();
  const url = `${this.apiUrl}/jobs/${jobId}`;

  console.log(`🔍 Fetching job ${jobId} from: ${url}`);

  return this.http.get<any>(url, { headers, observe: 'response' }).pipe(
    tap(response => {
      console.log('✅ Job fetched successfully - Full response:', response);
      console.log('📊 Response body:', response.body);
      console.log('📊 Response status:', response.status);
    }),
    map(response => response.body), // Extract the body
    catchError(this.handleError)
  );
}

// In job-api.service.ts - ensure these methods exist

}