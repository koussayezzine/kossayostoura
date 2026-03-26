import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Trip {
    id: string;
    name: string;
    destination: string;
    startDate: string;
    endDate: string;
    status: 'draft' | 'planned' | 'completed';
    image: string;
    groupSize: number;
    activities: string[];
    packingProgress: number;
    budgetSpent: number;
    budgetTotal: number;
}

@Injectable({
    providedIn: 'root'
})
export class TripService {
    private readonly apiUrl = `${environment.apiUrl}/trips`;

    constructor(private http: HttpClient) { }

    /**
     * GET /api/trips
     * Récupère tous les voyages.
     */
    getTrips(): Observable<Trip[]> {
        return this.http.get<Trip[]>(this.apiUrl);
    }

    /**
     * GET /api/trips/{id}
     * Récupère un voyage par son identifiant.
     */
    getTripById(id: string): Observable<Trip> {
        return this.http.get<Trip>(`${this.apiUrl}/${id}`);
    }

    /**
     * POST /api/trips
     * Crée un nouveau voyage.
     */
    createTrip(trip: Omit<Trip, 'id'>): Observable<Trip> {
        return this.http.post<Trip>(this.apiUrl, trip);
    }

    /**
     * PUT /api/trips/{id}
     * Met à jour un voyage existant.
     */
    updateTrip(id: string, updates: Partial<Trip>): Observable<Trip> {
        return this.http.put<Trip>(`${this.apiUrl}/${id}`, updates);
    }

    /**
     * DELETE /api/trips/{id}
     * Supprime un voyage par son identifiant.
     */
    deleteTrip(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
