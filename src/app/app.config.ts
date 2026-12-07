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
        provideHttpClient(withInterceptors([errorInterceptor, AuthInterceptor])),
        provideAppInitializer(() => {
            const authService = inject(AuthCustomService);
            return authService.refresh().pipe(catchError(() => of(null)));
        })
    ]
};
