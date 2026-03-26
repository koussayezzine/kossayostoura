import { Component, signal, computed, OnInit, OnDestroy, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Map as MapIcon, Layers, Leaf, Bird, ShieldAlert, ChevronRight, Info } from 'lucide-angular';
import * as L from 'leaflet';

interface EnvironmentalZone {
    id: string;
    name: string;
    type: 'Flora' | 'Fauna' | 'Legal';
    riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
    description: string;
    coordinates: [number, number][]; // Polygon points [lat, lng]
}

@Component({
    selector: 'app-environmental-zones-map',
    standalone: true,
    imports: [CommonModule, FormsModule, LucideAngularModule],
    template: `
    <div class="relative w-full h-[calc(100vh-64px)] md:h-[calc(100vh-80px)] overflow-hidden font-sans">
      
      <!-- Leaflet Map Container -->
      <div #mapContainer class="absolute inset-0 z-0"></div>

      <!-- Overlaid Control Panel -->
      <div class="absolute top-4 right-4 z-10 w-[calc(100%-32px)] md:w-80 transition-all duration-300 pointer-events-none">
        
        <div class="bg-white/95 backdrop-blur-md rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-stone-200 overflow-hidden pointer-events-auto flex flex-col max-h-[calc(100vh-120px)]">
          
          <!-- Panel Header -->
          <div class="p-5 border-b border-stone-100 bg-gradient-to-r from-emerald-50 to-teal-50 flex items-center justify-between cursor-pointer" (click)="togglePanel()">
            <div class="flex items-center gap-3">
              <div class="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                <lucide-icon [img]="Layers" size="20"></lucide-icon>
              </div>
              <h2 class="font-bold text-stone-800 text-lg tracking-tight">Zone Layers</h2>
            </div>
            <lucide-icon [img]="ChevronRight" size="20" class="text-stone-400 transition-transform duration-300" [ngClass]="isPanelOpen() ? 'rotate-90' : ''"></lucide-icon>
          </div>

          <!-- Panel Content (Collapsible) -->
          <div class="overflow-y-auto transition-all duration-300 ease-in-out" [ngClass]="isPanelOpen() ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'">
            <div class="p-5 space-y-6">
              
              <p class="text-sm font-medium text-stone-500 leading-relaxed">
                Toggle overlay layers to view protected environmental regions, wildlife habitats, and hunting/fishing legal boundaries.
              </p>

              <div class="space-y-3">
                
                <!-- Fauna Toggle -->
                <label class="flex items-center justify-between p-3 rounded-xl border-2 transition-all cursor-pointer group"
                       [ngClass]="showFauna() ? 'border-red-500 bg-red-50/50' : 'border-stone-100 hover:border-stone-200'">
                  <div class="flex items-center gap-3">
                    <div class="p-1.5 rounded-lg text-white shadow-sm" [ngClass]="showFauna() ? 'bg-red-500' : 'bg-red-300'">
                      <lucide-icon [img]="Bird" size="16"></lucide-icon>
                    </div>
                    <div>
                      <span class="block font-bold text-sm" [ngClass]="showFauna() ? 'text-red-900' : 'text-stone-700'">Wildlife (Fauna)</span>
                      <span class="block text-[11px] font-medium text-stone-500 uppercase tracking-wider mt-0.5">Critical Habitats</span>
                    </div>
                  </div>
                  <!-- Switch -->
                  <div class="relative inline-flex items-center h-6 rounded-full w-11 transition-colors" [ngClass]="showFauna() ? 'bg-red-500' : 'bg-stone-200'">
                    <input type="checkbox" class="sr-only" [checked]="showFauna()" (change)="toggleLayer('Fauna')">
                    <span class="inline-block w-4 h-4 transform bg-white rounded-full transition-transform" [ngClass]="showFauna() ? 'translate-x-6' : 'translate-x-1'"></span>
                  </div>
                </label>

                <!-- Flora Toggle -->
                <label class="flex items-center justify-between p-3 rounded-xl border-2 transition-all cursor-pointer group"
                       [ngClass]="showFlora() ? 'border-green-500 bg-green-50/50' : 'border-stone-100 hover:border-stone-200'">
                  <div class="flex items-center gap-3">
                    <div class="p-1.5 rounded-lg text-white shadow-sm" [ngClass]="showFlora() ? 'bg-green-500' : 'bg-green-300'">
                      <lucide-icon [img]="Leaf" size="16"></lucide-icon>
                    </div>
                    <div>
                      <span class="block font-bold text-sm" [ngClass]="showFlora() ? 'text-green-900' : 'text-stone-700'">Vegetation (Flora)</span>
                      <span class="block text-[11px] font-medium text-stone-500 uppercase tracking-wider mt-0.5">Protected Forests</span>
                    </div>
                  </div>
                  <!-- Switch -->
                  <div class="relative inline-flex items-center h-6 rounded-full w-11 transition-colors" [ngClass]="showFlora() ? 'bg-green-500' : 'bg-stone-200'">
                    <input type="checkbox" class="sr-only" [checked]="showFlora()" (change)="toggleLayer('Flora')">
                    <span class="inline-block w-4 h-4 transform bg-white rounded-full transition-transform" [ngClass]="showFlora() ? 'translate-x-6' : 'translate-x-1'"></span>
                  </div>
                </label>

                <!-- Legal Toggle -->
                <label class="flex items-center justify-between p-3 rounded-xl border-2 transition-all cursor-pointer group"
                       [ngClass]="showLegal() ? 'border-orange-500 bg-orange-50/50' : 'border-stone-100 hover:border-stone-200'">
                  <div class="flex items-center gap-3">
                    <div class="p-1.5 rounded-lg text-white shadow-sm border border-orange-200" [ngClass]="showLegal() ? 'bg-orange-500 border-dashed border-2' : 'bg-orange-300'">
                      <lucide-icon [img]="ShieldAlert" size="16"></lucide-icon>
                    </div>
                    <div>
                      <span class="block font-bold text-sm" [ngClass]="showLegal() ? 'text-orange-900' : 'text-stone-700'">Legal Boundaries</span>
                      <span class="block text-[11px] font-medium text-stone-500 uppercase tracking-wider mt-0.5">Hunting/Fishing Rules</span>
                    </div>
                  </div>
                  <!-- Switch -->
                  <div class="relative inline-flex items-center h-6 rounded-full w-11 transition-colors" [ngClass]="showLegal() ? 'bg-orange-500' : 'bg-stone-200'">
                    <input type="checkbox" class="sr-only" [checked]="showLegal()" (change)="toggleLayer('Legal')">
                    <span class="inline-block w-4 h-4 transform bg-white rounded-full transition-transform" [ngClass]="showLegal() ? 'translate-x-6' : 'translate-x-1'"></span>
                  </div>
                </label>

              </div>
              
              <div class="p-4 bg-blue-50/50 rounded-xl flex gap-3 border border-blue-100">
                 <lucide-icon [img]="Info" size="18" class="text-blue-500 shrink-0 mt-0.5"></lucide-icon>
                 <p class="text-xs font-semibold text-blue-800 leading-relaxed">Click on any highlighted region on the map to view detailed zoning restrictions and current risk levels.</p>
              </div>

            </div>
          </div>

        </div>
      </div>
      
      <!-- Interactive Map Overlay Information -->
      <div class="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10 pointer-events-none">
         <div class="bg-stone-900/80 backdrop-blur-md text-white px-5 py-2.5 rounded-full shadow-lg border border-stone-700/50 flex items-center gap-2 animate-bounce">
            <lucide-icon [img]="MapIcon" size="16" class="text-emerald-400"></lucide-icon>
            <span class="text-sm font-bold tracking-wide">Interactive Zone Map</span>
         </div>
      </div>

    </div>
  `,
    styles: [`
    /* Custom simple popup styling for Leaflet overlaid on Tailwind */
    ::ng-deep .leaflet-popup-content-wrapper {
      border-radius: 16px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.1);
      padding: 0;
      overflow: hidden;
      border: 1px solid #e5e7eb;
    }
    ::ng-deep .leaflet-popup-content {
      margin: 0;
      line-height: 1.5;
    }
    ::ng-deep .leaflet-popup-tip {
      box-shadow: 0 10px 25px rgba(0,0,0,0.1);
    }
  `]
})
export class EnvironmentalZonesMapComponent implements OnInit, AfterViewInit, OnDestroy {
    // Icons
    readonly MapIcon = MapIcon;
    readonly Layers = Layers;
    readonly Leaf = Leaf;
    readonly Bird = Bird;
    readonly ShieldAlert = ShieldAlert;
    readonly ChevronRight = ChevronRight;
    readonly Info = Info;

    @ViewChild('mapContainer', { static: false }) mapContainer!: ElementRef;
    private map: L.Map | undefined;
    private polygonsLayerGroup: L.LayerGroup | undefined;

    // State
    isPanelOpen = signal<boolean>(true);
    showFauna = signal<boolean>(true);
    showFlora = signal<boolean>(true);
    showLegal = signal<boolean>(true);

    // Mock Map Data (Roughly centered around a fictitious national park, using Tunisia coords as base)
    private readonly MAP_CENTER: L.LatLngExpression = [36.8, 10.1]; // General center
    private mockZones: EnvironmentalZone[] = [
        {
            id: 'z1',
            name: 'Nesting Grounds A',
            type: 'Fauna',
            riskLevel: 'Critical',
            description: 'Primary nesting area for endangered raptors. Strict no-fly and no-drone zone. Noise must be kept to minimum.',
            coordinates: [
                [36.85, 10.05], [36.87, 10.08], [36.84, 10.12], [36.82, 10.06]
            ]
        },
        {
            id: 'z2',
            name: 'Ancient Pine Reserve',
            type: 'Flora',
            riskLevel: 'High',
            description: 'Old-growth forest section. Fires are absolutely prohibited year-round. Stay on marked trails to prevent root damage.',
            coordinates: [
                [36.75, 10.15], [36.78, 10.20], [36.72, 10.22], [36.70, 10.17]
            ]
        },
        {
            id: 'z3',
            name: 'Regulated Fishing Sector',
            type: 'Legal',
            riskLevel: 'Medium',
            description: 'Catch and release only from March to July. Valid permit required at all times. Barbless hooks mandatory.',
            coordinates: [
                [36.80, 10.25], [36.85, 10.28], [36.82, 10.35], [36.77, 10.30]
            ]
        },
        {
            id: 'z4',
            name: 'Wetland Migration Stop',
            type: 'Fauna',
            riskLevel: 'High',
            description: 'Vital resting area for migratory birds. Restricted water access. No motorized boats allowed.',
            coordinates: [
                [36.65, 10.05], [36.69, 10.08], [36.67, 10.15], [36.62, 10.10]
            ]
        }
    ];

    ngOnInit() {
        // Basic init
    }

    ngAfterViewInit() {
        this.initMap();
    }

    ngOnDestroy() {
        if (this.map) {
            this.map.remove();
        }
    }

    togglePanel() {
        this.isPanelOpen.update((v: boolean) => !v);
    }

    toggleLayer(type: 'Flora' | 'Fauna' | 'Legal') {
        if (type === 'Fauna') this.showFauna.update((v: boolean) => !v);
        if (type === 'Flora') this.showFlora.update((v: boolean) => !v);
        if (type === 'Legal') this.showLegal.update((v: boolean) => !v);
        this.renderPolygons(); // Re-render based on new state
    }

    private initMap() {
        if (!this.mapContainer) return;

        this.map = L.map(this.mapContainer.nativeElement, {
            zoomControl: false,
            attributionControl: false
        }).setView(this.MAP_CENTER, 10);

        // Modern light map tiles (CartoDB Positron)
        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 19
        }).addTo(this.map);

        L.control.zoom({
            position: 'bottomright'
        }).addTo(this.map);

        this.polygonsLayerGroup = L.layerGroup().addTo(this.map);

        // Initial Render
        this.renderPolygons();
    }

    private renderPolygons() {
        if (!this.map || !this.polygonsLayerGroup) return;

        this.polygonsLayerGroup.clearLayers();

        this.mockZones.forEach(zone => {
            // Check if layer type is currently active
            if (zone.type === 'Fauna' && !this.showFauna()) return;
            if (zone.type === 'Flora' && !this.showFlora()) return;
            if (zone.type === 'Legal' && !this.showLegal()) return;

            const style = this.getPolygonStyle(zone.type);

            const polygon = L.polygon(zone.coordinates as L.LatLngExpression[], {
                ...style,
                className: 'transition-all duration-300'
            });

            // Bind interactive popup
            const popupContent = this.generatePopupHTML(zone);
            polygon.bindPopup(popupContent, { maxWidth: 300, minWidth: 250 });

            // Hover effects
            polygon.on('mouseover', (e: any) => {
                const layer = e.target;
                layer.setStyle({
                    fillOpacity: 0.6,
                    weight: 3
                });
            });
            polygon.on('mouseout', (e: any) => {
                const layer = e.target;
                layer.setStyle(style);
            });

            polygon.addTo(this.polygonsLayerGroup!);
        });
    }

    private getPolygonStyle(type: 'Flora' | 'Fauna' | 'Legal'): L.PathOptions {
        switch (type) {
            case 'Fauna':
                return { color: '#ef4444', fillColor: '#f87171', fillOpacity: 0.35, weight: 2 };
            case 'Flora':
                return { color: '#22c55e', fillColor: '#4ade80', fillOpacity: 0.35, weight: 2 };
            case 'Legal':
                return { color: '#f97316', fillColor: '#fb923c', fillOpacity: 0.25, weight: 2, dashArray: '5, 10' };
        }
    }

    private generatePopupHTML(zone: EnvironmentalZone): string {
        let badgeColor = '';
        let badgeBg = '';

        switch (zone.riskLevel) {
            case 'High':
            case 'Critical': badgeColor = '#b91c1c'; badgeBg = '#fee2e2'; break; // red
            case 'Medium': badgeColor = '#b45309'; badgeBg = '#fef3c7'; break; // amber
            case 'Low': badgeColor = '#15803d'; badgeBg = '#dcfce7'; break; // green
        }

        let typeColor = '';
        switch (zone.type) {
            case 'Fauna': typeColor = 'text-red-700 bg-red-100'; break;
            case 'Flora': typeColor = 'text-green-700 bg-green-100'; break;
            case 'Legal': typeColor = 'text-orange-700 bg-orange-100'; break;
        }

        // Since Leaflet popup HTML isn't compiled by Angular in this manual way, we use inline styles/tailwind classes 
        // Note: Tailwind classes MIGHT not work inside Leaflet popups depending on encapsulation, so mixing with inline styles for safety on critical parts.
        return `
      <div style="font-family: inherit; padding: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
          <div>
            <span class="${typeColor}" style="padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">
              ${zone.type} Zone
            </span>
            <h3 style="margin: 6px 0 0 0; font-size: 16px; font-weight: 800; color: #1c1917;">${zone.name}</h3>
          </div>
        </div>
        
        <p style="font-size: 13px; color: #57534e; margin: 0 0 16px 0; line-height: 1.5;">
          ${zone.description}
        </p>
        
        <div style="background: ${badgeBg}; color: ${badgeColor}; padding: 8px 12px; border-radius: 8px; display: flex; align-items: center; justify-content: space-between;">
           <span style="font-size: 11px; font-weight: 800; text-transform: uppercase;">Risk Level</span>
           <span style="font-size: 13px; font-weight: 800;">${zone.riskLevel}</span>
        </div>
      </div>
    `;
    }
}

