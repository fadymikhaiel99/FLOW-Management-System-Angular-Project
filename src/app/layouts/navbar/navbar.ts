import { Component, OnInit } from '@angular/core';
import { Router, RouterLinkWithHref } from '@angular/router';
import { AuthenticationService } from '../../core/services/authentication-service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLinkWithHref],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  isLoggedIn: boolean = false;
  constructor(
    private _AuthenticationService: AuthenticationService,
    private _Router: Router,
  ) {}
  ngOnInit(): void {
    this._AuthenticationService.isLoggedIn.subscribe({
      next: (value) => {
        this.isLoggedIn = value;
        console.log('Login Status:', value);
      },
    });
  }
  logout() {
    this._AuthenticationService.logout();
    this._Router.navigate(['/login']);
  }
}
