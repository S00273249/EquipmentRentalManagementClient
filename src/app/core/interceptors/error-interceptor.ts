import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

// Convert HTTP status codes into messages that are easier for users to understand.
export function friendlyMessage(error: HttpErrorResponse): string {
    switch (error.status) {
        case 0:
            return 'Cannot reach the server. Check that the API is running.';
        case 400:
            return 'Some of the data was not valid.';
        case 401:
            return 'Please log in to continue.';
        case 403:
            return 'You are not allowed to do that.';
        case 404:
            return 'The item you asked for could not be found.';
        case 409:
            return 'An account with this email address already exists.';
        default:
            return 'Something went wrong on the server. Please try again later.';
    }
}

// Handle HTTP errors globally so individual components do not need to format every error response.
export const errorInterceptor: HttpInterceptorFn = (req, next) =>
    next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            // Log the original HTTP error details to help with debugging.
            console.error(
                `HTTP ${error.status} ${req.method} ${req.url}`,
                error
            );

            // Pass a user-friendly error message to the component handling the request.
            return throwError(() => new Error(friendlyMessage(error)));
        })
    );
