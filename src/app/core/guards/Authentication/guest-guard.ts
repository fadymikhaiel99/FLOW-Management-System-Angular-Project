import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from '../../services/authentication-service';

export const guestGuard: CanActivateFn = (route, state) => {
  let _AuthenticationService = inject(AuthenticationService);
  let _Router = inject(Router);

  if (!_AuthenticationService.isAuthenticated()) {
    return true;
  } else {
    return _Router.createUrlTree(['/dashboard']);
  }
};
