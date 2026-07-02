import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthenticationService } from '../../../../core/services/authentication-service';

@Component({
  selector: 'app-login-component',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login-component.html',
  styleUrl: './login-component.css',
})
export class LoginComponent {
  isPasswordFocus: boolean = false;
  constructor(
    private _AuthenticationService: AuthenticationService,
    private _Router: Router,
  ) {}
  loginForm: FormGroup = new FormGroup({
    email: new FormControl(null, [Validators.required, Validators.email]),
    password: new FormControl(null, [
      Validators.required,
      Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])\S{8,}$/),
    ]),
  });

  login() {
    console.log(this._AuthenticationService.loginAPI(this.loginForm.value));
    this._AuthenticationService.loginAPI(this.loginForm.value).subscribe({
      next: (res) => {
        console.log(res);
        if (res.message === 'success') {
          localStorage.setItem('userToken', res.token);
          this._AuthenticationService.isLoggedIn.next(true);
          this._Router.navigate(['/dashboard']);
        }
      },
    });
  }
}
