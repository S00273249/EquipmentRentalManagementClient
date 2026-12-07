import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, finalize, map, shareReplay, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginUserDto, RegisterUserDto, User } from '../models/user';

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

    private readonly apiUrl = `${environment.apiUri}/auth`;

    private http = inject(HttpClient);
    private router = inject(Router);

    // Private, writable state: only this service can change it
    private readonly _token = signal<string | null>(null);
    private readonly _currentUser = signal<User | null>(null);

    // Public, read-only state for components to use
    readonly currentUser = this._currentUser.asReadonly();
    readonly isAuthenticated = computed(() => this._token() !== null);

    private refreshTimer?: ReturnType<typeof setTimeout>;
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
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(base64)) as TokenPayload;
    }

    // Schedule a refresh before the access token expires
    private scheduleRefresh(payload: TokenPayload): void {
        const msLeft = payload.exp * 1000 - Date.now();
        const refreshIn = Math.max(msLeft - 30_000, 0);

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

        const payload = this.decodeToken(res.token);

        this._currentUser.set({
            _id: payload.sub,
            name: payload.name,
            email: payload.email
        });

        this.scheduleRefresh(payload);
    }

    // Clear the local authentication state
    private clearSession(): void {
        clearTimeout(this.refreshTimer);
        this._token.set(null);
        this._currentUser.set(null);
    }

    // Log in and establish the authenticated session
    login(userCredentials: LoginUserDto): Observable<void> {
        return this.http
            .post<AuthResponse>(`${this.apiUrl}/login`, userCredentials, { withCredentials: true })
            .pipe(
                tap(res => this.setSession(res)),
                map(() => undefined)
            );
    }

    // Swap the refresh-token cookie for a new access token
    refresh(): Observable<string> {
        if (!this.refreshInProgress$) {
            this.refreshInProgress$ = this.http
                .post<AuthResponse>(`${this.apiUrl}/refresh`, {}, { withCredentials: true })
                .pipe(
                    tap(res => this.setSession(res)),
                    map(res => res.token),
                    finalize(() => this.refreshInProgress$ = undefined),
                    shareReplay(1)
                );
        }

        return this.refreshInProgress$;
    }

    // Log out and invalidate the refresh token on the backend
    logout(): void {
        this.http
            .post(`${this.apiUrl}/logout`, {}, { withCredentials: true })
            .subscribe({ error: () => { } });

        this.clearSession();
        this.router.navigate(['/login']);
    }
}
