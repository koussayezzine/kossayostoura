import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CampsiteService, Campsite } from '../../../core/services/campsite.service';

@Component({
    selector: 'app-campsite-create',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './campsite-create.component.html',
    styleUrls: ['./campsite-create.component.css']
})
export class CampsiteCreateComponent implements OnInit {

    form!: FormGroup;
    isSaving = false;
    errorMessage = '';
    successMessage = '';

    constructor(
        private fb: FormBuilder,
        private campsiteService: CampsiteService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.form = this.fb.group({
            name: ['', [Validators.required, Validators.minLength(3)]],
            location: ['', [Validators.required, Validators.minLength(3)]],
            description: [''],
            price: [0, [Validators.required, Validators.min(0)]],
            capacity: [1, [Validators.required, Validators.min(1)]],
            rating: [0],
            reviewCount: [0],
            images: [''],
            amenities: [''],
            available: [true]
        });
    }

    /** Helper to check if a field has a specific error and has been touched */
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
        const campsite: Campsite = {
            id: '',
            name: raw.name.trim(),
            location: raw.location.trim(),
            description: raw.description?.trim() ?? '',
            price: Number(raw.price),
            rating: Number(raw.rating) || 0,
            reviewCount: Number(raw.reviewCount) || 0,
            images: raw.images ? raw.images.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
            amenities: raw.amenities ? raw.amenities.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
            capacity: Number(raw.capacity),
            available: raw.available
        };

        this.campsiteService.createCampsite(campsite).subscribe({
            next: () => {
                this.isSaving = false;
                this.successMessage = 'Camping créé avec succès !';
                setTimeout(() => this.router.navigate(['/campsites/list']), 1200);
            },
            error: (err) => {
                this.isSaving = false;
                this.errorMessage = 'Erreur lors de la création du camping. Vérifiez que le backend est démarré.';
                console.error(err);
            }
        });
    }

    cancel(): void {
        this.router.navigate(['/campsites/list']);
    }
}
