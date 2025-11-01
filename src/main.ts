import { bootstrapApplication } from '@angular/platform-browser';
import {
  RouteReuseStrategy,
  provideRouter,
  withPreloading,
  PreloadAllModules,
  withInMemoryScrolling,
  withComponentInputBinding,
} from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { provideAnimations } from '@angular/platform-browser/animations';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { importProvidersFrom, APP_INITIALIZER } from '@angular/core';
import { addIcons } from 'ionicons';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './app/services/auth.interceptor';
import { AuthService } from './app/services/auth.service';
import { 
  ModalController, 
  ToastController, 
  LoadingController, 
  AlertController,
  NavController 
} from '@ionic/angular';   // ✅ FIXED (was @ionic/angular/standalone)

// Import icons
import { 
  personAddOutline, 
  carOutline, 
  constructOutline, 
  documentTextOutline, 
  personOutline, 
  cardOutline,
  chevronBack,
  logInOutline,
  logoFacebook
} from 'ionicons/icons';

// Add custom Ionicons
addIcons({
  'person-add-outline': personAddOutline,
  'car-outline': carOutline,
  'construct-outline': constructOutline,
  'document-text-outline': documentTextOutline,
  'person-outline': personOutline,
  'card-outline': cardOutline,
  'chevron-back': chevronBack,
  'log-in-outline': logInOutline,
  'logo-facebook': logoFacebook
});

bootstrapApplication(AppComponent, { 
  providers: [
    provideHttpClient(withInterceptors([authInterceptor])),
    provideRouter(
      routes,
      withPreloading(PreloadAllModules),
      withInMemoryScrolling({
        anchorScrolling: 'enabled',
        scrollPositionRestoration: 'enabled'
      }),
      withComponentInputBinding()
    ),
    provideAnimations(),
    provideIonicAngular(),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    // Provide Ionic services at application level
    ModalController,
    ToastController,
    LoadingController,
    AlertController,
    NavController,
    {
      provide: APP_INITIALIZER,
      useFactory: (authService: AuthService) => {
        return () => authService.waitForAuthInit();
      },
      multi: true,
      deps: [AuthService]
    }
  ]
});