import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { Platform } from '@ionic/angular';
import { FacebookLogin } from '@capacitor-community/facebook-login';
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';
import { App } from '@capacitor/app';

declare var FB: any;
declare var gapi: any;




interface LoginResponse {
  success?: boolean;
  message?: string;
  data?: {
    user?: any;
    token?: string;
    token_type?: string;
  };
  user?: any;
  token?: string;
  access_token?: string;
}

interface ProfileResponse {
  success?: boolean;
  message?: string;
  data?: any;
  user?: any;
  token?: string;
  access_token?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Transform the data to match exactly what Postman expects
  getCurrentUserId() {
    throw new Error('Method not implemented.');
  }
  getUserLandingPage(): any {
    throw new Error('Method not implemented.');
  }

  private apiUrl = environment.apiUrl;
  private currentUserSubject: BehaviorSubject<any>;
  public currentUser: Observable<any>;
  private tokenSubject = new BehaviorSubject<string | null>(null);
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();


  
  constructor(
    private http: HttpClient,
    private router: Router,
      private platform: Platform  // Add Platform to constructor

  ) {
    this.currentUserSubject = new BehaviorSubject<any>(null);
    this.currentUser = this.currentUserSubject.asObservable();
    this.initializeAuthState();



        // this.initializeGoogleAuth();

  }

// In AuthService - Fix the getUserLandingPage method
// In AuthService - Fix the getUserLandingPage method
// In login.page.ts - Fix the redirectBasedOnUserType method
private redirectBasedOnUserType(userType: string): void {
  console.log('🔄 Redirecting based on user type:', userType);
  
  const routes: { [key: string]: string } = {
    'business': '/tabs/business',    // Business users → business tab
    'volunteer': '/tabs/volunteer',  // Volunteer users → volunteer tab
    'matrimony': '/tabs/home',       // Matrimony users → home tab
    'individual': '/tabs/home',      // Individual users → home tab
    'general': '/tabs/home'          // General users → home tab
  };

  const targetRoute = routes[userType] || '/tabs/home';
  console.log('🎯 Target route:', targetRoute);
  
  this.router.navigateByUrl(targetRoute, { replaceUrl: true });
}

login(credentials: { email: string, password: string }): Observable<any> {
  const headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  });

  const loginUrl = `${this.apiUrl}/api/auth/login`;
  console.log('🔐 Attempting login to:', loginUrl);

  // ✅ CLEAR PREVIOUS USER DATA BEFORE LOGIN
  this.clearAuthState();
  
  return this.http.post<LoginResponse>(loginUrl, credentials, { 
    headers, 
    observe: 'response' 
  }).pipe(
    tap((response) => {
      console.log('✅ Raw login response status:', response.status);
      console.log('✅ Raw login response headers:', response.headers);
      console.log('✅ Raw login response body:', response.body);
    }),
    map((response: any) => {
      const responseBody = response.body || response;
      
      console.log('🔍 Full response structure analysis:', {
        body: responseBody,
        keys: Object.keys(responseBody),
        success: responseBody.success,
        message: responseBody.message,
        hasToken: !!(responseBody.token || responseBody.access_token || responseBody.data?.token),
        hasUser: !!(responseBody.user || responseBody.data?.user)
      });

      // ✅ FIRST: Check if backend returned success: false
      if (responseBody.success === false) {
        const errorMsg = responseBody.message || 'Login failed';
        console.log('❌ Backend returned success: false with message:', errorMsg);
        throw new Error(errorMsg);
      }

      // Extract token from various possible locations
      const token = responseBody?.token 
        || responseBody?.access_token 
        || responseBody?.data?.token 
        || responseBody?.data?.access_token;

      console.log('🔐 Token extraction result:', {
        hasToken: !!token,
        tokenPreview: token ? token.substring(0, 20) + '...' : 'NO TOKEN',
        tokenLocations: {
          direct: responseBody?.token,
          access_token: responseBody?.access_token,
          dataToken: responseBody?.data?.token,
          dataAccessToken: responseBody?.data?.access_token
        }
      });

      if (token) {
        // Extract user data from various possible locations
        const user = responseBody?.user 
          || responseBody?.data?.user 
          || { 
              email: credentials.email,
              id: responseBody?.data?.id || responseBody?.id,
              name: responseBody?.data?.name || responseBody?.name,
              user_type: responseBody?.data?.user_type || responseBody?.user_type
            };

        console.log('👤 User extraction result:', {
          userFound: !!user,
          userData: user,
          userLocations: {
            direct: responseBody?.user,
            dataUser: responseBody?.data?.user,
            fallback: !responseBody?.user && !responseBody?.data?.user ? 'USED FALLBACK' : 'NOT USED'
          }
        });

        this.saveAuthData(token, user);
        
        return {
          success: true,
          token: token,
          user: user,
          message: responseBody?.message || 'Login successful'
        };
      }

      // If no token but success is true, still throw error
      throw new Error(responseBody?.message || 'Login failed: No authentication token received');
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Login pipeline error:', error);
      return this.handleLoginError(error);
    })
  );
}
// In AuthService - Fix the getCurrentUserType method
getCurrentUserType(): string {
  const currentUser = this.getCurrentUser();
  if (currentUser && currentUser.user_type) {
    return currentUser.user_type;
  }
  
  // Fallback to localStorage
  const userData = localStorage.getItem('userData');
  if (userData) {
    try {
      const user = JSON.parse(userData);
      return user.user_type || 'general';
    } catch (e) {
      console.error('Error parsing user data:', e);
    }
  }
  
  return 'general';
}

// Fix the isUserTypeAllowed method
isUserTypeAllowed(pageType: string): boolean {
  const userType = this.getCurrentUserType();
  
  const accessRules: Record<string, string[]> = {
    'business': ['business', 'more'],
    'matrimony': ['matrimony', 'home', 'more'],
    'volunteer': ['volunteer', 'more'],
    'individual': ['matrimony', 'business', 'home', 'volunteer', 'more'],
    'general': ['matrimony', 'business', 'home', 'volunteer', 'more']
  };

  return accessRules[userType]?.includes(pageType) || false;
}


  private initializeAuthState(): void {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    
    if (token && this.verifyToken(token)) {
      this.tokenSubject.next(token);
      if (userData) {
        try {
          this.currentUserSubject.next(JSON.parse(userData));
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }
      this.isAuthenticatedSubject.next(true);
      console.log('✅ Auth state initialized with valid token');
    } else {
      if (token) {
        console.log('❌ Invalid token found, clearing auth state');
        this.clearAuthState();
      }
    }
  }






  // ✅ FIXED: Proper error handling for login that shows actual backend message

// In AuthService - Enhanced login method with better logging
// In your AuthService - Update the login method to handle backend responses properly



// ✅ COMPREHENSIVE ERROR HANDLING - Show ALL backend messages
private handleLoginError(error: HttpErrorResponse): Observable<never> {
  console.error('🔴 BACKEND LOGIN ERROR ANALYSIS:');
  console.error('   - Status:', error.status);
  console.error('   - Status Text:', error.statusText);
  console.error('   - Full Error Object:', error);
  console.error('   - Error.error:', error.error);
  console.error('   - Error.message:', error.message);
  
  let errorMessage = 'Login failed. Please try again.';

  // ✅ METHOD 1: Direct backend error with message field
  if (error.error && error.error.message) {
    errorMessage = error.error.message;
    console.log('✅ Extracted error from error.error.message:', errorMessage);
  }
  // ✅ METHOD 2: Backend error with different structure
  else if (error.error && typeof error.error === 'object') {
    // Try to find any string message in the error object
    const errorObj = error.error;
    const possibleMessageFields = ['message', 'error', 'msg', 'reason', 'description'];
    
    for (const field of possibleMessageFields) {
      if (errorObj[field] && typeof errorObj[field] === 'string') {
        errorMessage = errorObj[field];
        console.log(`✅ Extracted error from error.error.${field}:`, errorMessage);
        break;
      }
    }
    
    // If no message field found, stringify the entire error object
    if (errorMessage === 'Login failed. Please try again.') {
      try {
        errorMessage = JSON.stringify(error.error);
      } catch (e) {
        errorMessage = 'Login failed. Please check your credentials.';
      }
    }
  }
  // ✅ METHOD 3: Error is a plain string
  else if (typeof error.error === 'string') {
    errorMessage = error.error;
    console.log('✅ Extracted error from error.error (string):', errorMessage);
  }
  // ✅ METHOD 4: Use the error message directly
  else if (error.message) {
    errorMessage = error.message;
    console.log('✅ Extracted error from error.message:', errorMessage);
  }
  // ✅ METHOD 5: HTTP status based messages
  else {
    switch (error.status) {
      case 0:
        errorMessage = 'Network error: Unable to connect to server. Please check your internet connection.';
        break;
      case 401:
        errorMessage = 'Invalid email or password. Please try again.';
        break;
      case 403:
        errorMessage = 'Access denied. Your account may be suspended or not verified.';
        break;
      case 404:
        errorMessage = 'Login service not found. Please contact support.';
        break;
      case 422:
        errorMessage = 'Validation failed. Please check your input.';
        break;
      case 500:
        errorMessage = 'Server error. Please try again later.';
        break;
      case 503:
        errorMessage = 'Service temporarily unavailable. Please try again later.';
        break;
      default:
        errorMessage = `Login failed (Status: ${error.status}). Please try again.`;
        break;
    }
    console.log('✅ Using HTTP status-based message:', errorMessage);
  }

  // ✅ Clean up the error message
  errorMessage = this.cleanErrorMessage(errorMessage);
  
  console.log('🔴 FINAL ERROR MESSAGE TO DISPLAY:', errorMessage);
  return throwError(() => new Error(errorMessage));
}

// ✅ Helper method to clean error messages
private cleanErrorMessage(message: string): string {
  if (!message) return 'Login failed. Please try again.';
  
  // Remove extra quotes and brackets
  let cleaned = message
    .replace(/^"+|"+$/g, '') // Remove surrounding quotes
    .replace(/^\{.*\}$/, '') // Remove JSON object wrappers
    .trim();
  
  // If empty after cleaning, return default
  if (!cleaned) {
    return 'Login failed. Please try again.';
  }
  
  // Capitalize first letter
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

  // ✅ FIXED: Enhanced token verification for Laravel Sanctum
verifyToken(token: string): boolean {
  try {
    if (!token) {
      console.log('🚫 No token provided');
      return false;
    }

    // Check if it's a mock token
    if (token.startsWith('mock_token_')) {
      console.warn('⚠️ Mock token detected - clearing');
      this.clearAuthState();
      return false;
    }

    // Accept Laravel Sanctum tokens (format: "id|random_string")
    const isSanctumToken = /^\d+\|[a-zA-Z0-9]+$/.test(token);
    
    // Also accept JWT tokens (format: "header.payload.signature")
    const isJWTToken = token.split('.').length === 3;

    const isValid = token.length > 10 && (isSanctumToken || isJWTToken);
    
    console.log(`🔐 Token verification:`, {
      length: token.length,
      isSanctumToken,
      isJWTToken,
      isValid
    });

    return isValid;
  } catch (e) {
    console.error('Token verification failed:', e);
    return false;
  }
}
  // ✅ FIXED: Enhanced auth state management
  private saveAuthData(token: string, user: any): void {
    localStorage.setItem('authToken', token);
    localStorage.setItem('userData', JSON.stringify(user));
    this.tokenSubject.next(token);
    this.isAuthenticatedSubject.next(true);
    this.currentUserSubject.next(user);
    
    console.log('✅ Auth data saved successfully');
    console.log('🔐 Token type:', this.getTokenType(token));
    console.log('👤 User data saved:', { 
      id: user.id, 
      email: user.email, 
      name: user.name 
    });
  }

  // Helper to identify token type
  private getTokenType(token: string): string {
    if (token.startsWith('mock_token_')) return 'mock';
    if (token.split('.').length === 3) return 'jwt';
    if (/^\d+\|[a-zA-Z0-9]+$/.test(token)) return 'sanctum';
    return 'unknown';
  }

  logout(): void {
    console.log('👋 Logging out user');
    this.clearAuthState();
    this.router.navigate(['/login'], { replaceUrl: true });
  }

private clearAuthState(): void {
  // Clear localStorage
  localStorage.removeItem('authToken');
  localStorage.removeItem('userData');
  localStorage.removeItem('mock_token');
  
  // Clear profile storage
  this.clearProfileStorage();
  
  // Reset subjects
  this.tokenSubject.next(null);
  this.currentUserSubject.next(null);
  this.isAuthenticatedSubject.next(false);
  
  console.log('🧹 Auth state cleared completely');
}


private clearProfileStorage(): void {
  // Clear all profile-related storage
  const profileKeys = [
    'malisetu_profileData',
    'malisetu_profileImage', 
    'malisetu_profileFormValues',
    'malisetu_profileMeta',
    'matrimony_profile_completed',
    'matrimony_profile_data',
    'mock_matrimony_profile'
  ];
  
  profileKeys.forEach(key => {
    localStorage.removeItem(key);
  });
  console.log('🧹 Profile storage cleared');
}

  isLoggedIn(): boolean {
    const token = this.getToken();
    const isLoggedIn = !!token && this.verifyToken(token);
    console.log(`🔐 Auth status - Token exists: ${!!token}, Valid: ${isLoggedIn}`);
    return isLoggedIn;
  }

  getToken(): string | null {
    const token = this.tokenSubject.value || localStorage.getItem('authToken');
    return token;
  }

  // ✅ NEW: Wait for auth initialization
  waitForAuthInit(): Promise<boolean> {
    return new Promise((resolve) => {
      const checkAuth = () => {
        const token = this.getToken();
        const isLoggedIn = !!token && this.verifyToken(token);
        console.log('⏳ Auth init check:', { hasToken: !!token, isLoggedIn });
        
        if (token !== undefined) {
          this.isAuthenticatedSubject.next(isLoggedIn);
          resolve(isLoggedIn);
        } else {
          setTimeout(checkAuth, 100);
        }
      };
      
      checkAuth();
    });
  }

  // ... Rest of your existing methods (refreshToken, getProfile, etc.)

  refreshToken(): Observable<any> {
    const currentToken = this.getToken();
    if (!currentToken) {
      return throwError(() => new Error('No token available for refresh'));
    }

    return this.http.post(`${this.apiUrl}/api/auth/refresh`, {}, {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${currentToken}`
      })
    }).pipe(
      tap((response: any) => {
        if (response?.token) {
          localStorage.setItem('authToken', response.token);
          this.tokenSubject.next(response.token);
          console.log('🔄 Token refreshed successfully');
        }
      }),
      catchError(error => {
        console.error('❌ Token refresh failed:', error);
        this.logout();
        return throwError(() => error);
      })
    );
  }

  getApiUrl(): string {
    return this.apiUrl;
  }

  // Enhanced debug method
  debugAuth(): void {
    const token = this.getToken();
    console.log('🔍 Auth Debug:');
    console.log('   - Token exists:', !!token);
    console.log('   - Token length:', token?.length);
    console.log('   - Token preview:', token ? token.substring(0, 25) + '...' : 'None');
    console.log('   - Token type:', token ? this.getTokenType(token) : 'None');
    console.log('   - Is logged in:', this.isLoggedIn());
    console.log('   - User data:', this.getCurrentUser());
    console.log('   - Auth subject:', this.isAuthenticatedSubject.value);
  }

  getCurrentUser() {
    return this.currentUserSubject.value;
  }

  getUserFromStorage() {
    const userData = localStorage.getItem('userData');
    return userData ? JSON.parse(userData) : null;
  }

  // ... Keep your other methods (updateProfile, etc.)

// Add to AuthService
debugToken(): void {
  const token = this.getToken();
  console.log('🔍 Token Debug:');
  console.log('   - Token exists:', !!token);
  console.log('   - Token length:', token?.length);
  console.log('   - Token starts with:', token?.substring(0, 20) + '...');
  console.log('   - Is mock token:', token?.startsWith('mock_token_'));
  console.log('   - Is logged in:', this.isLoggedIn());
  console.log('   - Token subject value:', this.tokenSubject.value?.substring(0, 20) + '...');
}


// Add this helper method to AuthService
private extractEmailFromMockToken(token: string): string {
  try {
    const base64Part = token.split('_')[2];
    return atob(base64Part);
  } catch (e) {
    return 'demo@example.com';
  }
}

  /**
   * Update user profile
   */
  updateProfile(profileData: any): Observable<any> {
    const token = this.getToken();
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const url = `${this.apiUrl}/api/auth/profile`;
    console.log('📤 Updating profile at:', url);
    console.log('📦 Profile data:', profileData);

    return this.http.put<ProfileResponse>(url, profileData, { headers }).pipe(
      tap((response: ProfileResponse) => {
        console.log('✅ Profile update response:', response);
        
        // Update local user data if available - with proper type checking
        if (response) {
          const updatedUser = (response as any).user || (response as any).data;
          if (updatedUser) {
            localStorage.setItem('userData', JSON.stringify(updatedUser));
            this.currentUserSubject.next(updatedUser);
          }
        }
      }),
      map((response: ProfileResponse) => {
        // Normalize response format with proper type checking
        const normalizedResponse: any = { ...response };
        
        if (response.success === undefined) {
          normalizedResponse.success = true;
        }
        
        return normalizedResponse;
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Profile update error:', error);
        return throwError(() => this.handleProfileError(error));
      })
    );
  }

  /**
   * Upload profile image
   */
  uploadProfileImage(imageFile: File): Observable<any> {
    const token = this.getToken();
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    const formData = new FormData();
    formData.append('profile_image', imageFile);

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
      // Note: Don't set Content-Type for FormData - browser will set it with boundary
    });

    const url = `${this.apiUrl}/api/auth/upload-profile-image`;
    console.log('📤 Uploading profile image to:', url);

    return this.http.post<ProfileResponse>(url, formData, { headers }).pipe(
      tap((response: ProfileResponse) => {
        console.log('✅ Image upload response:', response);
      }),
      map((response: ProfileResponse) => {
        // Normalize response format
        const normalizedResponse: any = { ...response };
        
        if (response.success === undefined) {
          normalizedResponse.success = true;
        }
        
        return normalizedResponse;
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Image upload error:', error);
        return throwError(() => this.handleProfileError(error));
      })
    );
  }

  /**
   * Handle profile-related errors
   */
  private handleProfileError(error: HttpErrorResponse): Error {
    if (error.status === 401) {
      return new Error('Session expired. Please login again.');
    } else if (error.status === 403) {
      return new Error('You do not have permission to access this resource.');
    } else if (error.status === 404) {
      return new Error('Profile not found.');
    } else if (error.status === 422) {
      const validationErrors = error.error?.errors;
      if (validationErrors) {
        const errorMessages = Object.values(validationErrors).flat().join(', ');
        return new Error(`Validation failed: ${errorMessages}`);
      }
      return new Error('Validation failed. Please check your input.');
    } else if (error.status === 500) {
      return new Error('Server error. Please try again later.');
    } else if (error.error?.message) {
      return new Error(error.error.message);
    } else {
      return new Error('An unexpected error occurred. Please try again.');
    }
  }












  // In your AuthService, add this method:}






private saveUserProfileToStorage(user: any): void {
  const profileData = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    age: user.age,
    occupation: user.occupation,
    profile_image: user.profile_image,
    referral_code: user.referral_code,
    address: user.address,
    city: user.city,
    state: user.state,
    pincode: user.pincode,
    // Add other profile fields as needed
    ...user
  };
  
  // Use ProfileStorageService keys directly
  localStorage.setItem('malisetu_profileData', JSON.stringify(profileData));
  
  if (user.profile_image) {
    localStorage.setItem('malisetu_profileImage', user.profile_image);
  }
  
  console.log('✅ User profile saved to storage');
}


/**
 * Check if user has a complete matrimony profile
 */


/**
 * Set matrimony profile status (for after successful registration)
 */
setMatrimonyProfileStatus(hasProfile: boolean, profileData?: any): void {
  if (hasProfile && profileData) {
    localStorage.setItem('matrimony_profile_completed', 'true');
    localStorage.setItem('matrimony_profile_data', JSON.stringify(profileData));
    
    // For mock tokens, also store mock profile
    const token = this.getToken();
    if (token && token.startsWith('mock_token_')) {
      localStorage.setItem('mock_matrimony_profile', JSON.stringify(profileData));
    }
  } else {
    localStorage.removeItem('matrimony_profile_completed');
    localStorage.removeItem('matrimony_profile_data');
    localStorage.removeItem('mock_matrimony_profile');
  }
  
  console.log('✅ Matrimony profile status updated:', hasProfile);
}

/**
 * Get matrimony profile status from localStorage (fast check)
 */
hasMatrimonyProfile(): boolean {
  return localStorage.getItem('matrimony_profile_completed') === 'true';
}

/**
 * Get stored matrimony profile data
 */
getMatrimonyProfile(): any {
  const profileData = localStorage.getItem('matrimony_profile_data');
  return profileData ? JSON.parse(profileData) : null;
}
















// Replace the existing checkMatrimonyProfile method in AuthService
checkMatrimonyProfile(): Observable<{ exists: boolean; profile?: any }> {
  const token = this.getToken();
  if (!token) {
    console.log('❌ No token available for profile check');
    return of({ exists: false });
  }

  console.log('🔍 Checking matrimony profile status...');

  // Handle mock tokens
  if (token.startsWith('mock_token_')) {
    console.log('🎭 Checking mock matrimony profile status');
    const hasProfile = localStorage.getItem('matrimony_profile_completed') === 'true';
    const profileData = localStorage.getItem('matrimony_profile_data');
    
    console.log(`🎭 Mock profile exists: ${hasProfile}`);
    
    return of({ 
      exists: hasProfile,
      profile: profileData ? JSON.parse(profileData) : null
    });
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  // Try multiple endpoint patterns
  const endpoints = [
    `${this.apiUrl}/api/matrimony/profile/check`,
    `${this.apiUrl}/api/matrimony/profile`,
    `${this.apiUrl}/matrimony/profile/check`,
    `${this.apiUrl}/matrimony/profile`
  ];

  // Try each endpoint until one works
  const tryEndpoint = (index: number): Observable<{ exists: boolean; profile?: any }> => {
    if (index >= endpoints.length) {
      // All endpoints failed, fallback to localStorage
      console.log('❌ All matrimony endpoints failed, using localStorage fallback');
      const hasProfile = localStorage.getItem('matrimony_profile_completed') === 'true';
      const profileData = localStorage.getItem('matrimony_profile_data');
      
      return of({ 
        exists: hasProfile,
        profile: profileData ? JSON.parse(profileData) : null
      });
    }

    const endpoint = endpoints[index];
    console.log(`🔄 Trying endpoint ${index + 1}: ${endpoint}`);

    return this.http.get(endpoint, { headers }).pipe(
      tap((response: any) => {
        console.log(`✅ Endpoint ${endpoint} response:`, response);
      }),
      map((response: any) => {
        // Handle different response formats
        let exists = false;
        let profile = null;

        // Check various response structures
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
          // If we have data but no explicit exists flag, assume profile exists
          exists = true;
          profile = response.data;
        } else if (response?.id) {
          // If response has an ID, assume it's a profile
          exists = true;
          profile = response;
        }

        console.log(`✅ Profile check result - Exists: ${exists}, Endpoint: ${endpoint}`);

        // Update localStorage to match API response
        if (exists) {
          localStorage.setItem('matrimony_profile_completed', 'true');
          if (profile) {
            localStorage.setItem('matrimony_profile_data', JSON.stringify(profile));
          }
        } else {
          localStorage.removeItem('matrimony_profile_completed');
          localStorage.removeItem('matrimony_profile_data');
        }

        return { exists, profile };
      }),
      catchError(error => {
        console.error(`❌ Endpoint ${endpoint} failed:`, error);
        // Try next endpoint
        return tryEndpoint(index + 1);
      })
    );
  };

  return tryEndpoint(0);
}





// Add to AuthService
testMatrimonyEndpoints(): Observable<any> {
  const token = this.getToken();
  if (!token) {
    return throwError(() => new Error('No token available'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  // Test different endpoints to see which ones exist
  const endpoints = [
    `${this.apiUrl}/api/matrimony/profile/check`,
    `${this.apiUrl}/api/matrimony/profile`,
    `${this.apiUrl}/api/matrimony/profiles/1`,
    `${this.apiUrl}/matrimony/profile/check`,
    `${this.apiUrl}/matrimony/profile`,
    `${this.apiUrl}/matrimony/profiles/1`
  ];

  console.log('🧪 Testing matrimony endpoints...');
  
  // Test the first endpoint that works
  return this.http.get(endpoints[0], { headers }).pipe(
    tap(response => console.log('✅ Endpoint working:', endpoints[0], response)),
    catchError(error1 => {
      console.log('❌ Endpoint failed:', endpoints[0]);
      return this.http.get(endpoints[1], { headers }).pipe(
        tap(response => console.log('✅ Endpoint working:', endpoints[1], response)),
        catchError(error2 => {
          console.log('❌ Endpoint failed:', endpoints[1]);
          return this.http.get(endpoints[2], { headers }).pipe(
            tap(response => console.log('✅ Endpoint working:', endpoints[2], response)),
            catchError(error3 => {
              console.log('❌ All endpoints failed');
              return throwError(() => new Error('No working matrimony endpoints found'));
            })
          );
        })
      );
    })
  );
}
















// In AuthService - Fix the changePassword method to use the correct endpoint
changePassword(passwordData: {
  current_password: string;
  password: string;
  password_confirmation: string;
}): Observable<any> {
  const token = this.getToken();
  if (!token) {
    return throwError(() => new Error('No authentication token available'));
  }

  const headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  // Use the correct endpoint from your API
  const url = `${this.apiUrl}/api/auth/change-password`;
  
  console.log('📤 Sending change password request to:', url);
  console.log('🔐 Password data:', { 
    ...passwordData, 
    current_password: '***', 
    password: '***', 
    password_confirmation: '***' 
  });

  return this.http.post(url, passwordData, { headers, observe: 'response' }).pipe(
    tap((response) => {
      console.log('✅ Change password response status:', response.status);
      console.log('✅ Change password response body:', response.body);
    }),
    map((response: any) => {
      const responseBody = response.body || response;
      
      // Handle different response formats
      if (responseBody.success === false) {
        throw new Error(responseBody.message || 'Password change failed');
      }
      
      // Normalize response format
      return {
        success: responseBody.success === undefined ? true : responseBody.success,
        message: responseBody.message || 'Password changed successfully',
        data: responseBody.data || null
      };
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Change password error:', error);
      return this.handlePasswordError(error);
    })
  );
}

// Enhanced password error handler in AuthService
private handlePasswordError(error: HttpErrorResponse): Observable<never> {
  let errorMessage = 'Password operation failed';

  console.error('🔴 Password Error Analysis:', {
    status: error.status,
    statusText: error.statusText,
    error: error.error,
    message: error.message
  });

  if (error.status === 0) {
    errorMessage = 'Network error: Unable to connect to server. Please check your internet connection.';
  } else if (error.status === 401) {
    errorMessage = 'Authentication failed. Please login again.';
  } else if (error.status === 422) {
    // Handle Laravel validation errors
    const validationErrors = error.error?.errors;
    if (validationErrors) {
      // Extract the first error message
      const firstErrorKey = Object.keys(validationErrors)[0];
      const firstError = validationErrors[firstErrorKey];
      
      if (Array.isArray(firstError)) {
        errorMessage = firstError[0];
      } else {
        errorMessage = String(firstError);
      }
      
      // Special handling for current password errors
      if (firstErrorKey === 'current_password') {
        errorMessage = 'The current password you entered is incorrect.';
      }
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else {
      errorMessage = 'Validation failed. Please check your input.';
    }
  } else if (error.status === 404) {
    errorMessage = 'Change password endpoint not found. Please contact support.';
  } else if (error.status >= 500) {
    errorMessage = 'Server error. Please try again later.';
  } else if (error.error?.message) {
    errorMessage = error.error.message;
  }

  console.error('🔴 Final password error message:', errorMessage);
  return throwError(() => new Error(errorMessage));
}



// In AuthService - Remove mock token checks from these methods:

getProfile(): Observable<any> {
  const token = this.getToken();
  if (!token) {
    return throwError(() => new Error('No authentication token available'));
  }

  // ✅ REMOVED MOCK TOKEN HANDLING - Always make real API call

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  const url = `${this.apiUrl}/api/auth/profile`;
  console.log('🔍 Fetching profile from:', url);

  return this.http.get<ProfileResponse>(url, { headers }).pipe(
    tap((response: ProfileResponse) => {
      console.log('✅ Profile fetch response:', response);
    }),
    map((response: ProfileResponse) => {
      return response;
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Profile fetch error:', error);
      return throwError(() => this.handleProfileError(error));
    })
  );
}

// In AuthService - Fix the registerOrUpdateMatrimonyProfile method
registerOrUpdateMatrimonyProfile(profileData: any): Observable<any> {
  const token = this.getToken();
  if (!token) {
    return throwError(() => new Error('No authentication token available'));
  }

  const headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  const url = `${this.apiUrl}/api/matrimony/profile`;
  
  console.log('📝 Starting profile registration/update process...');
  console.log('📤 Sending to:', url);
  console.log('📦 Profile data structure:', JSON.stringify(profileData, null, 2));

  // Transform the data to match exactly what Postman expects
  const transformedData = this.transformProfileDataForAPI(profileData);
  console.log('🔄 Transformed data for API:', JSON.stringify(transformedData, null, 2));

  return this.http.post(url, transformedData, { headers, observe: 'response' }).pipe(
    tap((response) => {
      console.log('✅ Registration response status:', response.status);
      console.log('✅ Registration response body:', response.body);
    }),
    map((response: any) => {
      const responseBody = response.body || response;
      
      return {
        success: responseBody.success === undefined ? true : responseBody.success,
        message: responseBody.message || 'Profile registered successfully',
        data: responseBody.data || null
      };
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Registration error:', error);
      console.error('❌ Error details:', error.error);
      
      if (error.status === 422) {
        const validationErrors = error.error?.errors;
        console.error('🔍 Validation errors:', validationErrors);
        
        let errorMessage = 'Validation failed: ';
        if (validationErrors) {
          Object.keys(validationErrors).forEach(key => {
            if (Array.isArray(validationErrors[key])) {
              errorMessage += `${key}: ${validationErrors[key].join(', ')}; `;
            } else {
              errorMessage += `${key}: ${validationErrors[key]}; `;
            }
          });
        } else {
          errorMessage = error.error?.message || 'Validation failed. Please check all required fields.';
        }
        
        return throwError(() => new Error(errorMessage));
      }
      
      return throwError(() => new Error(error.error?.message || 'Registration failed. Please try again.'));
    })
  );
}

// Helper method to transform form data to match API structure
private transformProfileDataForAPI(formData: any): any {
  // Transform to match exactly the Postman structure
  return {
    age: formData.age,
    height: formData.height,
    weight: formData.weight,
    complexion: formData.complexion,
    physical_status: formData.physicalStatus,
    personal_details: {
      name: formData.name,
      dob: formData.personal_details?.dob || `${formData.birthYear}-${formData.birthMonth.toString().padStart(2, '0')}-${formData.birthDay.toString().padStart(2, '0')}`,
      annual_income: formData.annualIncome?.toString(),
      occupation: formData.occupation,
      profile_created_by: formData.profileCreatedBy,
      hobbies: Array.isArray(formData.hobbies) ? formData.hobbies : 
               (typeof formData.hobbies === 'string' ? 
                formData.hobbies.split(',').map((h: string) => h.trim()).filter(Boolean) : 
                []),
      language: formData.language,
      citizenship: formData.citizenship,
      employment_type: formData.employmentType,
      family_type: formData.familyType,
      marital_status: formData.maritalStatus,
      religion: [formData.religion, formData.caste].filter(Boolean),
      star_details: [
        formData.star || '',
        formData.rashi || '',
        `manglik-${formData.manglik || 'no'}`
      ].filter(Boolean),
      dosh: formData.dosh || 'No'
    },
    family_details: {
      father: formData.fatherOccupation,
      mother: formData.motherOccupation,
      family_class: formData.familyClass,
      family_value: formData.familyValue
    },
    education_details: {
      highest_qualification: formData.highestQualification,
      college: formData.college
    },
    professional_details: {
      job_title: formData.jobTitle,
      company: formData.company
    },
    lifestyle_details: {
      diet: formData.eatingHabit,
      smoking: formData.smokingHabit,
      drinking: formData.drinkingHabit
    },
    location_details: {
      city: formData.city,
      state: formData.state,
      country: formData.country
    },
    partner_preferences: {
      age_range: '25-30', // Default values
      education: 'Graduate',
      location: 'India'
    },
    privacy_settings: {
      show_photos: formData.privacy_show_photos || 'friends',
      show_contact: formData.privacy_show_contact || 'matches_only'
    },
    photos: formData.photos || '' // Base64 string or empty
  };
}

// Add to AuthService
isMockToken(): boolean {
  const token = this.getToken();
  return token ? token.startsWith('mock_token_') : false;
}
// Add to AuthService
// In AuthService - Updated method to fetch multiple profiles
// In AuthService - Fix the profiles method
// In AuthService - Fix the getAllMatrimonyProfiles method
// In AuthService - Fix the getAllMatrimonyProfiles method
// getAllMatrimonyProfiles(): Observable<any> {
//   const token = this.getToken();
  
//   if (!token) {
//     return throwError(() => new Error('No authentication token available'));
//   }

//   const headers = new HttpHeaders({
//     'Accept': 'application/json',
//     'Authorization': `Bearer ${token}`
//   });

//   // FIXED: Remove duplicate /api from the URL
//   const url = `${this.apiUrl}/matrimony/profile/1`;
//   console.log('🔄 Fetching real profile data from:', url);

//   return this.http.get(url, { headers }).pipe(
//     tap((response: any) => {
//       console.log('✅ Real API Response:', response);
//     }),
//     map((response: any) => {
//       // Handle the response structure from your API
//       if (response && response.success && response.data && response.data.profile) {
//         // Return as array for consistency with the interface
//         return [response.data.profile];
//       } else {
//         console.warn('⚠️ No valid profile data in response');
//         return [];
//       }
//     }),
//     catchError(error => {
//       console.error('❌ Error fetching real profile data:', error);
//       // Return empty array instead of demo data
//       return of([]);
//     })
//   );
// }
// Add demo profiles method for testing



testTokenValidity(): Observable<boolean> {
  const token = this.getToken();
  if (!token) {
    return of(false);
  }

  // Instead of calling /api/auth/user (which doesn't exist),
  // just verify the token format and consider it valid
  const isValid = this.verifyToken(token);
  
  if (isValid) {
    console.log('✅ Token is valid (format verification)');
    return of(true);
  } else {
    console.log('❌ Token format is invalid');
    this.clearAuthState();
    return of(false);
  }
}




































  async nativeFacebookLogin(): Promise<any> {
    try {
      console.log('🔐 Starting native Facebook login...');
      
      // Check if Facebook app is installed and available
      const { accessToken } = await FacebookLogin.login({ 
        permissions: ['email', 'public_profile'] 
      });
      
      if (!accessToken) {
        throw new Error('Facebook login failed: No access token received');
      }

      // Get user profile
      const { email, name, id } = await FacebookLogin.getProfile<{ 
        email: string; 
        name: string; 
        id: string; 
      }>({ fields: ['email', 'name', 'picture'] });

      const userData = {
        provider: 'facebook',
        access_token: accessToken.token,
        email: email,
        name: name,
        social_id: id,
        device_type: 'android',
        platform: 'native'
      };

      console.log('✅ Native Facebook login successful:', userData.email);
      return await this.sendSocialLoginToBackend(userData);

    } catch (error: any) {
      console.error('❌ Native Facebook login error:', error);
      
      if (error.message.includes('canceled') || error.message.includes('user canceled')) {
        throw new Error('Facebook login cancelled by user');
      } else if (error.message.includes('NO_PROGRAMMATIC_LOGIN')) {
        throw new Error('Facebook app not installed. Please install Facebook app or use email login.');
      } else {
        throw new Error('Facebook login failed: ' + error.message);
      }
    }
  }

  /**
   * NATIVE GOOGLE LOGIN for Android APK
   */
  async nativeGoogleLogin(): Promise<any> {
    try {
      console.log('🔐 Starting native Google login...');
      
      // Configure Google Auth for Android
      GoogleAuth.initialize({
        clientId: '631607049793-1n500lmmfvvvfmb5l1p5lr3utrdoup5o.apps.googleusercontent.com',
        scopes: ['profile', 'email'],
        grantOfflineAccess: false,
      });

      const user = await GoogleAuth.signIn();
      
      if (!user) {
        throw new Error('Google login failed: No user data received');
      }

      const userData = {
        provider: 'google',
        access_token: user.authentication.accessToken,
        id_token: user.authentication.idToken,
        email: user.email,
        name: user.name,
        social_id: user.id,
        photo_url: user.imageUrl,
        device_type: 'android',
        platform: 'native'
      };

      console.log('✅ Native Google login successful:', userData.email);
      return await this.sendSocialLoginToBackend(userData);

    } catch (error: any) {
      console.error('❌ Native Google login error:', error);
      
      if (error.message.includes('canceled') || error.message.includes('12501')) {
        throw new Error('Google login cancelled by user');
      } else {
        throw new Error('Google login failed: ' + error.message);
      }
    }
  }




















// Add to AuthService class

/**
 * Forgot Password - Send OTP to email
 */
forgotPassword(email: string): Observable<any> {
  const headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  });

  const url = `${this.apiUrl}/api/auth/password/forgot`;
  console.log('📤 Sending forgot password request to:', url);
  console.log('📧 Email:', email);

  const requestBody = { email };

  return this.http.post(url, requestBody, { headers, observe: 'response' }).pipe(
    tap((response) => {
      console.log('✅ Forgot password response status:', response.status);
      console.log('✅ Forgot password response body:', response.body);
    }),
    map((response: any) => {
      const responseBody = response.body || response;
      
      return {
        success: responseBody.success === undefined ? true : responseBody.success,
        message: responseBody.message || 'Verification code sent successfully',
        data: responseBody.data || null
      };
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Forgot password error:', error);
      return this.handleForgotPasswordError(error);
    })
  );
}

/**
 * Verify OTP
 */
verifyOtp(email: string, otp: string): Observable<any> {
  const headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  });

  const url = `${this.apiUrl}/api/auth/password/verify-otp`;
  console.log('📤 Sending verify OTP request to:', url);
  console.log('📧 Email:', email);
  console.log('🔢 OTP:', otp);

  const requestBody = { email, otp };

  return this.http.post(url, requestBody, { headers, observe: 'response' }).pipe(
    tap((response) => {
      console.log('✅ Verify OTP response status:', response.status);
      console.log('✅ Verify OTP response body:', response.body);
    }),
    map((response: any) => {
      const responseBody = response.body || response;
      
      return {
        success: responseBody.success === undefined ? true : responseBody.success,
        message: responseBody.message || 'OTP verified successfully',
        data: responseBody.data || null
      };
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Verify OTP error:', error);
      return this.handleForgotPasswordError(error);
    })
  );
}

/**
 * Reset Password
 */
resetPassword(email: string, otp: string, password: string, password_confirmation: string): Observable<any> {
  const headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  });

  const url = `${this.apiUrl}/api/auth/password/reset`;
  console.log('📤 Sending reset password request to:', url);
  console.log('📧 Email:', email);
  console.log('🔢 OTP:', otp);

  const requestBody = { email, otp, password, password_confirmation };

  return this.http.post(url, requestBody, { headers, observe: 'response' }).pipe(
    tap((response) => {
      console.log('✅ Reset password response status:', response.status);
      console.log('✅ Reset password response body:', response.body);
    }),
    map((response: any) => {
      const responseBody = response.body || response;
      
      return {
        success: responseBody.success === undefined ? true : responseBody.success,
        message: responseBody.message || 'Password reset successfully',
        data: responseBody.data || null
      };
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('❌ Reset password error:', error);
      return this.handleForgotPasswordError(error);
    })
  );
}

/**
 * Handle forgot password related errors
 */
private handleForgotPasswordError(error: HttpErrorResponse): Observable<never> {
  let errorMessage = 'Operation failed';

  if (error.status === 0) {
    errorMessage = 'Network error: Unable to connect to server. Please check your internet connection.';
  } else if (error.status === 401) {
    errorMessage = 'Invalid credentials. Please try again.';
  } else if (error.status === 422) {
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
    } else {
      errorMessage = 'Validation failed. Please check your input.';
    }
  } else if (error.status === 404) {
    errorMessage = 'Endpoint not found. Please contact support.';
  } else if (error.status >= 500) {
    errorMessage = 'Server error. Please try again later.';
  } else if (error.error?.message) {
    errorMessage = error.error.message;
  }

  console.error('🔴 Operation failed:', errorMessage);
  return throwError(() => new Error(errorMessage));
}











/**
 * Get matrimony profile by ID - FIXED VERSION
 */
getMatrimonyProfileById(profileId: string): Observable<any> {
  const token = this.getToken();
  if (!token) {
    return throwError(() => new Error('No authentication token available'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  // Use the correct endpoint format that matches your API
  const url = `${this.apiUrl}/api/matrimony/profile/${profileId}`;
  console.log('🔍 Fetching profile by ID from:', url);

  return this.http.get(url, { headers }).pipe(
    tap((response: any) => {
      console.log('✅ Profile by ID raw response:', response);
    }),
    map((response: any) => {
      // Handle the exact API response structure from your endpoint
      if (response && response.success === true) {
        if (response.data && response.data.profile) {
          console.log('✅ Profile data found:', response.data.profile);
          return response.data.profile;
        } else if (response.data) {
          console.log('✅ Profile data found in data:', response.data);
          return response.data;
        } else {
          console.log('✅ Returning full response:', response);
          return response;
        }
      } else {
        throw new Error(response?.message || 'Profile not found or API returned unsuccessful');
      }
    }),
    catchError(error => {
      console.error('❌ Error fetching profile by ID:', error);
      
      // Provide more specific error messages
      if (error.status === 404) {
        return throwError(() => new Error('Profile not found. Please check the Profile ID.'));
      } else if (error.status === 401) {
        return throwError(() => new Error('Authentication failed. Please login again.'));
      } else if (error.status === 403) {
        return throwError(() => new Error('Access denied. You may not have permission to view this profile.'));
      } else {
        return throwError(() => new Error(error.error?.message || 'Failed to fetch profile. Please try again.'));
      }
    })
  );
}


// Add these methods to your AuthService

/**
 * Get matrimony profile by ID
 */
/**
 * Get matrimony profile by ID
 */


/**
 * Get all matrimony profiles for matching
 */
getAllMatrimonyProfiles(): Observable<any> {
  const token = this.getToken();
  
  if (!token) {
    return throwError(() => new Error('No authentication token available'));
  }

  const headers = new HttpHeaders({
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  // Try multiple endpoints for profile listing
  const endpoints = [
    `${this.apiUrl}/matrimony/profiles`,
    `${this.apiUrl}/matrimony/profile/list`,
    `${this.apiUrl}/api/matrimony/profiles`
  ];

  // Try each endpoint until one works
  const tryEndpoint = (index: number): Observable<any> => {
    if (index >= endpoints.length) {
      return throwError(() => new Error('No working profiles endpoint found'));
    }

    const endpoint = endpoints[index];
    console.log(`🔄 Trying profiles endpoint ${index + 1}: ${endpoint}`);

    return this.http.get(endpoint, { headers }).pipe(
      tap((response: any) => {
        console.log(`✅ Profiles endpoint ${endpoint} response:`, response);
      }),
      map((response: any) => {
        // Handle different response structures
        if (response && response.success) {
          return response.data?.data || response.data || response.profiles || [];
        }
        return [];
      }),
      catchError(error => {
        console.error(`❌ Profiles endpoint ${endpoint} failed:`, error);
        // Try next endpoint
        return tryEndpoint(index + 1);
      })
    );
  };

  return tryEndpoint(0);

}
























/**
 * Enhanced Facebook Login with better error handling
 */
async loginWithFacebook(): Promise<any> {
  try {
    console.log('🔐 Starting Facebook login process...');
    
    // Check platform and use appropriate method
    if (this.platform.is('android') || this.platform.is('ios')) {
      return await this.nativeFacebookLogin();
    } else {
      return await this.webFacebookLogin();
    }
  } catch (error: any) {
    console.error('❌ Facebook login failed:', error);
    
    // Enhanced error mapping
    if (error.message?.includes('canceled') || error.message?.includes('user canceled')) {
      throw new Error('Facebook login cancelled by user');
    } else if (error.message?.includes('NO_PROGRAMMATIC_LOGIN')) {
      throw new Error('Facebook app not installed. Please install Facebook app or use email login.');
    } else if (error.message?.includes('network')) {
      throw new Error('Network error: Please check your internet connection');
    } else if (error.message?.includes('access_denied')) {
      throw new Error('Facebook login was denied');
    } else {
      throw new Error(`Facebook login failed: ${error.message || 'Unknown error'}`);
    }
  }
}

/**
 * Enhanced Web Google Login with proper initialization
 */

/**
 * Enhanced Web Facebook Login
 */
private async webFacebookLogin(): Promise<any> {
  return new Promise(async (resolve, reject) => {
    try {
      console.log('🌐 Starting web Facebook login...');
      
      if (typeof FB === 'undefined') {
        await this.loadFacebookSDK();
        
        // Wait for FB to be initialized
        await new Promise<void>((resolveFB) => {
          const checkFB = () => {
            if (typeof FB !== 'undefined' && FB.init) {
              resolveFB();
            } else {
              setTimeout(checkFB, 100);
            }
          };
          checkFB();
        });
      }

      // Initialize FB
      FB.init({
        // appId: environment.facebookWebAppId,
        cookie: true,
        xfbml: true,
        version: 'v17.0'
      });

      console.log('✅ Facebook SDK initialized');

      // Login with FB
      FB.login((response: any) => {
        if (response.authResponse) {
          console.log('✅ Facebook login successful, fetching profile...');
          
          FB.api('/me', { fields: 'id,name,email,picture.type(large)' }, async (profile: any) => {
            if (profile.error) {
              reject(new Error('Failed to fetch Facebook profile: ' + profile.error.message));
              return;
            }

            const userData = {
              provider: 'facebook',
              access_token: response.authResponse.accessToken,
              email: profile.email,
              name: profile.name,
              social_id: profile.id,
              photo_url: profile.picture?.data?.url,
              device_type: 'web',
              platform: 'web'
            };

            try {
              console.log('📤 Sending Facebook login data to backend...');
              const backendResponse = await this.sendSocialLoginToBackend(userData);
              resolve(backendResponse);
            } catch (backendError) {
              reject(backendError);
            }
          });
        } else {
          if (response.status === 'not_authorized') {
            reject(new Error('Facebook login was not authorized'));
          } else {
            reject(new Error('Facebook login cancelled by user'));
          }
        }
      }, { scope: 'email,public_profile' });

    } catch (error: any) {
      console.error('❌ Web Facebook login error:', error);
      reject(new Error(`Facebook login failed: ${error.message}`));
    }
  });
}

/**
 * Enhanced Social Login Backend Call


















/**
 * FIXED: Enhanced Google Login with proper initialization
 */
// async loginWithGoogle(): Promise<any> {
//   try {
//     console.log('🔐 Starting Google login process...');
    
//     // Always use web login for now to avoid native plugin issues
//     return await this.webGoogleLogin();
    
//   } catch (error: any) {
//     console.error('❌ Google login failed:', error);
    
//     // Enhanced error mapping
//     if (error.message?.includes('canceled') || error.message?.includes('12501') || error.message?.includes('popup_closed')) {
//       throw new Error('Google login cancelled by user');
//     } else if (error.message?.includes('idpiframe_initialization_failed')) {
//       throw new Error('Google login not configured for this domain. Please add http://localhost:8100 to Google Cloud Console authorized origins.');
//     } else if (error.message?.includes('redirect_uri_mismatch')) {
//       throw new Error('Google login configuration error. Please contact support.');
//     } else {
//       throw new Error(`Google login failed: ${error.message || 'Unknown error'}`);
//     }
//   }
// }

// /**
//  * FIXED: Web Google Login with proper error handling
//  */
// private async webGoogleLogin(): Promise<any> {
//   return new Promise(async (resolve, reject) => {
//     try {
//       console.log('🌐 Starting web Google login...');
      
//       // Load Google SDK if not already loaded
//       if (typeof gapi === 'undefined') {
//         await this.loadGoogleSDK();
        
//         // Wait for SDK to load
//         await new Promise<void>((resolveLoad) => {
//           const checkGapi = () => {
//             if (typeof gapi !== 'undefined' && gapi.load) {
//               resolveLoad();
//             } else {
//               setTimeout(checkGapi, 100);
//             }
//           };
//           checkGapi();
//         });
//       }

//       // Load auth2
//       await new Promise<void>((resolveAuth2) => {
//         gapi.load('auth2', () => {
//           console.log('✅ Google auth2 loaded');
//           resolveAuth2();
//         });
//       });

//       // Initialize with the correct client ID
//       const auth2 = await gapi.auth2.init({
//         client_id: environment.googleWebClientId,
//         cookiepolicy: 'single_host_origin',
//         scope: 'profile email'
//       });

//       console.log('✅ Google auth2 initialized');

//       // Sign in
//       const googleUser = await auth2.signIn();
//       const profile = googleUser.getBasicProfile();
//       const authResponse = googleUser.getAuthResponse();

//       console.log('✅ Google sign in successful');

//       const userData = {
//         provider: 'google',
//         access_token: authResponse.access_token,
//         id_token: authResponse.id_token,
//         email: profile.getEmail(),
//         name: profile.getName(),
//         social_id: profile.getId(),
//         photo_url: profile.getImageUrl(),
//         device_type: this.getDeviceType(),
//         platform: 'web'
//       };

//       console.log('📤 Sending Google login data to backend...');
//       const backendResponse = await this.sendSocialLoginToBackend(userData);
//       resolve(backendResponse);

//     } catch (error: any) {
//       console.error('❌ Web Google login error:', error);
      
//       if (error.error === 'popup_closed_by_user') {
//         reject(new Error('Google login cancelled by user'));
//       } else if (error.error === 'idpiframe_initialization_failed') {
//         reject(new Error('Google login not configured for this domain. Please add http://localhost:8100 to authorized JavaScript origins in Google Cloud Console.'));
//       } else if (error.error === 'access_denied') {
//         reject(new Error('Google login was denied'));
//       } else {
//         reject(new Error(`Google login failed: ${error.error || error.message}`));
//       }
//     }
//   });
// }

/**
 * FIXED: Load Google SDK with better error handling
 */


























// In AuthService - Add these methods

/**
 * Enhanced Google Login with proper initialization
 */
async loginWithGoogle(): Promise<any> {
  try {
    console.log('🔐 Starting Google login process...');
    
    // Check platform and use appropriate method
    if (this.platform.is('android') || this.platform.is('ios')) {
      return await this.nativeGoogleLogin();
    } else {
      return await this.webGoogleLogin();
    }
    
  } catch (error: any) {
    console.error('❌ Google login failed:', error);
    
    // Enhanced error mapping
    if (error.message?.includes('canceled') || error.message?.includes('12501') || error.message?.includes('popup_closed')) {
      throw new Error('Google login cancelled by user');
    } else if (error.message?.includes('idpiframe_initialization_failed')) {
      throw new Error('Google login not configured for this domain. Please add http://localhost:8100 to Google Cloud Console authorized origins.');
    } else if (error.message?.includes('redirect_uri_mismatch')) {
      throw new Error('Google login configuration error. Please contact support.');
    } else {
      throw new Error(`Google login failed: ${error.message || 'Unknown error'}`);
    }
  }
}

/**
 * FIXED: Web Google Login with proper error handling
 */
private async webGoogleLogin(): Promise<any> {
  return new Promise(async (resolve, reject) => {
    try {
      console.log('🌐 Starting web Google login...');
      
      // Load Google SDK if not already loaded
      if (typeof gapi === 'undefined') {
        await this.loadGoogleSDK();
        
        // Wait for SDK to load
        await new Promise<void>((resolveLoad) => {
          const checkGapi = () => {
            if (typeof gapi !== 'undefined' && gapi.load) {
              resolveLoad();
            } else {
              setTimeout(checkGapi, 100);
            }
          };
          checkGapi();
        });
      }

      // Load auth2
      await new Promise<void>((resolveAuth2) => {
        gapi.load('auth2', () => {
          console.log('✅ Google auth2 loaded');
          resolveAuth2();
        });
      });

      // Initialize with the correct client ID
      const auth2 = await gapi.auth2.init({
        // client_id: environment.googleWebClientId,
        cookiepolicy: 'single_host_origin',
        scope: 'profile email'
      });

      console.log('✅ Google auth2 initialized');

      // Sign in
      const googleUser = await auth2.signIn();
      const profile = googleUser.getBasicProfile();
      const authResponse = googleUser.getAuthResponse();

      console.log('✅ Google sign in successful');

      const userData = {
        provider: 'google',
        access_token: authResponse.access_token,
        id_token: authResponse.id_token,
        email: profile.getEmail(),
        name: profile.getName(),
        social_id: profile.getId(),
        photo_url: profile.getImageUrl(),
        device_type: this.getDeviceType(),
        platform: 'web'
      };

      console.log('📤 Sending Google login data to backend...');
      const backendResponse = await this.sendSocialLoginToBackend(userData);
      resolve(backendResponse);

    } catch (error: any) {
      console.error('❌ Web Google login error:', error);
      
      if (error.error === 'popup_closed_by_user') {
        reject(new Error('Google login cancelled by user'));
      } else if (error.error === 'idpiframe_initialization_failed') {
        reject(new Error('Google login not configured for this domain. Please add http://localhost:8100 to authorized JavaScript origins in Google Cloud Console.'));
      } else if (error.error === 'access_denied') {
        reject(new Error('Google login was denied'));
      } else {
        reject(new Error(`Google login failed: ${error.error || error.message}`));
      }
    }
  });
}

/**
 * FIXED: Load Google SDK with better error handling
 */
private loadGoogleSDK(): Promise<void> {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (typeof gapi !== 'undefined') {
      resolve();
      return;
    }

    // Check if script is already loading
    if (document.getElementById('google-jssdk')) {
      const checkLoaded = () => {
        if (typeof gapi !== 'undefined') {
          resolve();
        } else {
          setTimeout(checkLoaded, 100);
        }
      };
      checkLoaded();
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-jssdk';
    script.src = 'https://apis.google.com/js/platform.js';
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      console.log('✅ Google SDK loaded successfully');
      resolve();
    };
    
    script.onerror = (error) => {
      console.error('❌ Failed to load Google SDK:', error);
      reject(new Error('Failed to load Google authentication service'));
    };
    
    document.head.appendChild(script);
  });
}

/**
 * Enhanced Social Login Backend Call
 */
private async sendSocialLoginToBackend(userData: any): Promise<any> {
  const backendData = {
    provider: userData.provider,
    access_token: userData.access_token,
    id_token: userData.id_token,
    email: userData.email,
    name: userData.name,
    social_id: userData.social_id,
    photo_url: userData.photo_url,
    device_type: userData.device_type,
    platform: userData.platform
  };

  console.log('📤 Sending social login to backend:', {
    provider: backendData.provider,
    email: backendData.email,
    device_type: backendData.device_type
  });

  try {
    const response = await this.http.post(`${this.apiUrl}/api/auth/social-login`, backendData).toPromise() as any;
    
    console.log('✅ Backend social login response:', response);
    
    if (response.success && response.token) {
      // Save auth data
      this.saveAuthData(response.token, response.user || response.data);
      return response;
    } else {
      throw new Error(response.message || 'Social login failed');
    }
  } catch (error: any) {
    console.error('❌ Backend social login error:', error);
    
    if (error.status === 401) {
      throw new Error('Social login failed: Invalid credentials');
    } else if (error.status === 422) {
      throw new Error('Social login failed: Validation error');
    } else if (error.status === 500) {
      throw new Error('Social login failed: Server error');
    } else {
      throw new Error(error.error?.message || 'Social login failed');
    }
  }
}

/**
 * Get device type
 */
private getDeviceType(): string {
  if (this.platform.is('ios')) return 'ios';
  if (this.platform.is('android')) return 'android';
  if (this.platform.is('mobileweb')) return 'mobileweb';
  return 'web';
}

/**
 * Load Facebook SDK Dynamically
 */
private loadFacebookSDK(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof FB !== 'undefined') {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.id = 'facebook-jssdk';
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Facebook SDK'));
    document.head.appendChild(script);
  });
}
}


