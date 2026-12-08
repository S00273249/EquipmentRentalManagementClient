import { Component, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RegisterUserDto } from '../../../../core/models/user';
import { AuthCustomService } from '../../../../core/auth/auth-custom.service';
import { notBlank } from '../../../../shared/validators/not-blank.validator';

@Component({
    selector: 'app-register',
    imports: [
        ReactiveFormsModule,
        RouterLink,
        MatButtonModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatProgressBarModule
    ],
    templateUrl: './register.html',
    styleUrl: './register.scss',
})
export class Register {

    private formBuilder = inject(FormBuilder);
    private authService = inject(AuthCustomService);
    private router = inject(Router);
    private location = inject(Location);
    private snackBar = inject(MatSnackBar);

    // Track the registration request
    saving = signal(false);

    // Create the registration form and define its validation rules
    registerForm = this.formBuilder.nonNullable.group({
        name: ['', [
            Validators.required,
            Validators.minLength(1),
            notBlank
        ]],
        email: ['', [
            Validators.required,
            Validators.email,
            notBlank
        ]],
        password: ['', [
            Validators.required,
            Validators.minLength(6),
            Validators.maxLength(64),
            notBlank
        ]]
    });

    // Return to the previous page
    cancel(): void {
        this.router.navigateByUrl('/equipment');
    }

    // Validate and submit the registration form
    onSubmit(): void {

        if (this.saving()) {
            return;
        }

        if (this.registerForm.invalid) {
            this.registerForm.markAllAsTouched();
            return;
        }

        const { name, email, password } = this.registerForm.getRawValue();

        const userData: RegisterUserDto = {
            name,
            email,
            password
        };

        this.saving.set(true);

        // Disable the form while registration is being processed.
        this.registerForm.disable();

        this.authService.addUser(userData).subscribe({
            next: () => {
                this.snackBar.open('Account registered successfully. You can now log in.', 'Close', {
                    duration: 10000
                });

                // Redirect to login after the account has been created successfully.
                this.router.navigate(['/login']);
            },
            error: (error: Error) => {
                this.snackBar.open(error.message || 'Unable to register your account. Please try again.', 'Close', {
                    duration: 10000
                });

                // Re-enable the form so the user can correct their details and try again.
                this.saving.set(false);
                this.registerForm.enable();
            }
        });
    }
}
