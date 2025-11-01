import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface RegistrationData {
  age: number;
  height: string;
  weight: string;
  complexion: string;
  physical_status: string;
  personal_details: {
    name: string;
    dob: string;
    annual_income: string;
    occupation: string;
    profile_created_by: string;
    hobbies: string[];
    language: string;
    citizenship: string;
    employment_type: string;
    family_type: string;
    marital_status: string;
    religion: string[];
    star_details: string[];
    dosh: string;
  };
  family_details: {
    father: string;
    mother: string;
    family_class: string;
    family_value: string;
  };
  education_details: {
    highest_qualification: string;
    college: string;
  };
  professional_details: {
    job_title: string;
    company: string;
  };
  lifestyle_details: {
    diet: string;
    smoking: string;
    drinking: string;
  };
  location_details: {
    city: string;
    state: string;
    country: string;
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

@Injectable({
  providedIn: 'root'
})
export class MatrimonyRegisterService {
  private apiUrl = `${environment.apiUrl}/api/matrimony/profile`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /**
   * Main method to register with photos - matches Postman structure
   */
  registerWithPhotos(registrationData: RegistrationData, photos: File[]): Observable<any> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    // Create FormData exactly like Postman
    const formData = new FormData();

    // Append ALL data as individual fields (not nested objects)
    this.appendRegistrationDataToFormData(formData, registrationData);

    // Append photos - this is crucial for the backend
    photos.forEach((photo, index) => {
      formData.append('photos[]', photo, photo.name || `photo_${index}.jpg`);
    });

    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
      // Don't set Content-Type - let browser set it with boundary
    });

    console.log('📤 Sending FormData to API (Postman style):', this.apiUrl);
    console.log('📦 FormData contents:');
    
    // Log all form data entries for debugging
    for (let pair of (formData as any).entries()) {
      if (pair[0] === 'photos[]') {
        console.log(`   ${pair[0]}: [File - ${pair[1].name}, ${pair[1].size} bytes]`);
      } else {
        console.log(`   ${pair[0]}:`, pair[1]);
      }
    }

    return this.http.post(this.apiUrl, formData, { headers }).pipe(
      tap((response: any) => {
        console.log('✅ Registration response:', response);
      }),
      map((response: any) => {
        return {
          success: response.success === undefined ? true : response.success,
          message: response.message || 'Profile registered successfully',
          data: response.data || null
        };
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Registration error:', error);
        return this.handleRegistrationError(error);
      })
    );
  }

  /**
   * Append all registration data as individual form fields
   * This matches how Postman sends form-data
   */
  private appendRegistrationDataToFormData(formData: FormData, data: RegistrationData): void {
    // Basic fields
    formData.append('age', data.age.toString());
    formData.append('height', data.height);
    formData.append('weight', data.weight);
    formData.append('complexion', data.complexion);
    formData.append('physical_status', data.physical_status);

    // Personal details - flatten the object
    formData.append('personal_details[name]', data.personal_details.name);
    formData.append('personal_details[dob]', data.personal_details.dob);
    formData.append('personal_details[annual_income]', data.personal_details.annual_income);
    formData.append('personal_details[occupation]', data.personal_details.occupation);
    formData.append('personal_details[profile_created_by]', data.personal_details.profile_created_by);
    formData.append('personal_details[language]', data.personal_details.language);
    formData.append('personal_details[citizenship]', data.personal_details.citizenship);
    formData.append('personal_details[employment_type]', data.personal_details.employment_type);
    formData.append('personal_details[family_type]', data.personal_details.family_type);
    formData.append('personal_details[marital_status]', data.personal_details.marital_status);
    formData.append('personal_details[dosh]', data.personal_details.dosh);

    // Arrays in personal_details
    data.personal_details.hobbies.forEach((hobby, index) => {
      formData.append(`personal_details[hobbies][${index}]`, hobby);
    });

    data.personal_details.religion.forEach((religion, index) => {
      formData.append(`personal_details[religion][${index}]`, religion);
    });

    data.personal_details.star_details.forEach((star, index) => {
      formData.append(`personal_details[star_details][${index}]`, star);
    });

    // Family details
    formData.append('family_details[father]', data.family_details.father);
    formData.append('family_details[mother]', data.family_details.mother);
    formData.append('family_details[family_class]', data.family_details.family_class);
    formData.append('family_details[family_value]', data.family_details.family_value);

    // Education details
    formData.append('education_details[highest_qualification]', data.education_details.highest_qualification);
    formData.append('education_details[college]', data.education_details.college);

    // Professional details
    formData.append('professional_details[job_title]', data.professional_details.job_title);
    formData.append('professional_details[company]', data.professional_details.company);

    // Lifestyle details
    formData.append('lifestyle_details[diet]', data.lifestyle_details.diet);
    formData.append('lifestyle_details[smoking]', data.lifestyle_details.smoking);
    formData.append('lifestyle_details[drinking]', data.lifestyle_details.drinking);

    // Location details
    formData.append('location_details[city]', data.location_details.city);
    formData.append('location_details[state]', data.location_details.state);
    formData.append('location_details[country]', data.location_details.country);

    // Partner preferences
    formData.append('partner_preferences[age_range]', data.partner_preferences.age_range);
    formData.append('partner_preferences[education]', data.partner_preferences.education);
    formData.append('partner_preferences[location]', data.partner_preferences.location);

    // Privacy settings
    formData.append('privacy_settings[show_photos]', data.privacy_settings.show_photos);
    formData.append('privacy_settings[show_contact]', data.privacy_settings.show_contact);
  }

  /**
   * Alternative: Send as JSON with photos as base64 (if backend supports it)
   */
  registerWithBase64Photos(registrationData: RegistrationData, base64Photos: string[]): Observable<any> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    // Add base64 photos to registration data
    const dataWithPhotos = {
      ...registrationData,
      photos: base64Photos
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    console.log('📤 Sending JSON with base64 photos:', this.apiUrl);

    return this.http.post(this.apiUrl, dataWithPhotos, { headers }).pipe(
      tap((response: any) => {
        console.log('✅ Registration response:', response);
      }),
      map((response: any) => {
        return {
          success: response.success === undefined ? true : response.success,
          message: response.message || 'Profile registered successfully',
          data: response.data || null
        };
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Registration error:', error);
        return this.handleRegistrationError(error);
      })
    );
  }

  /**
   * Handle registration errors
   */
  private handleRegistrationError(error: HttpErrorResponse): Observable<never> {
    console.error('🔍 Full error details:', error);
    
    let errorMessage = 'Registration failed';

    if (error.status === 422) {
      const validationErrors = error.error?.errors;
      if (validationErrors) {
        errorMessage = 'Validation failed:\n';
        Object.keys(validationErrors).forEach(key => {
          if (Array.isArray(validationErrors[key])) {
            errorMessage += `• ${this.getFieldDisplayName(key)}: ${validationErrors[key].join(', ')}\n`;
          } else {
            errorMessage += `• ${this.getFieldDisplayName(key)}: ${validationErrors[key]}\n`;
          }
        });
      } else {
        errorMessage = error.error?.message || 'Validation failed. Please check all required fields.';
      }
    } else if (error.status === 401) {
      errorMessage = 'Session expired. Please login again.';
    } else if (error.status === 409) {
      errorMessage = 'User already has a matrimony profile.';
    } else if (error.status === 500) {
      errorMessage = 'Server error. Please try again later.';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    console.error('🔴 Registration failed:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  /**
   * Convert field names to display names for better error messages
   */
  private getFieldDisplayName(fieldName: string): string {
    const fieldMap: { [key: string]: string } = {
      'age': 'Age',
      'height': 'Height',
      'weight': 'Weight',
      'complexion': 'Complexion',
      'physical_status': 'Physical Status',
      'personal_details.name': 'Full Name',
      'personal_details.dob': 'Date of Birth',
      'personal_details.annual_income': 'Annual Income',
      'personal_details.occupation': 'Occupation',
      'personal_details.profile_created_by': 'Profile Created By',
      'personal_details.hobbies': 'Hobbies',
      'personal_details.language': 'Language',
      'personal_details.citizenship': 'Citizenship',
      'personal_details.employment_type': 'Employment Type',
      'personal_details.family_type': 'Family Type',
      'personal_details.marital_status': 'Marital Status',
      'personal_details.religion': 'Religion',
      'personal_details.star_details': 'Star Details',
      'personal_details.dosh': 'Dosh',
      'family_details.father': "Father's Occupation",
      'family_details.mother': "Mother's Occupation",
      'family_details.family_class': 'Family Class',
      'family_details.family_value': 'Family Values',
      'education_details.highest_qualification': 'Highest Qualification',
      'education_details.college': 'College',
      'professional_details.job_title': 'Job Title',
      'professional_details.company': 'Company',
      'lifestyle_details.diet': 'Eating Habit',
      'lifestyle_details.smoking': 'Smoking Habit',
      'lifestyle_details.drinking': 'Drinking Habit',
      'location_details.city': 'City',
      'location_details.state': 'State',
      'location_details.country': 'Country',
      'partner_preferences.age_range': 'Partner Age Range',
      'partner_preferences.education': 'Partner Education',
      'partner_preferences.location': 'Partner Location',
      'privacy_settings.show_photos': 'Photo Privacy',
      'privacy_settings.show_contact': 'Contact Privacy',
      'photos': 'Profile Photos',
      'photos[]': 'Profile Photos'
    };

    return fieldMap[fieldName] || fieldName;
  }

  /**
   * Convert base64 to File object
   */
  base64ToFile(base64String: string, filename: string): File {
    try {
      // Remove the data URL prefix if present
      const base64WithoutPrefix = base64String.split(',')[1] || base64String;
      
      // Convert base64 to binary
      const binaryString = atob(base64WithoutPrefix);
      const bytes = new Uint8Array(binaryString.length);
      
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      // Determine MIME type
      let mimeType = 'image/jpeg';
      if (base64String.startsWith('data:image/png')) {
        mimeType = 'image/png';
      } else if (base64String.startsWith('data:image/jpeg') || base64String.startsWith('data:image/jpg')) {
        mimeType = 'image/jpeg';
      }
      
      // Create blob and file
      const blob = new Blob([bytes], { type: mimeType });
      return new File([blob], filename, { type: mimeType });
    } catch (error) {
      console.error('Error converting base64 to file:', error);
      throw new Error('Failed to process image');
    }
  }

  /**
   * Check if user already has a profile
   */
  checkExistingProfile(): Observable<any> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('No authentication token available'));
    }

    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    return this.http.get(`${environment.apiUrl}/api/matrimony/profile/check`, { headers }).pipe(
      catchError((error: HttpErrorResponse) => {
        // If 404, no profile exists (which is good)
        if (error.status === 404) {
          return throwError(() => new Error('No existing profile found'));
        }
        return throwError(() => new Error('Error checking profile: ' + error.message));
      })
    );
  }
}