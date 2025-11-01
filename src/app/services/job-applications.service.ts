import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface JobApplication {
  id: number;
  user_id: number;
  job_posting_id: number;
  cover_letter: string;
  resume_url: string | null;
  additional_info: string | null;
  status: string;
  employer_notes: string | null;
  applied_at: string;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  job_posting?: {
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
      user_id: number;
      business_name: string;
      business_type: string;
      category_id: number;
      description: string;
      contact_phone: string;
      contact_email: string;
      website: string;
      verification_status: string;
      verified_at: string | null;
      photo: string | null;
      subscription_status: string;
      subscription_expires_at: string | null;
      job_posting_limit: number;
      created_at: string;
      updated_at: string;
      verified_by: string | null;
      rejection_reason: string | null;
      status: string;
    };
  };
}

export interface ApplicationsResponse {
  success: boolean;
  message?: string;
  data: {
    current_page: number;
    data: JobApplication[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: Array<{
      url: string | null;
      label: string;
      page: number | null;
      active: boolean;
    }>;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class JobApplicationsService {
  private apiUrl = environment.apiUrl;
  private applicationsSubject = new BehaviorSubject<JobApplication[]>([]);
  public applications$ = this.applicationsSubject.asObservable();
  
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();
  
  private errorSubject = new BehaviorSubject<string | null>(null);
  public error$ = this.errorSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /**
   * Get user's job applications via POST request
   */
  getMyApplications(page: number = 1, perPage: number = 15): Observable<ApplicationsResponse> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('Authentication required'));
    }

    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const postData = {
      page: page,
      per_page: perPage
    };

    const url = `${this.apiUrl}/api/jobs/my-applications`;
    console.log(`📤 POST Request to: ${url}`, postData);

    return this.http.post<ApplicationsResponse>(url, postData, { headers }).pipe(
      tap((response) => {
        console.log('✅ Applications POST response:', response);
        this.loadingSubject.next(false);
        
        if (response.success && response.data) {
          if (page === 1) {
            this.applicationsSubject.next(response.data.data);
          } else {
            const currentApplications = this.applicationsSubject.value;
            this.applicationsSubject.next([...currentApplications, ...response.data.data]);
          }
        }
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Applications POST error:', error);
        this.loadingSubject.next(false);
        const errorMessage = this.handleApplicationsError(error);
        this.errorSubject.next(errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  /**
   * Get job applications for a specific job - FIXED URL
   */
  getJobApplications(jobId: number): Observable<any> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('User not authenticated'));
    }

    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    // FIXED: Added /api to the URL path
    const url = `${this.apiUrl}/api/jobs/${jobId}/applications`;
    console.log(`📤 GET Request to: ${url}`);
    
    return this.http.get<any>(url, { headers }).pipe(
      tap((response) => {
        console.log('✅ Job applications response:', response);
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Job applications error:', error);
        const errorMessage = this.handleJobApplicationsError(error);
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  /**
   * Enhanced error handling for job applications
   */
  private handleJobApplicationsError(error: HttpErrorResponse): string {
    console.log('🔴 Job Applications API Error Analysis:', error);

    if (error.status === 0) {
      return 'Network error: Unable to connect to server. Please check your internet connection and try again.';
    } else if (error.status === 401) {
      this.authService.logout();
      return 'Session expired. Please login again to view application details.';
    } else if (error.status === 403) {
      return 'Access denied. You do not have permission to view these application details.';
    } else if (error.status === 404) {
      return 'Application details not found. The job or application may have been removed.';
    } else if (error.status === 422) {
      const validationErrors = error.error?.errors;
      if (validationErrors) {
        return Object.values(validationErrors).flat().join(', ');
      }
      return 'Invalid request. Please check the job ID and try again.';
    } else if (error.status >= 500) {
      return 'Server error. Please try again later.';
    } else if (error.error?.message) {
      return error.error.message;
    } else {
      return 'Failed to load application details. Please try again.';
    }
  }

  /**
   * Enhanced error handling for applications list
   */
  private handleApplicationsError(error: HttpErrorResponse): string {
    console.log('🔴 API Error Analysis:', error);

    if (error.status === 0) {
      return 'Network error: Unable to connect to server. Please check your internet connection.';
    } else if (error.status === 401) {
      this.authService.logout();
      return 'Session expired. Please login again.';
    } else if (error.status === 403) {
      return 'Access denied. You do not have permission to view applications.';
    } else if (error.status === 404) {
      return 'Applications endpoint not found. Please contact support.';
    } else if (error.status === 422) {
      const validationErrors = error.error?.errors;
      if (validationErrors) {
        return Object.values(validationErrors).flat().join(', ');
      }
      return 'Validation failed. Please check your input.';
    } else if (error.status >= 500) {
      return 'Server error. Please try again later.';
    } else if (error.error?.message) {
      return error.error.message;
    } else {
      return 'Failed to load applications. Please try again.';
    }
  }

  /**
   * Handle application-specific errors
   */
  private handleApplicationError(error: HttpErrorResponse): Error {
    let errorMessage = 'Application operation failed';

    if (error.status === 0) {
      errorMessage = 'Network error: Unable to connect to server.';
    } else if (error.status === 401) {
      errorMessage = 'Session expired. Please login again.';
    } else if (error.status === 403) {
      errorMessage = 'You do not have permission to perform this action.';
    } else if (error.status === 404) {
      errorMessage = 'Job not found or application service unavailable.';
    } else if (error.status === 422) {
      const validationErrors = error.error?.errors;
      if (validationErrors) {
        const firstError = Object.values(validationErrors)[0];
        errorMessage = Array.isArray(firstError) ? firstError[0] : String(firstError);
      } else {
        errorMessage = error.error?.message || 'Validation failed. Please check your input.';
      }
    } else if (error.status === 409) {
      errorMessage = 'You have already applied for this job.';
    } else if (error.status >= 500) {
      errorMessage = 'Server error. Please try again later.';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    }

    return new Error(errorMessage);
  }

  /**
   * Utility methods for template display
   */
  getStatusColor(status: string): string {
    const statusColors: { [key: string]: string } = {
      'pending': 'warning',
      'reviewed': 'primary',
      'shortlisted': 'success',
      'rejected': 'danger',
      'accepted': 'success',
      'withdrawn': 'medium'
    };
    return statusColors[status] || 'medium';
  }

  getStatusDisplay(status: string): string {
    const statusDisplay: { [key: string]: string } = {
      'pending': 'Pending',
      'reviewed': 'Under Review',
      'shortlisted': 'Shortlisted',
      'rejected': 'Not Selected',
      'accepted': 'Accepted',
      'withdrawn': 'Withdrawn'
    };
    return statusDisplay[status] || status;
  }

  getEmploymentTypeDisplay(type: string): string {
    const typeDisplay: { [key: string]: string } = {
      'full-time': 'Full Time',
      'part-time': 'Part Time',
      'contract': 'Contract',
      'temporary': 'Temporary',
      'internship': 'Internship',
      'volunteer': 'Volunteer'
    };
    return typeDisplay[type] || type;
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (e) {
      return 'Invalid date';
    }
  }

  /**
   * Get current applications value
   */
  getCurrentApplications(): JobApplication[] {
    return this.applicationsSubject.value;
  }

  /**
   * Clear applications state
   */
  clearApplications(): void {
    this.applicationsSubject.next([]);
    this.errorSubject.next(null);
  }

  /**
   * Refresh applications (force reload)
   */
  refreshApplications(): void {
    this.getMyApplications(1).subscribe();
  }
}