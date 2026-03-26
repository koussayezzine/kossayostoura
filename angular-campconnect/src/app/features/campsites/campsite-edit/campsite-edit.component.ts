import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { CampsiteService, Campsite } from '../../../core/services/campsite.service';

@Component({
    selector: 'app-campsite-edit',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './campsite-edit.component.html',
    styleUrls: ['./campsite-edit.component.css']
})
export class CampsiteEditComponent implements OnInit {

    form!: FormGroup;
    campsiteId = '';
    isLoading = true;
    isSaving = false;
    errorMessage = '';
    successMessage = '';

    constructor(
        private fb: FormBuilder,
        private campsiteService: CampsiteService,
        private router: Router,
        private route: ActivatedRoute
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

        // Read :id from the route
        this.campsiteId = this.route.snapshot.paramMap.get('id') ?? '';
        if (this.campsiteId) {
            this.loadCampsite(this.campsiteId);
        } else {
            this.errorMessage = 'Identifiant de camping manquant dans l\'URL.';
            this.isLoading = false;
        }
    }

    private loadCampsite(id: string): void {
        this.campsiteService.getCampsiteById(id).subscribe({
            next: (campsite) => {
                this.form.patchValue({
                    name: campsite.name,
                    location: campsite.location,
                    description: campsite.description,
                    price: campsite.price,
                    capacity: campsite.capacity,
                    rating: campsite.rating,
                    reviewCount: campsite.reviewCount,
                    images: campsite.images?.join(', ') ?? '',
                    amenities: campsite.amenities?.join(', ') ?? '',
                    available: campsite.available
                });
                this.isLoading = false;
            },
            error: (err) => {
                this.errorMessage = 'Impossible de charger les données du camping.';
                this.isLoading = false;
                console.error(err);
            }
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
            id: this.campsiteId,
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

        this.campsiteService.updateCampsite(this.campsiteId, campsite).subscribe({
            next: () => {
                this.isSaving = false;
                this.successMessage = 'Camping mis à jour avec succès !';
                setTimeout(() => this.router.navigate(['/campsites/list']), 1200);
            },
            error: (err) => {
                this.isSaving = false;
                this.errorMessage = 'Erreur lors de la mise à jour du camping.';
                console.error(err);
            }
        });
    }

    cancel(): void {
        this.router.navigate(['/campsites/list']);
    }
}
