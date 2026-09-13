import { Component, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthenticationService } from '../../../../core/services/authentication-service';

@Component({
  selector: 'app-registr-component',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registr-component.html',
  styleUrl: './registr-component.css',
})
export class RegistrComponent {
  isPasswordFocus: boolean = false;
  // Zoneless app: use signals so the view actually re-renders when these
  // change inside an RxJS subscribe callback.
  isSubmitting = signal(false);
  serverError = signal<string | null>(null);

  constructor(
    private _AuthenticationService: AuthenticationService,
    private _Router: Router,
  ) {}

  registerationForm: FormGroup = new FormGroup(
    {
      username: new FormControl(null, [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(20),
      ]),
      email: new FormControl(null, [Validators.required, Validators.email]),
      password: new FormControl(null, [
        Validators.required,
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])\S{8,}$/),
      ]),
      rePassword: new FormControl(null, [Validators.required]),
    },
    { validators: this.matchPass },
  );

  register() {
    if (this.registerationForm.invalid) {
      this.registerationForm.markAllAsTouched();
      return;
    }

    this.serverError.set(null);
    this.isSubmitting.set(true);

    const { username, email, password } = this.registerationForm.value;
    // Everyone gets a default placeholder avatar for now; picking a custom
    // one is a nice future enhancement, not needed for the core flow.
    const payload = { username, email, password, avatar: 'avatar-1.png' };

    this._AuthenticationService.register(payload).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        // Registration logs the user in immediately (the backend returns a
        // token the same way /login does), so we can go straight in.
        this._Router.navigate(['/dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this.isSubmitting.set(false);
        this.serverError.set(this.mapError(err));
      },
    });
  }

  matchPass(group: AbstractControl) {
    const pass = group.get('password')?.value;
    const rePass = group.get('rePassword')?.value;
    if (pass === rePass) {
      return null;
    }
    return { missMatch: true };
  }

  private mapError(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return "Can't reach the server. Please check your connection and try again.";
    }
    if (typeof err.error === 'string' && err.error.trim()) {
      return err.error;
    }
    if (err.status === 400) {
      return 'That email is already registered.';
    }
    return 'Something went wrong. Please try again.';
  }
}
