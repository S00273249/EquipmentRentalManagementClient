import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginUserDto, RegisterUserDto, User } from '../models/user';

interface AuthResponse {
    token: string;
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

    private expiryTimer?: ReturnType<typeof setTimeout>;

    get token(): string | null {
        return this._token();
    }

    // Register a new user
    addUser(user: RegisterUserDto): Observable<User> {
        return this.http.post<User>(`${this.apiUrl}/register`, user);
    }

    // Log in and retrieve the authenticated user's details
    login(userCredentials: LoginUserDto): Observable<User> {
        return this.http
            .post<AuthResponse>(`${this.apiUrl}/login`, userCredentials)
            .pipe(
                tap(res => {
                    this._token.set(res.token);
                    this.startExpiryTimer(res.token);
                }),
                switchMap(() => this.http.get<User>(`${this.apiUrl}/me`)),
                tap(user => this._currentUser.set(user))
            );
    }

    // Log out and clear authentication state
    logout(): void {
        clearTimeout(this.expiryTimer);
        this._token.set(null);
        this._currentUser.set(null);
        this.router.navigate(['/login']);
    }

    // Read the token's expiry and start a timer
    private startExpiryTimer(token: string): void {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(base64));
        const msLeft = payload.exp * 1000 - Date.now();

        clearTimeout(this.expiryTimer);

        this.expiryTimer = setTimeout(() => this.logout(), msLeft);
    }
}