import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LucideAngularModule, Calendar, CalendarRange, MapPin, Edit2, Trash2, Plus, Percent, Thermometer, ShieldAlert, CheckCircle2, AlertCircle } from 'lucide-angular';
import { ModalComponent } from '../../../shared/components/modal/modal.component';

interface CampsiteSeason {
    id: string;
    campsiteId: string;
    campsiteName: string;
    seasonName: string;
    startDate: string;
    endDate: string;
    priceModifier: number;
    isOpen: boolean;
}

interface CampsiteReference {
    id: string;
    name: string;
}

@Component({
    selector: 'app-seasonal-dashboard',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, LucideAngularModule, ModalComponent],
    template: `
    <div class="min-h-screen bg-stone-50 p-4 md:p-8 font-sans text-stone-800">
      
      <!-- Header -->
      <header class="mb-8 max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 class="text-3xl font-extrabold text-stone-900 tracking-tight flex items-center gap-3">
            <lucide-icon [img]="CalendarRange" size="32" class="text-emerald-600"></lucide-icon>
            Seasonal Rules & Availability
          </h1>
          <p class="text-stone-500 mt-2 text-lg font-medium max-w-2xl">Manage seasonal access windows, dynamic pricing modifiers, and operational restrictions across all campsites.</p>
        </div>
        <button 
          (click)="openModal()"
          class="shrink-0 bg-stone-900 hover:bg-stone-800 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md flex items-center gap-2"
        >
          <lucide-icon [img]="Plus" size="20"></lucide-icon>
          Add Seasonal Rule
        </button>
      </header>

      <!-- Main Content Container -->
      <main class="max-w-7xl mx-auto">
        
        <!-- Desktop/Tablet Table View -->
        <div class="hidden md:block bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-200 overflow-hidden">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-stone-50/80 border-b border-stone-200 text-xs uppercase tracking-wider text-stone-500 font-bold">
                <th class="p-4 pl-6">Campsite & Season</th>
                <th class="p-4">Duration</th>
                <th class="p-4">Price Mod</th>
                <th class="p-4">Status</th>
                <th class="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-100">
              <tr *ngFor="let s of seasons()" class="hover:bg-stone-50/50 transition-colors group">
                <td class="p-4 pl-6">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-stone-500 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
                      <lucide-icon [img]="MapPin" size="20"></lucide-icon>
                    </div>
                    <div>
                      <div class="font-bold text-stone-900">{{ s.campsiteName }}</div>
                      <div class="text-sm font-medium text-stone-500">{{ s.seasonName }}</div>
                    </div>
                  </div>
                </td>
                <td class="p-4 align-middle">
                  <div class="flex items-center gap-2 text-sm font-semibold text-stone-700">
                     <lucide-icon [img]="Calendar" size="14" class="text-stone-400"></lucide-icon>
                     {{ s.startDate | date:'MMM d' }} - {{ s.endDate | date:'MMM d, yyyy' }}
                  </div>
                </td>
                <td class="p-4 align-middle">
                  <span class="inline-flex items-center gap-1 font-bold" [ngClass]="s.priceModifier > 0 ? 'text-blue-600' : (s.priceModifier < 0 ? 'text-emerald-600' : 'text-stone-500')">
                    {{ s.priceModifier > 0 ? '+' : '' }}{{ s.priceModifier }}<lucide-icon [img]="Percent" size="12" strokeWidth="3"></lucide-icon>
                  </span>
                </td>
                <td class="p-4 align-middle">
                   <!-- Custom Toggle Switch -->
                   <label class="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" class="sr-only peer" [checked]="s.isOpen" (change)="toggleStatus(s)">
                    <div class="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500 shadow-inner"></div>
                    <span class="ml-3 text-sm font-bold" [ngClass]="s.isOpen ? 'text-emerald-700' : 'text-stone-400'">
                      {{ s.isOpen ? 'Open' : 'Closed' }}
                    </span>
                  </label>
                </td>
                <td class="p-4 pr-6 align-middle text-right">
                  <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button class="p-2 text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Edit" (click)="openModal(s)">
                      <lucide-icon [img]="Edit2" size="18"></lucide-icon>
                    </button>
                    <button class="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete" (click)="deleteSeason(s.id)">
                      <lucide-icon [img]="Trash2" size="18"></lucide-icon>
                    </button>
                  </div>
                </td>
              </tr>
              
              <tr *ngIf="seasons().length === 0">
                 <td colspan="5" class="p-12 text-center text-stone-500">
                    <div class="flex flex-col items-center justify-center">
                       <lucide-icon [img]="CalendarRange" size="48" class="text-stone-200 mb-4"></lucide-icon>
                       <p class="text-lg font-bold text-stone-800">No seasonal rules defined.</p>
                       <p class="text-sm mt-1">Click "Add Seasonal Rule" to create one.</p>
                    </div>
                 </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile Stacked Card View -->
        <div class="md:hidden space-y-4">
           <div *ngFor="let s of seasons()" class="bg-white rounded-2xl p-5 shadow-sm border border-stone-200">
              <div class="flex justify-between items-start mb-4 gap-2">
                 <div>
                    <h3 class="font-bold text-stone-900 text-lg leading-tight">{{ s.campsiteName }}</h3>
                    <p class="text-stone-500 font-medium text-sm">{{ s.seasonName }}</p>
                 </div>
                 <!-- Mobile Actions -->
                 <div class="flex gap-1 shrink-0">
                    <button class="p-2 text-stone-500 hover:bg-stone-50 rounded-lg" (click)="openModal(s)">
                      <lucide-icon [img]="Edit2" size="18"></lucide-icon>
                    </button>
                    <button class="p-2 text-stone-500 hover:bg-red-50 hover:text-red-500 rounded-lg" (click)="deleteSeason(s.id)">
                      <lucide-icon [img]="Trash2" size="18"></lucide-icon>
                    </button>
                 </div>
              </div>
              
              <div class="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
                 <div>
                    <div class="text-xs font-bold text-stone-400 uppercase tracking-wider mb-1">Duration</div>
                    <div class="font-semibold text-stone-800 flex items-center gap-1.5 whitespace-nowrap">
                       <lucide-icon [img]="Calendar" size="14" class="text-stone-400 shrink-0"></lucide-icon>
                       <span class="truncate">{{ s.startDate | date:'MMM d' }} - {{ s.endDate | date:'MMM d' }}</span>
                    </div>
                 </div>
                 <div>
                    <div class="text-xs font-bold text-stone-400 uppercase tracking-wider mb-1">Price Mod</div>
                    <div class="font-bold" [ngClass]="s.priceModifier > 0 ? 'text-blue-600' : (s.priceModifier < 0 ? 'text-emerald-600' : 'text-stone-600')">
                       {{ s.priceModifier > 0 ? '+' : '' }}{{ s.priceModifier }}%
                    </div>
                 </div>
                 <div class="col-span-2 pt-2 border-t border-stone-100 flex items-center justify-between">
                    <div class="text-xs font-bold text-stone-400 uppercase tracking-wider">Status</div>
                    <label class="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" class="sr-only peer" [checked]="s.isOpen" (change)="toggleStatus(s)">
                      <div class="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500 shadow-inner"></div>
                      <span class="ml-3 text-sm font-bold" [ngClass]="s.isOpen ? 'text-emerald-700' : 'text-stone-400'">
                        {{ s.isOpen ? 'Open' : 'Closed' }}
                      </span>
                    </label>
                 </div>
              </div>
           </div>

           <div *ngIf="seasons().length === 0" class="bg-white rounded-2xl p-8 text-center border border-stone-200 text-stone-500">
               <lucide-icon [img]="CalendarRange" size="40" class="mx-auto text-stone-300 mb-3"></lucide-icon>
               <p class="font-bold text-stone-700">No seasonal rules</p>
           </div>
        </div>

      </main>

      <!-- Add/Edit Season Modal -->
      <app-modal 
        [isOpen]="isModalOpen()" 
        [title]="editingSeasonId() ? 'Edit Seasonal Rule' : 'Add Seasonal Rule'"
        (closeModal)="closeModal()"
      >
        <form [formGroup]="seasonForm" (ngSubmit)="saveSeason()" class="space-y-5 px-1 py-2">
           
           <div>
             <label class="block text-sm font-bold text-stone-700 mb-1.5">Target Campsite <span class="text-red-500">*</span></label>
             <select formControlName="campsiteId" class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium text-stone-800">
                <option value="" disabled>Select a campsite...</option>
                <option *ngFor="let c of campsites" [value]="c.id">{{ c.name }}</option>
             </select>
           </div>

           <div>
             <label class="block text-sm font-bold text-stone-700 mb-1.5">Rule / Season Name <span class="text-red-500">*</span></label>
             <input type="text" formControlName="seasonName" placeholder="e.g. Peak Summer, Winter Maintenance" class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium text-stone-800 placeholder:font-normal">
           </div>

           <div class="grid grid-cols-2 gap-4">
              <div>
                 <label class="block text-sm font-bold text-stone-700 mb-1.5">Start Date <span class="text-red-500">*</span></label>
                 <input type="date" formControlName="startDate" class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium text-stone-800">
              </div>
              <div>
                 <label class="block text-sm font-bold text-stone-700 mb-1.5">End Date <span class="text-red-500">*</span></label>
                 <input type="date" formControlName="endDate" class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium text-stone-800">
              </div>
           </div>

           <div class="bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex gap-4">
              <div class="shrink-0 mt-1">
                 <lucide-icon [img]="Percent" size="20" class="text-blue-500"></lucide-icon>
              </div>
              <div class="flex-1">
                 <label class="block text-sm font-bold text-stone-800 mb-1">Pricing Modifier (%)</label>
                 <p class="text-xs font-medium text-stone-500 mb-3">Adjust base price by percentage. Use negative for discounts.</p>
                 <input type="number" formControlName="priceModifier" class="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-bold text-stone-800">
              </div>
           </div>

           <div class="bg-stone-50 p-4 rounded-xl border border-stone-200 flex items-center justify-between">
              <div>
                 <label class="block text-sm font-bold text-stone-800 mb-0.5">Operational Status</label>
                 <p class="text-xs font-medium text-stone-500">Determine if site is bookable during this period.</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" formControlName="isOpen" class="sr-only peer">
                <div class="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500 shadow-inner"></div>
              </label>
           </div>
           
           <div class="pt-4 flex justify-end gap-3 border-t border-stone-100 mt-6">
              <button type="button" (click)="closeModal()" class="px-5 py-2.5 font-bold text-stone-600 hover:bg-stone-100 rounded-xl transition-colors">Cancel</button>
              <button type="submit" [disabled]="seasonForm.invalid" class="px-6 py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                 {{ editingSeasonId() ? 'Save Changes' : 'Create Rule' }}
              </button>
           </div>

        </form>
      </app-modal>

    </div>
  `
})
export class SeasonalDashboardComponent {
    // Icons
    readonly CalendarRange = CalendarRange;
    readonly Calendar = Calendar;
    readonly MapPin = MapPin;
    readonly Edit2 = Edit2;
    readonly Trash2 = Trash2;
    readonly Plus = Plus;
    readonly Percent = Percent;
    readonly Thermometer = Thermometer;
    readonly ShieldAlert = ShieldAlert;
    readonly CheckCircle2 = CheckCircle2;
    readonly AlertCircle = AlertCircle;

    // Mock State
    seasons = signal<CampsiteSeason[]>([
        { id: 'rs1', campsiteId: 'c1', campsiteName: 'Whispering Pines', seasonName: 'Peak Summer', startDate: '2026-06-01', endDate: '2026-08-31', priceModifier: 25, isOpen: true },
        { id: 'rs2', campsiteId: 'c1', campsiteName: 'Whispering Pines', seasonName: 'Winter Maintenance', startDate: '2026-12-01', endDate: '2026-12-31', priceModifier: 0, isOpen: false },
        { id: 'rs3', campsiteId: 'c2', campsiteName: 'Echo Valley', seasonName: 'Fall Foliage Special', startDate: '2026-10-01', endDate: '2026-10-31', priceModifier: -10, isOpen: true },
        { id: 'rs4', campsiteId: 'c3', campsiteName: 'Bear Creek Site', seasonName: 'Spring Thaw Restriction', startDate: '2026-03-01', endDate: '2026-04-15', priceModifier: 0, isOpen: false }
    ]);

    campsites: CampsiteReference[] = [
        { id: 'c1', name: 'Whispering Pines' },
        { id: 'c2', name: 'Echo Valley' },
        { id: 'c3', name: 'Bear Creek Site' },
        { id: 'c4', name: 'Summit Ridge' }
    ];

    // Form State
    isModalOpen = signal<boolean>(false);
    editingSeasonId = signal<string | null>(null);
    seasonForm: FormGroup;

    constructor(private fb: FormBuilder) {
        this.seasonForm = this.fb.group({
            campsiteId: ['', Validators.required],
            seasonName: ['', Validators.required],
            startDate: ['', Validators.required],
            endDate: ['', Validators.required],
            priceModifier: [0, Validators.required],
            isOpen: [true]
        });
    }

    toggleStatus(season: CampsiteSeason) {
        this.seasons.update((curr: CampsiteSeason[]) =>
            curr.map((s: CampsiteSeason) => s.id === season.id ? { ...s, isOpen: !s.isOpen } : s)
        );
    }

    deleteSeason(id: string) {
        if (confirm('Are you sure you want to delete this seasonal rule?')) {
            this.seasons.update((curr: CampsiteSeason[]) => curr.filter((s: CampsiteSeason) => s.id !== id));
        }
    }

    openModal(season?: CampsiteSeason) {
        if (season) {
            this.editingSeasonId.set(season.id);
            this.seasonForm.patchValue({
                campsiteId: season.campsiteId,
                seasonName: season.seasonName,
                startDate: season.startDate,
                endDate: season.endDate,
                priceModifier: season.priceModifier,
                isOpen: season.isOpen
            });
        } else {
            this.editingSeasonId.set(null);
            this.seasonForm.reset({ priceModifier: 0, isOpen: true });
        }
        this.isModalOpen.set(true);
    }

    closeModal() {
        this.isModalOpen.set(false);
        this.editingSeasonId.set(null);
    }

    saveSeason() {
        if (this.seasonForm.invalid) return;

        const formValues = this.seasonForm.value;
        const selectedCamp = this.campsites.find((c: CampsiteReference) => c.id === formValues.campsiteId);

        const newSeason: CampsiteSeason = {
            id: this.editingSeasonId() || Math.random().toString(36).substr(2, 9),
            campsiteId: formValues.campsiteId,
            campsiteName: selectedCamp?.name || 'Unknown',
            seasonName: formValues.seasonName,
            startDate: formValues.startDate,
            endDate: formValues.endDate,
            priceModifier: Number(formValues.priceModifier),
            isOpen: formValues.isOpen
        };

        if (this.editingSeasonId()) {
            this.seasons.update((curr: CampsiteSeason[]) =>
                curr.map((s: CampsiteSeason) => s.id === newSeason.id ? newSeason : s)
            );
        } else {
            this.seasons.update((curr: CampsiteSeason[]) => [...curr, newSeason]);
        }

        this.closeModal();
    }
}
