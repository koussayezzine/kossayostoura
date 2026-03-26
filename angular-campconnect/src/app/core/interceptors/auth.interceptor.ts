import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * Functional Interceptor to add JWT token to every request targeting the backend API
 * and handle authentication errors.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const token = authService.getToken();

    // Clone the request and add the Authorization header if token exists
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
                if (window.location.pathname !== '/auth/login') {
                    window.location.href = '/auth/login';
                }
            }
            
            // Retourner l'erreur pour que le composant puisse la gérer
            return throwError(() => error);
        })
    );
};

