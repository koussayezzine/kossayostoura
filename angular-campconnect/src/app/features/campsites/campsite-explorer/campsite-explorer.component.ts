import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MapViewComponent, MapMarker } from '../../../shared/components/map-view/map-view.component';

interface Campsite {
    id: string;
    name: string;
    lat: number;
    lng: number;
    price: number;
    capacity: number;
    amenities: string[];
    status: 'Available' | 'Full' | 'Closed' | 'Maintenance';
    image: string;
    description: string;
}

const MOCK_CAMPSITES: Campsite[] = [
    {
        id: '1',
        name: 'Pine Ridge Oasis',
        lat: 36.8,
        lng: 10.1,
        price: 45,
        capacity: 6,
        amenities: ['WiFi', 'Fire Pit', 'Parking'],
        status: 'Available',
        image: 'https://images.unsplash.com/photo-1504280390224-11e25e98f668?auto=format&fit=crop&q=80',
        description: 'A serene camping spot surrounded by ancient pine trees.'
    },
    {
        id: '2',
        name: 'Desert Star Camp',
        lat: 33.8,
        lng: 8.7,
        price: 85,
        capacity: 2,
        amenities: ['Water', 'Electricity', 'Parking'],
        status: 'Available',
        image: 'https://images.unsplash.com/photo-1533873400262-113aa4dcb44f?auto=format&fit=crop&q=80',
        description: 'Experience the magic of the desert under a canopy of stars.'
    },
    {
        id: '3',
        name: 'Riviera Cove',
        lat: 36.4,
        lng: 10.6,
        price: 120,
        capacity: 4,
        amenities: ['WiFi', 'Water', 'Electricity', 'Parking'],
        status: 'Full',
        image: 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&q=80',
        description: 'Luxury beachfront camping with all modern amenities.'
    },
    {
        id: '4',
        name: 'Mountain Echoes',
        lat: 35.2,
        lng: 9.3,
        price: 30,
        capacity: 10,
        amenities: ['Fire Pit'],
        status: 'Available',
        image: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&q=80',
        description: 'Rugged terrain perfect for experienced hikers and large groups.'
    },
    {
        id: '5',
        name: 'Whispering Pines Maintenance',
        lat: 36.6,
        lng: 9.8,
        price: 55,
        capacity: 4,
        amenities: ['Water', 'Parking'],
        status: 'Maintenance',
        image: 'https://images.unsplash.com/photo-1496080174650-637e3f22fa03?auto=format&fit=crop&q=80',
        description: 'Currently undergoing seasonal upgrades. Check back soon.'
    },
    {
        id: '6',
        name: 'Lakeview Retreat',
        lat: 36.7,
        lng: 10.0,
        price: 65,
        capacity: 5,
        amenities: ['WiFi', 'Fire Pit', 'Water'],
        status: 'Closed',
        image: 'https://images.unsplash.com/photo-1537565266750-711728325a75?auto=format&fit=crop&q=80',
        description: 'Closed for the winter season.'
    }
];

const AVAILABLE_AMENITIES = ['WiFi', 'Fire Pit', 'Water', 'Electricity', 'Parking'];
const STATUS_OPTIONS = ['All', 'Available', 'Full', 'Closed', 'Maintenance'];

@Component({
    selector: 'app-campsite-explorer',
    standalone: true,
    imports: [CommonModule, FormsModule, MapViewComponent],
    template: `
    <div class="flex flex-col md:flex-row h-[calc(100vh-64px)] w-full bg-stone-50 overflow-hidden font-sans">
      
      <!-- Left Panel: Filters (30%) -->
      <aside class="w-full md:w-[30%] h-auto md:h-full bg-white shadow-[4px_0_24px_rgba(0,0,0,0.04)] z-10 flex flex-col overflow-y-auto custom-scrollbar">
        <div class="p-6 md:p-8 flex-1 flex flex-col gap-8">
          
          <div class="flex items-center justify-between">
            <h1 class="text-2xl font-bold text-stone-800 tracking-tight">Explore Sites</h1>
            <span class="text-sm font-medium text-stone-500 bg-stone-100 px-3 py-1 rounded-full">{{ filteredCampsites().length }} found</span>
          </div>

          <!-- Search -->
          <div class="flex flex-col gap-2">
            <label class="text-sm font-semibold text-stone-700 uppercase tracking-wider">Search</label>
            <div class="relative">
              <input 
                type="text" 
                [(ngModel)]="searchQuery" 
                placeholder="Find a campsite by name..."
                class="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 text-stone-700 placeholder:text-stone-400"
              />
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 absolute left-3.5 top-3.5 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          <!-- Price Range -->
          <div class="flex flex-col gap-4">
            <div class="flex justify-between items-center">
              <label class="text-sm font-semibold text-stone-700 uppercase tracking-wider">Price Range</label>
              <span class="text-sm font-medium text-emerald-600">\${{ minPrice() }} - \${{ maxPrice() }}</span>
            </div>
            <div class="flex items-center gap-4">
              <div class="relative w-full">
                <input 
                  type="range" 
                  min="0" 
                  max="200" 
                  [(ngModel)]="maxPrice" 
                  class="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
              </div>
            </div>
          </div>

          <!-- Capacity -->
          <div class="flex flex-col gap-3">
            <label class="text-sm font-semibold text-stone-700 uppercase tracking-wider">Required Capacity</label>
            <div class="flex items-center gap-4 bg-stone-50 p-2 rounded-xl border border-stone-200 w-max">
              <button 
                (click)="capacity.set(Math.max(1, capacity() - 1))"
                class="w-8 h-8 flex items-center justify-center rounded-lg bg-white text-stone-600 shadow-sm hover:bg-stone-100 hover:text-stone-900 transition-colors border border-stone-200"
              >-</button>
              <span class="w-8 text-center font-semibold text-stone-800">{{ capacity() }}+</span>
              <button 
                (click)="capacity.set(capacity() + 1)"
                class="w-8 h-8 flex items-center justify-center rounded-lg bg-white text-stone-600 shadow-sm hover:bg-stone-100 hover:text-stone-900 transition-colors border border-stone-200"
              >+</button>
              <span class="text-stone-500 text-sm ml-2 pr-2">guests</span>
            </div>
          </div>

          <!-- Amenities -->
          <div class="flex flex-col gap-3">
            <label class="text-sm font-semibold text-stone-700 uppercase tracking-wider">Amenities</label>
            <div class="flex flex-wrap gap-2">
              <button 
                *ngFor="let am of availableAmenities"
                (click)="toggleAmenity(am)"
                [class]="selectedAmenities().includes(am) 
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20' 
                  : 'bg-white text-stone-600 border-stone-200 hover:border-emerald-500 hover:text-emerald-700'"
                class="px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200"
              >
                {{ am }}
              </button>
            </div>
          </div>

          <!-- Status -->
          <div class="flex flex-col gap-3">
            <label class="text-sm font-semibold text-stone-700 uppercase tracking-wider">Site Status</label>
            <div class="grid grid-cols-2 gap-2">
              <button 
                *ngFor="let stat of statusOptions"
                (click)="selectedStatus.set(stat)"
                [class]="selectedStatus() === stat
                  ? 'bg-stone-800 text-white border-stone-800 shadow-md'
                  : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'"
                class="px-4 py-3 rounded-xl border text-sm font-medium transition-all duration-200 flex items-center justify-center"
              >
                <!-- Dot indicator -->
                <span 
                  *ngIf="stat !== 'All'"
                  class="w-2 h-2 rounded-full mr-2"
                  [ngClass]="{
                    'bg-emerald-400': stat === 'Available',
                    'bg-red-400': stat === 'Full',
                    'bg-yellow-400': stat === 'Maintenance',
                    'bg-stone-400': stat === 'Closed'
                  }"
                ></span>
                {{ stat }}
              </button>
            </div>
          </div>

        </div>

        <!-- Footer / Reset -->
        <div class="p-6 border-t border-stone-100 bg-white sticky bottom-0">
          <button 
            (click)="resetFilters()"
            class="w-full py-3.5 px-4 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reset All Filters
          </button>
        </div>
      </aside>

      <!-- Right Panel: Map & Popup overlay (70%) -->
      <main class="w-full md:w-[70%] h-[50vh] md:h-full relative bg-stone-200">
        <app-map-view 
          [markers]="mapMarkers()" 
          [center]="{lat: 35.5, lng: 9.5}" 
          [zoom]="6"
          [selectedMarkerId]="selectedCampsite()?.id || null"
          height="100%"
          (markerClick)="onMarkerClick($event)"
          class="w-full h-full block absolute inset-0 style-map"
        ></app-map-view>
        
        <!-- Floating Popup Overlay for Selected Campsite -->
        <div 
          *ngIf="selectedCampsite()" 
          class="absolute bottom-6 left-1/2 -translate-x-1/2 md:bottom-auto md:top-6 md:left-6 md:translate-x-0 w-[90%] md:w-[400px] bg-white rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.12)] border border-stone-100 overflow-hidden transform transition-all duration-300 z-20"
          [class.opacity-0]="!selectedCampsite()"
          [class.translate-y-4]="!selectedCampsite()"
        >
          <div class="relative h-48 bg-stone-200 group overflow-hidden">
            <img [src]="selectedCampsite()?.image" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Campsite">
            <button 
              (click)="closePopup()" 
              class="absolute top-3 right-3 w-8 h-8 bg-black/40 hover:bg-black/60 backdrop-blur-sm rounded-full text-white flex items-center justify-center transition-colors shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
            </button>
            <div class="absolute top-3 left-3 flex gap-2">
              <span 
                class="px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider shadow-sm"
                [ngClass]="{
                  'bg-emerald-500 text-white': selectedCampsite()?.status === 'Available',
                  'bg-red-500 text-white': selectedCampsite()?.status === 'Full',
                  'bg-yellow-500 text-stone-900': selectedCampsite()?.status === 'Maintenance',
                  'bg-stone-500 text-white': selectedCampsite()?.status === 'Closed'
                }"
              >
                {{ selectedCampsite()?.status }}
              </span>
            </div>
          </div>
          
          <div class="p-6">
            <div class="flex justify-between items-start mb-2">
              <h2 class="text-xl font-bold text-stone-900 leading-tight">{{ selectedCampsite()?.name }}</h2>
              <div class="text-right">
                <span class="text-2xl font-black text-emerald-600">\${{ selectedCampsite()?.price }}</span>
                <span class="block text-xs font-medium text-stone-500 uppercase">/ night</span>
              </div>
            </div>
            
            <p class="text-stone-600 mb-6 text-sm leading-relaxed line-clamp-2">{{ selectedCampsite()?.description }}</p>

            <div class="flex flex-wrap gap-4 mb-6">
              <div class="flex items-center text-stone-700 text-sm font-medium">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-stone-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Up to {{ selectedCampsite()?.capacity }} guests
              </div>
              <div class="flex items-center text-stone-700 text-sm font-medium">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-stone-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
                {{ selectedCampsite()?.amenities?.length }} Amenities
              </div>
            </div>
            
            <button class="w-full bg-stone-900 hover:bg-stone-800 text-white font-semibold py-3.5 px-6 rounded-xl transition-colors shadow-lg shadow-stone-900/20 active:scale-[0.98]">
              View Full Details
            </button>
          </div>
        </div>

      </main>
    </div>
  `,
    styles: [`
    .custom-scrollbar::-webkit-scrollbar {
      width: 6px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: #fbf9f6; /* stone-50 */
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: #e7e5e4; /* stone-200 */
      border-radius: 4px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
      background: #d6d3d1; /* stone-300 */
    }
    
    ::ng-deep .style-map .leaflet-container {
      font-family: inherit;
    }
  `]
})
export class CampsiteExplorerComponent {
    Math = Math;
    availableAmenities = AVAILABLE_AMENITIES;
    statusOptions = STATUS_OPTIONS;

    // Filters state
    searchQuery = signal<string>('');
    minPrice = signal<number>(0);
    maxPrice = signal<number>(200);
    capacity = signal<number>(1);
    selectedAmenities = signal<string[]>([]);
    selectedStatus = signal<string>('All');

    // Currently selected campsite from map
    selectedCampsite = signal<Campsite | null>(null);

    // Computed data
    filteredCampsites = computed(() => {
        const q = this.searchQuery().toLowerCase();
        const maxP = this.maxPrice();
        const cap = this.capacity();
        const amenities = this.selectedAmenities();
        const status = this.selectedStatus();

        return MOCK_CAMPSITES.filter(camp => {
            // Name
            if (q && !camp.name.toLowerCase().includes(q)) return false;

            // Price
            if (camp.price > maxP) return false;

            // Capacity
            if (camp.capacity < cap) return false;

            // Status
            if (status !== 'All' && camp.status !== status) return false;

            // Amenities
            if (amenities.length > 0) {
                const hasAll = amenities.every((am: string) => camp.amenities.includes(am));
                if (!hasAll) return false;
            }

            return true;
        });
    });

    // Map markers
    mapMarkers = computed<MapMarker[]>(() => {
        return this.filteredCampsites().map((camp: Campsite) => ({
            id: camp.id,
            lat: camp.lat,
            lng: camp.lng,
            title: camp.name,
            type: 'campsite',
            data: camp
        }));
    });

    toggleAmenity(amenity: string) {
        const current = this.selectedAmenities();
        if (current.includes(amenity)) {
            this.selectedAmenities.set(current.filter((a: string) => a !== amenity));
        } else {
            this.selectedAmenities.set([...current, amenity]);
        }
    }

    resetFilters() {
        this.searchQuery.set('');
        this.minPrice.set(0);
        this.maxPrice.set(200);
        this.capacity.set(1);
        this.selectedAmenities.set([]);
        this.selectedStatus.set('All');
        this.selectedCampsite.set(null);
    }

    onMarkerClick(marker: MapMarker) {
        const campsite = this.filteredCampsites().find((c: Campsite) => c.id === marker.id);
        if (campsite) {
            this.selectedCampsite.set(campsite);
        }
    }

    closePopup() {
        this.selectedCampsite.set(null);
    }
}
