import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Route Guard: blocks access to protected routes (like /cart) if the user is not logged in.
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Redirect to /login with a query parameter explaining why they were redirected
  router.navigate(['/login'], { queryParams: { reason: 'auth' } });
  return false;
};
