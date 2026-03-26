import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Campsite {
    id: string;
    name: string;
    location: string;
    description: string;
    price: number;
    rating: number;
    reviewCount: number;
    images: string[];
    amenities: string[];
    capacity: number;
    available: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class CampsiteService {

    private readonly apiUrl = `${environment.apiUrl}/campsites`;

    constructor(private http: HttpClient) { }

    /**
     * GET /api/campsites
     * Récupère tous les campings.
     */
    getAllCampsites(): Observable<Campsite[]> {
        return this.http.get<Campsite[]>(this.apiUrl);
    }

    /**
     * GET /api/campsites/{id}
     * Récupère un camping par son identifiant.
     */
    getCampsiteById(id: string): Observable<Campsite> {
        return this.http.get<Campsite>(`${this.apiUrl}/${id}`);
    }

    /**
     * POST /api/campsites
     * Crée un nouveau camping.
     */
    createCampsite(campsite: Campsite): Observable<Campsite> {
        return this.http.post<Campsite>(this.apiUrl, campsite);
    }

    /**
     * PUT /api/campsites/{id}
     * Met à jour un camping existant.
     */
    updateCampsite(id: string, campsite: Campsite): Observable<Campsite> {
        return this.http.put<Campsite>(`${this.apiUrl}/${id}`, campsite);
    }

    /**
     * DELETE /api/campsites/{id}
     * Supprime un camping par son identifiant.
     */
    deleteCampsite(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
