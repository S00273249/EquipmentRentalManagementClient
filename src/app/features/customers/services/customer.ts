import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Customer, CreateCustomerDto } from '../models/customer';
import { environment } from '../../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class CustomerService {

    private apiUrl = `${environment.apiUri}/customers`;

    constructor(private http: HttpClient) { }

    // Retrieve all customers
    getCustomers(): Observable<Customer[]> {
        return this.http.get<Customer[]>(this.apiUrl);
    }

    // Retrieve a customer by ID
    getCustomerById(id: string): Observable<Customer> {
        return this.http.get<Customer>(`${this.apiUrl}/${id}`);
    }

    // Create a new customer
    addCustomer(customer: CreateCustomerDto): Observable<Customer> {
        return this.http.post<Customer>(this.apiUrl, customer);
    }

    // Update an existing customer
    updateCustomer(id: string, customer: CreateCustomerDto): Observable<Customer> {
        return this.http.put<Customer>(`${this.apiUrl}/${id}`, customer);
    }

    // Delete a customer
    deleteCustomer(id: string): Observable<Customer> {
        return this.http.delete<Customer>(`${this.apiUrl}/${id}`);
    }

}
