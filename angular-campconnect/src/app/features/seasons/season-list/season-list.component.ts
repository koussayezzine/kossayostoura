import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { SeasonService, Season } from '../../../core/services/season.service';

@Component({
    selector: 'app-season-list',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './season-list.component.html',
    styleUrls: ['./season-list.component.css']
})
export class SeasonListComponent implements OnInit {

    seasons: Season[] = [];
    isLoading = true;
    errorMessage = '';
    deletingId: string | null = null;

    constructor(
        private seasonService: SeasonService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.loadSeasons();
    }

    loadSeasons(): void {
        this.isLoading = true;
        this.errorMessage = '';
        this.seasonService.getAllSeasons().subscribe({
            next: (data) => {
                this.seasons = data;
                this.isLoading = false;
            },
            error: (err) => {
                this.errorMessage = 'Impossible de charger les saisons. Vérifiez que le backend est démarré sur http://localhost:8089.';
                this.isLoading = false;
                console.error(err);
            }
        });
    }

    navigateToCreate(): void {
        this.router.navigate(['/seasons/create']);
    }

    navigateToEdit(id: string): void {
        this.router.navigate(['/seasons/edit', id]);
    }

    deleteSeason(id: string): void {
        if (!confirm('Êtes-vous sûr de vouloir supprimer cette saison ?')) return;
        this.deletingId = id;
        this.seasonService.deleteSeason(id).subscribe({
            next: () => {
                this.seasons = this.seasons.filter(s => s.id !== id);
                this.deletingId = null;
            },
            error: (err) => {
                this.errorMessage = 'Erreur lors de la suppression de la saison.';
                this.deletingId = null;
                console.error(err);
            }
        });
    }

    formatDate(dateStr: string): string {
        if (!dateStr) return '—';
        return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
    }
}
