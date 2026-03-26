import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { LucideAngularModule, Plus, Edit2, Trash2, Calendar, DollarSign, Activity } from 'lucide-angular';

interface Season {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    priceModifier: number;
    isOpen: boolean;
}

interface TemporaryClosure {
    id: string;
    reason: string;
    startDate: string;
    endDate: string;
    status: 'Active' | 'Scheduled' | 'Expired';
}

@Component({
    selector: 'app-campsite-season-management',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, ModalComponent, LucideAngularModule],
    template: `
    <div class="min-h-screen bg-stone-50 p-6 md:p-8 font-sans">
      
      <!-- Header Section -->
      <header class="mb-8">
        <h1 class="text-3xl font-bold text-stone-900 tracking-tight">Seasonal & Availability Management</h1>
        <p class="text-stone-500 mt-2 text-lg">Configure seasonal access, pricing modifiers, and restrictions.</p>
      </header>

      <!-- Main Content Grid -->
      <div class="grid grid-cols-1 gap-8">
        
        <!-- Section 1: Season Configuration Table -->
        <section class="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
          <div class="px-6 py-5 border-b border-stone-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                <lucide-icon [img]="Calendar" size="20"></lucide-icon>
              </div>
              <h2 class="text-xl font-semibold text-stone-800">Season Configuration</h2>
            </div>
            <button 
              (click)="openSeasonModal()"
              class="bg-stone-900 hover:bg-stone-800 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
            >
              <lucide-icon [img]="Plus" size="18"></lucide-icon>
              Add Season
            </button>
          </div>
          
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm text-stone-600">
              <thead class="bg-stone-50 text-stone-700 font-semibold border-b border-stone-200">
                <tr>
                  <th class="px-6 py-4">Season Name</th>
                  <th class="px-6 py-4">Start Date</th>
                  <th class="px-6 py-4">End Date</th>
                  <th class="px-6 py-4">Price Modifier (%)</th>
                  <th class="px-6 py-4">Is Open</th>
                  <th class="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100">
                <tr *ngFor="let season of seasons()" class="hover:bg-stone-50/50 transition-colors">
                  <td class="px-6 py-4 font-medium text-stone-900">{{ season.name }}</td>
                  <td class="px-6 py-4">{{ season.startDate | date:'mediumDate' }}</td>
                  <td class="px-6 py-4">{{ season.endDate | date:'mediumDate' }}</td>
                  <td class="px-6 py-4">
                    <span 
                      class="px-2.5 py-1 rounded-full text-xs font-bold"
                      [ngClass]="season.priceModifier > 0 ? 'bg-emerald-100 text-emerald-700' : (season.priceModifier < 0 ? 'bg-blue-100 text-blue-700' : 'bg-stone-100 text-stone-700')"
                    >
                      {{ season.priceModifier > 0 ? '+' : '' }}{{ season.priceModifier }}%
                    </span>
                  </td>
                  <td class="px-6 py-4">
                    <button 
                      (click)="toggleSeasonStatus(season.id)"
                      class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                      [ngClass]="season.isOpen ? 'bg-emerald-500' : 'bg-stone-300'"
                    >
                      <span class="sr-only">Toggle Open/Close</span>
                      <span 
                        class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                        [ngClass]="season.isOpen ? 'translate-x-6' : 'translate-x-1'"
                      ></span>
                    </button>
                  </td>
                  <td class="px-6 py-4 text-right">
                    <div class="flex items-center justify-end gap-2">
                      <button (click)="editSeason(season)" class="p-2 text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                        <lucide-icon [img]="Edit2" size="16"></lucide-icon>
                      </button>
                      <button (click)="deleteSeason(season.id)" class="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <lucide-icon [img]="Trash2" size="16"></lucide-icon>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr *ngIf="seasons().length === 0">
                  <td colspan="6" class="px-6 py-8 text-center text-stone-500">
                    No seasons configured yet. Click "Add Season" to get started.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Section 2: Temporary Closures -->
        <section class="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
          <div class="px-6 py-5 border-b border-stone-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
                <lucide-icon [img]="Activity" size="20"></lucide-icon>
              </div>
              <h2 class="text-xl font-semibold text-stone-800">Temporary Closures</h2>
            </div>
            <button class="bg-white border border-stone-200 hover:border-stone-300 hover:bg-stone-50 text-stone-700 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-2">
              <lucide-icon [img]="Plus" size="18"></lucide-icon>
              Add Temporary Closure
            </button>
          </div>
          
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm text-stone-600">
              <thead class="bg-stone-50 text-stone-700 font-semibold border-b border-stone-200">
                <tr>
                  <th class="px-6 py-4">Reason</th>
                  <th class="px-6 py-4">Start Date</th>
                  <th class="px-6 py-4">End Date</th>
                  <th class="px-6 py-4">Status</th>
                  <th class="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100">
                <tr *ngFor="let closure of closures()" class="hover:bg-stone-50/50 transition-colors">
                  <td class="px-6 py-4 font-medium text-stone-900">{{ closure.reason }}</td>
                  <td class="px-6 py-4">{{ closure.startDate | date:'mediumDate' }}</td>
                  <td class="px-6 py-4">{{ closure.endDate | date:'mediumDate' }}</td>
                  <td class="px-6 py-4">
                    <span 
                      class="px-3 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase"
                      [ngClass]="{
                        'bg-emerald-100 text-emerald-700': closure.status === 'Active',
                        'bg-yellow-100 text-yellow-700': closure.status === 'Scheduled',
                        'bg-stone-100 text-stone-500': closure.status === 'Expired'
                      }"
                    >
                      {{ closure.status }}
                    </span>
                  </td>
                  <td class="px-6 py-4 text-right">
                    <button class="text-sm font-medium text-red-600 hover:text-red-700">Revoke</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </div>

    <!-- Season Form Modal -->
    <app-modal 
      [isOpen]="isSeasonModalOpen()" 
      [title]="editingSeasonId() ? 'Edit Season' : 'Add New Season'"
      size="md"
      (close)="closeSeasonModal()"
    >
      <form [formGroup]="seasonForm" (ngSubmit)="saveSeason()" class="p-6">
        <div class="space-y-5">
          
          <div>
            <label class="block text-sm font-semibold text-stone-700 mb-1.5">Season Name</label>
            <input 
              type="text" 
              formControlName="name"
              class="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              placeholder="e.g. Peak Summer"
            />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-semibold text-stone-700 mb-1.5">Start Date</label>
              <input 
                type="date" 
                formControlName="startDate"
                class="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label class="block text-sm font-semibold text-stone-700 mb-1.5">End Date</label>
              <input 
                type="date" 
                formControlName="endDate"
                class="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-stone-700 mb-1.5">Price Modifier (%)</label>
            <div class="relative">
              <input 
                type="number" 
                formControlName="priceModifier"
                class="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                placeholder="0"
              />
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <lucide-icon [img]="DollarSign" size="18"></lucide-icon>
              </div>
            </div>
            <p class="text-xs text-stone-500 mt-1.5">Use positive numbers for markups (e.g. 20) and negative for discounts (e.g. -10).</p>
          </div>

          <div class="flex items-center justify-between p-4 bg-stone-50 rounded-xl border border-stone-100 pt-3 pb-3 mt-4">
            <div>
              <p class="text-sm font-semibold text-stone-800">Campsite Open</p>
              <p class="text-xs text-stone-500">Is the campsite available for booking during this season?</p>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" formControlName="isOpen" class="sr-only peer">
              <div class="w-11 h-6 bg-stone-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-emerald-500 peer-focus:ring-offset-2 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </div>

        </div>

        <div class="mt-8 flex justify-end gap-3 pt-5 border-t border-stone-100">
          <button 
            type="button" 
            (click)="closeSeasonModal()"
            class="px-5 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-100 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            [disabled]="seasonForm.invalid"
            class="px-5 py-2.5 text-sm font-medium bg-stone-900 text-white hover:bg-stone-800 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save Season
          </button>
        </div>
      </form>
    </app-modal>
  `
})
export class CampsiteSeasonManagementComponent {
    // Icons
    readonly Plus = Plus;
    readonly Edit2 = Edit2;
    readonly Trash2 = Trash2;
    readonly Calendar = Calendar;
    readonly DollarSign = DollarSign;
    readonly Activity = Activity;

    // State using Signals
    seasons = signal<Season[]>([
        { id: '1', name: 'Peak Summer', startDate: '2026-06-01', endDate: '2026-08-31', priceModifier: 25, isOpen: true },
        { id: '2', name: 'Winter Off-Season', startDate: '2026-11-01', endDate: '2026-02-28', priceModifier: -15, isOpen: true },
        { id: '3', name: 'Spring Maintenance', startDate: '2026-03-01', endDate: '2026-03-15', priceModifier: 0, isOpen: false }
    ]);

    closures = signal<TemporaryClosure[]>([
        { id: '1', reason: 'Flash Flood Warning - Road Washout', startDate: '2026-02-20', endDate: '2026-02-25', status: 'Active' },
        { id: '2', reason: 'Scheduled Water Pipe Replacement', startDate: '2026-04-10', endDate: '2026-04-15', status: 'Scheduled' },
        { id: '3', reason: 'Fallen Tree Removal', startDate: '2025-10-01', endDate: '2025-10-05', status: 'Expired' }
    ]);

    // Modal State
    isSeasonModalOpen = signal<boolean>(false);
    editingSeasonId = signal<string | null>(null);

    // Form State
    seasonForm: FormGroup;

    constructor(private fb: FormBuilder) {
        this.seasonForm = this.fb.group({
            name: ['', Validators.required],
            startDate: ['', Validators.required],
            endDate: ['', Validators.required],
            priceModifier: [0, Validators.required],
            isOpen: [true]
        });
    }

    // Actions
    toggleSeasonStatus(id: string) {
        this.seasons.update((curr: Season[]) =>
            curr.map((s: Season) => s.id === id ? { ...s, isOpen: !s.isOpen } : s)
        );
    }

    deleteSeason(id: string) {
        if (confirm('Are you sure you want to delete this season?')) {
            this.seasons.update((curr: Season[]) => curr.filter((s: Season) => s.id !== id));
        }
    }

    openSeasonModal() {
        this.editingSeasonId.set(null);
        this.seasonForm.reset({ priceModifier: 0, isOpen: true });
        this.isSeasonModalOpen.set(true);
    }

    editSeason(season: Season) {
        this.editingSeasonId.set(season.id);
        this.seasonForm.patchValue({
            name: season.name,
            startDate: season.startDate,
            endDate: season.endDate,
            priceModifier: season.priceModifier,
            isOpen: season.isOpen
        });
        this.isSeasonModalOpen.set(true);
    }

    closeSeasonModal() {
        this.isSeasonModalOpen.set(false);
    }

    saveSeason() {
        if (this.seasonForm.invalid) return;

        const formValue = this.seasonForm.value;
        const editingId = this.editingSeasonId();

        if (editingId) {
            // Update existing
            this.seasons.update((curr: Season[]) => curr.map((s: Season) =>
                s.id === editingId ? { ...s, ...formValue } : s
            ));
        } else {
            // Add new
            const newSeason: Season = {
                id: Math.random().toString(36).substring(2, 9),
                ...formValue
            };
            this.seasons.update((curr: Season[]) => [...curr, newSeason]);
        }
        this.closeSeasonModal();
    }
}
