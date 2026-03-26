import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * HttpInterceptor fonctionnel pour ajouter automatiquement le token JWT aux requêtes
 * et gérer les réponses d'erreur.
 */
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);

    // Ajouter le token JWT si disponible
    const token = authService.getToken();
    if (token) {
        req = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
    }

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            if (error.status === 401) {
                // Token expiré ou invalide - déconnecter l'utilisateur
                authService.logout();
                // Rediriger vers login si nécessaire
                window.location.href = '/auth/login';
            }

            // Retourner l'erreur
            const errorMessage = error.error?.message || error.message || 'Erreur serveur';
            return throwError(() => new Error(errorMessage));
        })
    );
};

