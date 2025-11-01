import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject, of } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface Job {
  id?: number;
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
  expires_at?: string;
  company_id?: number;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface BusinessVerificationStatus {
  is_verified: boolean;
  verification_status: string;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class JobService {
  private apiUrl = `${environment.apiUrl}/api`;
  private jobsSubject = new BehaviorSubject<Job[]>([]);
  public jobs$ = this.jobsSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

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

  // Check if business is verified
  isBusinessVerified(): Observable<BusinessVerificationStatus> {
    const headers = this.getHeaders();
    
    return this.http.get<BusinessVerificationStatus>(`${this.apiUrl}/business/verification/status`, { headers }).pipe(
      tap((response) => {
        console.log('✅ Business verification status:', response);
      }),
      catchError((error) => {
        console.error('❌ Error checking business verification:', error);
        
        // If the endpoint doesn't exist, return a default response
        if (error.status === 404) {
          return throwError(() => new Error('Verification check endpoint not available'));
        }
        
        return throwError(() => new Error('Failed to check business verification status'));
      })
    );
  }

  // Create new job
  createJob(jobData: Job): Observable<any> {
    const headers = this.getHeaders();
    
    // Calculate expires_at as 15 days after application_deadline
    const jobDataWithExpires = {
      ...jobData,
      expires_at: this.calculateExpiresAt(jobData.application_deadline)
    };
    
    console.log('📤 Creating job with data:', jobDataWithExpires);
    
    return this.http.post(`${this.apiUrl}/jobs`, jobDataWithExpires, { headers }).pipe(
      tap((response: any) => {
        console.log('✅ Job created successfully:', response);
        // Add the new job to our local state
        if (response.data) {
          const currentJobs = this.jobsSubject.value;
          this.jobsSubject.next([...currentJobs, response.data]);
        }
      }),
      catchError(this.handleError)
    );
  }

  // Calculate expires_at date (15 days after application deadline)
  private calculateExpiresAt(applicationDeadline: string): string {
    const deadlineDate = new Date(applicationDeadline);
    const expiresDate = new Date(deadlineDate);
    expiresDate.setDate(expiresDate.getDate() + 15); // Add 15 days
    
    return expiresDate.toISOString().split('T')[0];
  }

  // Get all jobs
  getJobs(): Observable<any> {
    const headers = this.getHeaders();
    
    return this.http.get(`${this.apiUrl}/jobs`, { headers }).pipe(
      tap((response: any) => {
        console.log('✅ Jobs fetched successfully:', response);
        if (response.data) {
          this.jobsSubject.next(response.data);
        }
      }),
      catchError(this.handleError)
    );
  }

  // Get job by ID
  getJobById(id: number): Observable<any> {
    const headers = this.getHeaders();
    
    return this.http.get(`${this.apiUrl}/jobs/${id}`, { headers }).pipe(
      tap((response: any) => {
        console.log('✅ Job fetched successfully:', response);
      }),
      catchError(this.handleError)
    );
  }

  // Update job
  updateJob(id: number, jobData: Job): Observable<any> {
    const headers = this.getHeaders();
    
    // Calculate expires_at for update as well
    const jobDataWithExpires = {
      ...jobData,
      expires_at: jobData.expires_at || this.calculateExpiresAt(jobData.application_deadline)
    };
    
    return this.http.put(`${this.apiUrl}/jobs/${id}`, jobDataWithExpires, { headers }).pipe(
      tap((response: any) => {
        console.log('✅ Job updated successfully:', response);
        // Update the job in our local state
        if (response.data) {
          const currentJobs = this.jobsSubject.value;
          const updatedJobs = currentJobs.map(job => 
            job.id === id ? response.data : job
          );
          this.jobsSubject.next(updatedJobs);
        }
      }),
      catchError(this.handleError)
    );
  }

  // Delete job
  deleteJob(id: number): Observable<any> {
    const headers = this.getHeaders();
    
    return this.http.delete(`${this.apiUrl}/jobs/${id}`, { headers }).pipe(
      tap(() => {
        console.log('✅ Job deleted successfully');
        // Remove the job from our local state
        const currentJobs = this.jobsSubject.value;
        const filteredJobs = currentJobs.filter(job => job.id !== id);
        this.jobsSubject.next(filteredJobs);
      }),
      catchError(this.handleError)
    );
  }

  // Get jobs by company
  getJobsByCompany(companyId: number): Observable<any> {
    const headers = this.getHeaders();
    
    return this.http.get(`${this.apiUrl}/company/jobs/${companyId}`, { headers }).pipe(
      tap((response: any) => {
        console.log('✅ Company jobs fetched successfully:', response);
      }),
      catchError(this.handleError)
    );
  }

  // Get business profile (alternative verification check)
  getBusinessProfile(): Observable<any> {
    const headers = this.getHeaders();
    
    return this.http.get(`${this.apiUrl}/business/profile`, { headers }).pipe(
      tap((response: any) => {
        console.log('✅ Business profile fetched:', response);
      }),
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    console.error('❌ Job service error:', error);
    
    let errorMessage = 'An error occurred while processing your request';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = error.error.message;
    } else {
      // Server-side error
      if (error.status === 0) {
        errorMessage = 'Network error: Unable to connect to server';
      } else if (error.status === 401) {
        errorMessage = 'Session expired. Please login again';
      } else if (error.status === 403) {
        if (error.error?.message?.includes('verified') || error.error?.message?.includes('verification')) {
          errorMessage = 'Your business must be verified to post jobs';
        } else {
          errorMessage = 'You do not have permission to perform this action';
        }
      } else if (error.status === 422) {
        // Handle validation errors - show detailed validation messages
        const validationErrors = error.error?.errors;
        if (validationErrors) {
          // Collect all validation errors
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
      } else if (error.status === 404) {
        errorMessage = 'Resource not found';
      } else if (error.status >= 500) {
        errorMessage = 'Server error. Please try again later';
      } else if (error.error?.message) {
        errorMessage = error.error.message;
      }
    }
    
    return throwError(() => new Error(errorMessage));
  }
}