import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Maintenance, CreateMaintenanceDto } from '../models/maintenance';
import { environment } from '../../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class MaintenanceService {

    // Inject HttpClient to communicate with the backend API
    private http = inject(HttpClient);

    // Define the API endpoint for maintenance records
    private apiUrl = `${environment.apiUri}/maintenance`;

    // Retrieve all maintenance records, optionally filtering by equipment ID
    getMaintenanceRecords(equipmentId?: string): Observable<Maintenance[]> {
        let params = new HttpParams();

        // Add the equipment ID as a query parameter when a filter is provided
        if (equipmentId) {
            params = params.set('equipmentId', equipmentId);
        }

        return this.http.get<Maintenance[]>(this.apiUrl, { params });
    }

    // Retrieve a single maintenance record by its ID
    getMaintenanceRecordById(id: string): Observable<Maintenance> {
        return this.http.get<Maintenance>(`${this.apiUrl}/${id}`);
    }

    // Create a new maintenance record
    addMaintenanceRecord(maintenanceData: CreateMaintenanceDto): Observable<Maintenance> {
        return this.http.post<Maintenance>(this.apiUrl, maintenanceData);
    }

    // Update an existing maintenance record
    updateMaintenanceRecord(id: string, maintenanceData: CreateMaintenanceDto): Observable<Maintenance> {
        return this.http.put<Maintenance>(`${this.apiUrl}/${id}`, maintenanceData);
    }

    // Delete a maintenance record by its ID
    deleteMaintenanceRecord(id: string): Observable<Maintenance> {
        return this.http.delete<Maintenance>(`${this.apiUrl}/${id}`);
    }
}
