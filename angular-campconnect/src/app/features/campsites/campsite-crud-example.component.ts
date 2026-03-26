import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CampsiteService, Campsite } from '../../core/services/campsite.service';

@Component({
    selector: 'app-campsite-crud-example',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule],
    template: `
        <div class="container">
            <h1>Gestion des Campings - Exemple CRUD</h1>
            
            <!-- Messages -->
            <div *ngIf="successMessage" class="alert alert-success">
                {{ successMessage }}
            </div>
            <div *ngIf="errorMessage" class="alert alert-danger">
                {{ errorMessage }}
            </div>

            <!-- Formulaire -->
            <div class="form-section">
                <h2>{{ isEditing ? 'Modifier' : 'Ajouter' }} un camping</h2>
                <form [formGroup]="campsiteForm" (ngSubmit)="saveCampsite()">
                    <div class="form-group">
                        <label>Nom</label>
                        <input type="text" formControlName="name" class="form-control" />
                    </div>
                    <div class="form-group">
                        <label>Localisation</label>
                        <input type="text" formControlName="location" class="form-control" />
                    </div>
                    <div class="form-group">
                        <label>Description</label>
                        <textarea formControlName="description" class="form-control"></textarea>
                    </div>
                    <div class="form-group">
                        <label>Prix</label>
                        <input type="number" formControlName="price" class="form-control" />
                    </div>
                    <div class="form-group">
                        <label>Capacité</label>
                        <input type="number" formControlName="capacity" class="form-control" />
                    </div>
                    
                    <button 
                        type="submit" 
                        class="btn btn-primary"
                        [disabled]="loading || campsiteForm.invalid">
                        {{ loading ? 'En cours...' : (isEditing ? 'Mettre à jour' : 'Créer') }}
                    </button>
                    
                    <button 
                        type="button" 
                        class="btn btn-secondary"
                        (click)="resetForm()"
                        *ngIf="isEditing">
                        Annuler
                    </button>
                </form>
            </div>

            <!-- Liste des campings -->
            <div class="list-section">
                <h2>Liste des campings</h2>
                
                <div *ngIf="loading" class="loading">
                    Chargement des données...
                </div>

                <div *ngIf="!loading && campsites.length === 0" class="empty">
                    Aucun camping disponible
                </div>

                <div *ngIf="!loading && campsites.length > 0" class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Nom</th>
                                <th>Localisation</th>
                                <th>Prix</th>
                                <th>Capacité</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr *ngFor="let campsite of campsites">
                                <td>{{ campsite.name }}</td>
                                <td>{{ campsite.location }}</td>
                                <td>{{ campsite.price | currency }}</td>
                                <td>{{ campsite.capacity }} personnes</td>
                                <td>
                                    <button 
                                        class="btn btn-sm btn-info"
                                        (click)="editCampsite(campsite)"
                                        [disabled]="loading">
                                        Modifier
                                    </button>
                                    <button 
                                        class="btn btn-sm btn-danger"
                                        (click)="deleteCampsite(campsite.id)"
                                        [disabled]="loading">
                                        Supprimer
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `,
    styles: [`
        .container {
            max-width: 1000px;
            margin: 0 auto;
            padding: 20px;
        }

        .alert {
            padding: 15px;
            margin-bottom: 20px;
            border-radius: 4px;
        }

        .alert-success {
            background-color: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }

        .alert-danger {
            background-color: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }

        .form-section, .list-section {
            margin-bottom: 40px;
        }

        .form-group {
            margin-bottom: 15px;
        }

        .form-group label {
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
        }

        .form-control {
            width: 100%;
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 14px;
        }

        .btn {
            padding: 8px 16px;
            margin-right: 10px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
        }

        .btn-primary {
            background-color: #007bff;
            color: white;
        }

        .btn-primary:hover {
            background-color: #0056b3;
        }

        .btn-secondary {
            background-color: #6c757d;
            color: white;
        }

        .btn-secondary:hover {
            background-color: #545b62;
        }

        .btn-info {
            background-color: #17a2b8;
            color: white;
        }

        .btn-danger {
            background-color: #dc3545;
            color: white;
        }

        .btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        .table {
            width: 100%;
            border-collapse: collapse;
        }

        .table th, .table td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }

        .table th {
            background-color: #f8f9fa;
            font-weight: bold;
        }

        .table tr:hover {
            background-color: #f5f5f5;
        }

        .loading, .empty {
            padding: 20px;
            text-align: center;
            color: #666;
        }
    `]
})
export class CampsiteCrudExampleComponent implements OnInit, OnDestroy {
    campsites: Campsite[] = [];
    campsiteForm: FormGroup;
    loading = false;
    isEditing = false;
    editingId: string | null = null;
    successMessage = '';
    errorMessage = '';

    private destroy$ = new Subject<void>();

    constructor(
        private campsiteService: CampsiteService,
        private fb: FormBuilder
    ) {
        this.campsiteForm = this.fb.group({
            name: ['', Validators.required],
            location: ['', Validators.required],
            description: ['', Validators.required],
            price: [0, [Validators.required, Validators.min(0)]],
            capacity: [0, [Validators.required, Validators.min(1)]],
            rating: [0],
            reviewCount: [0],
            amenities: [[]],
            images: [[]],
            available: [true]
        });
    }

    ngOnInit(): void {
        this.loadCampsites();
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    loadCampsites(): void {
        this.loading = true;
        this.clearMessages();

        this.campsiteService.getAllCampsites()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (data) => {
                    this.campsites = data;
                    this.loading = false;
                },
                error: (error) => {
                    this.errorMessage = 'Erreur lors du chargement des campings: ' + error.message;
                    this.loading = false;
                    console.error('Erreur:', error);
                }
            });
    }

    saveCampsite(): void {
        if (!this.campsiteForm.valid) {
            this.errorMessage = 'Veuillez remplir tous les champs required';
            return;
        }

        this.loading = true;
        this.clearMessages();

        const formValue = this.campsiteForm.value;

        if (this.isEditing && this.editingId) {
            // Mettre à jour
            this.campsiteService.updateCampsite(this.editingId, formValue)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: (updated) => {
                        const index = this.campsites.findIndex(c => c.id === this.editingId);
                        if (index !== -1) {
                            this.campsites[index] = updated;
                        }
                        this.successMessage = 'Camping mis à jour avec succès';
                        this.resetForm();
                        this.loading = false;
                    },
                    error: (error) => {
                        this.errorMessage = 'Erreur lors de la mise à jour: ' + error.message;
                        this.loading = false;
                    }
                });
        } else {
            // Créer
            this.campsiteService.createCampsite(formValue)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: (created) => {
                        this.campsites.push(created);
                        this.successMessage = 'Camping créé avec succès';
                        this.campsiteForm.reset();
                        this.loading = false;
                    },
                    error: (error) => {
                        this.errorMessage = 'Erreur lors de la création: ' + error.message;
                        this.loading = false;
                    }
                });
        }
    }

    editCampsite(campsite: Campsite): void {
        this.isEditing = true;
        this.editingId = campsite.id;
        this.campsiteForm.patchValue({
            name: campsite.name,
            location: campsite.location,
            description: campsite.description,
            price: campsite.price,
            capacity: campsite.capacity,
            rating: campsite.rating,
            reviewCount: campsite.reviewCount,
            amenities: campsite.amenities,
            images: campsite.images,
            available: campsite.available
        });
    }

    deleteCampsite(id: string): void {
        if (!confirm('Êtes-vous sûr de vouloir supprimer ce camping?')) {
            return;
        }

        this.loading = true;
        this.clearMessages();

        this.campsiteService.deleteCampsite(id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    this.campsites = this.campsites.filter(c => c.id !== id);
                    this.successMessage = 'Camping supprimé avec succès';
                    this.loading = false;
                },
                error: (error) => {
                    this.errorMessage = 'Erreur lors de la suppression: ' + error.message;
                    this.loading = false;
                }
            });
    }

    resetForm(): void {
        this.campsiteForm.reset();
        this.isEditing = false;
        this.editingId = null;
        this.clearMessages();
    }

    private clearMessages(): void {
        this.successMessage = '';
        this.errorMessage = '';
    }
}
