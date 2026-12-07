import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { AuthCustomService } from '../auth/auth-custom.service';
import { environment } from '../../../environments/environment';

export const AuthInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthCustomService);

    const apiUri = environment.apiUri;
    const jwt = authService.token;

    // We don't want to attach our token to requests to other servers
    const authRequest = req.url.startsWith(apiUri) && jwt
        ? req.clone({ setHeaders: { Authorization: `Bearer ${jwt}` } })
        : req;

    return next(authRequest).pipe(
        catchError((err) => {
            console.log('Request failed ' + err.status);

            // Handle missing or invalid JWT (401)
            if (err.status === 401 && req.url.startsWith(apiUri)) {
                authService.logout();
            }

            return throwError(() => err);
        })
    );
};
