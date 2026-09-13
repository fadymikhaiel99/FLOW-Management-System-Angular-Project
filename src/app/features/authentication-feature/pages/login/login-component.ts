import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthenticationService } from '../../../../core/services/authentication-service';

@Component({
  selector: 'app-login-component',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login-component.html',
  styleUrl: './login-component.css',
})
export class LoginComponent {
  // This app runs zoneless change detection (no zone.js). Plain properties
  // mutated inside an RxJS subscribe callback won't trigger a re-render --
  // only signals, async-piped observables, or navigation do. Hence signals
  // here instead of plain booleans/strings.
  isSubmitting = signal(false);
  serverError = signal<string | null>(null);

  constructor(
    private _AuthenticationService: AuthenticationService,
    private _Router: Router,
  ) {}

  // Login only needs to check *a* password was entered, not that it meets
  // creation-time strength rules -- that check belongs on registration.
  loginForm: FormGroup = new FormGroup({
    email: new FormControl(null, [Validators.required, Validators.email]),
    password: new FormControl(null, [Validators.required]),
  });

  login() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.serverError.set(null);
    this.isSubmitting.set(true);

    this._AuthenticationService.login(this.loginForm.value).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this._Router.navigate(['/dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this.isSubmitting.set(false);
        this.serverError.set(this.mapError(err));
      },
    });
  }

  private mapError(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return "Can't reach the server. Please check your connection and try again.";
    }
    if (typeof err.error === 'string' && err.error.trim()) {
      return err.error;
    }
    if (err.status === 400 || err.status === 401) {
      return 'Incorrect email or password.';
    }
    return 'Something went wrong. Please try again.';
  }
}
