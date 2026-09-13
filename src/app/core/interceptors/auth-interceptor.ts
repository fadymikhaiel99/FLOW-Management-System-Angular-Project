import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthenticationService } from '../services/authentication-service';

/**
 * Attaches the stored JWT to every outgoing request (except auth endpoints,
 * which don't have a token yet), and reacts to 401s by logging the user out
 * and sending them back to login. This keeps every service free of having
 * to think about auth headers or token-expiry handling individually.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  const authService = inject(AuthenticationService);
  const router = inject(Router);

  const isAuthEndpoint = req.url.includes('/login') || req.url.includes('/register');

  let authReq = req;
  if (isPlatformBrowser(platformId) && !isAuthEndpoint) {
    const token = localStorage.getItem('userToken');
    if (token) {
      authReq = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
      });
    }
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isAuthEndpoint) {
        authService.logout();
        router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
