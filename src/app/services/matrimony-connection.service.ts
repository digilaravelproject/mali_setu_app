// services/matrimony-connection.service.ts (Fixed)
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth.service';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';

export interface Profile {
  id: number;
  user_id: number;
  age: number;
  height: string;
  weight: string;
  complexion: string;
  physical_status: string;
  personal_details: {
    hobbies: string[];
    marital_status: string;
    languages_known: string[];
    name?: string;
    dob?: string;
    annual_income?: string;
    occupation?: string;
    profile_created_by?: string;
    language?: string;
    citizenship?: string;
    employment_type?: string;
    family_type?: string;
    religion?: string[];
    star_details?: string[];
    dosh?: string;
  };
  family_details: {
    father_name?: string;
    mother_name?: string;
    siblings?: number;
    family_type?: string;
    father?: string;
    mother?: string;
    family_class?: string;
    family_value?: string;
  };
  education_details: {
    highest_qualification: string;
    university: string;
    year_of_passing: number;
    college?: string;
  };
  professional_details: {
    occupation: string;
    company_name: string;
    annual_income: string;
    job_title?: string;
    company?: string;
  };
  lifestyle_details: {
    diet: string;
    smoking: string;
    drinking: string;
    interests: string[];
  };
  location_details: {
    city: string;
    state: string;
    country: string;
  };
  partner_preferences: {
    age_range: number[] | string;
    height_range: string[] | string;
    education: string;
    occupation: string;
    location_preference: string;
  };
  privacy_settings: {
    profile_visibility: string;
    contact_visibility: string;
    photo_visibility: string;
    show_photos?: string;
    show_contact?: string;
  };
  approval_status: string;
  status: string;
  created_at: string;
  updated_at: string;
  user?: {
    id: number;
    name: string;
    email: string;
    phone: string;
    user_type: string;
    status: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class MatrimonyConnectionService {
  private apiUrl = 'https://greenyellow-grouse-707123.hostingersite.com/public/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}


 





  // Alternative method using different endpoint
  sendConnectionRequestAlternative(receiverId: number): Observable<any> {
    const url = `${this.apiUrl}/api/matrimony/connection-request`;
    const requestData = {
      receiver_id: receiverId,
      status: 'pending'
    };

    console.log('📤 Sending connection request to alternative endpoint:', url);
    
    return this.http.post(url, requestData, { headers: this.getHeaders() }).pipe(
      map((response: any) => {
        console.log('✅ Connection request response (alternative endpoint):', response);
        return response;
      }),
      catchError(error => {
        console.error('❌ Alternative endpoint also failed:', error);
        return throwError(() => error);
      })
    );
  }





















  // DEBUG: Try different data structures


  private tryPayloadStructures(url: string, payloads: any[], index: number): Observable<any> {
    if (index >= payloads.length) {
      console.error('❌ All payload structures failed');
      return throwError(() => new Error('All connection request attempts failed. Please check the API documentation.'));
    }

    const currentPayload = payloads[index];
    console.log(`🔄 Trying payload structure ${index + 1}:`, currentPayload);

    return this.http.post(url, currentPayload, { 
      headers: this.getHeaders() 
    }).pipe(
      timeout(15000),
      map((response: any) => {
        console.log(`✅ SUCCESS with payload structure ${index + 1}:`, response);
        return response;
      }),
      catchError(error => {
        console.error(`❌ Failed with payload structure ${index + 1}:`, error);
        
        // If we have more payloads to try, try the next one
        if (index < payloads.length - 1) {
          return this.tryPayloadStructures(url, payloads, index + 1);
        }
        
        // All payloads failed, return the last error
        return this.handleConnectionError(error);
      })
    );
  }



  // Rest of your methods remain the same...


// In matrimony-connection.service.ts
checkExistingConnections(): Observable<any> {
  const url = `${this.apiUrl}/matrimony/connection-requests/sent`;
  // If the above endpoint doesn't exist, try these alternatives:
  const alternativeUrls = [
    `${this.apiUrl}/matrimony/connection-requests`,
    `${this.apiUrl}/matrimony/my-connections`,
    `${this.apiUrl}/matrimony/connections`
  ];

  return this.tryMultipleEndpoints(alternativeUrls, 0);
}

private tryMultipleEndpoints(urls: string[], index: number): Observable<any> {
  if (index >= urls.length) {
    return throwError(() => new Error('No connection endpoints available'));
  }

  return this.http.get(urls[index], { headers: this.getHeaders() }).pipe(
    catchError(error => {
      console.log(`❌ Endpoint ${urls[index]} failed, trying next...`);
      return this.tryMultipleEndpoints(urls, index + 1);
    })
  );
}




  // Map API response to Profile interface
  mapApiProfileToInterface(apiProfile: any): Profile {
    console.log('🔍 Mapping API profile:', apiProfile);
    
    return {
      id: apiProfile.id || 0,
      user_id: apiProfile.user_id || 0,
      age: apiProfile.age || 0,
      height: apiProfile.height || '',
      weight: apiProfile.weight || '',
      complexion: apiProfile.complexion || '',
      physical_status: apiProfile.physical_status || '',
      personal_details: {
        hobbies: apiProfile.personal_details?.hobbies || [],
        marital_status: apiProfile.personal_details?.marital_status || '',
        languages_known: apiProfile.personal_details?.languages_known || [],
        name: apiProfile.personal_details?.name || 'Unknown User',
        dob: apiProfile.personal_details?.dob,
        annual_income: apiProfile.personal_details?.annual_income,
        occupation: apiProfile.personal_details?.occupation,
        profile_created_by: apiProfile.personal_details?.profile_created_by,
        language: apiProfile.personal_details?.language,
        citizenship: apiProfile.personal_details?.citizenship,
        employment_type: apiProfile.personal_details?.employment_type,
        family_type: apiProfile.personal_details?.family_type,
        religion: apiProfile.personal_details?.religion || [],
        star_details: apiProfile.personal_details?.star_details || [],
        dosh: apiProfile.personal_details?.dosh
      },
      family_details: {
        father_name: apiProfile.family_details?.father_name || apiProfile.family_details?.father || '',
        mother_name: apiProfile.family_details?.mother_name || apiProfile.family_details?.mother || '',
        siblings: apiProfile.family_details?.siblings || 0,
        family_type: apiProfile.family_details?.family_type || '',
        father: apiProfile.family_details?.father,
        mother: apiProfile.family_details?.mother,
        family_class: apiProfile.family_details?.family_class,
        family_value: apiProfile.family_details?.family_value
      },
      education_details: {
        highest_qualification: apiProfile.education_details?.highest_qualification || '',
        university: apiProfile.education_details?.university || '',
        year_of_passing: apiProfile.education_details?.year_of_passing || 0,
        college: apiProfile.education_details?.college
      },
      professional_details: {
        occupation: apiProfile.professional_details?.occupation || apiProfile.personal_details?.occupation || '',
        company_name: apiProfile.professional_details?.company_name || apiProfile.professional_details?.company || '',
        annual_income: apiProfile.professional_details?.annual_income || apiProfile.personal_details?.annual_income || '',
        job_title: apiProfile.professional_details?.job_title,
        company: apiProfile.professional_details?.company
      },
      lifestyle_details: {
        diet: apiProfile.lifestyle_details?.diet || '',
        smoking: apiProfile.lifestyle_details?.smoking || '',
        drinking: apiProfile.lifestyle_details?.drinking || '',
        interests: apiProfile.lifestyle_details?.interests || []
      },
      location_details: {
        city: apiProfile.location_details?.city || '',
        state: apiProfile.location_details?.state || '',
        country: apiProfile.location_details?.country || ''
      },
      partner_preferences: {
        age_range: apiProfile.partner_preferences?.age_range || [],
        height_range: apiProfile.partner_preferences?.height_range || [],
        education: apiProfile.partner_preferences?.education || '',
        occupation: apiProfile.partner_preferences?.occupation || '',
        location_preference: apiProfile.partner_preferences?.location_preference || ''
      },
      privacy_settings: {
        profile_visibility: apiProfile.privacy_settings?.profile_visibility || 'public',
        contact_visibility: apiProfile.privacy_settings?.contact_visibility || 'friends_only',
        photo_visibility: apiProfile.privacy_settings?.photo_visibility || 'private',
        show_photos: apiProfile.privacy_settings?.show_photos,
        show_contact: apiProfile.privacy_settings?.show_contact
      },
      approval_status: apiProfile.approval_status || 'pending',
      status: apiProfile.status || 'active',
      created_at: apiProfile.created_at || new Date().toISOString(),
      updated_at: apiProfile.updated_at || new Date().toISOString(),
      user: apiProfile.user || {
        id: 0,
        name: apiProfile.personal_details?.name || 'Unknown User',
        email: '',
        phone: '',
        user_type: 'general',
        status: 'active'
      }
    };
  }



















// Enhanced check for existing connections
checkExistingConnection(receiverId: number): Observable<{ exists: boolean; request?: any }> {
  // Since the sent requests endpoint might not exist, we'll use a different approach
  // We'll try to get all connections and filter, but if endpoint fails, return false
  return this.getSentConnectionRequests().pipe(
    map((response: any) => {
      if (response && response.success && Array.isArray(response.data)) {
        const existingRequest = response.data.find((request: any) => 
          (request.receiver_id && request.receiver_id.toString() === receiverId.toString()) || 
          (request.to_user_id && request.to_user_id.toString() === receiverId.toString())
        );
        
        console.log('🔍 Existing request found:', existingRequest);
        return { 
          exists: !!existingRequest, 
          request: existingRequest 
        };
      }
      return { exists: false };
    }),
    catchError(error => {
      console.error('Error checking existing connection:', error);
      return of({ exists: false });
    })
  );
}






























  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  // ✅ WORKING: Send connection request
  sendConnectionRequest(receiverId: number, message: string = 'Hello'): Observable<any> {
    const url = `${this.apiUrl}/matrimony/connection-request`;
    
    console.log('📤 Sending connection request to:', url);
    console.log('🔍 Receiver ID:', receiverId);
    
    const requestData = {
      receiver_id: receiverId.toString(),
      message: message
    };

    console.log('📦 Payload:', requestData);
    
    return this.http.post(url, requestData, { 
      headers: this.getHeaders() 
    }).pipe(
      timeout(15000),
      map((response: any) => {
        console.log('✅ Connection request successful:', response);
        return response;
      }),
      catchError(error => {
        console.error('❌ Connection request failed:', error);
        return this.handleConnectionError(error);
      })
    );
  }

  // ✅ FIXED: Handle 404 gracefully for sent requests

  // Enhanced error handler
  private handleConnectionError(error: any): Observable<never> {
    console.error('🔍 Detailed error analysis:', error);
    
    let userMessage = 'Failed to send connection request';
    
    if (error.status === 400) {
      userMessage = 'Bad request. Please check your input.';
    } else if (error.status === 422) {
      if (error.error && error.error.message === 'Connection request already sent') {
        userMessage = 'Connection request already sent to this profile';
      } else {
        userMessage = 'Validation error occurred.';
      }
    } else if (error.status === 401) {
      userMessage = 'Authentication failed. Please login again.';
    } else if (error.status === 500) {
      userMessage = 'Server error. Please try again later.';
    } else if (error.name === 'TimeoutError') {
      userMessage = 'Request timeout. Please check your connection.';
    } else if (error.status === 0) {
      userMessage = 'Network error. Please check your internet connection.';
    }

    console.log('📤 Final error message:', userMessage);
    return throwError(() => new Error(userMessage));
  }

  // Other existing methods remain the same...
  searchProfiles(filters: any = {}): Observable<any> {
    const url = `${this.apiUrl}/search/matrimony`;
    return this.http.post(url, filters, { headers: this.getHeaders() }).pipe(
      map((response: any) => {
        console.log('✅ Search API Response:', response);
        return response;
      }),
      catchError(error => {
        console.error('❌ Search profiles error:', error);
        return throwError(() => error);
      })
    );
  }

  getNewlyJoinedProfiles(): Observable<any> {
    const filters = { newly_joined: true, limit: 50 };
    return this.searchProfiles(filters);
  }

  getAllMatches(): Observable<any> {
    const filters = { limit: 100 };
    return this.searchProfiles(filters);
  }

  // Map API response to Profile interface
// ✅ FIXED: Handle the correct response structure for sent requests
getSentConnectionRequests(): Observable<any> {
  const url = `${this.apiUrl}/matrimony/connection-requests`;
  
  return this.http.get(url, { headers: this.getHeaders() }).pipe(
    map((response: any) => {
      console.log('✅ Sent connection requests response:', response);
      
      // Extract sent_requests from the response structure
      let sentRequests = [];
      if (response && response.success && response.data) {
        if (Array.isArray(response.data.sent_requests)) {
          sentRequests = response.data.sent_requests;
          console.log('📊 Found sent_requests array:', sentRequests.length);
        } else if (Array.isArray(response.data)) {
          sentRequests = response.data;
          console.log('📊 Found data array:', sentRequests.length);
        }
      }
      
      return {
        success: true,
        data: sentRequests
      };
    }),
    catchError(error => {
      // If endpoint doesn't exist (404), return empty array instead of error
      if (error.status === 404) {
        console.log('ℹ️ Sent requests endpoint not found, returning empty array');
        return of({ success: true, data: [] });
      }
      console.error('❌ Error fetching sent requests:', error);
      return of({ success: false, data: [] });
    })
  );
}
}