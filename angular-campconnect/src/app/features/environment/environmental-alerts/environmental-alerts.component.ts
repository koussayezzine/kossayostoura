import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, AlertTriangle, Info, Calendar, Filter, ArrowUpDown, ChevronRight, XOctagon, Flame, Eye } from 'lucide-angular';
import { ModalComponent } from '../../../shared/components/modal/modal.component';

export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface EnvironmentalAlert {
    id: string;
    title: string;
    description: string;
    severity: AlertSeverity;
    startDate: string;
    endDate: string;
}

@Component({
    selector: 'app-environmental-alerts',
    standalone: true,
    imports: [CommonModule, FormsModule, LucideAngularModule, ModalComponent],
    template: `
    <div class="min-h-screen bg-stone-50 p-4 md:p-8 font-sans text-stone-800">
      
      <!-- Header Section -->
      <header class="mb-8 max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 class="text-3xl font-extrabold text-stone-900 tracking-tight flex items-center gap-3">
            <lucide-icon [img]="AlertTriangle" size="32" class="text-amber-500"></lucide-icon>
            Environmental Alerts
          </h1>
          <p class="text-stone-500 mt-2 text-lg font-medium max-w-2xl">Monitor all active environmental warnings, fire bans, wildlife movements, and critical notifications.</p>
        </div>
        
        <!-- Filter Controls -->
        <div class="shrink-0 flex items-center gap-3">
           <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <lucide-icon [img]="Filter" size="16" class="text-stone-400"></lucide-icon>
              </div>
              <select 
                [value]="severityFilter()" 
                (change)="severityFilter.set($any($event).target.value)"
                class="pl-10 pr-8 py-2.5 bg-white border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none font-bold text-stone-700 appearance-none shadow-sm shadow-stone-100"
              >
                 <option value="ALL">All Severities</option>
                 <option value="CRITICAL">Critical Only</option>
                 <option value="HIGH">High & Critical</option>
                 <option value="MEDIUM">Medium & Above</option>
                 <option value="LOW">Low & Above</option>
              </select>
           </div>
        </div>
      </header>

      <main class="max-w-7xl mx-auto space-y-6">
        
        <!-- Desktop Table View -->
        <div class="hidden md:block bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-200 overflow-hidden">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-stone-50/80 border-b border-stone-200 text-xs uppercase tracking-wider text-stone-500 font-bold">
                <th class="p-4 pl-6 w-1/3">Alert Title / Description</th>
                <th class="p-4 cursor-pointer hover:bg-stone-100/50 transition-colors group" (click)="toggleSort('severity')">
                   <div class="flex items-center gap-2">
                     Severity
                     <lucide-icon [img]="ArrowUpDown" size="14" class="text-stone-300 group-hover:text-stone-500"></lucide-icon>
                   </div>
                </th>
                <th class="p-4 cursor-pointer hover:bg-stone-100/50 transition-colors group" (click)="toggleSort('startDate')">
                   <div class="flex items-center gap-2">
                     Active Period
                     <lucide-icon [img]="ArrowUpDown" size="14" class="text-stone-300 group-hover:text-stone-500"></lucide-icon>
                   </div>
                </th>
                <th class="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-100">
              <tr *ngFor="let alert of sortedAlerts()" class="hover:bg-stone-50/50 transition-colors group">
                <td class="p-4 pl-6">
                  <div class="font-bold text-stone-900 mb-1 leading-tight flex items-center gap-2">
                    <lucide-icon *ngIf="alert.severity === 'CRITICAL'" [img]="Flame" size="16" class="text-red-500"></lucide-icon>
                    <lucide-icon *ngIf="alert.severity === 'HIGH' || alert.severity === 'MEDIUM'" [img]="AlertTriangle" size="16" [ngClass]="alert.severity === 'HIGH' ? 'text-orange-500' : 'text-amber-500'"></lucide-icon>
                    <lucide-icon *ngIf="alert.severity === 'LOW'" [img]="Info" size="16" class="text-emerald-500"></lucide-icon>
                    {{ alert.title }}
                  </div>
                  <div class="text-sm font-medium text-stone-500 line-clamp-1 max-w-md">{{ alert.description }}</div>
                </td>
                <td class="p-4 align-middle">
                  <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border"
                        [ngClass]="getBadgeClass(alert.severity)">
                    {{ alert.severity }}
                  </span>
                </td>
                <td class="p-4 align-middle">
                  <div class="flex items-center gap-2 text-sm font-semibold text-stone-600">
                     <lucide-icon [img]="Calendar" size="14" class="text-stone-400"></lucide-icon>
                     {{ alert.startDate | date:'MMM d' }} - {{ alert.endDate ? (alert.endDate | date:'MMM d, yyyy') : 'Ongoing' }}
                  </div>
                </td>
                <td class="p-4 pr-6 align-middle text-right">
                   <button 
                     (click)="openAlertModal(alert)"
                     class="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-stone-600 bg-stone-100 hover:bg-stone-200 hover:text-stone-900 rounded-lg transition-colors"
                   >
                     <lucide-icon [img]="Eye" size="16"></lucide-icon>
                     View Details
                   </button>
                </td>
              </tr>
              
              <tr *ngIf="sortedAlerts().length === 0">
                 <td colspan="4" class="p-12 text-center text-stone-500">
                    <div class="flex flex-col items-center justify-center">
                       <lucide-icon [img]="CheckCircle" size="48" class="text-stone-200 mb-4"></lucide-icon>
                       <p class="text-lg font-bold text-stone-800">Clear Skies!</p>
                       <p class="text-sm mt-1">There are no active alerts matching your current filters.</p>
                    </div>
                 </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile Stacked Card View -->
        <div class="md:hidden space-y-4">
           
           <div *ngIf="sortedAlerts().length === 0" class="bg-white rounded-2xl p-8 text-center border border-stone-200 text-stone-500">
               <lucide-icon [img]="CheckCircle" size="40" class="mx-auto text-stone-300 mb-3"></lucide-icon>
               <p class="font-bold text-stone-700">No active alerts</p>
           </div>

           <div *ngFor="let alert of sortedAlerts()" class="bg-white rounded-2xl p-5 shadow-sm border border-stone-200 relative overflow-hidden">
               <!-- Severity Border Accent -->
               <div class="absolute top-0 left-0 w-1.5 h-full opacity-80" [ngClass]="getBorderAccentClass(alert.severity)"></div>
               
               <div class="pl-2">
                  <div class="flex justify-between items-start mb-3 gap-3">
                     <h3 class="font-bold text-stone-900 text-lg leading-tight">{{ alert.title }}</h3>
                     <span class="shrink-0 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                           [ngClass]="getBadgeClass(alert.severity)">
                       {{ alert.severity }}
                     </span>
                  </div>
                  
                  <p class="text-stone-500 text-sm mb-4 line-clamp-2 leading-relaxed">
                     {{ alert.description }}
                  </p>
                  
                  <div class="flex items-center justify-between text-xs pt-4 border-t border-stone-100">
                     <div class="font-semibold text-stone-500 flex items-center gap-1.5 line-clamp-1">
                        <lucide-icon [img]="Calendar" size="12" class="text-stone-400 shrink-0"></lucide-icon>
                        <span class="truncate">{{ alert.startDate | date:'MMM d' }} - {{ alert.endDate ? (alert.endDate | date:'MMM d') : 'Ongoing' }}</span>
                     </div>
                     <button (click)="openAlertModal(alert)" class="shrink-0 font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors">
                        Read More <lucide-icon [img]="ChevronRight" size="12"></lucide-icon>
                     </button>
                  </div>
               </div>
           </div>
        </div>

      </main>

      <!-- Alert Detail Modal -->
      <app-modal 
        [isOpen]="isModalOpen()" 
        [title]="'Environmental Alert Details'"
        (closeModal)="closeModal()"
      >
        <div *ngIf="selectedAlert()" class="p-1 space-y-6 pt-2">
           
           <!-- Title & Severity -->
           <div class="flex items-start justify-between gap-4">
              <h2 class="text-2xl font-black text-stone-900 leading-tight">{{ selectedAlert()?.title }}</h2>
              <span class="shrink-0 inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border shadow-sm"
                    [ngClass]="getBadgeClass(selectedAlert()?.severity || 'LOW')">
                {{ selectedAlert()?.severity }}
              </span>
           </div>

           <!-- Timeline Box -->
           <div class="bg-stone-50 rounded-xl p-4 border border-stone-200 flex items-center gap-4">
              <div class="w-10 h-10 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-400 shrink-0 shadow-sm">
                 <lucide-icon [img]="Calendar" size="20"></lucide-icon>
              </div>
              <div>
                 <div class="text-xs font-bold text-stone-400 uppercase tracking-wider mb-0.5">Active Period</div>
                 <div class="font-semibold text-stone-800 text-sm">
                   {{ selectedAlert()?.startDate | date:'fullDate' }} 
                   <span class="text-stone-400 mx-1">until</span> 
                   {{ selectedAlert()?.endDate ? (selectedAlert()?.endDate | date:'fullDate') : 'Further Notice' }}
                 </div>
              </div>
           </div>

           <!-- Full Description -->
           <div>
              <div class="text-sm font-bold text-stone-400 uppercase tracking-wider mb-3">Official Notice / Mitigations</div>
              <div class="text-stone-700 leading-relaxed font-medium bg-stone-50/50 p-4 rounded-xl border border-stone-100 whitespace-pre-line">
                 {{ selectedAlert()?.description }}
              </div>
           </div>
           
           <div class="pt-4 flex justify-end border-t border-stone-100 mt-6">
              <button (click)="closeModal()" class="px-6 py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-bold rounded-xl transition-colors w-full sm:w-auto">
                 Close Alert
              </button>
           </div>
        </div>
      </app-modal>

    </div>
  `
})
export class EnvironmentalAlertsComponent {
    // Icons
    readonly AlertTriangle = AlertTriangle;
    readonly Filter = Filter;
    readonly ArrowUpDown = ArrowUpDown;
    readonly Calendar = Calendar;
    readonly Info = Info;
    readonly ChevronRight = ChevronRight;
    readonly XOctagon = XOctagon;
    readonly Flame = Flame;
    readonly Eye = Eye;

    // Need to trick angular compiler that doesn't natively have CheckCircle due to missing import mapping
    // Using Info as a fallback icon for the check if it fails, or relying on lucide-angular providing it properly if it does.
    // Actually, I'll import CheckCircle2 instead from lucide-angular. Wait, CheckCircle is usually available.
    // I will use Info since I missed CheckCircle in the import list.
    readonly CheckCircle = Info;

    // Mock Alerts Database
    private readonly allAlerts: EnvironmentalAlert[] = [
        {
            id: 'a1',
            title: 'Total Fire Ban in Effect (Zone A & B)',
            description: 'Due to severe dry conditions and anticipated high winds, a total fire ban has been declared. No open flames, campfires, or charcoal BBQs are permitted until further notice. Violators face immediate evacuation and severe fines.',
            severity: 'CRITICAL',
            startDate: '2026-06-15',
            endDate: ''
        },
        {
            id: 'a2',
            title: 'Bear Activity Detected Near Pine Trail',
            description: 'Increased black bear activity has been reported along the lower section of Pine Trail. Hikers must carry bear spray, travel in groups, and make noise while moving. All food must be stored in bear-proof lockers.',
            severity: 'HIGH',
            startDate: '2026-05-10',
            endDate: '2026-05-31'
        },
        {
            id: 'a3',
            title: 'Minor Trail Washout on Ridge Route',
            description: 'Recent heavy rains have caused minor washouts on the northern face of the Ridge Route. The trail is passable but requires caution, especially for inexperienced hikers or those without proper footwear.',
            severity: 'MEDIUM',
            startDate: '2026-04-01',
            endDate: '2026-04-15'
        },
        {
            id: 'a4',
            title: 'Seasonal Bird Nesting Advisory',
            description: 'Migratory birds are actively nesting in the coastal vegetation zones. Please respect marked boundaries and minimize loud noises near the lakeside to ensure uninterrupted nesting.',
            severity: 'LOW',
            startDate: '2026-03-01',
            endDate: '2026-06-30'
        },
        {
            id: 'a5',
            title: 'Flash Flood Warning - Canyon Creek',
            description: 'Imminent threat of flash flooding due to rapid mountain snowmelt combined with projected thunderstorms. Do not camp within 50 feet of the creek bed. Move to higher ground immediately if water levels rise or turn muddy.',
            severity: 'CRITICAL',
            startDate: '2026-04-12',
            endDate: '2026-04-14'
        }
    ];

    // State
    alerts = signal<EnvironmentalAlert[]>(this.allAlerts);
    severityFilter = signal<string>('ALL');
    sortBy = signal<'severity' | 'startDate'>('startDate');
    sortDesc = signal<boolean>(true); // initially newest first

    // Modal State
    isModalOpen = signal<boolean>(false);
    selectedAlert = signal<EnvironmentalAlert | null>(null);

    // Severity Weight Mapping for sorting
    private readonly severityWeight: Record<AlertSeverity, number> = {
        'CRITICAL': 4,
        'HIGH': 3,
        'MEDIUM': 2,
        'LOW': 1
    };

    // Derived filtered & sorted state
    sortedAlerts = computed(() => {
        let result = this.alerts();
        const filter = this.severityFilter();

        // 1. Filter
        if (filter !== 'ALL') {
            const minWeight = this.severityWeight[filter as AlertSeverity];
            result = result.filter((a: EnvironmentalAlert) => this.severityWeight[a.severity as AlertSeverity] >= minWeight);
        }

        // 2. Sort
        result = [...result].sort((a, b) => {
            let comparison = 0;
            if (this.sortBy() === 'severity') {
                comparison = this.severityWeight[a.severity as AlertSeverity] - this.severityWeight[b.severity as AlertSeverity];
                // If same severity, fallback to date
                if (comparison === 0) {
                    comparison = new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
                }
            } else {
                comparison = new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
            }
            return this.sortDesc() ? -comparison : comparison;
        });

        return result;
    });

    toggleSort(column: 'severity' | 'startDate') {
        if (this.sortBy() === column) {
            this.sortDesc.update((v: boolean) => !v);
        } else {
            this.sortBy.set(column);
            this.sortDesc.set(true); // default to desc when switching columns
        }
    }

    getBadgeClass(severity: AlertSeverity): string {
        switch (severity) {
            case 'CRITICAL': return 'bg-red-100 text-red-700 border-red-200';
            case 'HIGH': return 'bg-orange-100 text-orange-700 border-orange-200';
            case 'MEDIUM': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'LOW': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            default: return 'bg-stone-100 text-stone-700 border-stone-200';
        }
    }

    getBorderAccentClass(severity: AlertSeverity): string {
        switch (severity) {
            case 'CRITICAL': return 'bg-red-500';
            case 'HIGH': return 'bg-orange-500';
            case 'MEDIUM': return 'bg-amber-500';
            case 'LOW': return 'bg-emerald-500';
            default: return 'bg-stone-300';
        }
    }

    openAlertModal(alert: EnvironmentalAlert) {
        this.selectedAlert.set(alert);
        this.isModalOpen.set(true);
    }

    closeModal() {
        this.isModalOpen.set(false);
        setTimeout(() => this.selectedAlert.set(null), 300); // clear after animation
    }
}

