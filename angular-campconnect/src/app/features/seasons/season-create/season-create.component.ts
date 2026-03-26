import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { SeasonService, Season } from '../../../core/services/season.service';

@Component({
    selector: 'app-season-create',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './season-create.component.html',
    styleUrls: ['./season-create.component.css']
})
export class SeasonCreateComponent implements OnInit {

    form!: FormGroup;
    isSaving = false;
    errorMessage = '';
    successMessage = '';

    constructor(
        private fb: FormBuilder,
        private seasonService: SeasonService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.form = this.fb.group({
            startDate: ['', Validators.required],
            endDate: ['', Validators.required],
            priceModifier: [0], // optional — 0 is valid
            isOpen: [true, Validators.required],
            campsiteId: ['', Validators.required]
        });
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
            id: '',
            startDate: raw.startDate,
            endDate: raw.endDate,
            priceModifier: Number(raw.priceModifier) || 0,
            isOpen: raw.isOpen,
            campsiteId: raw.campsiteId.trim()
        };

        this.seasonService.createSeason(season).subscribe({
            next: () => {
                this.isSaving = false;
                this.successMessage = 'Saison créée avec succès !';
                setTimeout(() => this.router.navigate(['/seasons/list']), 1200);
            },
            error: (err) => {
                this.isSaving = false;
                this.errorMessage = 'Erreur lors de la création de la saison. Vérifiez que le backend est démarré.';
                console.error(err);
            }
        });
    }

    cancel(): void {
        this.router.navigate(['/seasons/list']);
    }
}
