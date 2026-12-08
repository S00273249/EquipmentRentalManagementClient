import { Component, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AuthCustomService } from '../../../../core/auth/auth-custom.service';
import { LoginUserDto } from '../../../../core/models/user';
import { notBlank } from '../../../../shared/validators/not-blank.validator';

@Component({
    selector: 'app-login',
    imports: [
        ReactiveFormsModule,
        RouterLink,
        MatButtonModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatProgressBarModule
    ],
    templateUrl: './login.html',
    styleUrl: './login.scss',
})
export class Login {

    private formBuilder = inject(FormBuilder);
    private authService = inject(AuthCustomService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private location = inject(Location);
    private snackBar = inject(MatSnackBar);

    // Track the login request
    submitting = signal(false);

    // Create the login form and define its validation rules
    loginForm = this.formBuilder.nonNullable.group({
        email: ['', [
            Validators.required,
            Validators.email,
            notBlank
        ]],
        password: ['', [
            Validators.required,
            Validators.minLength(6),
            notBlank
        ]]
    });

    // Return to the previous page
    cancel(): void {
        this.router.navigateByUrl('/equipment');
    }

    // Validate and submit the login form
    onSubmit(): void {

        // Prevent another login request while one is already in progress.
        if (this.submitting()) {
            return;
        }

        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched();
            return;
        }

        const { email, password } = this.loginForm.getRawValue();

        const userCredentials: LoginUserDto = {
            email,
            password
        };

        this.submitting.set(true);
        this.loginForm.disable();

        this.authService
            .login(userCredentials)
            .pipe(
                // Restore the form and loading state whether the request succeeds or fails.
                finalize(() => {
                    this.submitting.set(false);
                    this.loginForm.enable();
                })
            )
            .subscribe({
                next: () => {
                    // Retrieve the originally requested URL, if one was provided
                    const returnUrl = this.route.snapshot.queryParams['returnUrl'];

                    // Only allow navigation to URLs within this application.
                    // Prevent external redirects by rejecting URLs beginning with "//".
                    const destination = typeof returnUrl === 'string'
                        && returnUrl.startsWith('/')
                        && !returnUrl.startsWith('//')
                        ? returnUrl
                        : '/equipment';

                    this.router.navigateByUrl(destination);
                },
                error: () => {
                    this.snackBar.open('Incorrect email or password', 'Dismiss', {
                        duration: 15000,
                        panelClass: ['error-snackbar']
                    });
                }
            });
    }
}
