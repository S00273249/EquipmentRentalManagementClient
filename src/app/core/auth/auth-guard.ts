import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthCustomService } from './auth-custom.service';

// Prevent unauthenticated users from accessing protected routes
export const authGuard: CanActivateFn = (route, state) => {

    const authService = inject(AuthCustomService);
    const router = inject(Router);

    // Allow navigation when the user is authenticated
    if (authService.isAuthenticated()) {
        return true;
    }

    // Redirect to login and preserve the originally requested URL
    return router.createUrlTree(['/login'], {
        queryParams: { returnUrl: state.url }
    });
};
