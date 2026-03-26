import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { MapViewComponent, MapMarker } from '../../../shared/components/map-view/map-view.component';
import { LucideAngularModule, MapPin, Save, X, Navigation, Home, CalendarRange, Info, DollarSign, Users, ShieldAlert, Check } from 'lucide-angular';

@Component({
  selector: 'app-campsite-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, MapViewComponent, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-stone-50 p-6 md:p-8 font-sans">
      
      <!-- Header -->
      <header class="mb-8 max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold text-stone-900 tracking-tight">{{ isEditMode() ? 'Edit Campsite' : 'Add New Campsite' }}</h1>
          <p class="text-stone-500 mt-2 text-lg">Manage campsite information, amenities, and location.</p>
        </div>
        <div class="flex items-center gap-3">
          <button 
            type="button"
            (click)="cancel()"
            class="px-5 py-2.5 bg-white border border-stone-200 text-stone-700 font-semibold rounded-xl hover:bg-stone-50 transition-colors flex items-center gap-2"
          >
            <lucide-icon [img]="X" size="18"></lucide-icon>
            Cancel
          </button>
          <button 
            (click)="saveCampsite()"
            [disabled]="campsiteForm.invalid || isSaving()"
            class="px-5 py-2.5 bg-stone-900 text-white font-semibold rounded-xl hover:bg-stone-800 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-stone-900/10"
          >
            <lucide-icon *ngIf="!isSaving()" [img]="Save" size="18"></lucide-icon>
            <svg *ngIf="isSaving()" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ isSaving() ? 'Saving...' : 'Save Campsite' }}
          </button>
        </div>
      </header>

      <!-- Main Layout -->
      <main class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        <!-- Left: Form -->
        <section class="lg:col-span-7 space-y-8">
          
          <form [formGroup]="campsiteForm" class="space-y-8">
            
            <!-- Basic Details Card -->
            <div class="bg-white rounded-2xl p-6 md:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-stone-200">
              <h2 class="flex items-center gap-2 text-lg font-bold text-stone-800 mb-6 pb-4 border-b border-stone-100">
                <lucide-icon [img]="Info" size="20" class="text-stone-400"></lucide-icon>
                Basic Details
              </h2>
              
              <div class="space-y-5">
                <div>
                  <label class="block text-sm font-semibold text-stone-700 mb-1.5">Campsite Name <span class="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    formControlName="name"
                    class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium text-stone-800 placeholder:font-normal placeholder:text-stone-400"
                    placeholder="e.g. Whispering Pines"
                  />
                  <div *ngIf="campsiteForm.get('name')?.touched && campsiteForm.get('name')?.invalid" class="text-red-500 text-xs font-medium mt-1.5 flex items-center gap-1">
                    <lucide-icon [img]="ShieldAlert" size="14"></lucide-icon> Name is required.
                  </div>
                </div>

                <div>
                  <label class="block text-sm font-semibold text-stone-700 mb-1.5">Description <span class="text-red-500">*</span></label>
                  <textarea 
                    formControlName="description"
                    rows="4"
                    class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium text-stone-800 resize-none placeholder:font-normal placeholder:text-stone-400"
                    placeholder="Describe the environment, terrain, and vibe..."
                  ></textarea>
                  <div *ngIf="campsiteForm.get('description')?.touched && campsiteForm.get('description')?.invalid" class="text-red-500 text-xs font-medium mt-1.5 flex items-center gap-1">
                    <lucide-icon [img]="ShieldAlert" size="14"></lucide-icon> Description is required.
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label class="block text-sm font-semibold text-stone-700 mb-1.5">Capacity (Guests) <span class="text-red-500">*</span></label>
                    <div class="relative">
                      <input 
                        type="number" 
                        min="1"
                        formControlName="capacity"
                        class="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium text-stone-800"
                      />
                      <lucide-icon [img]="Users" size="18" class="absolute left-3.5 top-3.5 text-stone-400"></lucide-icon>
                    </div>
                  </div>

                  <div>
                    <label class="block text-sm font-semibold text-stone-700 mb-1.5">Price Per Night ($) <span class="text-red-500">*</span></label>
                    <div class="relative">
                      <input 
                        type="number" 
                        min="0"
                        formControlName="price"
                        class="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium text-stone-800"
                      />
                      <lucide-icon [img]="DollarSign" size="18" class="absolute left-3.5 top-3.5 text-stone-400"></lucide-icon>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Features & Status Card -->
            <div class="bg-white rounded-2xl p-6 md:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-stone-200">
              <h2 class="flex items-center gap-2 text-lg font-bold text-stone-800 mb-6 pb-4 border-b border-stone-100">
                <lucide-icon [img]="Home" size="20" class="text-stone-400"></lucide-icon>
                Features & Status
              </h2>

              <div class="space-y-6">
                <div>
                  <label class="block text-sm font-semibold text-stone-700 mb-3">Available Amenities</label>
                  <div class="flex flex-wrap gap-3">
                    <label *ngFor="let am of availableAmenities" class="relative group cursor-pointer">
                      <input 
                        type="checkbox" 
                        class="sr-only peer"
                        [checked]="selectedAmenities().includes(am)"
                        (change)="toggleAmenity(am)"
                      >
                      <div class="px-4 py-2 border-2 rounded-xl text-sm font-bold transition-all peer-checked:bg-emerald-50 peer-checked:border-emerald-500 peer-checked:text-emerald-700 border-stone-200 text-stone-500 bg-white group-hover:border-stone-300">
                        {{ am }}
                      </div>
                    </label>
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label class="block text-sm font-semibold text-stone-700 mb-1.5">Operational Status <span class="text-red-500">*</span></label>
                    <select 
                      formControlName="status"
                      class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium text-stone-800 appearance-none"
                    >
                      <option value="Available">Available</option>
                      <option value="Full">Full (No Vacancy)</option>
                      <option value="Closed">Closed Temporarily</option>
                      <option value="Maintenance">Under Maintenance</option>
                    </select>
                  </div>
                  
                  <div class="flex flex-col justify-end">
                    <a routerLink="/admin/campsites/seasons" class="h-[46px] w-full flex items-center justify-center gap-2 px-4 py-3 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 font-semibold rounded-xl transition-colors">
                      <lucide-icon [img]="CalendarRange" size="18"></lucide-icon>
                      Manage Seasons
                    </a>
                  </div>
                </div>

              </div>
            </div>

          </form>

        </section>

        <!-- Right: Map Picker -->
        <section class="lg:col-span-5 relative">
          <div class="sticky top-8 bg-white rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-stone-200 overflow-hidden flex flex-col">
            <div class="p-6 border-b border-stone-100 flex items-start justify-between">
              <div>
                <h2 class="flex items-center gap-2 text-lg font-bold text-stone-800 mb-1">
                  <lucide-icon [img]="MapPin" size="20" class="text-emerald-500"></lucide-icon>
                  Map Location
                </h2>
                <p class="text-xs text-stone-500">Click on the map to drop a pin.</p>
              </div>
            </div>
            
            <div class="relative h-[400px] w-full bg-stone-100 group cursor-crosshair" (click)="onMapContainerClick($event)" #mapContainer>
              <!-- We embed map view but capture clicks over it to simulate picking -->
              <div class="absolute inset-0 z-0 pointer-events-none">
                <app-map-view 
                  [center]="mapCenter()" 
                  [zoom]="mapZoom()"
                  [markers]="pickerMarker() ? [pickerMarker()!] : []"
                  height="100%"
                ></app-map-view>
              </div>
              
              <!-- Invisible click overlay to simulate map interaction without native leaflet events exposed -->
              <div class="absolute inset-0 z-10 hover:bg-black/5 transition-colors"></div>

              <div class="absolute bottom-4 left-0 right-0 flex justify-center z-20 pointer-events-none">
                <div class="bg-stone-900/90 backdrop-blur-sm text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg flex items-center gap-2 animate-bounce mt-2">
                  <lucide-icon [img]="Navigation" size="14"></lucide-icon>
                  Drop pin on map
                </div>
              </div>
            </div>

            <div class="p-4 bg-stone-50 border-t border-stone-200 grid grid-cols-2 gap-4">
              <div>
                <label class="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Latitude</label>
                <input 
                  type="number" 
                  step="any"
                  [formControl]="$any(campsiteForm.controls['lat'])"
                  (change)="updateMapFromInputs()"
                  class="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-sm font-medium text-stone-800"
                />
              </div>
              <div>
                <label class="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Longitude</label>
                <input 
                  type="number" 
                  step="any"
                  [formControl]="$any(campsiteForm.controls['lng'])"
                  (change)="updateMapFromInputs()"
                  class="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-sm font-medium text-stone-800"
                />
              </div>
            </div>

            <div *ngIf="campsiteForm.get('lat')?.invalid || campsiteForm.get('lng')?.invalid" class="px-4 pb-4 pt-1 bg-stone-50">
              <span class="text-red-500 text-xs font-medium flex items-center gap-1">
                <lucide-icon [img]="ShieldAlert" size="14"></lucide-icon> Location coordinates are required.
              </span>
            </div>

          </div>
        </section>

      </main>
    </div>
  `
})
export class CampsiteFormComponent implements OnInit {
  // Icons
  readonly MapPin = MapPin;
  readonly Save = Save;
  readonly X = X;
  readonly Navigation = Navigation;
  readonly Home = Home;
  readonly CalendarRange = CalendarRange;
  readonly Info = Info;
  readonly DollarSign = DollarSign;
  readonly Users = Users;
  readonly ShieldAlert = ShieldAlert;
  readonly Check = Check;

  campsiteForm: FormGroup;
  isEditMode = signal<boolean>(false);
  isSaving = signal<boolean>(false);
  campsiteId = signal<string | null>(null);

  availableAmenities = ['WIFI', 'Fire Pit', 'Water', 'Electricity', 'Parking', 'Showers', 'Pet Friendly'];
  selectedAmenities = signal<string[]>([]);

  // Map state
  mapCenter = signal<{ lat: number; lng: number }>({ lat: 34.7404, lng: 9.1025 }); // Tunisia roughly
  mapZoom = signal<number>(6);

  pickerMarker = computed<MapMarker | null>(() => {
    const lat = this.campsiteForm.get('lat')?.value;
    const lng = this.campsiteForm.get('lng')?.value;
    if (lat && lng) {
      return {
        id: 'picker',
        lat: Number(lat),
        lng: Number(lng),
        title: 'Selected Location',
        type: 'campsite'
      };
    }
    return null;
  });

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.campsiteForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      capacity: [2, [Validators.required, Validators.min(1)]],
      price: [0, [Validators.required, Validators.min(0)]],
      status: ['Available', Validators.required],
      lat: [null, Validators.required],
      lng: [null, Validators.required]
    });
  }

  ngOnInit() {
    this.route.queryParams.subscribe((params: any) => {
      const id = params['id'];
      if (id) {
        this.isEditMode.set(true);
        this.campsiteId.set(id);
        this.loadMockData(id);
      }
    });

    // Keep amenities in sync
    this.campsiteForm.addControl('amenities', this.fb.control([]));
  }

  loadMockData(id: string) {
    // Simulate API fetch for edit mode
    setTimeout(() => {
      this.campsiteForm.patchValue({
        name: 'Mock Campsite Edit',
        description: 'Loaded description from API...',
        capacity: 4,
        price: 45,
        status: 'Available',
        lat: 36.8,
        lng: 10.1
      });
      this.selectedAmenities.set(['WIFI', 'Water']);
      this.campsiteForm.get('amenities')?.setValue(['WIFI', 'Water']);

      this.mapCenter.set({ lat: 36.8, lng: 10.1 });
      this.mapZoom.set(10);
    }, 300);
  }

  toggleAmenity(am: string) {
    const current = this.selectedAmenities();
    let updated;
    if (current.includes(am)) {
      updated = current.filter((a: string) => a !== am);
    } else {
      updated = [...current, am];
    }
    this.selectedAmenities.set(updated);
    this.campsiteForm.get('amenities')?.setValue(updated);
  }

  // Simulate Map click translation
  onMapContainerClick(event: MouseEvent) {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();

    // Calculate relative percentage click
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const pctX = x / rect.width;
    const pctY = y / rect.height;

    // VERY rough mock translation from click pct to lat/lng based on current center & zoom
    // This just simulates interactivity without real leaflet bounds mapping.
    const scale = 50 / this.mapZoom();
    const lat = this.mapCenter().lat + ((0.5 - pctY) * scale);
    const lng = this.mapCenter().lng + ((pctX - 0.5) * scale);

    this.campsiteForm.patchValue({
      lat: parseFloat(lat.toFixed(6)),
      lng: parseFloat(lng.toFixed(6))
    });
  }

  updateMapFromInputs() {
    const lat = this.campsiteForm.get('lat')?.value;
    const lng = this.campsiteForm.get('lng')?.value;
    if (lat && lng) {
      this.mapCenter.set({ lat: Number(lat), lng: Number(lng) });
      this.mapZoom.set(10);
    }
  }

  saveCampsite() {
    if (this.campsiteForm.invalid) {
      this.campsiteForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);

    // Simulate API save
    setTimeout(() => {
      this.isSaving.set(false);
      // Navigate back to campsites admin list or explorer
      this.router.navigate(['/admin/sites']);
    }, 1000);
  }

  cancel() {
    this.router.navigate(['/admin/sites']); // Default fallback
  }
}
