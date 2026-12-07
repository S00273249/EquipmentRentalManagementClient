import { Routes } from '@angular/router';
import { EquipmentList } from './features/equipment/pages/equipment-list/equipment-list';
import { EquipmentForm } from './features/equipment/pages/equipment-form/equipment-form';
import { CustomerList } from './features/customers/pages/customer-list/customer-list';
import { CustomerForm } from './features/customers/pages/customer-form/customer-form';
import { BookingList } from './features/bookings/pages/booking-list/booking-list';
import { BookingForm } from './features/bookings/pages/booking-form/booking-form';
import { MaintenanceList } from './features/maintenance/pages/maintenance-list/maintenance-list';
import { MaintenanceForm } from './features/maintenance/pages/maintenance-form/maintenance-form';
import { Register } from './features/auth/pages/register/register';
import { Login } from './features/auth/pages/login/login';
import { authGuard } from './core/auth/auth-guard';

// Define the application routes and the components displayed for each URL
export const routes: Routes = [
    // Redirect the root URL to the equipment inventory
    { path: '', redirectTo: 'equipment', pathMatch: 'full' },

    // Authentication routes
    { path: 'register', component: Register },
    { path: 'login', component: Login },

    // Equipment routes
    { path: 'equipment', component: EquipmentList },
    { path: 'equipment/new', component: EquipmentForm, canActivate: [authGuard] },
    { path: 'equipment/:id/edit', component: EquipmentForm, canActivate: [authGuard] },

    // Customer routes
    { path: 'customers', component: CustomerList },
    { path: 'customers/new', component: CustomerForm, canActivate: [authGuard] },
    { path: 'customers/:id/edit', component: CustomerForm, canActivate: [authGuard] },

    // Booking routes
    { path: 'bookings', component: BookingList },
    { path: 'bookings/new', component: BookingForm, canActivate: [authGuard] },
    { path: 'bookings/:id/edit', component: BookingForm, canActivate: [authGuard] },

    // Maintenance routes
    { path: 'maintenance', component: MaintenanceList },
    { path: 'maintenance/new', component: MaintenanceForm, canActivate: [authGuard] },
    { path: 'maintenance/:id/edit', component: MaintenanceForm, canActivate: [authGuard] }
];
