import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { jwtDecode } from 'jwt-decode';
import { AuthResponse, AuthUser, LoginPayload, RegisterPayload } from '../modals/authentication-interface';
import { environment } from '../../../environments/environment';

const TOKEN_KEY = 'userToken';
const USER_KEY = 'currentUser';

interface DecodedToken {
  sub: string; // user id
  email: string;
  exp: number;
}

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  private baseUrl = environment.apiUrl;
  isLoggedIn = new BehaviorSubject<boolean>(false);
  platformId = inject(PLATFORM_ID);

  constructor(private _HttpClient: HttpClient) {
    if (isPlatformBrowser(this.platformId)) {
      this.isLoggedIn.next(this.isAuthenticated());
    }
  }

  /** True if we have a token and it isn't expired. */
  isAuthenticated(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return false;

    try {
      const decoded = jwtDecode<DecodedToken>(token);
      const isExpired = decoded.exp * 1000 < Date.now();
      return !isExpired;
    } catch {
      // Malformed token, treat as unauthenticated.
      return false;
    }
  }

  /** The logged-in user's id (from the JWT `sub` claim), or null. */
  getCurrentUserId(): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    try {
      return jwtDecode<DecodedToken>(token).sub;
    } catch {
      return null;
    }
  }

  /** The logged-in user's basic profile info, cached at login time. */
  getCurrentUser(): AuthUser | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.isLoggedIn.next(false);
  }

  login(data: LoginPayload): Observable<AuthResponse> {
    return this._HttpClient.post<AuthResponse>(`${this.baseUrl}/login`, data).pipe(
      tap((res) => this.persistSession(res)),
    );
  }

  register(data: RegisterPayload): Observable<AuthResponse> {
    return this._HttpClient.post<AuthResponse>(`${this.baseUrl}/register`, data).pipe(
      tap((res) => this.persistSession(res)),
    );
  }

  private persistSession(res: AuthResponse): void {
    if (!isPlatformBrowser(this.platformId)) return;
    localStorage.setItem(TOKEN_KEY, res.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    this.isLoggedIn.next(true);
  }
}
