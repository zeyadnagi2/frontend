import { inject } from '@angular/core';
import { Router, CanActivateFn, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';
import { UserRole } from '../models';

export const authGuard: CanActivateFn = (route, state): boolean | UrlTree => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    const requiredRoles = route.data?.['roles'] as UserRole[];
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    if (authService.hasRole(requiredRoles)) {
      return true;
    }

    // Role not authorized — redirect to dashboard without firing a second navigation
    return router.createUrlTree(['/dashboard']);
  }

  // Not authenticated — redirect to login as a UrlTree (single atomic navigation, no loop)
  return router.createUrlTree(['/auth/login']);
};
