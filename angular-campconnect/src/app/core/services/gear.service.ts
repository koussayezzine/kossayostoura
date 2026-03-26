import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface GearItem {
    id: string;
    name: string;
    category: string;
    description: string;
    rentPrice: number;
    buyPrice: number;
    rating: number;
    reviewCount: number;
    images: string[];
    specifications: Record<string, string>;
    available: boolean;
    inStock: number;
}

@Injectable({
    providedIn: 'root'
})
export class GearService {
    private readonly apiUrl = `${environment.apiUrl}/gear`;

    constructor(private http: HttpClient) { }

    /**
     * GET /api/gear
     * Récupère tous les équipements avec filtres optionnels.
     */
    getGear(filters?: { category?: string; maxPrice?: number }): Observable<GearItem[]> {
        let params = new HttpParams();
        
        if (filters?.category) {
            params = params.set('category', filters.category);
        }
        
        if (filters?.maxPrice !== undefined) {
            params = params.set('maxPrice', filters.maxPrice.toString());
        }

        return this.http.get<GearItem[]>(this.apiUrl, { params });
    }

    /**
     * GET /api/gear/{id}
     * Récupère un équipement par son identifiant.
     */
    getGearById(id: string): Observable<GearItem> {
        return this.http.get<GearItem>(`${this.apiUrl}/${id}`);
    }

    /**
     * POST /api/gear
     * Crée un nouvel équipement.
     */
    createGear(gear: Omit<GearItem, 'id'>): Observable<GearItem> {
        return this.http.post<GearItem>(this.apiUrl, gear);
    }

    /**
     * PUT /api/gear/{id}
     * Met à jour un équipement existant.
     */
    updateGear(id: string, gear: Partial<GearItem>): Observable<GearItem> {
        return this.http.put<GearItem>(`${this.apiUrl}/${id}`, gear);
    }

    /**
     * DELETE /api/gear/{id}
     * Supprime un équipement par son identifiant.
     */
    deleteGear(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    /**
     * GET /api/gear/search
     * Recherche des équipements par terme.
     */
    searchGear(query: string): Observable<GearItem[]> {
        let params = new HttpParams().set('query', query);
        return this.http.get<GearItem[]>(`${this.apiUrl}/search`, { params });
    }

    /**
     * GET /api/gear/categories
     * Récupère toutes les catégories d'équipement.
     */
    getCategories(): Observable<string[]> {
        return this.http.get<string[]>(`${this.apiUrl}/categories`);
    }
}
