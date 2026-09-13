import { Component, inject } from '@angular/core';
import { Router, RouterLinkWithHref } from '@angular/router';
import { AuthenticationService } from '../../core/services/authentication-service';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-navbar',
  imports: [RouterLinkWithHref],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  private _AuthenticationService = inject(AuthenticationService);
  private _Router = inject(Router);

  // toSignal keeps this reactive under zoneless change detection -- a plain
  // property set inside .subscribe() wouldn't reliably trigger a re-render
  // (this app has no zone.js). This also means the navbar now updates
  // correctly even in the (currently rare) case of staying on the same
  // route while auth state changes, e.g. a 401 auto-logout.
  isLoggedIn = toSignal(this._AuthenticationService.isLoggedIn, { initialValue: false });

  logout() {
    this._AuthenticationService.logout();
    this._Router.navigate(['/login']);
  }
}
