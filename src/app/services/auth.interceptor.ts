import { inject, Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
// In auth.interceptor.ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  
  const token = authService.getToken();
  
  // Skip authentication header ONLY for public endpoints
  if (req.url.includes('/auth/login') || 
      req.url.includes('/auth/register')) {
    console.log('🔐 Skipping authentication for public endpoint:', req.url);
    return next(req);
  }

  let authReq = req;

  // For ALL other endpoints (including matrimony), add the token
  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    console.log('🔐 Attached token to request:', req.url);
  } else {
    console.warn('⚠️ No token found for request:', req.url);
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      console.error('❌ HTTP Error:', error.status, error.url);
      return throwError(() => error);
    })
  );
};