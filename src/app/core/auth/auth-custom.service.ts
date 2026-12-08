import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, finalize, map, shareReplay, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginUserDto, RegisterUserDto, User } from '../models/user';

// The API returns the access token after a successful login or refresh
interface AuthResponse {
    token: string;
}

// What the API puts inside the JWT payload
interface TokenPayload {
    sub: string;
    email: string;
    name: string;
    iat: number;
    exp: number;
}

@Injectable({
    providedIn: 'root',
})
export class AuthCustomService {

    // Base URL for the authentication endpoints
    private readonly apiUrl = `${environment.apiUri}/auth`;

    private http = inject(HttpClient);
    private router = inject(Router);

    // Private, writable state: only this service can change it
    private readonly _token = signal<string | null>(null);
    private readonly _currentUser = signal<User | null>(null);

    // Public, read-only state for components to use
    readonly currentUser = this._currentUser.asReadonly();
    readonly isAuthenticated = computed(() => this._token() !== null);

    // Timer used to automatically refresh the access token before it expires
    private refreshTimer?: ReturnType<typeof setTimeout>;

    // Store an in-progress refresh request so multiple requests can share it
    private refreshInProgress$?: Observable<string>;

    get token(): string | null {
        return this._token();
    }

    // Register a new user
    addUser(user: RegisterUserDto): Observable<User> {
        return this.http.post<User>(`${this.apiUrl}/register`, user);
    }

    // Decode the JWT and return its payload
    private decodeToken(token: string): TokenPayload {
        // Convert the Base64URL characters into standard Base64 before decoding
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');

        return JSON.parse(atob(base64)) as TokenPayload;
    }

    // Schedule a refresh before the access token expires
    private scheduleRefresh(payload: TokenPayload): void {

        // JWT expiry is stored as Unix time in seconds, so convert it to milliseconds
        const msLeft = payload.exp * 1000 - Date.now();

        // Request a new token 30 seconds before the current token expires
        const refreshIn = Math.max(msLeft - 30_000, 0);

        // Clear any previously scheduled refresh before creating a new one
        clearTimeout(this.refreshTimer);

        this.refreshTimer = setTimeout(() => {
            this.refresh().subscribe({
                error: () => this.logout()
            });
        }, refreshIn);
    }

    // Store the access token and user details from the JWT
    private setSession(res: AuthResponse): void {
        this._token.set(res.token);

        // Decode the payload to obtain the user details and token expiry
        const payload = this.decodeToken(res.token);

        // Store the authenticated user's details for use throughout the application
        this._currentUser.set({
            _id: payload.sub,
            name: payload.name,
            email: payload.email
        });

        // Schedule the next refresh using the token's expiry time
        this.scheduleRefresh(payload);
    }

    // Clear the local authentication state
    private clearSession(): void {
        // Stop the automatic refresh timer when the user logs out
        clearTimeout(this.refreshTimer);

        this._token.set(null);
        this._currentUser.set(null);
    }

    // Log in and establish the authenticated session
    login(userCredentials: LoginUserDto): Observable<void> {
        return this.http
            // withCredentials allows the browser to receive the HTTP-only refresh token cookie
            .post<AuthResponse>(`${this.apiUrl}/login`, userCredentials, { withCredentials: true })
            .pipe(
                // Store the access token and user details returned by the API
                tap(res => this.setSession(res)),
                map(() => undefined)
            );
    }

    // Swap the refresh-token cookie for a new access token
    refresh(): Observable<string> {

        // Only send one refresh request if multiple parts of the application request a refresh
        if (!this.refreshInProgress$) {
            this.refreshInProgress$ = this.http
                // The browser automatically sends the HTTP-only refresh token cookie
                .post<AuthResponse>(`${this.apiUrl}/refresh`, {}, { withCredentials: true })
                .pipe(
                    // Update the local session with the newly issued access token
                    tap(res => this.setSession(res)),
                    map(res => res.token),

                    // Clear the stored observable when the refresh request finishes
                    finalize(() => this.refreshInProgress$ = undefined),

                    // Share the same refresh request and result with all subscribers
                    shareReplay(1)
                );
        }

        return this.refreshInProgress$;
    }

    // Log out and invalidate the refresh token on the backend
    logout(): void {

        // Ask the backend to revoke the refresh token and clear its cookie
        this.http
            .post(`${this.apiUrl}/logout`, {}, { withCredentials: true })
            .subscribe({ error: () => { } });

        // Clear the local session immediately, regardless of the backend response
        this.clearSession();

        // Return the user to the login page
        this.router.navigate(['/login']);
    }
}
