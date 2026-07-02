import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthenticationInterface } from '../modals/authentication-interface';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  isLoggedIn = new BehaviorSubject<boolean>(false);
  platformId = inject(PLATFORM_ID);
  constructor(private _HttpClient: HttpClient) {
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('userToken');

      if (token) {
        this.isLoggedIn.next(true);
      }
    }
  }
  isAuthenticated(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('userToken');
      return !!token;
    }
    return false;
  }

  logout() {
    localStorage.removeItem('userToken');
    console.log(localStorage.getItem('userToken'));
    this.isLoggedIn.next(false);
  }

  loginAPI(data: AuthenticationInterface): Observable<any> {
    return this._HttpClient.post(`https://ecommerce.routemisr.com/api/v1/auth/signin`, data);
  }

  registerAPI(data: AuthenticationInterface): Observable<any> {
    return this._HttpClient.post(`https://ecommerce.routemisr.com/api/v1/auth/signup`, data);
  }
}
