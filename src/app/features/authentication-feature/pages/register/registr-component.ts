import { Component } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthenticationService } from '../../../../core/services/authentication-service';
import { minLength } from '@angular/forms/signals';

@Component({
  selector: 'app-registr-component',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registr-component.html',
  styleUrl: './registr-component.css',
})
export class RegistrComponent {
  isPasswordFocus: boolean = false;
  isPhoneValid: boolean = false;
  constructor(
    private _AuthenticationService: AuthenticationService,
    private _Router: Router,
  ) {}
  registerationForm: FormGroup = new FormGroup(
    {
      name: new FormControl(null, [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(20),
      ]),
      email: new FormControl(null, [Validators.required, Validators.email]),
      password: new FormControl(null, [
        Validators.required,
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])\S{8,}$/),
      ]),
      rePassword: new FormControl(null, [
        Validators.required,
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])\S{8,}$/),
      ]),
      phone: new FormControl(null, [
        Validators.required,
        Validators.pattern(/^01[0125][0-9]{8}$/gm),
      ]),
    },
    { validators: this.matchPass },
  );

  register() {
    if (this.registerationForm.valid) {
      console.log(this.registerationForm);
      this._AuthenticationService.registerAPI(this.registerationForm.value).subscribe({
        next: (res) => {
          console.log(res);
          if (res.message === 'success') {
            this._Router.navigate(['/login']);
          }
        },
      });
    }
  }
  matchPass(group: AbstractControl) {
    const pass = group.get('password')?.value;
    const rePass = group.get('rePassword')?.value;
    if (pass == rePass) {
      return null;
    } else {
      return { missMatch: true };
    }
  }
}
