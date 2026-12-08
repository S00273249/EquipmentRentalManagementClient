import { ApplicationConfig, provideAppInitializer, provideBrowserGlobalErrorListeners, inject } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { catchError, of } from 'rxjs';
import { routes } from './app.routes';
import { AuthCustomService } from './core/auth/auth-custom.service';
import { AuthInterceptor } from './core/interceptors/auth-interceptor';
import { errorInterceptor } from './core/interceptors/error-interceptor';

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideRouter(routes),

        // Register the HTTP interceptors for handling API errors and authentication.
        provideHttpClient(withInterceptors([errorInterceptor, AuthInterceptor])),

        // Attempt to restore an existing authenticated session before the application finishes initialising.
        provideAppInitializer(() => {
            const authService = inject(AuthCustomService);

            // Allow the application to start even if no valid refresh token is available.
            return authService.refresh().pipe(catchError(() => of(null)));
        })
    ]
};
