import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FilterDataService {
  private filteredProfilesSubject = new BehaviorSubject<any[]>([]);
  public filteredProfiles$ = this.filteredProfilesSubject.asObservable();

  private filterCriteriaSubject = new BehaviorSubject<any>({});
  public filterCriteria$ = this.filterCriteriaSubject.asObservable();

  private hasFilteredDataSubject = new BehaviorSubject<boolean>(false);
  public hasFilteredData$ = this.hasFilteredDataSubject.asObservable();

  private similarityThreshold = 0.6;

  // Process API response
  processApiResponse(apiResponse: any, criteria: any): any[] {
    console.log('🔍 Processing API response:', apiResponse);
    
    if (!apiResponse || !apiResponse.success) {
      console.error('❌ Invalid API response');
      return [];
    }

    let profiles = [];
    
    // Handle nested data structure from your API
    if (apiResponse.data && apiResponse.data.data && Array.isArray(apiResponse.data.data)) {
      profiles = apiResponse.data.data;
      console.log('📊 Found profiles in data.data:', profiles.length);
    } else if (Array.isArray(apiResponse.data)) {
      profiles = apiResponse.data;
      console.log('📊 Found profiles in data:', profiles.length);
    } else {
      console.warn('⚠️ Unexpected API response structure:', apiResponse);
      return [];
    }

    // Apply similarity scoring
    const scoredProfiles = this.applySimilarityScoring(profiles, criteria);
    console.log('✅ Processed profiles with scoring:', scoredProfiles.length);
    return scoredProfiles;
  }

  // Apply similarity scoring
  private applySimilarityScoring(profiles: any[], criteria: any): any[] {
    return profiles.map(profile => {
      const similarityScore = this.calculateProfileSimilarity(profile, criteria);
      const matchCriteria = this.getMatchCriteriaDetails(profile, criteria);
      
      return {
        ...profile,
        similarityScore: similarityScore,
        isHighMatch: similarityScore >= this.similarityThreshold,
        matchCriteria: matchCriteria,
        matchPercentage: Math.round(similarityScore * 100)
      };
    }).sort((a, b) => b.similarityScore - a.similarityScore);
  }

  // Calculate similarity score
  private calculateProfileSimilarity(profile: any, criteria: any): number {
    let matchCount = 0;
    const totalCriteria = 5;

    if (this.matchesAgeCriteria(profile, criteria)) matchCount++;
    if (this.matchesEducationCriteria(profile, criteria)) matchCount++;
    if (this.matchesLocationCriteria(profile, criteria)) matchCount++;
    if (this.matchesProfessionCriteria(profile, criteria)) matchCount++;
    if (this.matchesLifestyleCriteria(profile, criteria)) matchCount++;

    return matchCount / totalCriteria;
  }

  // Individual criteria matching methods
  private matchesAgeCriteria(profile: any, criteria: any): boolean {
    const profileAge = profile.age;
    const minAge = criteria.age_min || 18;
    const maxAge = criteria.age_max || 100;
    return profileAge >= minAge && profileAge <= maxAge;
  }

  private matchesEducationCriteria(profile: any, criteria: any): boolean {
    const profileEducation = profile.education_details?.highest_qualification || '';
    const criteriaEducation = criteria.education || '';
    if (!criteriaEducation) return true;
    return profileEducation.toLowerCase().includes(criteriaEducation.toLowerCase());
  }

  private matchesLocationCriteria(profile: any, criteria: any): boolean {
    const profileLocation = profile.location_details?.city || profile.location_details?.state || '';
    const criteriaLocation = criteria.location || '';
    if (!criteriaLocation) return true;
    return profileLocation.toLowerCase().includes(criteriaLocation.toLowerCase());
  }

  private matchesProfessionCriteria(profile: any, criteria: any): boolean {
    const profileProfession = profile.professional_details?.occupation || profile.personal_details?.occupation || '';
    const criteriaProfession = criteria.occupation || '';
    if (!criteriaProfession) return true;
    return profileProfession.toLowerCase().includes(criteriaProfession.toLowerCase());
  }

  private matchesLifestyleCriteria(profile: any, criteria: any): boolean {
    const profileDiet = profile.lifestyle_details?.diet || '';
    const criteriaDiet = criteria.diet || '';
    
    const profileSmoking = profile.lifestyle_details?.smoking || '';
    const criteriaSmoking = criteria.smoking || '';
    
    return (!criteriaDiet && !criteriaSmoking) ||
           profileDiet.toLowerCase() === criteriaDiet.toLowerCase() ||
           profileSmoking.toLowerCase() === criteriaSmoking.toLowerCase();
  }

  private getMatchCriteriaDetails(profile: any, criteria: any): string[] {
    const matches = [];
    if (this.matchesAgeCriteria(profile, criteria)) matches.push('Age');
    if (this.matchesEducationCriteria(profile, criteria)) matches.push('Education');
    if (this.matchesLocationCriteria(profile, criteria)) matches.push('Location');
    if (this.matchesProfessionCriteria(profile, criteria)) matches.push('Profession');
    if (this.matchesLifestyleCriteria(profile, criteria)) matches.push('Lifestyle');
    return matches;
  }

  // Set filtered data with scoring
  setFilteredDataWithScoring(profiles: any[], criteria: any, originalProfiles: any[] = []) {
    this.filteredProfilesSubject.next(profiles);
    this.filterCriteriaSubject.next(criteria);
    this.hasFilteredDataSubject.next(profiles.length > 0);
    
    localStorage.setItem('last_filter_results', JSON.stringify({
      filteredProfiles: profiles,
      filterCriteria: criteria,
      totalRecords: profiles.length,
      timestamp: new Date().toISOString()
    }));

    console.log('💾 Filter data saved:', profiles.length, 'profiles');
  }

  // Set single profile data
  setSingleProfileData(profile: any, criteria: any) {
    const profiles = [profile].map(p => ({
      ...p,
      similarityScore: 0.9,
      isHighMatch: true,
      matchCriteria: ['Direct ID Match'],
      matchPercentage: 90
    }));
    
    this.setFilteredDataWithScoring(profiles, criteria, []);
    console.log('💾 Single profile data saved:', profile.id);
  }

  // Get filtered data
  getFilteredData() {
    return {
      profiles: this.filteredProfilesSubject.value,
      criteria: this.filterCriteriaSubject.value,
      hasData: this.hasFilteredDataSubject.value
    };
  }

  clearFilterData() {
    this.filteredProfilesSubject.next([]);
    this.filterCriteriaSubject.next({});
    this.hasFilteredDataSubject.next(false);
    localStorage.removeItem('last_filter_results');
    console.log('🧹 Filter data cleared');
  }

  getHighSimilarityProfiles(): any[] {
    return this.filteredProfilesSubject.value.filter(profile => profile.isHighMatch);
  }

  hasHighSimilarityMatches(): boolean {
    return this.getHighSimilarityProfiles().length > 0;
  }

  hasFilteredData(): boolean {
    return this.hasFilteredDataSubject.value;
  }
}