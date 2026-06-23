import { inject } from '@angular/core';
import { Router, CanActivateFn, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';
import { UserRole } from '../models';

export const authGuard: CanActivateFn = (route, state): boolean | UrlTree => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    const user = authService.currentUserValue;
    const isCourier = user?.role === UserRole.Courier;
    const targetUrl = state.url;

    // Segregate courier routes
    if (isCourier) {
      if (!targetUrl.startsWith('/courier') && !targetUrl.startsWith('/notifications') && targetUrl !== '/auth/login') {
        return router.createUrlTree(['/courier/dashboard']);
      }
    } else {
      if (targetUrl.startsWith('/courier')) {
        return router.createUrlTree(['/dashboard']);
      }
    }

    const requiredRoles = route.data?.['roles'] as UserRole[];
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    if (authService.hasRole(requiredRoles)) {
      return true;
    }

    // Role not authorized — redirect to appropriate dashboard
    return isCourier 
      ? router.createUrlTree(['/courier/dashboard']) 
      : router.createUrlTree(['/dashboard']);
  }

  // Not authenticated — redirect to login
  return router.createUrlTree(['/auth/login']);
};

