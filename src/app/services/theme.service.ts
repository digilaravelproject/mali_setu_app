// theme.service.ts
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private darkMode = false;

  constructor(@Inject(PLATFORM_ID) private platformId: any) {
    this.loadInitialTheme();
  }

  private loadInitialTheme() {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('darkMode');
      if (saved === 'true') {
        this.enableDark();
      } else if (saved === null) {
        // Check system preference only if no saved preference exists
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
          this.enableDark();
        }
      }
    }
  }

  toggleDark(isDark: boolean) {
    if (isDark) {
      this.enableDark();
    } else {
      this.disableDark();
    }
    
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('darkMode', isDark.toString());
    }
  }

  enableDark() {
    document.body.classList.add('dark');
    this.darkMode = true;
  }

  disableDark() {
    document.body.classList.remove('dark');
    this.darkMode = false;
  }

  isDark(): boolean {
    return this.darkMode;
  }
}