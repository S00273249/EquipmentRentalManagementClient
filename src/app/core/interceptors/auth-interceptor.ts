import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { catchError, switchMap, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { AuthCustomService } from '../auth/auth-custom.service';
import { environment } from '../../../environments/environment';

// Attach the access token to a request when one is available
function withToken(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
    // Angular HTTP requests are immutable, so clone the request to add the Authorization header.
    return token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
}

// Identify authentication routes that should not trigger a refresh
function isAuthPath(url: string): boolean {
    const authPaths = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

    // Exclude authentication endpoints to prevent failed authentication requests triggering refresh attempts.
    return authPaths.some(path => url.startsWith(`${environment.apiUri}${path}`));
}

export const AuthInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthCustomService);

    // Do not attach tokens to requests sent to other servers
    if (!req.url.startsWith(environment.apiUri)) {
        return next(req);
    }

    return next(withToken(req, authService.token)).pipe(
        catchError((err) => {
            console.log('Request failed ' + err.status);

            // Handle 401 responses from protected API requests
            if (err.status === 401 && !isAuthPath(req.url)) {
                // Attempt to obtain a new access token
                return authService.refresh().pipe(
                    catchError(() => {
                        // The refresh token is no longer valid, so log out
                        authService.logout();
                        return throwError(() => err);
                    }),
                    // Retry the original request using the new access token
                    switchMap(newToken => next(withToken(req, newToken)))
                );
            }

            return throwError(() => err);
        })
    );
};
