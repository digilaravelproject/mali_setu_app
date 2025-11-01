import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, catchError, throwError } from 'rxjs';

export interface VolunteerOpportunity {
  id: number;
  title: string;
  description: string;
  location: string;
  skills_required: string[];
  status: string;
  start_date: string;
  end_date: string;
  organization: string;
  contact_email: string;
  contact_phone: string;
  volunteers_needed: number;
  volunteers_registered: number;
  created_at: string;
  updated_at: string;
}

export interface VolunteerOpportunityParams {
  location?: string;
  skills?: string;
  status?: string;
  start_date?: string;
  end_date?: string;
  include_inactive?: string;
}
@Injectable({
  providedIn: 'root'
})
export class VolunteerService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('auth_token');
    let headers = new HttpHeaders({
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    });
    
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    
    return headers;
  }

  private handleError(error: any) {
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

  // GET all volunteer opportunities
  getVolunteerOpportunities(params: VolunteerOpportunityParams = {}): Observable<any> {
    let httpParams = new HttpParams();
    
    if (params.location) httpParams = httpParams.set('location', params.location);
    if (params.skills) httpParams = httpParams.set('skills', params.skills);
    if (params.status) httpParams = httpParams.set('status', params.status);
    if (params.start_date) httpParams = httpParams.set('start_date', params.start_date);
    if (params.end_date) httpParams = httpParams.set('end_date', params.end_date);
    if (params.include_inactive) httpParams = httpParams.set('include_inactive', params.include_inactive);

    const url = `${this.apiUrl}volunteer/opportunities`;
    console.log('Fetching volunteer opportunities from:', url);
    
    return this.http.get<any>(url, { 
      headers: this.getHeaders(),
      params: httpParams 
    }).pipe(catchError(this.handleError));
  }

  // GET single volunteer opportunity by ID
  getVolunteerOpportunityById(id: number): Observable<any> {
    const url = `${this.apiUrl}volunteer/opportunity/${id}`;
    return this.http.get<any>(url, { 
      headers: this.getHeaders() 
    }).pipe(catchError(this.handleError));
  }

  // Add new volunteer opportunity
  addVolunteerOpportunity(opportunity: any): Observable<any> {
    const url = `${this.apiUrl}volunteer/opportunity`;
    return this.http.post<any>(url, opportunity, { 
      headers: this.getHeaders() 
    }).pipe(catchError(this.handleError));
  }

  // Update volunteer opportunity
  updateVolunteerOpportunity(id: number, opportunity: any): Observable<any> {
    const url = `${this.apiUrl}volunteer/opportunity/${id}`;
    return this.http.put<any>(url, opportunity, { 
      headers: this.getHeaders() 
    }).pipe(catchError(this.handleError));
  }

  // Delete volunteer opportunity
  deleteVolunteerOpportunity(id: number): Observable<any> {
    const url = `${this.apiUrl}volunteer/opportunity/${id}`;
    return this.http.delete<any>(url, { 
      headers: this.getHeaders() 
    }).pipe(catchError(this.handleError));
  }
}