import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { CampsiteService, Campsite } from '../../../core/services/campsite.service';

@Component({
    selector: 'app-campsite-list',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './campsite-list.component.html',
    styleUrls: ['./campsite-list.component.css']
})
export class CampsiteListComponent implements OnInit {

    campsites: Campsite[] = [];
    isLoading = true;
    errorMessage = '';
    deletingId: string | null = null;

    constructor(
        private campsiteService: CampsiteService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.loadCampsites();
    }

    loadCampsites(): void {
        this.isLoading = true;
        this.errorMessage = '';
        this.campsiteService.getAllCampsites().subscribe({
            next: (data) => {
                this.campsites = data;
                this.isLoading = false;
            },
            error: (err) => {
                this.errorMessage = 'Impossible de charger les campings. Vérifiez que le backend est démarré sur http://localhost:8089.';
                this.isLoading = false;
                console.error(err);
            }
        });
    }

    navigateToCreate(): void {
        this.router.navigate(['/campsites/create']);
    }

    navigateToEdit(id: string): void {
        this.router.navigate(['/campsites/edit', id]);
    }

    deleteCampsite(id: string): void {
        if (!confirm('Êtes-vous sûr de vouloir supprimer ce camping ?')) return;
        this.deletingId = id;
        this.campsiteService.deleteCampsite(id).subscribe({
            next: () => {
                this.campsites = this.campsites.filter(c => c.id !== id);
                this.deletingId = null;
            },
            error: (err) => {
                this.errorMessage = 'Erreur lors de la suppression du camping.';
                this.deletingId = null;
                console.error(err);
            }
        });
    }
}
