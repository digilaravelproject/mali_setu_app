import { Component, ViewChild, ElementRef, OnInit, Inject, PLATFORM_ID, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

import { 
  IonContent, 
  IonIcon, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonButtons, 
  IonButton,
  AlertController 
} from '@ionic/angular/standalone';
import { chevronBack, eye, eyeOff, checkmarkCircle } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    IonContent,
    IonIcon,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    RouterModule
  ]
})
export class RegisterPage implements OnInit, OnDestroy {
  @ViewChild('casteInput') casteInput!: ElementRef;
    showSuccessPopup = false;

  registerForm: FormGroup;
  showPassword = false;
  showConfirmPassword = false;
  casteFileName: string = '';
  isDarkMode = false;
  isLoading = false;
  private darkModeListener: any;

  // User Types array
  userTypes: string[] = [
    'general',
    'individual',
    'business',
    'matrimony',
    'volunteer'
  ];

  // Enhanced states array with more states and cities
  states: any[] = [
    {
      name: 'Andhra Pradesh',
      districts: [
        { name: 'Anantapur', cities: ['Anantapur', 'Guntakal', 'Hindupur', 'Dharmavaram', 'Kadiri'] },
        { name: 'Chittoor', cities: ['Chittoor', 'Tirupati', 'Madanapalle', 'Palamaner', 'Punganur'] },
        { name: 'East Godavari', cities: ['Kakinada', 'Rajahmundry', 'Amalapuram', 'Peddapuram', 'Tuni'] },
        { name: 'Guntur', cities: ['Guntur', 'Tenali', 'Narasaraopet', 'Chilakaluripet', 'Mangalagiri'] },
        { name: 'Krishna', cities: ['Vijayawada', 'Machilipatnam', 'Gudivada', 'Nuzvid', 'Jaggayyapeta'] },
        { name: 'Kurnool', cities: ['Kurnool', 'Nandyal', 'Adoni', 'Yemmiganur', 'Dhone'] },
        { name: 'Prakasam', cities: ['Ongole', 'Markapur', 'Kandukur', 'Chirala', 'Giddalur'] },
        { name: 'Sri Potti Sriramulu Nellore', cities: ['Nellore', 'Kavali', 'Gudur', 'Kovur', 'Atmakur'] },
        { name: 'Srikakulam', cities: ['Srikakulam', 'Amadalavalasa', 'Ichchapuram', 'Palasa', 'Tekkali'] },
        { name: 'Visakhapatnam', cities: ['Visakhapatnam', 'Anakapalle', 'Bheemunipatnam', 'Paderu', 'Narsipatnam'] },
        { name: 'Vizianagaram', cities: ['Vizianagaram', 'Parvathipuram', 'Bobbili', 'Salur', 'Gajapathinagaram'] },
        { name: 'West Godavari', cities: ['Eluru', 'Bhimavaram', 'Tadepalligudem', 'Tanuku', 'Nidadavole'] },
        { name: 'YSR Kadapa', cities: ['Kadapa', 'Proddatur', 'Rayachoti', 'Pulivendula', 'Jammalamadugu'] }
      ]
    },
    {
      name: 'Maharashtra',
      districts: [
        { name: 'Mumbai City', cities: ['Colaba', 'Fort', 'Dadar', 'Bandra', 'Andheri'] },
        { name: 'Mumbai Suburban', cities: ['Borivali', 'Chembur', 'Kurla', 'Malad'] },
        { name: 'Pune', cities: ['Pune', 'Pimpri-Chinchwad', 'Bhor', 'Baramati'] },
        { name: 'Nagpur', cities: ['Nagpur', 'Hingna', 'Katol'] },
        { name: 'Thane', cities: ['Thane', 'Kalyan', 'Navi Mumbai', 'Bhiwandi'] },
        { name: 'Nashik', cities: ['Nashik', 'Malegaon', 'Niphad'] },
        { name: 'Aurangabad', cities: ['Aurangabad', 'Paithan', 'Kannad'] },
        { name: 'Solapur', cities: ['Solapur', 'Pandharpur', 'Barshi'] },
        { name: 'Amravati', cities: ['Amravati', 'Achalpur', 'Daryapur'] },
        { name: 'Akola', cities: ['Akola', 'Murtizapur', 'Telhara'] },
        { name: 'Washim', cities: ['Washim', 'Mangrulpir'] },
        { name: 'Buldhana', cities: ['Buldhana', 'Malkapur', 'Khamgaon'] },
        { name: 'Yavatmal', cities: ['Yavatmal', 'Darwha', 'Pusad'] },
        { name: 'Wardha', cities: ['Wardha', 'Deoli', 'Seloo'] },
        { name: 'Gondia', cities: ['Gondia', 'Arjuni Morgaon'] },
        { name: 'Chandrapur', cities: ['Chandrapur', 'Ballarpur', 'Warora'] },
        { name: 'Bhandara', cities: ['Bhandara', 'Tumsar', 'Pauni'] },
        { name: 'Raigad', cities: ['Alibag', 'Panvel', 'Mahad'] },
        { name: 'Ratnagiri', cities: ['Ratnagiri', 'Chiplun', 'Lanja'] },
        { name: 'Sindhudurg', cities: ['Kudal', 'Malvan', 'Sawantwadi'] },
        { name: 'Kolhapur', cities: ['Kolhapur', 'Ichalkaranji', 'Radhanagari'] },
        { name: 'Sangli', cities: ['Sangli', 'Miraj', 'Palus'] },
        { name: 'Satara', cities: ['Satara', 'Wai', 'Koregaon'] },
        { name: 'Jalgaon', cities: ['Jalgaon', 'Bhusawal', 'Amalner'] },
        { name: 'Dhule', cities: ['Dhule', 'Shindkheda', 'Sakri'] },
        { name: 'Nandurbar', cities: ['Nandurbar', 'Shahada', 'Taloda'] },
        { name: 'Ahmednagar', cities: ['Ahmednagar', 'Shrirampur', 'Sangamner'] },
        { name: 'Beed', cities: ['Beed', 'Kaij', 'Georai'] },
        { name: 'Latur', cities: ['Latur', 'Ausa', 'Nilanga'] },
        { name: 'Osmanabad', cities: ['Osmanabad', 'Tuljapur', 'Umarga'] },
        { name: 'Parbhani', cities: ['Parbhani', 'Selu', 'Jintur'] },
        { name: 'Hingoli', cities: ['Hingoli', 'Aundha'] },
        { name: 'Gadchiroli', cities: ['Gadchiroli', 'Chamorshi'] }
      ]
    },
    {
      name: 'Delhi (NCT)',
      districts: [
        { name: 'New Delhi', cities: ['Connaught Place', 'Chanakyapuri'] },
        { name: 'North Delhi', cities: ['Civil Lines', 'Model Town'] },
        { name: 'South Delhi', cities: ['Hauz Khas', 'Saket'] },
        { name: 'East Delhi', cities: ['Preet Vihar', 'Mayur Vihar'] },
        { name: 'West Delhi', cities: ['Rajouri Garden', 'Janakpuri'] },
        { name: 'Central Delhi', cities: ['Daryaganj', 'Karol Bagh'] },
        { name: 'North East Delhi', cities: ['Seelampur', 'Shahdara'] },
        { name: 'South West Delhi', cities: ['Dwarka', 'Najafgarh'] },
        { name: 'North West Delhi', cities: ['Rohini', 'Pitampura'] }
      ]
    },
    {
      name: 'Karnataka',
      districts: [
        { name: 'Bangalore Urban', cities: ['Bangalore', 'Yelahanka', 'Kengeri'] },
        { name: 'Bangalore Rural', cities: ['Devanahalli', 'Doddaballapur'] },
        { name: 'Mysore', cities: ['Mysore', 'Nanjangud'] },
        { name: 'Belgaum', cities: ['Belgaum', 'Bailhongal', 'Athani'] },
        { name: 'Mangalore', cities: ['Mangalore', 'Ullal', 'Moodabidri'] },
        { name: 'Hubli-Dharwad', cities: ['Hubli', 'Dharwad', 'Navalgund'] }
      ]
    },
    {
      name: 'Tamil Nadu',
      districts: [
        { name: 'Chennai', cities: ['Chennai', 'Tambaram'] },
        { name: 'Coimbatore', cities: ['Coimbatore', 'Pollachi'] },
        { name: 'Madurai', cities: ['Madurai', 'Melur', 'Thirumangalam'] },
        { name: 'Trichy', cities: ['Trichy', 'Srirangam', 'Thuraiyur'] }
      ]
    },
    {
      name: 'Kerala',
      districts: [
        { name: 'Thiruvananthapuram', cities: ['Thiruvananthapuram', 'Neyyattinkara', 'Attingal'] },
        { name: 'Kochi', cities: ['Kochi', 'Aluva', 'Kalamassery'] },
        { name: 'Kozhikode', cities: ['Kozhikode', 'Vadakara', 'Ramanattukara'] }
      ]
    },
    {
      name: 'Gujarat',
      districts: [
        { name: 'Ahmedabad', cities: ['Ahmedabad', 'Gandhinagar', 'Sanand'] },
        { name: 'Surat', cities: ['Surat', 'Udhna', 'Kadodara'] },
        { name: 'Vadodara', cities: ['Vadodara', 'Ankleshwar', 'Bharuch'] }
      ]
    },
    {
      name: 'Rajasthan',
      districts: [
        { name: 'Jaipur', cities: ['Jaipur', 'Sikar', 'Tonk'] },
        { name: 'Jodhpur', cities: ['Jodhpur', 'Pali', 'Bilara'] },
        { name: 'Udaipur', cities: ['Udaipur', 'Rajsamand', 'Nathdwara'] }
      ]
    },
    {
      name: 'Uttar Pradesh',
      districts: [
        { name: 'Lucknow', cities: ['Lucknow', 'Barabanki', 'Malihabad'] },
        { name: 'Kanpur', cities: ['Kanpur', 'Unnao', 'Bithoor'] },
        { name: 'Varanasi', cities: ['Varanasi', 'Mirzapur', 'Chandauli'] }
      ]
    },
    {
      name: 'West Bengal',
      districts: [
        { name: 'Kolkata', cities: ['Kolkata', 'Howrah', 'Barrackpore'] },
        { name: 'Darjeeling', cities: ['Darjeeling', 'Siliguri', 'Kurseong'] },
        { name: 'Durgapur', cities: ['Durgapur', 'Asansol', 'Raniganj'] }
      ]
    }
  ];

  districts: string[] = [];
  cities: string[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private http: HttpClient,
    private authService: AuthService,
    private router: Router,
    private alertController: AlertController,
    @Inject(PLATFORM_ID) private platformId: any
  ) {
    this.registerForm = this.formBuilder.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      age: ['', [Validators.required, Validators.min(18), Validators.max(100)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      occupation: [''],
      reffral_code: [''],
      address: [''],
      nearby_location: [''],
      pincode: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],
      road_number: [''],
      state: ['', Validators.required],
      city: ['', Validators.required],
      sector: [''],
      district: ['', Validators.required],
      destination: [''],
      user_type: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      password_confirmation: ['', Validators.required],
      term_condition: [false, Validators.requiredTrue]
    }, {
      validators: this.passwordMatchValidator
    });
    
    addIcons({chevronBack,checkmarkCircle,eye,eyeOff});
  }

  ngOnInit(): void {
    this.checkDarkMode();
    // Initialize dropdowns with proper disabled states
    this.updateDropdownStates();
  }
  
  ngOnDestroy(): void {
    if (this.darkModeListener && isPlatformBrowser(this.platformId)) {
      window.matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', this.darkModeListener);
    }
  }

  // Enhanced dropdown methods with proper validation
  onStateChange() {
    const selectedState = this.states.find(state => state.name === this.registerForm.get('state')?.value);
    this.districts = selectedState ? selectedState.districts.map((d: any) => d.name) : [];
    this.cities = [];
    
    // Reset dependent fields
    this.registerForm.patchValue({
      district: '',
      city: ''
    });
    
    // Update dropdown states
    this.updateDropdownStates();
  }

  onDistrictChange() {
    const selectedState = this.states.find(state => state.name === this.registerForm.get('state')?.value);
    const selectedDistrict = selectedState?.districts.find((d: any) => d.name === this.registerForm.get('district')?.value);
    this.cities = selectedDistrict ? selectedDistrict.cities : [];
    
    // Reset city field
    this.registerForm.patchValue({ city: '' });
    
    // Update dropdown states
    this.updateDropdownStates();
  }

  // Method to update dropdown disabled states
  updateDropdownStates() {
    const stateControl = this.registerForm.get('state');
    const districtControl = this.registerForm.get('district');
    const cityControl = this.registerForm.get('city');
    
    // Enable/disable district based on state selection
    if (stateControl?.value && this.districts.length > 0) {
      districtControl?.enable();
    } else {
      districtControl?.disable();
      districtControl?.setValue('');
    }
    
    // Enable/disable city based on district selection
    if (districtControl?.value && this.cities.length > 0) {
      cityControl?.enable();
    } else {
      cityControl?.disable();
      cityControl?.setValue('');
    }
  }

  checkDarkMode() {
    if (isPlatformBrowser(this.platformId)) {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
      this.isDarkMode = prefersDark.matches;
      this.updateDarkModeClass();
      
      this.darkModeListener = (mediaQuery: MediaQueryListEvent) => {
        this.isDarkMode = mediaQuery.matches;
        this.updateDarkModeClass();
      };
      
      prefersDark.addEventListener('change', this.darkModeListener);
    }
  }

  updateDarkModeClass() {
    if (isPlatformBrowser(this.platformId)) {
      if (this.isDarkMode) {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }
    }
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('password_confirmation');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
    } else {
      confirmPassword?.setErrors(null);
    }
    return null;
  }



 async onSubmit() {
    if (this.registerForm.valid) {
      this.isLoading = true;
      const formData = new FormData();
      
      Object.keys(this.registerForm.value).forEach(key => {
        if (key !== 'caste') {
          const value = this.registerForm.value[key];
          if (value !== null && value !== undefined && value !== '') {
            formData.append(key, value.toString());
          }
        }
      });
      
      if (this.registerForm.value.caste) {
        formData.append('caste', this.registerForm.value.caste);
      }
      
      const apiUrl = 'https://greenyellow-grouse-707123.hostingersite.com/public/api/auth/register';
      
      try {
        const response: any = await this.http.post(apiUrl, formData).toPromise();
        this.isLoading = false;
        
        if (response.token || (response.data && response.data.token)) {
          const token = response.token || response.data.token;
          localStorage.setItem('authToken', token);
          
          // Save user data
          const userData = {
            id: response.user?.id || response.data?.user?.id,
            name: response.user?.name || response.data?.user?.name || this.registerForm.value.name,
            email: response.user?.email || response.data?.user?.email || this.registerForm.value.email,
            user_type: response.user?.user_type || response.data?.user?.user_type || this.registerForm.value.user_type,
          };
          
          localStorage.setItem('userData', JSON.stringify(userData));
          localStorage.setItem('registrationData', JSON.stringify({
            user_type: this.registerForm.value.user_type,
            timestamp: new Date().toISOString()
          }));
          
          console.log('✅ Saved user data with type:', userData.user_type);
          
          // Show success popup instead of alert
          this.showSuccessPopup = true;
          
          // Navigate to login after 2 seconds
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
          
        } else {
          // Fallback: Show success popup even if no token
          localStorage.setItem('registrationData', JSON.stringify({
            user_type: this.registerForm.value.user_type,
            timestamp: new Date().toISOString()
          }));
          
          // Show success popup
          this.showSuccessPopup = true;
          
          // Navigate to login after 2 seconds
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        }
      } catch (error: any) {
        this.isLoading = false;
        let errorMessage = 'Registration failed. Please try again.';
        
        if (error.status === 422) {
          if (error.error && error.error.errors) {
            const validationErrors = error.error.errors;
            errorMessage = 'Please correct the following errors:\n';
            
            for (const field in validationErrors) {
              if (validationErrors.hasOwnProperty(field)) {
                errorMessage += `• ${field}: ${validationErrors[field].join(', ')}\n`;
              }
            }
          } else if (error.error && error.error.message) {
            errorMessage = error.error.message;
          }
        } else if (error.error) {
          if (typeof error.error === 'string') {
            if (error.error.includes('Cannot POST')) {
              errorMessage = 'API endpoint not found. Please check the server URL.';
            }
          } else if (error.error.message) {
            errorMessage = error.error.message;
          }
        }
        
        const alert = await this.alertController.create({
          header: 'Registration Failed',
          message: errorMessage,
          buttons: ['OK']
        });
        
        await alert.present();
      }
    } else {
      this.markFormGroupTouched();
      
      const alert = await this.alertController.create({
        header: 'Validation Error',
        message: 'Please fill all required fields correctly.',
        buttons: ['OK']
      });
      
      await alert.present();
    }
  }

  markFormGroupTouched() {
    Object.keys(this.registerForm.controls).forEach(key => {
      const control = this.registerForm.get(key);
      control?.markAsTouched();
    });
  }

  triggerFileInput() {
    this.casteInput.nativeElement.click();
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Please upload a PDF file only.');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        alert('File size should be less than 5MB.');
        return;
      }
      
      this.casteFileName = file.name;
      this.registerForm.patchValue({ caste: file });
      this.registerForm.get('caste')?.updateValueAndValidity();
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  hasError(field: string, errorType: string): boolean {
    const control = this.registerForm.get(field);
    return control ? control.hasError(errorType) && (control.dirty || control.touched) : false;
  }
}