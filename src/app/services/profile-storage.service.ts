import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProfileStorageService {
  private readonly STORAGE_KEYS = {
    PROFILE_DATA: 'malisetu_profileData',
    PROFILE_IMAGE: 'malisetu_profileImage',
    FORM_VALUES: 'malisetu_profileFormValues',
    PROFILE_META: 'malisetu_profileMeta',
        CURRENT_USER_ID: 'malisetu_currentUserId' // ✅ NEW: Track current user

  };

  private profileDataSubject = new BehaviorSubject<any>(null);
  public profileData$ = this.profileDataSubject.asObservable();

  constructor() {
    this.loadInitialData();
  }

 private loadInitialData(): void {
    const currentUserId = this.getCurrentUserId();
    const authToken = localStorage.getItem('authToken');
    
    // Only load data if we have a valid auth token
    if (authToken && currentUserId) {
      const profileData = this.getProfileData();
      if (profileData && profileData.id === currentUserId) {
        this.profileDataSubject.next(profileData);
      } else {
        // Data doesn't belong to current user, clear it
        this.clearProfileData();
      }
    } else {
      // No auth token, clear profile data
      this.clearProfileData();
    }
  }


   private getCurrentUserId(): string | null {
    const userData = localStorage.getItem('userData');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        return user.id || null;
      } catch {
        return null;
      }
    }
    return null;
  }
 setProfileData(data: any): void {
    if (!data) return;

    const currentUserId = this.getCurrentUserId();
    
    // Only set data if it belongs to the current user
    if (currentUserId && data.id && data.id.toString() !== currentUserId.toString()) {
      console.warn('🚫 Attempting to set profile data for different user, clearing first');
      this.clearProfileData();
    }

    const existing = this.getProfileData() || {};
    const merged = { ...existing, ...data };

    this.setItem(this.STORAGE_KEYS.PROFILE_DATA, merged);
    this.profileDataSubject.next(merged);

    this.setItem(this.STORAGE_KEYS.PROFILE_META, {
      lastUpdated: new Date().toISOString(),
      hasData: true,
      userId: data.id // ✅ Store user ID for verification
    });

    console.log('✅ Profile data set for user:', data.id);
  }


  private setItem(key: string, value: any): void {
    try {
      if (value === null || value === undefined) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (err) {
      console.error('Error saving to localStorage:', err);
    }
  }

  private getItem(key: string): any {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : null;
    } catch (err) {
      console.error('Error reading from localStorage:', err);
      return null;
    }
  }

  private removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (err) {
      console.error('Error removing from localStorage:', err);
    }
  }
  private verifyProfileData(data: any): boolean {
    if (!data) return false;
    
    const currentUserId = this.getCurrentUserId();
    const dataUserId = data.id;
    
    return currentUserId && dataUserId && currentUserId.toString() === dataUserId.toString();
  }
getProfileData(): any {
    const data = this.getItem(this.STORAGE_KEYS.PROFILE_DATA);
    
    if (data && !this.verifyProfileData(data)) {
      console.warn('🚫 Profile data does not belong to current user, clearing');
      this.clearProfileData();
      return null;
    }
    
    return data;
  }

  // ✅ ENHANCED: Clear all profile data
  clearProfileData(): void {
    this.removeItem(this.STORAGE_KEYS.PROFILE_DATA);
    this.removeItem(this.STORAGE_KEYS.PROFILE_IMAGE);
    this.removeItem(this.STORAGE_KEYS.FORM_VALUES);
    this.removeItem(this.STORAGE_KEYS.PROFILE_META);
    this.profileDataSubject.next(null);
    console.log('🧹 Profile data cleared');
  }


  setProfileImage(image: string): void {
    if (!image) {
      this.removeItem(this.STORAGE_KEYS.PROFILE_IMAGE);
      return;
    }
    
    try {
      // Only store small images (under 1MB)
      if (image.length > 1000000) {
        console.warn('Image too large for localStorage');
        this.setItem(this.STORAGE_KEYS.PROFILE_IMAGE, 'too_large');
        return;
      }
      localStorage.setItem(this.STORAGE_KEYS.PROFILE_IMAGE, image);
    } catch (err) {
      console.error('Error saving image to localStorage:', err);
      this.setItem(this.STORAGE_KEYS.PROFILE_IMAGE, 'too_large');
    }
  }

  getProfileImage(): string | null {
    const image = localStorage.getItem(this.STORAGE_KEYS.PROFILE_IMAGE);
    return image === 'too_large' ? null : image;
  }

  setFormValues(values: any): void {
    this.setItem(this.STORAGE_KEYS.FORM_VALUES, values);
  }

  getFormValues(): any {
    return this.getItem(this.STORAGE_KEYS.FORM_VALUES);
  }

 
  getProfileMeta(): any {
    return this.getItem(this.STORAGE_KEYS.PROFILE_META);
  }

  hasCachedProfile(): boolean {
    return !!this.getProfileData();
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('authToken');
  }
}