import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of, TimeoutError } from 'rxjs';
import { catchError, map, tap, timeout } from 'rxjs/operators';
import { AuthService } from './auth.service';

interface VolunteerProfileResponse {
  success: boolean;
  message?: string;
  data?: any;
  profile?: any;
}

@Injectable({
  providedIn: 'root'
})
export class VolunteerProfileService {
  private apiUrl = 'https://greenyellow-grouse-707123.hostingersite.com/public/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getVolunteerProfile(): Observable<VolunteerProfileResponse> {
    const token = this.authService.getToken();
    
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const url = `${this.apiUrl}/volunteer/profile`;
    
    console.log('🔄 Fetching volunteer profile from:', url);

    return this.http.get<VolunteerProfileResponse>(url, { headers }).pipe(
      timeout(10000),
      tap((response) => {
        console.log('✅ Volunteer profile response:', response);
      }),
      map((response: any) => {
        if (response && (response.success || response.data || response.profile)) {
          return {
            success: true,
            message: response.message || 'Profile loaded successfully',
            data: response.data || response.profile || response
          };
        } else {
          throw new Error('Invalid response format from server');
        }
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Volunteer profile error:', error);
        return this.handleVolunteerError(error);
      })
    );
  }

  updateVolunteerProfile(profileData: any): Observable<VolunteerProfileResponse> {
    const token = this.authService.getToken();
    
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const url = `${this.apiUrl}/volunteer/profile`;
    
    console.log('📤 Updating volunteer profile at:', url);
    console.log('📦 Profile data:', profileData);

    return this.http.put<VolunteerProfileResponse>(url, profileData, { headers }).pipe(
      timeout(15000),
      tap((response) => {
        console.log('✅ Volunteer profile update response:', response);
      }),
      map((response: any) => {
        return {
          success: response?.success !== false,
          message: response?.message || 'Profile updated successfully',
          data: response?.data || response
        };
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Volunteer profile update error:', error);
        return this.handleVolunteerError(error);
      })
    );
  }

  private handleVolunteerError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Unable to process volunteer request';

    if (error.status === 0) {
      errorMessage = 'Network error: Unable to connect to server. Please check your internet connection.';
    } else if (error.status === 401) {
      errorMessage = 'Session expired. Please login again.';
      this.authService.logout();
    } else if (error.status === 403) {
      errorMessage = 'You do not have permission to access volunteer features.';
    } else if (error.status === 404) {
      errorMessage = 'Volunteer profile not found.';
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
    } else if (error.status >= 500) {
      errorMessage = 'Server error. Please try again later.';
    } else if (error instanceof TimeoutError) {
      errorMessage = 'Request timeout. Please try again.';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    }

    console.error('🔴 Volunteer service error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  // Demo data for testing
  getDemoProfile(): Observable<VolunteerProfileResponse> {
    const demoData = {
      success: true,
      message: 'Demo profile loaded successfully',
      data: {
        skills: ['communication', 'leadership', 'problem-solving'],
        experience: '5 years in marketing and sales',
        availability: 'Full-time',
        location: 'Pune, Maharashtra',
        bio: 'Passionate professional with extensive experience in client relations and marketing strategy.',
        interests: ['fitness', 'technology', 'travel']
      }
    };

    return of(demoData);
  }
}