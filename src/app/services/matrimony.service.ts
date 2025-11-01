import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { AuthService } from './auth.service';

export interface RegistrationData {
  age: number;
  height: any;
  weight: any;
  complexion: any;
  physical_status: any;
  personal_details: {
    name: any;
    dob: string;
    annual_income: any;
    occupation: any;
    profile_created_by: any;
    hobbies: any[];
    language: any;
    citizenship: any;
    employment_type: any;
    family_type: any;
    marital_status: any;
    religion: any[];
    star_details: any[];
    dosh: any;
  };
  family_details: {
    father: any;
    mother: any;
    family_class: any;
    family_value: any;
  };
  education_details: {
    highest_qualification: any;
    college: any;
  };
  professional_details: {
    job_title: any;
    company: any;
  };
  lifestyle_details: {
    diet: any;
    smoking: any;
    drinking: any;
  };
  location_details: {
    city: any;
    state: any;
    country: any;
  };
  partner_preferences: {
    age_range: string;
    education: string;
    location: string;
  };
  privacy_settings: {
    show_photos: string;
    show_contact: string;
  };
}

export interface RegistrationResponse {
  success: boolean;
  message: string;
  data?: {
    profile: any;
  };
}

export interface MatrimonyProfile {
  id?: number;
  user_id?: number;
  age?: number;
  height?: string;
  weight?: string;
  complexion?: string;
  physical_status?: string;
  personal_details?: {
    marital_status?: string;
    hobbies?: string[];
    languages_known?: string[];
  };
  family_details?: {
    father_name?: string;
    mother_name?: string;
    siblings?: number;
    family_type?: string;
  };
  professional_details?: {
    occupation?: string;
    company_name?: string;
    annual_income?: string;
  };
  education_details?: {
    highest_qualification?: string;
    university?: string;
    year_of_passing?: number;
  };
  location_details?: {
    city?: string;
    state?: string;
    country?: string;
  };
  lifestyle_details?: {
    diet?: string;
    smoking?: string;
    drinking?: string;
    interests?: string[];
  };
  partner_preferences?: {
    age_range?: number[];
    height_range?: string[];
    education?: string;
    occupation?: string;
    location_preference?: string;
  };
  privacy_settings?: {
    profile_visibility?: string;
    contact_visibility?: string;
    photo_visibility?: string;
  };
  approval_status?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  user?: {
    id?: number;
    name?: string;
    email?: string;
    phone?: string;
    age?: number;
    occupation?: string;
    address?: string;
    city?: string;
    state?: string;
    user_type?: string;
    status?: string;
  };
}

// Update the interface to allow null data
export interface MatrimonyProfileResponse {
  success: boolean;
  message?: string;
  data?: {
    profile?: MatrimonyProfile;
  } | null;
  profile?: MatrimonyProfile;
}

@Injectable({
  providedIn: 'root'
})
export class MatrimonyService {
  quickCorsTest() {
    throw new Error('Method not implemented.');
  }
  debugCurrentState() {
    throw new Error('Method not implemented.');
  }
  private apiUrl = 'https://greenyellow-grouse-707123.hostingersite.com/public/api';
  private profileSubject = new BehaviorSubject<MatrimonyProfile | null>(null);
  public profile$ = this.profileSubject.asObservable();
  private registrationStatus = new BehaviorSubject<boolean>(false);
  public registrationStatus$ = this.registrationStatus.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /**
   * Get current user's matrimony profile - FIXED TypeScript issues
   */


  /**
   * Create new matrimony profile
   */
  createProfile(profileData: any): Observable<MatrimonyProfileResponse> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const exactEndpoint = `${this.apiUrl}/matrimony/profile`;

    console.log(`🔄 Creating profile at: ${exactEndpoint}`, profileData);

    return this.http.post<MatrimonyProfileResponse>(exactEndpoint, profileData, { headers }).pipe(
      tap((response) => {
        console.log('✅ Profile creation response:', response);
      }),
      map((response) => {
        this.updateProfileState(response);
        return response;
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Profile creation failed:', error);
        return this.handleMatrimonyError(error);
      })
    );
  }

  /**
   * Update existing matrimony profile
   */
  updateProfile(profileData: any): Observable<MatrimonyProfileResponse> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const exactEndpoint = `${this.apiUrl}/matrimony/profile`;

    console.log(`🔄 Updating profile at: ${exactEndpoint}`, profileData);

    return this.http.put<MatrimonyProfileResponse>(exactEndpoint, profileData, { headers }).pipe(
      tap((response) => {
        console.log('✅ Profile update response:', response);
      }),
      map((response) => {
        this.updateProfileState(response);
        return response;
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Profile update failed:', error);
        return this.handleMatrimonyError(error);
      })
    );
  }

  /**
   * Update profile state with proper data extraction
   */
  private updateProfileState(response: MatrimonyProfileResponse): void {
    if (response.success) {
      let profile: MatrimonyProfile | null = null;
      
      // Extract profile from different response structures
      if (response.data?.profile) {
        profile = response.data.profile;
      } else if (response.profile) {
        profile = response.profile;
      } else if (response.data) {
        profile = response.data as any; // Type assertion for edge cases
      }

      if (profile) {
        console.log('✅ Updating profile state with:', profile);
        this.profileSubject.next(profile);
        
        // Also update localStorage for quick access
        localStorage.setItem('matrimony_profile', JSON.stringify(profile));
        localStorage.setItem('matrimony_profile_completed', 'true');
      } else {
        console.warn('⚠️ No profile data found in response');
      }
    } else {
      console.warn('⚠️ Response was not successful:', response.message);
    }
  }

  /**
   * Check if user has a matrimony profile
   */


  /**
   * Test the exact endpoint
   */
  testCorrectEndpoint(): Observable<any> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('No token available'));
    }

    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const exactEndpoint = `${this.apiUrl}/matrimony/profile`;
    
    console.log('🧪 Testing exact endpoint:', exactEndpoint);
    
    return this.http.get(exactEndpoint, { headers }).pipe(
      tap(response => {
        console.log('✅ SUCCESS - Endpoint works!', response);
      }),
      catchError(error => {
        console.log('❌ FAILED - Endpoint error:', {
          status: error.status,
          statusText: error.statusText,
          url: error.url,
          message: error.message,
          error: error.error
        });
        return throwError(() => error);
      })
    );
  }

  /**
   * Debug API response structure
   */
  debugApiResponse(): void {
    const token = this.authService.getToken();
    if (!token) return;

    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const endpoint = `${this.apiUrl}/matrimony/profile`;
    
    this.http.get<MatrimonyProfileResponse>(endpoint, { headers }).subscribe({
      next: (response: MatrimonyProfileResponse) => {
        console.log('🔍 RAW API RESPONSE STRUCTURE:', {
          fullResponse: response,
          keys: Object.keys(response),
          success: response.success,
          hasData: !!response.data,
          hasProfile: !!response.data?.profile,
          profileKeys: response.data?.profile ? Object.keys(response.data.profile) : 'No profile'
        });
      },
      error: (error) => {
        console.log('🔍 RAW API ERROR:', {
          status: error.status,
          message: error.message,
          error: error.error
        });
      }
    });
  }

  /**
   * Get current profile from state
 

// Add this method to test CORS bypass
testCorsBypass(): Observable<any> {
  const token = this.authService.getToken();
  if (!token) {
    return throwError(() => new Error('No token available'));
  }

  // Try different approaches
  const endpoints = [
    `${this.apiUrl}/matrimony/profile`,
    // Try without public folder
    `https://greenyellow-grouse-707123.hostingersite.com/api/matrimony/profile`,
    // Try with proxy
    `/api/matrimony/profile`
  ];

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    // Add CORS headers
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });

  console.log('🔄 Testing CORS bypass...');

  return this.http.get(endpoints[0], { 
    headers,
    withCredentials: false // Try without credentials first
  }).pipe(
    tap(response => {

     console.log('log in show cors issue',response);

    }),
    catchError(error => {
      console.error('❌ CORS bypass failed:', error);
      return throwError(() => new Error('CORS configuration required on server'));
    })
  );
}

// Add to matrimony.service.ts
quickDebug() {
  const token = this.authService.getToken();
  console.log('🔍 QUICK DEBUG INFO:', {
    tokenExists: !!token,
    tokenLength: token?.length,
    apiUrl: this.apiUrl,
    fullEndpoint: `${this.apiUrl}/matrimony/profile`,
    isLoggedIn: this.authService.isLoggedIn()
  });

  // Test without auth first
  fetch(this.apiUrl)
    .then(r => console.log('✅ Server reachable:', r.status))
    .catch(e => console.log('❌ Server unreachable:', e));

  // Test with auth
  if (token) {
    fetch(`${this.apiUrl}/matrimony/profile`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(r => console.log('✅ Auth endpoint status:', r.status))
    .catch(e => console.log('❌ Auth endpoint failed:', e));
  }
}


// matrimony.service.ts - UPDATED VERSION

testApiConnectivity(): Observable<any> {
  const token = this.authService.getToken();
  if (!token) {
    return throwError(() => new Error('No token available'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  });

  const endpoint = `${this.apiUrl}/matrimony/profile`;

  console.log('🧪 Testing API connectivity to:', endpoint);
  
  return this.http.get(endpoint, { 
    headers,
    withCredentials: true // Important for Sanctum
  }).pipe(
    tap(response => {
      console.log('✅ API Connectivity Test SUCCESS:', response);
    }),
    catchError(error => {
      console.error('❌ API Connectivity Test FAILED:', {
        status: error.status,
        statusText: error.statusText,
        url: error.url,
        message: error.message,
        headers: error.headers,
        error: error.error
      });
      
      // More specific error messages
      if (error.status === 0) {
        throw new Error('Network error - Check CORS and server connectivity');
      } else if (error.status === 404) {
        throw new Error(`Endpoint not found: ${endpoint}. Verify Laravel routes.`);
      } else if (error.status === 401) {
        throw new Error('Authentication failed - Token may be invalid');
      } else if (error.status === 403) {
        throw new Error('Access forbidden - Check permissions');
      } else {
        throw new Error(`HTTP ${error.status}: ${error.statusText}`);
      }
    })
  );
}
// In matrimony.service.ts - UPDATED getMyProfile method










  /**
   * Check if user has matrimony profile
   */
  checkProfile(): Observable<{ exists: boolean; profile?: any }> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('Authentication token not found'));
    }

    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const url = `${this.apiUrl}/matrimony/profile/check`;

    return this.http.get(url, { headers }).pipe(
      map((response: any) => {
        let exists = false;
        let profile = null;

        // Check various response formats
        if (response?.exists !== undefined) {
          exists = response.exists === true;
        } else if (response?.data?.exists !== undefined) {
          exists = response.data.exists === true;
        } else if (response?.data?.profile) {
          exists = true;
          profile = response.data.profile;
        } else if (response?.profile) {
          exists = true;
          profile = response.profile;
        } else if (response?.data) {
          exists = true;
          profile = response.data;
        }

        // Update local storage
        if (exists) {
          this.storeProfileData(profile);
        } else {
          this.clearProfileData();
        }

        return { exists, profile };
      }),
      catchError(error => {
        console.error('❌ Profile check error:', error);
        // Fallback to localStorage check
        const hasProfile = localStorage.getItem('matrimony_profile_completed') === 'true';
        const profileData = localStorage.getItem('matrimony_profile_data');
        
        return of({ 
          exists: hasProfile,
          profile: profileData ? JSON.parse(profileData) : null
        });
      })
    );
  }

  /**
   * Get all matrimony profiles
   */
  getAllProfiles(): Observable<any[]> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('Authentication token not found'));
    }

    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const url = `${this.apiUrl}/matrimony/profiles`;

    return this.http.get(url, { headers }).pipe(
      map((response: any) => {
        if (response?.success && response.data) {
          return Array.isArray(response.data) ? response.data : [response.data];
        }
        return [];
      }),
      catchError(error => {
        console.error('❌ Error fetching profiles:', error);
        return of([]);
      })
    );
  }

  /**
   * Store profile data in localStorage
   */


  /**
   * Clear profile data from localStorage
   */
  private clearProfileData(): void {
    localStorage.removeItem('matrimony_profile_completed');
    localStorage.removeItem('matrimony_profile_data');
    this.registrationStatus.next(false);
  }

  /**
   * Handle registration errors


  /**
   * Get current registration status

  

  /**

  /**


  /**
   * Get registration status
   */

  /**
   * Convert base64 to blob for file upload
   */


private handleRegistrationError(error: HttpErrorResponse): Observable<never> {
  let errorMessage = 'Registration failed';

  if (error.status === 0) {
    errorMessage = 'Network error: Unable to connect to server. Please check your internet connection.';
  } else if (error.status === 401) {
    errorMessage = 'Session expired. Please login again.';
    this.authService.logout();
  } else if (error.status === 422) {
    // Handle validation errors - provide more specific information
    const validationErrors = error.error?.errors;
    if (validationErrors) {
      console.error('🔍 Detailed validation errors:', validationErrors);
      
      // Check for specific field errors
      if (validationErrors.age) {
        errorMessage = `Age error: ${validationErrors.age[0]}`;
      } else if (validationErrors.profile_data) {
        errorMessage = `Profile data error: ${validationErrors.profile_data[0]}`;
      } else {
        const firstError = Object.values(validationErrors)[0];
        errorMessage = Array.isArray(firstError) ? firstError[0] : String(firstError);
      }
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else {
      errorMessage = 'Validation failed. Please check all required fields.';
    }
  } else if (error.status === 409) {
    errorMessage = 'Profile already exists.';
    return throwError(() => new Error('PROFILE_EXISTS'));
  } else if (error.status >= 500) {
    errorMessage = 'Server error. Please try again later.';
  } else if (error.error?.message) {
    errorMessage = error.error.message;
  }

  console.error('🔴 Registration error details:', {
    status: error.status,
    message: errorMessage,
    validationErrors: error.error?.errors
  });

  return throwError(() => new Error(errorMessage));
}















  
// In matrimony.service.ts - FIXED registerMatrimonyProfile method

registerMatrimonyProfile(profileData: any, photos: File[] = []): Observable<any> {
  console.log('🚀 Starting registration process...');
  console.log('📊 Profile data structure:', profileData);
  console.log('📊 Age value:', profileData.age);
  console.log('📊 Personal details:', profileData.personal_details);
  console.log('📊 Number of photos:', photos.length);
  
  const token = this.authService.getToken();
  if (!token) {
    return throwError(() => new Error('Authentication token not found'));
  }

  const formData = new FormData();
  
  // Append profile data as JSON string (nested structure)
  formData.append('profile_data', JSON.stringify(profileData));
  
  // Append photos
  photos.forEach((photo, index) => {
    formData.append(`photos[${index}]`, photo);
    console.log(`📸 Added photo ${index + 1}:`, photo.name);
  });

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
    // Don't set Content-Type - let browser set it with boundary
  });

  // Log FormData entries for debugging
  console.log('📦 FormData entries:');
  for (let pair of (formData as any).entries()) {
    if (pair[0] === 'profile_data') {
      try {
        const profileDataObj = JSON.parse(pair[1]);
        console.log(`  ${pair[0]}:`, profileDataObj);
        console.log('  ✅ Age field exists:', 'age' in profileDataObj);
        console.log('  ✅ Personal details exists:', 'personal_details' in profileDataObj);
        console.log('  ✅ Family details exists:', 'family_details' in profileDataObj);
      } catch (e) {
        console.log(`  ${pair[0]}: [JSON parse error]`);
      }
    } else {
      console.log(`  ${pair[0]}:`, pair[1]);
    }
  }

  const url = `${this.apiUrl}/matrimony/profile`;
  console.log('📤 Sending request to:', url);

  return this.http.post(url, formData, { headers }).pipe(
    tap((response: any) => {
      console.log('✅ Registration successful:', response);
      if (response.success) {
        this.registrationStatus.next(true);
        this.storeProfileData(response.data?.profile || profileData);
      }
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Registration error:', error);
      
      if (error.status === 422) {
        console.log('🔍 Validation errors:', error.error?.errors);
        console.log('🔍 Full error response:', error.error);
        
        const validationErrors = error.error?.errors || {};
        let errorMessage = 'Validation failed: ';
        
        Object.keys(validationErrors).forEach(key => {
          if (Array.isArray(validationErrors[key])) {
            errorMessage += `${key}: ${validationErrors[key].join(', ')}; `;
          } else {
            errorMessage += `${key}: ${validationErrors[key]}; `;
          }
        });
        
        return throwError(() => new Error(errorMessage));
      } else if (error.status === 401) {
        return throwError(() => new Error('Authentication failed. Please login again.'));
      } else if (error.status === 500) {
        return throwError(() => new Error('Server error. Please try again later.'));
      } else {
        return throwError(() => new Error(error.error?.message || 'Registration failed. Please try again.'));
      }
    })
  );
}

  /**
   * Get current user's matrimony profile

  /**
   * Check if user has matrimony profile
   */
  checkProfileExists(): Observable<{ exists: boolean; profile?: MatrimonyProfile }> {
    const token = this.authService.getToken();
    if (!token) {
      return of({ exists: false });
    }

    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const exactEndpoint = `${this.apiUrl}/matrimony/profile`;

    console.log(`🔄 Checking profile existence: ${exactEndpoint}`);

    return this.http.get<MatrimonyProfileResponse>(exactEndpoint, { headers }).pipe(
      map((response) => {
        const exists = response.success === true && response.data?.profile !== undefined;
        const profile = response.data?.profile;

        console.log(`✅ Profile check - Exists: ${exists}`);
        return { exists, profile };
      }),
      catchError((error: HttpErrorResponse) => {
        console.log(`❌ Profile check failed:`, error.status);
        if (error.status === 404) {
          return of({ exists: false });
        }
        return of({ exists: false });
      })
    );
  }

  /**
   * Get current profile from state
   */
  getCurrentProfile(): MatrimonyProfile | null {
    return this.profileSubject.value;
  }

  /**
   * Clear profile state
   */
  clearProfile(): void {
    this.profileSubject.next(null);
  }

  /**
   * Get registration status
   */
  getRegistrationStatus(): boolean {
    return this.registrationStatus.value || 
           localStorage.getItem('matrimony_profile_completed') === 'true';
  }

  /**
   * Store profile data in localStorage
   */
  private storeProfileData(profileData: any): void {
    localStorage.setItem('matrimony_profile_completed', 'true');
    localStorage.setItem('matrimony_profile_data', JSON.stringify(profileData));
  }

  /**
   * Handle matrimony-specific errors
   */
  private handleMatrimonyError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Matrimony service error';

    if (error.status === 0) {
      errorMessage = 'Network error: Unable to connect to matrimony service.';
    } else if (error.status === 401) {
      errorMessage = 'Authentication failed. Please login again.';
    } else if (error.status === 403) {
      errorMessage = 'Access denied to matrimony service.';
    } else if (error.status === 404) {
      errorMessage = 'Matrimony profile not found. Please create one.';
    } else if (error.status === 422) {
      const validationErrors = error.error?.errors;
      if (validationErrors) {
        const firstError = Object.values(validationErrors)[0];
        errorMessage = Array.isArray(firstError) ? firstError[0] : String(firstError);
      } else {
        errorMessage = 'Validation failed. Please check your input.';
      }
    } else if (error.status >= 500) {
      errorMessage = 'Matrimony service error. Please try again later.';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    }

    console.error('🔴 Matrimony service error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }

// Add this method to test connectivity
testServerConnectivity(): Observable<any> {
  const testUrl = 'https://greenyellow-grouse-707123.hostingersite.com';
  return this.http.get(testUrl).pipe(
    tap(() => console.log('✅ Server is reachable')),
    catchError(error => {
      console.error('❌ Server connectivity test failed:', error);
      return throwError(() => new Error('Server is not reachable. Check internet connection.'));
    })
  );
}

// Update the getMyProfile method with better error handling
getMyProfile(): Observable<MatrimonyProfileResponse> {
  const token = this.authService.getToken();
  if (!token) {
    console.error('❌ No token available for profile request');
    return throwError(() => new Error('No authentication token available'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  });

  const endpoint = `${this.apiUrl}/matrimony/profile`;
  
  console.log(`🔄 Fetching profile from: ${endpoint}`);
  console.log(`🔐 Token: ${token.substring(0, 20)}...`);

  return this.http.get<MatrimonyProfileResponse>(endpoint, { 
    headers,
    withCredentials: false // Try without credentials first
  }).pipe(
    tap((response) => {
      console.log('✅ Profile API Raw Response:', response);
    }),
    map((response: any) => {
      console.log('🔍 Processing response structure:', response);
      
      let profileData = null;
      
      // Handle different response structures
      if (response?.data?.profile) {
        profileData = response.data.profile;
      } else if (response?.profile) {
        profileData = response.profile;
      } else if (response?.data) {
        profileData = response.data;
      } else if (response?.id || response?.user_id) {
        profileData = response;
      }
      
      const normalizedResponse: MatrimonyProfileResponse = {
        success: response.success !== false,
        message: response.message,
        data: profileData ? { profile: profileData } : null
      };

      if (normalizedResponse.data?.profile) {
        this.profileSubject.next(normalizedResponse.data.profile);
        console.log('✅ Profile state updated successfully');
      } else {
        console.warn('⚠️ No profile data found in response');
      }
      
      return normalizedResponse;
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Profile API Error Details:', {
        status: error.status,
        statusText: error.statusText,
        url: error.url,
        message: error.message,
        error: error.error
      });
      
      if (error.status === 0) {
        console.error('🔴 Network Error - Check:');
        console.error('   - Internet connection');
        console.error('   - CORS configuration on server');
        console.error('   - API endpoint URL');
      }
      
      if (error.status === 404) {
        return of({
          success: false,
          message: 'No matrimony profile found',
          data: null
        });
      }
      
      return throwError(() => this.handleMatrimonyError(error));
    })
  );
}















}