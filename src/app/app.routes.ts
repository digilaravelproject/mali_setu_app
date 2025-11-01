import { Routes } from '@angular/router';
import { AuthGuard } from './services/auth.guard';
import { MatrimonyGuard } from './services/matrimony-guard.service';
import { BusinessEditPage } from './pages/business-edit/business-edit.page';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'flash-screen',
    pathMatch: 'full'
  },
  {
    path: 'flash-screen',
    loadComponent: () =>
      import('./pages/flash-screen/flash-screen.page').then(
        (m) => m.FlashScreenPage
      ),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./auth/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./auth/register/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'business',
    loadComponent: () =>
      import('./pages/business/business.page').then((m) => m.BusinessPage),
        canActivate: [MatrimonyGuard] // Add this guard

  },
  {
    path: 'matrimony-register',
    loadComponent: () =>
      import('./pages/matrimony-register/matrimony-register.page').then(
        (m) => m.MatrimonyRegisterPage
      ),
  },
  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.routes').then(m => m.routes),
    canActivate: [AuthGuard] // Protect tabs route
  },
  {
    path: 'filter',
    loadComponent: () => import('./pages/filter/filter.page').then( m => m.FilterPage)
  },
  {
  path: 'business-details/:id',
  loadComponent: () => import('./pages/business-details/business-details.page').then(m => m.BusinessDetailsPage)
},
  {
    path: 'buisness-registeration-page',
    loadComponent: () => import('./pages/buisness-registeration-page/buisness-registeration-page.page').then( m => m.BuisnessRegisterationPagePage)
  },
  {
    path: 'business-enquiry',
    loadComponent: () => import('./pages/business-enquiry/business-enquiry.page').then( m => m.BusinessEnquiryPage)
  },
  {
    path: 'leads',
    loadComponent: () => import('./pages/leads/leads.page').then( m => m.LeadsPage)
  },
  {
    path: 'lead-detail',
    loadComponent: () => import('./pages/lead-detail/lead-detail.page').then( m => m.LeadDetailPage)
  },
  {
    path: 'subscription',
    loadComponent: () => import('./pages/subscription/subscription.page').then( m => m.SubscriptionPage)
  },
  {
    path: 'buisness-registeration-address-page',
    loadComponent: () => import('./pages/buisness-registeration-address-page/buisness-registeration-address-page.page').then( m => m.BuisnessRegisterationAddressPagePage)
  },
  {
    path: 'create-product',
    loadComponent: () => import('./pages/create-product/create-product.page').then( m => m.CreateProductPage)
  },
  {
    path: 'edit-service',
    loadComponent: () => import('./pages/edit-service/edit-service.page').then( m => m.EditServicePage)
  },
  {
    path: 'my-product',
    loadComponent: () => import('./pages/my-product/my-product.page').then( m => m.MyProductPage)
  },
  {
    path: 'my-services',
    loadComponent: () => import('./pages/my-services/my-services.page').then( m => m.MyServicesPage)
  },
  {
    path: 'my-businesscopy',
    loadComponent: () => import('./pages/my-businesscopy/my-businesscopy.page').then( m => m.MyBusinesscopyPage)
  },
  {
    path: 'business-details/:id', // ✅ Add parameter for business ID
    loadComponent: () => import('./pages/business-details/business-details.page').then( m => m.BusinessDetailsPage)
  },
   {
    path: 'business-details', // ✅ Add parameter for business ID
    loadComponent: () => import('./pages/business-details/business-details.page').then( m => m.BusinessDetailsPage)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./auth/forgot-password/forgot-password.page').then( m => m.ForgotPasswordPage)
  },
  {
    path: 'profile',
    loadComponent: () => import('./auth/profile/profile.page').then( m => m.ProfilePage)
  },
  {
    path: 'lead-detail/:id',
    loadComponent: () =>
      import('./pages/lead-detail/lead-detail.page').then((m) => m.LeadDetailPage),
  },
  {
    path: 'blank',
    loadComponent: () => import('./pages/blank/blank.page').then( m => m.BlankPage)
  },
  {
    path: 'language',
    loadComponent: () => import('./pages/language/language.page').then( m => m.LanguagePage)
  },
  {
    path: 'saved-business',
    loadComponent: () => import('./pages/saved-business/saved-business.page').then( m => m.SavedBusinessPage)
  },
  {
    path: 'edit-details',
    loadComponent: () => import('./pages/edit-details/edit-details.page').then( m => m.EditDetailsPage)
  },
  {
    path: 'demo',
    loadComponent: () => import('./pages/demo/demo.page').then( m => m.DemoPage)
  },
  {
    path: 'donation',
    loadComponent: () => import('./pages/donation/donation.page').then( m => m.DonationPage)
  },
  {
    path: 'document-upload',
    loadComponent: () => import('./pages/document-upload/document-upload.page').then( m => m.DocumentUploadPage)
  },
  {
    path: 'otp',
    loadComponent: () => import('./auth/otp/otp.page').then( m => m.OtpPage)
  },
  {
    path: 'change-password',
    loadComponent: () => import('./auth/change-password/change-password.page').then( m => m.ChangePasswordPage)
  },
  {
    path: 'active-business',
    loadComponent: () => import('./pages/active-business/active-business.page').then( m => m.ActiveBusinessPage)
  },
  {
    path: 'services',
    loadComponent: () => import('./pages/services/services.page').then( m => m.ServicesPage)
  },
  {
    path: 'my-matrimony-profile',
    loadComponent: () => import('./pages/my-matrimony-profile/my-matrimony-profile.page').then( m => m.MyMatrimonyProfilePage)
  },
// app.routes.ts - Add these routes
{
  path: 'users-chat-list',
  loadComponent: () => import('./pages/users-chat-list/users-chat-list.page').then( m => m.UsersChatListPage),
  canActivate: [AuthGuard]
},
{
  path: 'chat/:id',
  loadComponent: () => import('./pages/chat/chat.page').then( m => m.ChatPage),
  canActivate: [AuthGuard]
},
  {
    path: 'connection-requests',
    loadComponent: () => import('./pages/connection-requests/connection-requests.page').then( m => m.ConnectionRequestsPage)
  },
 
  {
    path: 'total-business',
    loadComponent: () => import('./pages/total-business/total-business.page').then( m => m.TotalBusinessPage)
  },
  {
    path: 'business-register',
    loadComponent: () => import('./pages/business-register/business-register.page').then( m => m.BusinessRegisterPage)
  },
  {
    path: 'business-list',
    loadComponent: () => import('./pages/business-list/business-list.page').then( m => m.BusinessListPage)
  },
// FINAL app.routes.ts - Add both routes
// {
//   path: 'business-data',
//   loadComponent: () => import('./pages/business-data/business-data.page').then( m => m.BusinessDataPage)
// },
{
  path: 'business-data/:id',
  loadComponent: () => import('./pages/business-data/business-data.page').then( m => m.BusinessDataPage)
},
{
    path: 'business-edit/:id',
    loadComponent: () => import('./pages/business-edit/business-edit.page').then( m => m.BusinessEditPage)
  },
{
  path: 'total-business-data/:id',
  loadComponent: () => import('./pages/total-business-data/total-business-data.page').then( m => m.TotalBusinessDataPage)
},
  {
    path: 'create-job',
    loadComponent: () => import('./jobs/create-job/create-job.page').then( m => m.CreateJobPage)
  },
  {
    path: 'volunteer-profile',
    loadComponent: () => import('./volunteer/volunteer-profile/volunteer-profile.page').then( m => m.VolunteerProfilePage)
  },
  {
    path: 'create-volunteer',
    loadComponent: () => import('./volunteer/create-volunteer/create-volunteer.page').then( m => m.CreateVolunteerPage)
  },
  {
    path: 'referred-details/:id',
    loadComponent: () => import('./volunteer/referred-details/referred-details.page').then( m => m.ReferredDetailsPage)
  },
  {
    path: 'donation-list',
    loadComponent: () => import('./pages/donation-list/donation-list.page').then( m => m.DonationListPage)
  },
  {
    path: 'donation-details/:id',
    loadComponent: () => import('./pages/donation-details/donation-details.page').then( m => m.DonationDetailsPage)
  },
  {
    path: 'categories',
    loadComponent: () => import('./pages/categories/categories.page').then( m => m.CategoriesPage)
  },
  {
    path: 'category-details/:id',
    loadComponent: () => import('./pages/category-details/category-details.page').then( m => m.CategoryDetailsPage)
  },
  {
    path: 'jobs-list',
    loadComponent: () => import('./jobs/jobs-list/jobs-list.page').then( m => m.JobsListPage)
  },
  {
  path: 'job-details/:id',
    loadComponent: () => import('./jobs/job-details/job-details.page').then( m => m.JobDetailsPage)
  },
  {
  path: 'edit-job/:id',
    loadComponent: () => import('./jobs/edit-job/edit-job.page').then( m => m.EditJobPage)
  },

  {
    path: 'jobs-listing/:id/:name',
    loadComponent: () => import('./jobs/jobs-listing/jobs-listing.page').then( m => m.JobsListingPage)
  },
  {
    path: 'verify-otp',
    loadComponent: () => import('./auth/verify-otp/verify-otp.page').then( m => m.VerifyOtpPage)
  },
  {
    path: 'reset-password',
    loadComponent: () => import('./auth/reset-password/reset-password.page').then( m => m.ResetPasswordPage)
  },

  {
    path: 'job-applications',
    loadComponent: () => import('./jobs/job-applications/job-applications.page').then( m => m.JobApplicationsPage)
  },
  {
    path: 'job-application-details/:id',
    loadComponent: () => import('./jobs/job-application-details/job-application-details.page').then( m => m.JobApplicationDetailsPage)
  },


// Remove the duplicate 'business-data' route without parameters
];