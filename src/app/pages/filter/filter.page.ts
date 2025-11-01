import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FilterDataService } from '../../services/filter-data.service';

import { 
  IonContent, 
  IonHeader,
  IonButton,
  IonIcon, 
  IonFooter, 
  IonSpinner, 
  IonToast,
  AlertController,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonBadge,
  IonChip,
  IonLabel
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  arrowBack, 
  search, 
  caretDown, 
  caretUp, 
  chevronDown,
  banOutline,          
  starOutline,          
  eyeOutline,          
  chatbubbleOutline,
  shareOutline,
  trashOutline,
  person,
  location,
  school,
  business,
  heart,
  calendar
} from 'ionicons/icons';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { firstValueFrom } from 'rxjs';

interface MatrimonyProfile {
  id: number;
  user_id: number;
  age: number;
  height: string;
  weight: string;
  complexion: string;
  physical_status: string;
  personal_details: any;
  family_details: any;
  education_details: any;
  professional_details: any;
  lifestyle_details: any;
  location_details: any;
  partner_preferences: any;
  privacy_settings: any;
  approval_status: string;
  approved_at: string | null;
  profile_expires_at: string | null;
  created_at: string;
  updated_at: string;
  approved_by: string | null;
  rejection_reason: string | null;
  status: string;
}

interface ApiResponse {
  message: string;
  success: boolean;
  data: {
    current_page: number;
    data: MatrimonyProfile[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: any[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
  };
}

interface CitizenshipOption {
  label: string;
  checked: boolean;
}

interface DrinkingHabitOption {
  label: string;
  checked: boolean;
}

@Component({
  selector: 'app-filter',
  templateUrl: './filter.page.html',
  styleUrls: ['./filter.page.scss'],
  standalone: true,
  imports: [
    IonSpinner,
    IonFooter,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonBadge,
    IonChip,
    IonLabel,
    CommonModule,
    FormsModule,
    IonButton,
    IonIcon,
    IonToast,
    IonHeader,
    RouterModule
  ]
})
export class FilterPage implements OnInit {
  activeTab: string = 'criteria';
  isDarkMode: boolean = false;
  
  // Profile ID Search
  profileIdInput: string = '';
  profileByIdData: any = null;
  isProfileLoading: boolean = false;
  profileError: string = '';
  
  // Family details
  familyStatus: string = 'middle';
  selectedFamilyType: string = 'joint';
  selectedFamilyValue: string = 'moderate';
  
  showSuccessToast: boolean = false;
  successMessage: string = '';

  // Accordion states
  basicDetailsOpen: boolean = true;
  professionalDetailsOpen: boolean = false;
  religiousDetailsOpen: boolean = false;
  familyDetailsOpen: boolean = false;
  locationDetailsOpen: boolean = false;
  lifestyleOpen: boolean = false;
  profileTypeOpen: boolean = false;
  recentlyCreatedOpen: boolean = false;

  // API Configuration
  private readonly SEARCH_API_URL = 'https://greenyellow-grouse-707123.hostingersite.com/public/api/search/matrimony';

  // Form fields
  minAge: number = 24;
  maxAge: number = 30;
  maritalStatus: string = 'Never Married';
  profileCreatedBy: string = 'Self';
  language: string = 'Hindi';
  heightValue: number = 66;
  physicalStatus: string = 'Normal';
  annualIncome: number = 70000;
  educationLevel: string = 'MBA';
  employmentType: string = 'Employed';
  selectedCountry: string = 'India';
  eatingHabits: string = 'Vegetarian';
  smokingHabit: string = 'Non-Smoker';
  drinkingHabit: string = 'No';
  profileWithPhoto: boolean = false;
  selectedTimeFilter: string = 'all';
  location: string = 'Mumbai';
  occupationType: string = 'Engineering';
  gender: string = 'Male';

  // Additional properties
  manglikStatus: string = 'dontknow';
  nearbyProfiles: boolean = false;

  // Citizenship options
  citizenshipOptions: CitizenshipOption[] = [
    { label: 'Indian', checked: true },
    { label: 'American', checked: false },
    { label: 'Canadian', checked: false },
    { label: 'British', checked: false },
    { label: 'Australian', checked: false },
    { label: 'Other', checked: false }
  ];

  // Drinking habits options
  drinkingHabits: DrinkingHabitOption[] = [
    { label: 'Never', checked: false },
    { label: 'Socially', checked: false },
    { label: 'Regularly', checked: false },
    { label: 'Doesn\'t Matter', checked: false },
    { label: 'Not Specified', checked: false }
  ];

  // Range percentages for UI
  minAgePercent: number = ((24 - 18) / (100 - 18)) * 100;
  maxAgePercent: number = ((30 - 18) / (100 - 18)) * 100;
  heightPercent: number = ((66 - 48) / (96 - 48)) * 100;
  annualIncomePercent: number = (70000 / 1000000) * 100;

  // Store API data
  apiData: MatrimonyProfile[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  apiResponse: any = null;

  // Pagination
  currentPage: number = 1;
  totalPages: number = 1;
  totalRecords: number = 0;











  
  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private alertController: AlertController,
    private router: Router,
    private filterDataService: FilterDataService
  ) {
    addIcons({
      arrowBack, search, caretDown, caretUp, chevronDown,
      banOutline, starOutline, eyeOutline, chatbubbleOutline,
      shareOutline, trashOutline, person, location, school,
      business, heart, calendar
    });
    
    this.initializeDrinkingHabits();
  }

  ngOnInit() {}

  private initializeDrinkingHabits() {
    this.drinkingHabits.forEach(habit => {
      habit.checked = (habit.label === this.drinkingHabit);
    });
  }

  // FIXED: Prepare request body with proper structure
  private prepareRequestBody() {
    const selectedCitizenship = this.citizenshipOptions.find(opt => opt.checked)?.label || 'Indian';

    const requestBody: any = {
      age_min: this.minAge,
      age_max: this.maxAge,
      marital_status: this.maritalStatus,
      profile_created_by: this.profileCreatedBy,
      language: this.language,
      height: this.convertInchesToFeet(this.heightValue),
      physical_status: this.physicalStatus,
      annual_income: this.annualIncome,
      education: this.educationLevel,
      employment_type: this.employmentType,
      family_status: this.familyStatus,
      family_type: this.selectedFamilyType,
      family_value: this.selectedFamilyValue,
      country: this.selectedCountry,
      citizenship: selectedCitizenship,
      diet: this.eatingHabits,
      smoking: this.smokingHabit,
      drinking: this.drinkingHabit,
      location: this.location,
      occupation: this.occupationType,
      gender: this.gender,
      page: this.currentPage
    };

    if (this.profileWithPhoto) {
      requestBody.photo = this.profileWithPhoto;
    }

    if (this.selectedTimeFilter !== 'all') {
      requestBody.created_at = this.selectedTimeFilter;
    }

    if (this.nearbyProfiles) {
      requestBody.nearby_profiles = this.nearbyProfiles;
    }

    // Clean up undefined/null values
    Object.keys(requestBody).forEach(key => {
      if (requestBody[key] === undefined || requestBody[key] === null) {
        delete requestBody[key];
      }
    });

    console.log('📤 Request Body:', requestBody);
    return requestBody;
  }

  // FIXED: Main search method with proper API handling
  async performSearch() {
    if (!this.authService.isLoggedIn()) {
      this.showErrorAlert('Please login to search profiles');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    
    const token = this.authService.getToken();
    if (!token) {
      this.isLoading = false;
      this.showErrorAlert('Authentication token not found');
      return;
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const requestBody = this.prepareRequestBody();

    console.log('🌐 Making search request...');

    try {
      const response = await firstValueFrom(
        this.http.post<ApiResponse>(this.SEARCH_API_URL, requestBody, { headers })
      );

      this.isLoading = false;
      this.apiResponse = response;
      
      console.log('✅ API Response:', response);
      
      if (response.success && response.data) {
        // Extract profiles from the nested data structure
        const profiles = response.data.data || [];
        this.totalRecords = response.data.total || profiles.length;
        this.apiData = profiles;

        console.log('📊 Profiles found:', profiles.length);
        
        if (profiles.length > 0) {
          // Process and store data
          const processedProfiles = this.filterDataService.processApiResponse(response, requestBody);
          this.filterDataService.setFilteredDataWithScoring(processedProfiles, requestBody, []);
          
          // Show success message
          const highMatches = processedProfiles.filter(p => p.isHighMatch).length;
          this.showSuccess(`🎉 Found ${this.totalRecords} profiles! ${highMatches} high matches.`);
          
          // Auto-redirect to Tab1 when we have matches
          setTimeout(() => {
            this.router.navigate(['/tabs/matrimony']);
            console.log('📍 Redirecting to matrimony tab with', this.totalRecords, 'profiles');
          }, 1500);
          
        } else {
          this.showSuccess('Search completed! No profiles found matching your criteria.');
        }
      } else {
        this.errorMessage = response.message || 'No data found';
        this.showErrorAlert(this.errorMessage);
      }
    } catch (error: any) {
      this.isLoading = false;
      console.error('❌ Search error:', error);
      
      if (error.status === 500) {
        this.errorMessage = 'Server error. Please try again later.';
      } else if (error.status === 401) {
        this.errorMessage = 'Authentication failed. Please login again.';
      } else if (error.error && error.error.message) {
        this.errorMessage = error.error.message;
      } else {
        this.errorMessage = 'Failed to fetch data from API';
      }
      
      this.showErrorAlert(this.errorMessage);
    }
  }

  // FIXED: Apply filters method
  async applyFilters() {
    console.log('🚀 APPLY FILTERS clicked');
    
    // Validate basic requirements
    if (this.minAge > this.maxAge) {
      this.showErrorAlert('Minimum age cannot be greater than maximum age');
      return;
    }

    // Reset to first page for new search
    this.currentPage = 1;
    
    try {
      await this.performSearch();
    } catch (error) {
      console.error('❌ Error in applyFilters:', error);
      this.showErrorAlert('Failed to apply filters. Please try again.');
    }
  }

  // FIXED: Profile ID search
  async searchProfileById() {
    if (!this.profileIdInput.trim()) {
      this.profileError = 'Please enter a profile ID';
      return;
    }

    if (!this.authService.isLoggedIn()) {
      this.profileError = 'Please login to search profiles';
      this.showErrorAlert('Please login to search profiles');
      return;
    }

    this.isProfileLoading = true;
    this.profileError = '';
    this.profileByIdData = null;

    try {
      console.log('🔍 Searching profile by ID:', this.profileIdInput);
      
      const response = await firstValueFrom(
        this.authService.getMatrimonyProfileById(this.profileIdInput)
      );

      this.isProfileLoading = false;
      
      if (response) {
        this.profileByIdData = response;
        console.log('✅ Profile found:', this.profileByIdData);
        
        // Store single profile data
        this.filterDataService.setSingleProfileData(this.profileByIdData, { profileId: this.profileIdInput });
        
        this.showSuccess('Profile loaded successfully!');
        
        // Auto-redirect to Tab1 with single profile
        setTimeout(() => {
          this.router.navigate(['/tabs/matrimony']);
          console.log('📍 Redirecting to matrimony tab with single profile');
        }, 1500);
        
      } else {
        this.profileError = 'Profile not found';
        this.showErrorAlert(this.profileError);
      }
    } catch (error: any) {
      this.isProfileLoading = false;
      this.profileError = error.message || 'Failed to load profile';
      console.error('❌ Profile search error:', error);
      this.showErrorAlert(this.profileError);
    }
  }

  // Clear methods
  clearFilters() {
    console.log('🧹 Clearing all filters...');
    
    // Reset to defaults
    this.minAge = 24;
    this.maxAge = 30;
    this.maritalStatus = 'Never Married';
    this.profileCreatedBy = 'Self';
    this.language = 'Hindi';
    this.heightValue = 66;
    this.physicalStatus = 'Normal';
    this.annualIncome = 70000;
    this.educationLevel = 'MBA';
    this.employmentType = 'Employed';
    this.familyStatus = 'middle';
    this.selectedFamilyType = 'joint';
    this.selectedFamilyValue = 'moderate';
    this.selectedCountry = 'India';
    this.eatingHabits = 'Vegetarian';
    this.smokingHabit = 'Non-Smoker';
    this.drinkingHabit = 'No';
    this.profileWithPhoto = false;
    this.selectedTimeFilter = 'all';
    this.location = 'Mumbai';
    this.occupationType = 'Engineering';
    this.gender = 'Male';
    this.manglikStatus = 'dontknow';
    this.nearbyProfiles = false;
    
    this.citizenshipOptions.forEach(option => {
      option.checked = (option.label === 'Indian');
    });
    
    this.initializeDrinkingHabits();
    this.currentPage = 1;
    this.updateRangePercentages();

    console.log('✅ All filters cleared');
    this.showSuccess('All filters have been cleared!');
  }

  clearProfileSearch() {
    this.profileIdInput = '';
    this.profileByIdData = null;
    this.profileError = '';
  }

  // Helper methods
  private convertInchesToFeet(inches: number): string {
    const feet = Math.floor(inches / 12);
    const remainingInches = inches % 12;
    return `${feet}.${remainingInches}`;
  }

  private updateRangePercentages() {
    this.minAgePercent = ((this.minAge - 18) / (100 - 18)) * 100;
    this.maxAgePercent = ((this.maxAge - 18) / (100 - 18)) * 100;
    this.annualIncomePercent = (this.annualIncome / 1000000) * 100;
    this.heightPercent = ((this.heightValue - 48) / (96 - 48)) * 100;
  }

  private async showErrorAlert(message: string) {
    const alert = await this.alertController.create({
      header: 'Error',
      message: message,
      buttons: ['OK']
    });
    await alert.present();
  }

  private showSuccess(message: string) {
    this.successMessage = message;
    this.showSuccessToast = true;
    setTimeout(() => {
      this.showSuccessToast = false;
    }, 3000);
  }

  // UI methods
  setActiveTab(tab: string) {
    this.activeTab = tab;
  }

  toggleSection(section: string) {
    switch(section) {
      case 'basic': this.basicDetailsOpen = !this.basicDetailsOpen; break;
      case 'professional': this.professionalDetailsOpen = !this.professionalDetailsOpen; break;
      case 'religious': this.religiousDetailsOpen = !this.religiousDetailsOpen; break;
      case 'family': this.familyDetailsOpen = !this.familyDetailsOpen; break;
      case 'location': this.locationDetailsOpen = !this.locationDetailsOpen; break;
      case 'lifestyle': this.lifestyleOpen = !this.lifestyleOpen; break;
      case 'profileType': this.profileTypeOpen = !this.profileTypeOpen; break;
      case 'recentlyCreated': this.recentlyCreatedOpen = !this.recentlyCreatedOpen; break;
    }
  }

  // Range update methods
  updateMinAge(event: any) {
    this.minAge = parseInt(event.target.value);
    this.minAgePercent = ((this.minAge - 18) / (100 - 18)) * 100;
    if (this.minAge > this.maxAge) {
      this.maxAge = this.minAge;
      this.maxAgePercent = ((this.maxAge - 18) / (100 - 18)) * 100;
    }
  }

  updateMaxAge(event: any) {
    this.maxAge = parseInt(event.target.value);
    this.maxAgePercent = ((this.maxAge - 18) / (100 - 18)) * 100;
    if (this.maxAge < this.minAge) {
      this.minAge = this.maxAge;
      this.minAgePercent = ((this.minAge - 18) / (100 - 18)) * 100;
    }
  }

  updateHeight(event: any) {
    this.heightValue = parseInt(event.target.value);
    this.heightPercent = ((this.heightValue - 48) / (96 - 48)) * 100;
  }

  updateAnnualIncome(event: any) {
    this.annualIncome = parseInt(event.target.value);
    this.annualIncomePercent = (this.annualIncome / 1000000) * 100;
  }

  // Setter methods
  setMaritalStatus(status: string) {
    this.maritalStatus = status;
  }

  setPhysicalStatus(status: string) {
    this.physicalStatus = status;
  }

  setEmploymentType(type: string) {
    this.employmentType = type;
  }

  setOccupation(type: string) {
    this.occupationType = type;
  }

  setManglikStatus(status: string) {
    this.manglikStatus = status;
  }

  selectFamilyType(type: string) {
    this.selectedFamilyType = type;
  }

  selectFamilyValue(value: string) {
    this.selectedFamilyValue = value;
  }

  setFamilyStatus(status: string) {
    this.familyStatus = status;
  }

  selectCountry(event: any) {
    this.selectedCountry = event.target.value;
  }

  setEatingHabit(habit: string) {
    this.eatingHabits = habit;
  }

  setSmokingHabit(habit: string) {
    this.smokingHabit = habit;
  }

  setDrinkingHabit(habit: string) {
    this.drinkingHabit = habit;
    this.initializeDrinkingHabits();
  }

  toggleProfileWithPhoto(event: any) {
    this.profileWithPhoto = event.target.checked;
  }

  selectTimeFilter(filter: string) {
    this.selectedTimeFilter = filter;
  }

  // Citizenship methods
  toggleCitizenship(option: CitizenshipOption, event: any) {
    if (event.target.checked) {
      this.citizenshipOptions.forEach(opt => {
        opt.checked = false;
      });
      option.checked = true;
    }
  }

  // Drinking habits methods
  toggleDrinkingHabit(option: DrinkingHabitOption, event: any) {
    this.drinkingHabits.forEach(habit => {
      habit.checked = false;
    });
    option.checked = event.target.checked;
    if (option.checked) {
      this.drinkingHabit = option.label;
    }
  }

  // Height display helper
  getHeightDisplay(): string {
    const feet = Math.floor(this.heightValue / 12);
    const inches = this.heightValue % 12;
    return `${feet}'${inches}"`;
  }

  // Profile display helpers
  getProfileName(): string {
    return this.profileByIdData?.personal_details?.name || 'N/A';
  }

  getProfileAge(): string {
    return this.profileByIdData?.age?.toString() || 'N/A';
  }

  getProfileLocation(): string {
    const location = this.profileByIdData?.location_details;
    if (location) {
      return `${location.city || ''}, ${location.state || ''}, ${location.country || ''}`.replace(/,\s*,/g, ',').replace(/^\s*,\s*|\s*,\s*$/g, '');
    }
    return 'Location not specified';
  }

  getProfileOccupation(): string {
    return this.profileByIdData?.professional_details?.job_title || 
           this.profileByIdData?.professional_details?.occupation ||
           this.profileByIdData?.personal_details?.occupation || 
           'Not specified';
  }

  getProfileEducation(): string {
    const education = this.profileByIdData?.education_details;
    if (education) {
      return `${education.highest_qualification || ''}${education.college ? `, ${education.college}` : ''}`.replace(/^\s*,\s*/, '');
    }
    return 'Education not specified';
  }
}