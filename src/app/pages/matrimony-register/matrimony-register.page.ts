import { Component, OnInit, ViewChild, ElementRef, QueryList, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButton,
  IonButtons,
  IonIcon,
  IonAlert,
  IonSpinner,
  IonToast,
  ActionSheetController,
  Platform,
} from '@ionic/angular/standalone';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { addIcons } from 'ionicons';
import { chevronBack, checkmarkCircle, camera, add, close, warningOutline, alertCircle, checkmarkCircleOutline, warning } from 'ionicons/icons';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { MatrimonyRegisterService, RegistrationData } from '../../services/matrimony-register.service';

// Add Camera import
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';

interface SelectedImageInfo {
  name: string;
  size: string;
  type: string;
}

interface ValidationError {
  field: string;
  message: string;
  element?: ElementRef;
}

@Component({
  selector: 'app-matrimony-register',
  templateUrl: './matrimony-register.page.html',
  styleUrls: ['./matrimony-register.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButton,
    IonButtons,
    IonIcon,
    IonAlert,
    IonSpinner,
    IonToast,
    RouterModule
  ],
})
export class MatrimonyRegisterPage implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef;
  @ViewChild('registrationFormElement') registrationFormElement!: ElementRef;
  
  // Field references for scrolling to errors
  @ViewChildren('nameField, annualIncomeField, occupationField, profileCreatedByField, familyClassField, familyValueField, familyTypeField, fatherOccupationField, motherOccupationField, highestQualificationField, collegeField, jobTitleField, companyField, hobbiesField, languageField, genderField, dobField, heightField, weightField, complexionField, placeOfBirthField, physicalStatusField, citizenshipField, employmentTypeField, motherTongueField, maritalStatusField, eatingHabitField, smokingHabitField, drinkingHabitField, religiousDetailsField, photoField') 
  fieldElements!: QueryList<ElementRef>;

  registrationForm: FormGroup = new FormGroup({});
  isLoading = false;
  isHeaderHidden = false;
  isUserAuthenticated = false;
  showSuccessScreen = false;
  countdown = 5;

  // Validation system
  showValidationSummary = false;
  hasValidationErrors = false;
  validationErrors: ValidationError[] = [];
  showValidationAlert = false;
  validationAlertMessage = '';
  validationAlertButtons: any[] = ['Fix Errors'];

  // Progress tracking
  showProgress = true;
  completedFields = 0;
  totalFields = 0;
  completionPercentage = 0;

  // Alert system
  showAlert = false;
  alertMessage = '';
  alertHeader = '';
  alertButtons: any[] = ['OK'];

  // Photo management
  mainProfilePhoto: string | null = null;
  selectedImageInfo: SelectedImageInfo | null = null;
  photoError: string = '';
  photoSuccess: string = '';
  currentPhotoType: 'main' | 'additional' = 'main';

  // Toast
  showToast = false;
  toastMessage = '';
  toastColor = 'success';

  // Success popup
  showSuccessPopup = false;

  // Date selection arrays
  days: number[] = Array.from({length: 31}, (_, i) => i + 1);
  months = [
    { value: 1, name: 'January' }, { value: 2, name: 'February' },
    { value: 3, name: 'March' }, { value: 4, name: 'April' },
    { value: 5, name: 'May' }, { value: 6, name: 'June' },
    { value: 7, name: 'July' }, { value: 8, name: 'August' },
    { value: 9, name: 'September' }, { value: 10, name: 'October' },
    { value: 11, name: 'November' }, { value: 12, name: 'December' }
  ];
  years: number[] = Array.from({length: 100}, (_, i) => new Date().getFullYear() - i);

  // Field display names for validation messages
  private fieldDisplayNames: { [key: string]: string } = {
    name: 'Full Name',
    annualIncome: 'Annual Income',
    occupation: 'Occupation',
    profileCreatedBy: 'Profile Created By',
    familyClass: 'Family Class',
    familyValue: 'Family Values',
    familyType: 'Family Type',
    fatherOccupation: "Father's Occupation",
    motherOccupation: "Mother's Occupation",
    highestQualification: 'Highest Qualification',
    college: 'College',
    jobTitle: 'Job Title',
    company: 'Company',
    hobbies: 'Hobbies',
    language: 'Language',
    gender: 'Gender',
    birthDay: 'Date of Birth',
    birthMonth: 'Date of Birth',
    birthYear: 'Date of Birth',
    height: 'Height',
    weight: 'Weight',
    complexion: 'Complexion',
    country: 'Place of Birth',
    state: 'Place of Birth',
    city: 'Place of Birth',
    physicalStatus: 'Physical Status',
    citizenship: 'Citizenship',
    employmentType: 'Employment Type',
    motherTongue: 'Mother Tongue',
    maritalStatus: 'Marital Status',
    eatingHabit: 'Eating Habit',
    smokingHabit: 'Smoking Habit',
    drinkingHabit: 'Drinking Habit',
    religion: 'Religious Details',
    caste: 'Religious Details',
    photos: 'Profile Photo'
  };

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private matrimonyService: MatrimonyRegisterService,
    private actionSheetController: ActionSheetController,
    private platform: Platform
  ) {
    this.initializeForm();
    addIcons({chevronBack,warningOutline,warning,alertCircle,camera,checkmarkCircle,add,close,checkmarkCircleOutline});
  }

  ngOnInit(): void {
    this.checkAuthentication();
    this.calculateProgress();
    
    // Subscribe to form changes to update progress
    this.registrationForm.valueChanges.subscribe(() => {
      this.calculateProgress();
    });
  }

  checkAuthentication(): void {
    this.isUserAuthenticated = this.authService.isLoggedIn();
    
    if (!this.isUserAuthenticated) {
      console.log('User not authenticated');
      this.showErrorAlert('Please login first to register your matrimony profile.');
    } else {
      console.log('User is authenticated');
    }
  }

  initializeForm() {
    this.registrationForm = this.fb.group({
      // Basic Personal Information
      name: ['', [Validators.required, Validators.minLength(5)]],
      gender: ['', Validators.required],
      birthDay: ['', Validators.required],
      birthMonth: ['', Validators.required],
      birthYear: ['', Validators.required],
      
      // Physical Attributes
      height: ['', Validators.required],
      weight: ['', [Validators.required, Validators.min(30), Validators.max(200)]],
      complexion: ['', Validators.required],
      
      // Personal Status
      physicalStatus: ['', Validators.required],
      maritalStatus: ['', Validators.required],
      
      // Location Details
      country: ['', Validators.required],
      state: ['', Validators.required],
      city: ['', Validators.required],
      
      // Professional & Financial
      annualIncome: ['', [Validators.required, Validators.min(0)]],
      occupation: ['', Validators.required],
      profileCreatedBy: ['', Validators.required],
      
      // Language & Citizenship
      language: ['', Validators.required],
      citizenship: ['', Validators.required],
      employmentType: ['', Validators.required],
      motherTongue: ['', Validators.required],
      
      // Education
      highestQualification: ['', Validators.required],
      college: ['', Validators.required],
      
      // Professional Details
      jobTitle: ['', Validators.required],
      company: ['', Validators.required],
      
      // Family Details
      familyType: ['', Validators.required],
      familyClass: ['', Validators.required],
      familyValue: ['', Validators.required],
      fatherOccupation: ['', Validators.required],
      motherOccupation: ['', Validators.required],
      
      // Lifestyle
      eatingHabit: ['', Validators.required],
      smokingHabit: ['', Validators.required],
      drinkingHabit: ['', Validators.required],
      
      // Religious Details
      religion: ['', Validators.required],
      caste: ['', Validators.required],
      
      // Star Details (Optional)
      star: [''],
      rashi: [''],
      manglik: ['no'],
      dosh: ['No'],
      
      // Hobbies
      hobbies: ['', Validators.required],
      
      // Privacy settings
      photos: ['', Validators.required],
      privacy_show_photos: ['friends'],
      privacy_show_contact: ['matches_only']
    });

    // Calculate initial progress
    setTimeout(() => {
      this.calculateProgress();
    }, 100);
  }

  // Progress calculation
  calculateProgress(): void {
    const requiredFields = [
      'name', 'gender', 'birthDay', 'birthMonth', 'birthYear', 'height', 'weight', 
      'complexion', 'physicalStatus', 'maritalStatus', 'country', 'state', 'city',
      'annualIncome', 'occupation', 'profileCreatedBy', 'language', 'citizenship',
      'employmentType', 'motherTongue', 'highestQualification', 'college', 'jobTitle',
      'company', 'familyType', 'familyClass', 'familyValue', 'fatherOccupation',
      'motherOccupation', 'eatingHabit', 'smokingHabit', 'drinkingHabit', 'religion',
      'caste', 'hobbies', 'photos'
    ];

    this.totalFields = requiredFields.length;
    this.completedFields = 0;

    requiredFields.forEach(field => {
      const control = this.registrationForm.get(field);
      if (control && control.valid) {
        this.completedFields++;
      }
    });

    this.completionPercentage = Math.round((this.completedFields / this.totalFields) * 100);
  }

  // Enhanced validation methods
  validateAllFormFields(): boolean {
    // Mark all fields as touched to trigger validation display
    Object.keys(this.registrationForm.controls).forEach(field => {
      const control = this.registrationForm.get(field);
      if (control) {
        control.markAsTouched({ onlySelf: true });
      }
    });

    // Build validation errors array
    this.buildValidationErrors();

    this.hasValidationErrors = this.validationErrors.length > 0;
    this.showValidationSummary = this.hasValidationErrors;

    return !this.hasValidationErrors;
  }

  buildValidationErrors(): void {
    this.validationErrors = [];

    const fieldValidations = [
      { field: 'name', validator: this.registrationForm.get('name') },
      { field: 'gender', validator: this.registrationForm.get('gender') },
      { field: 'annualIncome', validator: this.registrationForm.get('annualIncome') },
      { field: 'occupation', validator: this.registrationForm.get('occupation') },
      { field: 'profileCreatedBy', validator: this.registrationForm.get('profileCreatedBy') },
      { field: 'familyClass', validator: this.registrationForm.get('familyClass') },
      { field: 'familyValue', validator: this.registrationForm.get('familyValue') },
      { field: 'familyType', validator: this.registrationForm.get('familyType') },
      { field: 'fatherOccupation', validator: this.registrationForm.get('fatherOccupation') },
      { field: 'motherOccupation', validator: this.registrationForm.get('motherOccupation') },
      { field: 'highestQualification', validator: this.registrationForm.get('highestQualification') },
      { field: 'college', validator: this.registrationForm.get('college') },
      { field: 'jobTitle', validator: this.registrationForm.get('jobTitle') },
      { field: 'company', validator: this.registrationForm.get('company') },
      { field: 'hobbies', validator: this.registrationForm.get('hobbies') },
      { field: 'language', validator: this.registrationForm.get('language') },
      { field: 'birthDay', validator: this.registrationForm.get('birthDay') },
      { field: 'birthMonth', validator: this.registrationForm.get('birthMonth') },
      { field: 'birthYear', validator: this.registrationForm.get('birthYear') },
      { field: 'height', validator: this.registrationForm.get('height') },
      { field: 'weight', validator: this.registrationForm.get('weight') },
      { field: 'complexion', validator: this.registrationForm.get('complexion') },
      { field: 'country', validator: this.registrationForm.get('country') },
      { field: 'state', validator: this.registrationForm.get('state') },
      { field: 'city', validator: this.registrationForm.get('city') },
      { field: 'physicalStatus', validator: this.registrationForm.get('physicalStatus') },
      { field: 'citizenship', validator: this.registrationForm.get('citizenship') },
      { field: 'employmentType', validator: this.registrationForm.get('employmentType') },
      { field: 'motherTongue', validator: this.registrationForm.get('motherTongue') },
      { field: 'maritalStatus', validator: this.registrationForm.get('maritalStatus') },
      { field: 'eatingHabit', validator: this.registrationForm.get('eatingHabit') },
      { field: 'smokingHabit', validator: this.registrationForm.get('smokingHabit') },
      { field: 'drinkingHabit', validator: this.registrationForm.get('drinkingHabit') },
      { field: 'religion', validator: this.registrationForm.get('religion') },
      { field: 'caste', validator: this.registrationForm.get('caste') },
      { field: 'photos', validator: this.registrationForm.get('photos') }
    ];

    fieldValidations.forEach(({ field, validator }) => {
      if (validator && validator.invalid && (validator.dirty || validator.touched)) {
        const displayName = this.fieldDisplayNames[field] || field;
        let message = `${displayName} is required`;

        if (field === 'name' && validator.errors?.['minlength']) {
          message = 'Name must be at least 5 characters long';
        } else if (field === 'annualIncome' && validator.errors?.['min']) {
          message = 'Annual income must be a positive number';
        } else if (field === 'weight') {
          if (validator.errors?.['min'] || validator.errors?.['max']) {
            message = 'Weight must be between 30 and 200 kg';
          }
        } else if (field === 'gender' || field === 'maritalStatus' || field === 'physicalStatus' || field === 'eatingHabit') {
          message = `Please select a ${displayName.toLowerCase()}`;
        }

        // Check if this error is already in the list
        const existingError = this.validationErrors.find(error => error.field === displayName);
        if (!existingError) {
          this.validationErrors.push({
            field: displayName,
            message: message
          });
        }
      }
    });

    // Add special validation for date of birth
    const birthDay = this.registrationForm.get('birthDay');
    const birthMonth = this.registrationForm.get('birthMonth');
    const birthYear = this.registrationForm.get('birthYear');
    
    if ((birthDay?.invalid || birthMonth?.invalid || birthYear?.invalid) && 
        (birthDay?.touched || birthMonth?.touched || birthYear?.touched)) {
      const existingError = this.validationErrors.find(error => error.field === 'Date of Birth');
      if (!existingError) {
        this.validationErrors.push({
          field: 'Date of Birth',
          message: 'Date of birth is required'
        });
      }
    }

    // Add special validation for place of birth
    const country = this.registrationForm.get('country');
    const state = this.registrationForm.get('state');
    const city = this.registrationForm.get('city');
    
    if ((country?.invalid || state?.invalid || city?.invalid) && 
        (country?.touched || state?.touched || city?.touched)) {
      const existingError = this.validationErrors.find(error => error.field === 'Place of Birth');
      if (!existingError) {
        this.validationErrors.push({
          field: 'Place of Birth',
          message: 'Place of birth details are required'
        });
      }
    }

    // Add special validation for religious details
    const religion = this.registrationForm.get('religion');
    const caste = this.registrationForm.get('caste');
    
    if ((religion?.invalid || caste?.invalid) && 
        (religion?.touched || caste?.touched)) {
      const existingError = this.validationErrors.find(error => error.field === 'Religious Details');
      if (!existingError) {
        this.validationErrors.push({
          field: 'Religious Details',
          message: 'Religious details are required'
        });
      }
    }
  }

  scrollToFirstError(): void {
    if (this.validationErrors.length > 0) {
      const firstErrorField = this.validationErrors[0].field;
      const fieldElement = this.fieldElements.find(element => {
        // Simple matching based on field name
        return element.nativeElement.id?.includes(firstErrorField.toLowerCase().replace(' ', ''));
      });
      
      if (fieldElement) {
        fieldElement.nativeElement.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
        
        // Add highlight effect
        fieldElement.nativeElement.classList.add('error-highlight');
        setTimeout(() => {
          fieldElement.nativeElement.classList.remove('error-highlight');
        }, 2000);
      }
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.registrationForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  hasError(fieldName: string, errorType: string): boolean {
    const field = this.registrationForm.get(fieldName);
    return !!(field && field.hasError(errorType));
  }


  // Helper method
  private markAllFieldsAsTouched() {
    Object.keys(this.registrationForm.controls).forEach(field => {
      const control = this.registrationForm.get(field);
      if (control) {
        control.markAsTouched({ onlySelf: true });
      }
    });
  }

  showValidationAlertMessage(): void {
    const errorCount = this.validationErrors.length;
    
    // Create a plain text message without HTML tags
    let message = 'Your registration is incomplete!\n\n';
    message += `Please fix the following ${errorCount} error${errorCount > 1 ? 's' : ''} before submitting:\n\n`;
    
    this.validationErrors.slice(0, 5).forEach(error => {
      message += `• ${error.field}: ${error.message}\n`;
    });
    
    if (errorCount > 5) {
      message += `• ... and ${errorCount - 5} more fields require attention\n`;
    }
    
    message += `\nCompletion: ${this.completedFields}/${this.totalFields} fields (${this.completionPercentage}%)`;
    
    this.validationAlertMessage = message;
    this.showValidationAlert = true;
  }

  onValidationAlertDismiss(): void {
    this.showValidationAlert = false;
    this.scrollToFirstError();
  }

  // Photo Management Methods (keep existing implementation)
  async openImagePicker(type: 'main' | 'additional') {
    if (!this.isUserAuthenticated) {
      this.showErrorAlert('Please login first to upload photos.');
      return;
    }

    this.currentPhotoType = type;

    if (this.platform.is('capacitor')) {
      this.presentActionSheet();
    } else {
      this.fileInput.nativeElement.click();
    }
  }

  async presentActionSheet() {
    const actionSheet = await this.actionSheetController.create({
      header: 'Select Photo Source',
      buttons: [
        {
          text: 'Take Photo',
          icon: 'camera',
          handler: () => {
            this.takePhoto();
          }
        },
        {
          text: 'Choose from Gallery',
          icon: 'image',
          handler: () => {
            this.pickFromGallery();
          }
        },
        {
          text: 'Cancel',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });
    await actionSheet.present();
  }

  async takePhoto() {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera
      });

      if (image.dataUrl) {
        this.handleCapturedImage(image.dataUrl, 'camera_photo.jpg', 'image/jpeg');
      } else {
        this.photoError = 'Failed to capture photo. Please try again.';
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      this.photoError = 'Error capturing photo. Please try again.';
    }
  }

  async pickFromGallery() {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos
      });

      if (image.dataUrl) {
        this.handleCapturedImage(image.dataUrl, 'gallery_photo.jpg', 'image/jpeg');
      } else {
        this.photoError = 'Failed to select photo from gallery.';
      }
    } catch (error) {
      console.error('Error picking from gallery:', error);
      this.photoError = 'Error selecting photo from gallery.';
    }
  }

  handleCapturedImage(dataUrl: string, fileName: string, fileType: string) {
    this.photoError = '';
    this.photoSuccess = 'Profile photo added successfully!';

    const base64String = dataUrl.split(',')[1];
    const fileSizeInBytes = Math.floor((base64String.length * 3) / 4);
    const fileSizeInKB = Math.floor(fileSizeInBytes / 1024);
    
    this.mainProfilePhoto = dataUrl;
    this.selectedImageInfo = {
      name: fileName,
      size: fileSizeInKB < 1024 ? `${fileSizeInKB} KB` : `${(fileSizeInKB / 1024).toFixed(1)} MB`,
      type: fileType
    };

    this.updatePhotosFormControl();
    this.calculateProgress();

    setTimeout(() => {
      this.photoSuccess = '';
    }, 3000);
  }

  updatePhotosFormControl() {
    if (this.mainProfilePhoto && typeof this.mainProfilePhoto === 'string') {
      this.registrationForm.patchValue({
        photos: this.mainProfilePhoto
      });
      this.registrationForm.get('photos')?.markAsTouched();
    } else {
      this.registrationForm.patchValue({
        photos: ''
      });
    }
  }

  onFileSelected(event: any) {
    const files: FileList = event.target.files;
    if (files.length > 0) {
      this.processFile(files[0]);
    }
    event.target.value = '';
  }

  processFile(file: File) {
    if (!file.type.match('image.*')) {
      this.photoError = 'Please select a valid image file (JPG or PNG).';
      return;
    }

    if (file.size > 7 * 1024 * 1024) {
      this.photoError = 'Image size should be less than 7MB.';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.handleCapturedImage(e.target.result, file.name, file.type);
    };
    reader.readAsDataURL(file);
  }

  removePhoto(event: Event) {
    event.stopPropagation();
    
    this.mainProfilePhoto = null;
    this.selectedImageInfo = null;
    this.updatePhotosFormControl();
    this.photoSuccess = 'Photo removed successfully!';
    this.calculateProgress();
    
    setTimeout(() => {
      this.photoSuccess = '';
    }, 3000);
  }

  getTotalPhotos(): number {
    return this.mainProfilePhoto ? 1 : 0;
  }

  // Navigation and utility methods
  redirectToLogin() {
    this.router.navigate(['/login']);
  }

  onContentScroll(event: any) {
    const scrollTop = event.detail.scrollTop;
    this.isHeaderHidden = scrollTop > 50;
  }

  calculateAge(year: number, month: number, day: number): number {
    const today = new Date();
    const birthDate = new Date(year, month - 1, day);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }

  showErrorAlert(message: string) {
    this.alertHeader = 'Error';
    this.alertMessage = message;
    this.alertButtons = ['OK'];
    this.showAlert = true;
  }

  onAlertDismiss() {
    this.showAlert = false;
    
    if (this.alertHeader === 'Thank You!' && this.alertMessage.includes('registered successfully')) {
      this.navigateToHome();
    }
  }

  onToastDismiss() {
    this.showToast = false;
  }

  public navigateToMatches(): void {
    this.router.navigate(['/tabs/tab1'], { 
      replaceUrl: true,
      state: { 
        registrationCompleted: true,
        showSuccessToast: true,
        message: 'Profile registered successfully!' 
      }
    });
  }

  public navigateToHome(): void {
    this.router.navigate(['/tabs/matrimony'], { 
      replaceUrl: true,
      state: { 
        showSuccessToast: true,
        message: 'Profile registered successfully!' 
      }
    });
  }



















// In matrimony-register.page.ts - update the onSubmit method

async onSubmit() {
  console.log('Form submitted, checking authentication and validity...');
  
  if (!this.isUserAuthenticated) {
    this.showErrorAlert('Please login first to register your profile.');
    this.router.navigate(['/login']);
    return;
  }
  
  // Mark all fields as touched to show validation errors
  this.markAllFieldsAsTouched();
  
  // Enhanced validation
  if (!this.validateAllFormFields()) {
    this.showValidationAlertMessage();
    return;
  }
  
  // Validate that at least one photo is uploaded
  if (this.getTotalPhotos() === 0) {
    this.photoError = 'Please upload a profile photo.';
    this.showErrorAlert('Please upload a profile photo.');
    return;
  }
  
  this.isLoading = true;
  const form = this.registrationForm.value;
  
  try {
    // Calculate age from date of birth
    const age = this.calculateAge(
      parseInt(form.birthYear), 
      parseInt(form.birthMonth), 
      parseInt(form.birthDay)
    );

    // Prepare the registration data (EXACTLY like your Postman example)
    const registrationData: RegistrationData = {
      age: age,
      height: form.height,
      weight: form.weight.toString(),
      complexion: form.complexion,
      physical_status: form.physicalStatus,
      personal_details: {
        name: form.name,
        dob: `${form.birthYear}-${form.birthMonth.toString().padStart(2, '0')}-${form.birthDay.toString().padStart(2, '0')}`,
        annual_income: form.annualIncome.toString(),
        occupation: form.occupation,
        profile_created_by: form.profileCreatedBy,
        hobbies: typeof form.hobbies === 'string' ? 
                 form.hobbies.split(',').map((h: string) => h.trim()).filter(Boolean) : 
                 Array.isArray(form.hobbies) ? form.hobbies : [],
        language: form.language,
        citizenship: form.citizenship,
        employment_type: form.employmentType,
        family_type: form.familyType,
        marital_status: form.maritalStatus,
        religion: [form.religion, form.caste].filter(Boolean),
        star_details: [
          form.star || '',
          form.rashi || '',
          `manglik-${form.manglik || 'no'}`
        ].filter(Boolean),
        dosh: form.dosh || 'No'
      },
      family_details: {
        father: form.fatherOccupation,
        mother: form.motherOccupation,
        family_class: form.familyClass,
        family_value: form.familyValue
      },
      education_details: {
        highest_qualification: form.highestQualification,
        college: form.college
      },
      professional_details: {
        job_title: form.jobTitle,
        company: form.company
      },
      lifestyle_details: {
        diet: form.eatingHabit,
        smoking: form.smokingHabit,
        drinking: form.drinkingHabit
      },
      location_details: {
        city: form.city,
        state: form.state,
        country: form.country
      },
      partner_preferences: {
        age_range: '25-30',
        education: 'Graduate',
        location: 'India'
      },
      privacy_settings: {
        show_photos: form.privacy_show_photos || 'friends',
        show_contact: form.privacy_show_contact || 'matches_only'
      }
    };

    console.log('Final data being sent:', JSON.stringify(registrationData, null, 2));
    console.log('Has photo:', !!this.mainProfilePhoto);

    // Convert base64 photo to File and submit using FormData
    if (this.mainProfilePhoto && this.mainProfilePhoto.startsWith('data:image')) {
      try {
        const photoFile = this.matrimonyService.base64ToFile(this.mainProfilePhoto, 'profile_photo.jpg');
        console.log('📸 Photo file created:', photoFile.name, photoFile.size, 'bytes');
        
        // Use the main method that sends FormData exactly like Postman
        await this.submitWithFormData(registrationData, [photoFile]);
      } catch (photoError) {
        console.error('❌ Error processing photo:', photoError);
        // Try without photos as fallback
        await this.submitWithoutPhotos(registrationData);
      }
    } else {
      // Submit without photos
      await this.submitWithoutPhotos(registrationData);
    }

  } catch (error) {
    this.isLoading = false;
    console.error('Error preparing registration data:', error);
    this.showErrorAlert('Error preparing registration data. Please try again.');
  }
}

// New method to submit with FormData (like Postman)
private async submitWithFormData(registrationData: RegistrationData, photos: File[]): Promise<void> {
  return new Promise((resolve, reject) => {
    this.matrimonyService.registerWithPhotos(registrationData, photos).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.handleRegistrationSuccess(res, registrationData);
        resolve();
      },
      error: (err: any) => {
        this.isLoading = false;
        
        // If "user already has profile" error, handle it specifically
        if (err.message && err.message.includes('already has a matrimony profile')) {
          this.showErrorAlert('You already have a matrimony profile. You cannot create another one.');
          this.router.navigate(['/tabs/matrimony']);
        } else {
          this.handleRegistrationError(err);
        }
        reject(err);
      }
    });
  });
}

// Method to submit without photos (JSON only)
private async submitWithoutPhotos(registrationData: RegistrationData): Promise<void> {
  return new Promise((resolve, reject) => {
    // Convert photos array to base64 for JSON submission
    const base64Photos: string[] = [];
    if (this.mainProfilePhoto) {
      base64Photos.push(this.mainProfilePhoto);
    }

    this.matrimonyService.registerWithBase64Photos(registrationData, base64Photos).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.handleRegistrationSuccess(res, registrationData);
        resolve();
      },
      error: (err: any) => {
        this.isLoading = false;
        
        if (err.message && err.message.includes('already has a matrimony profile')) {
          this.showErrorAlert('You already have a matrimony profile. You cannot create another one.');
          this.router.navigate(['/tabs/matrimony']);
        } else {
          this.handleRegistrationError(err);
        }
        reject(err);
      }
    });
  });
}

// Enhanced success handler
private handleRegistrationSuccess(res: any, registrationData: any): void {
  console.log('✅ Registration response:', res);
  
  const isSuccess = res.success || 
                   res.status === 'success' || 
                   (res.message && res.message.toLowerCase().includes('success')) ||
                   res.data?.id ||
                   res.id;

  if (isSuccess) {
    console.log('✅ Registration successful, setting profile status');
    
    this.authService.setMatrimonyProfileStatus(true, registrationData);
    
    localStorage.setItem('matrimony_registration_just_completed', 'true');
    localStorage.setItem('matrimony_profile_completed', 'true');
    localStorage.setItem('matrimony_profile_data', JSON.stringify(registrationData));
    
    console.log('✅ All profile flags set, showing success popup');
    this.showSuccessPopup = true;
    
    setTimeout(() => {
      this.navigateToMatches();
    }, 2000);
  } else {
    console.log('⚠️ Operation completed but no clear success flag');
    if (res.data || res.id) {
      this.authService.setMatrimonyProfileStatus(true, registrationData);
      localStorage.setItem('matrimony_registration_just_completed', 'true');
      localStorage.setItem('matrimony_profile_completed', 'true');
      this.showSuccessPopup = true;
      
      setTimeout(() => {
        this.navigateToMatches();
      }, 2000);
    } else {
      this.showErrorAlert(res.message || 'Operation completed but no success flag received.');
    }
  }
}

// Enhanced error handler
private handleRegistrationError(err: any): void {
  console.error('❌ Registration error:', err);
  
  let errorMessage = err.message || 'Registration failed. Please try again.';
  
  // Provide more specific guidance based on error type
  if (errorMessage.includes('Validation failed')) {
    errorMessage += '\n\nPlease check that all required fields are filled correctly.';
  } else if (errorMessage.includes('Session expired')) {
    errorMessage += '\n\nPlease login again and try.';
  } else if (errorMessage.includes('already has a matrimony profile')) {
    errorMessage += '\n\nYou already have a matrimony profile.';
    // Redirect to matrimony page
    setTimeout(() => {
      this.router.navigate(['/tabs/matrimony']);
    }, 3000);
  }
  
  this.showErrorAlert(errorMessage);
}
}