import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { SeasonService, Season } from '../../../core/services/season.service';

@Component({
    selector: 'app-season-edit',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './season-edit.component.html',
    styleUrls: ['./season-edit.component.css']
})
export class SeasonEditComponent implements OnInit {

    form!: FormGroup;
    seasonId = '';
    isLoading = true;
    isSaving = false;
    errorMessage = '';
    successMessage = '';

    constructor(
        private fb: FormBuilder,
        private seasonService: SeasonService,
        private router: Router,
        private route: ActivatedRoute
    ) { }

    ngOnInit(): void {
        this.form = this.fb.group({
            startDate: ['', Validators.required],
            endDate: ['', Validators.required],
            priceModifier: [0],
            isOpen: [true, Validators.required],
            campsiteId: ['', Validators.required]
        });

        this.seasonId = this.route.snapshot.paramMap.get('id') ?? '';
        if (this.seasonId) {
            this.loadSeason(this.seasonId);
        } else {
            this.errorMessage = 'Identifiant de saison manquant dans l\'URL.';
            this.isLoading = false;
        }
    }

    private loadSeason(id: string): void {
        this.seasonService.getSeasonById(id).subscribe({
            next: (season) => {
                // Format dates to yyyy-MM-dd for <input type="date">
                this.form.patchValue({
                    startDate: this.toDateInput(season.startDate),
                    endDate: this.toDateInput(season.endDate),
                    priceModifier: season.priceModifier ?? 0,
                    isOpen: season.isOpen ?? true,
                    campsiteId: season.campsiteId ?? ''
                });
                this.isLoading = false;
            },
            error: (err) => {
                this.errorMessage = 'Impossible de charger les données de la saison.';
                this.isLoading = false;
                console.error(err);
            }
        });
    }

    /** Safely format any date string to yyyy-MM-dd for input[type=date] */
    private toDateInput(dateStr: string): string {
        if (!dateStr) return '';
        try {
            return new Date(dateStr).toISOString().split('T')[0];
        } catch {
            return dateStr;
        }
    }

    hasError(field: string, error: string): boolean {
        const ctrl = this.form.get(field);
        return !!(ctrl?.hasError(error) && ctrl?.touched);
    }

    onSubmit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.isSaving = true;
        this.errorMessage = '';

        const raw = this.form.value;
        const season: Season = {
            id: this.seasonId,
            startDate: raw.startDate,
            endDate: raw.endDate,
            priceModifier: Number(raw.priceModifier) || 0,
            isOpen: raw.isOpen,
            campsiteId: raw.campsiteId.trim()
        };

        this.seasonService.updateSeason(this.seasonId, season).subscribe({
            next: () => {
                this.isSaving = false;
                this.successMessage = 'Saison mise à jour avec succès !';
                setTimeout(() => this.router.navigate(['/seasons/list']), 1200);
            },
            error: (err) => {
                this.isSaving = false;
                this.errorMessage = 'Erreur lors de la mise à jour de la saison.';
                console.error(err);
            }
        });
    }

    cancel(): void {
        this.router.navigate(['/seasons/list']);
    }
}
