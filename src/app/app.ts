import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthCustomService } from './core/auth/auth-custom.service';

@Component({
    selector: 'app-root',
    imports: [
        RouterOutlet,
        RouterLink,
        RouterLinkActive
    ],
    templateUrl: './app.html',
    styleUrl: './app.scss'
})
export class App {

    private authService = inject(AuthCustomService);

    protected readonly title = signal('EquipmentRentalManagementClient');

    // Expose authentication state to the navigation template
    readonly currentUser = this.authService.currentUser;
    readonly isAuthenticated = this.authService.isAuthenticated;

    // Log out the current user
    logout(): void {
        this.authService.logout();
    }
}
