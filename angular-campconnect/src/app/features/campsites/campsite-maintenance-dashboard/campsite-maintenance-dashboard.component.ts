import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { LucideAngularModule, Wrench, AlertTriangle, CheckCircle, Clock, Plus, Filter, Activity, ActivitySquare } from 'lucide-angular';

interface MaintenanceTicket {
    id: string;
    campsiteId: string;
    campsiteName: string;
    issueType: 'Water' | 'Electricity' | 'Sanitation' | 'Trail Damage' | 'Other';
    priority: 'Low' | 'Medium' | 'High' | 'Critical';
    reportedDate: string;
    status: 'Open' | 'In Progress' | 'Resolved';
    assignedTechnician: string | null;
    description: string;
}

interface InfrastructureHealth {
    campsiteId: string;
    campsiteName: string;
    healthScore: number;
    lastInspectionDate: string;
    nextScheduledInspection: string;
    status: 'Good' | 'Needs Attention' | 'Critical';
}

@Component({
    selector: 'app-campsite-maintenance-dashboard',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, ModalComponent, LucideAngularModule],
    template: `
    <div class="min-h-screen bg-stone-50 p-6 md:p-8 font-sans">
      
      <!-- Header Section -->
      <header class="mb-8">
        <h1 class="text-3xl font-bold text-stone-900 tracking-tight">Infrastructure & Maintenance</h1>
        <p class="text-stone-500 mt-2 text-lg">Monitor campsite health, report issues, and track repairs.</p>
      </header>

      <!-- Summary Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        <div class="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-stone-200 flex items-center gap-4 transition-transform hover:-translate-y-1 duration-300">
          <div class="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <lucide-icon [img]="ActivitySquare" size="24"></lucide-icon>
          </div>
          <div>
            <p class="text-sm font-semibold text-stone-500 uppercase tracking-wider">Total Campsites</p>
            <p class="text-3xl font-black text-stone-900">{{ healthData().length }}</p>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-stone-200 flex items-center gap-4 transition-transform hover:-translate-y-1 duration-300">
          <div class="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <lucide-icon [img]="Wrench" size="24"></lucide-icon>
          </div>
          <div>
            <p class="text-sm font-semibold text-stone-500 uppercase tracking-wider">Open Tickets</p>
            <p class="text-3xl font-black text-stone-900">{{ activeTicketsCount() }}</p>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-stone-200 flex items-center gap-4 transition-transform hover:-translate-y-1 duration-300">
          <div class="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
            <lucide-icon [img]="AlertTriangle" size="24"></lucide-icon>
          </div>
          <div>
            <p class="text-sm font-semibold text-stone-500 uppercase tracking-wider">Critical Issues</p>
            <p class="text-3xl font-black text-stone-900">{{ criticalTicketsCount() }}</p>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-stone-200 flex items-center gap-4 transition-transform hover:-translate-y-1 duration-300">
          <div class="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <lucide-icon [img]="CheckCircle" size="24"></lucide-icon>
          </div>
          <div>
            <p class="text-sm font-semibold text-stone-500 uppercase tracking-wider">Resolved This Month</p>
            <p class="text-3xl font-black text-stone-900">{{ resolvedTicketsCount() }}</p>
          </div>
        </div>

      </div>

      <!-- Main Content Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Section 1: Maintenance Tickets Table (Col Span 2) -->
        <section class="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden flex flex-col">
          <div class="p-6 border-b border-stone-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-700">
                <lucide-icon [img]="Clock" size="20"></lucide-icon>
              </div>
              <h2 class="text-xl font-semibold text-stone-800">Maintenance Tickets</h2>
            </div>
            
            <div class="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <!-- Inline filters -->
              <div class="flex items-center gap-2 bg-stone-50 p-1.5 rounded-lg border border-stone-200 w-full sm:w-auto">
                <lucide-icon [img]="Filter" size="16" class="text-stone-400 ml-2"></lucide-icon>
                <select 
                  [(ngModel)]="statusFilter" 
                  class="bg-transparent text-sm font-medium text-stone-700 outline-none border-none py-1 pr-4 rounded-md focus:ring-0 cursor-pointer"
                >
                  <option value="All">All Statuses</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
                <div class="w-px h-4 bg-stone-300"></div>
                <select 
                  [(ngModel)]="priorityFilter" 
                  class="bg-transparent text-sm font-medium text-stone-700 outline-none border-none py-1 pl-2 pr-4 rounded-md focus:ring-0 cursor-pointer"
                >
                  <option value="All">All Priorities</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <button 
                (click)="openTicketModal()"
                class="w-full sm:w-auto bg-stone-900 hover:bg-stone-800 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <lucide-icon [img]="Plus" size="18"></lucide-icon>
                New Ticket
              </button>
            </div>
          </div>
          
          <div class="overflow-x-auto flex-1">
            <table class="w-full text-left text-sm text-stone-600">
              <thead class="bg-stone-50/80 text-stone-700 font-semibold border-b border-stone-200">
                <tr>
                  <th class="px-6 py-4 whitespace-nowrap">Campsite Name</th>
                  <th class="px-6 py-4 whitespace-nowrap">Issue Type</th>
                  <th class="px-6 py-4 whitespace-nowrap">Priority</th>
                  <th class="px-6 py-4 whitespace-nowrap">Date</th>
                  <th class="px-6 py-4 whitespace-nowrap">Status</th>
                  <th class="px-6 py-4 whitespace-nowrap">Tech</th>
                  <th class="px-6 py-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100">
                <tr *ngFor="let ticket of filteredTickets()" class="hover:bg-stone-50/50 transition-colors group">
                  <td class="px-6 py-4 font-semibold text-stone-900">{{ ticket.campsiteName }}</td>
                  <td class="px-6 py-4">{{ ticket.issueType }}</td>
                  <td class="px-6 py-4">
                    <span 
                      class="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider"
                      [ngClass]="{
                        'bg-red-100 text-red-700': ticket.priority === 'Critical',
                        'bg-orange-100 text-orange-700': ticket.priority === 'High',
                        'bg-yellow-100 text-yellow-700': ticket.priority === 'Medium',
                        'bg-emerald-100 text-emerald-700': ticket.priority === 'Low'
                      }"
                    >
                      {{ ticket.priority }}
                    </span>
                  </td>
                  <td class="px-6 py-4 text-stone-500">{{ ticket.reportedDate | date:'MMM d, yyyy' }}</td>
                  <td class="px-6 py-4">
                    <div class="flex items-center gap-2">
                      <span 
                        class="w-2 h-2 rounded-full"
                        [ngClass]="{
                          'bg-red-500': ticket.status === 'Open',
                          'bg-blue-500': ticket.status === 'In Progress',
                          'bg-emerald-500': ticket.status === 'Resolved'
                        }"
                      ></span>
                      <span class="font-medium" [ngClass]="{'text-stone-900': ticket.status !== 'Resolved', 'text-stone-400': ticket.status === 'Resolved'}">{{ ticket.status }}</span>
                    </div>
                  </td>
                  <td class="px-6 py-4">
                    <span *ngIf="ticket.assignedTechnician" class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-stone-200 text-stone-700 font-bold text-xs" title="{{ ticket.assignedTechnician }}">
                      {{ getInitials(ticket.assignedTechnician) }}
                    </span>
                    <span *ngIf="!ticket.assignedTechnician" class="text-stone-400 italic text-xs">Unassigned</span>
                  </td>
                  <td class="px-6 py-4 text-right">
                    <button class="text-stone-400 hover:text-stone-900 font-medium transition-colors text-sm underline opacity-0 group-hover:opacity-100 focus:opacity-100">
                      View
                    </button>
                  </td>
                </tr>
                <tr *ngIf="filteredTickets().length === 0">
                  <td colspan="7" class="px-6 py-12 text-center text-stone-500">
                    <div class="flex flex-col items-center justify-center">
                      <lucide-icon [img]="CheckCircle" size="48" class="text-stone-300 mb-3"></lucide-icon>
                      <p class="text-lg font-medium text-stone-700">All caught up!</p>
                      <p class="text-sm">No tickets match your current filters.</p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Section 2: Infrastructure Health Overview (Col Span 1) -->
        <section class="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden flex flex-col h-full max-h-[800px]">
          <div class="p-6 border-b border-stone-100 bg-stone-50/50">
            <div class="flex items-center gap-3 mb-2">
              <div class="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                <lucide-icon [img]="Activity" size="20"></lucide-icon>
              </div>
              <h2 class="text-xl font-semibold text-stone-800">Health Overview</h2>
            </div>
            <p class="text-sm text-stone-500">Overall infrastructure rating by site.</p>
          </div>
          
          <div class="overflow-y-auto flex-1 p-2 custom-scrollbar">
            <div class="flex flex-col gap-2">
              
              <div *ngFor="let health of healthData()" class="p-4 rounded-xl border border-stone-100 hover:border-stone-200 transition-colors bg-white group cursor-pointer relative overflow-hidden">
                <!-- Status bar indicator -->
                <div class="absolute left-0 top-0 bottom-0 w-1"
                  [ngClass]="{
                    'bg-emerald-500': health.status === 'Good',
                    'bg-yellow-500': health.status === 'Needs Attention',
                    'bg-red-500': health.status === 'Critical'
                  }"
                ></div>

                <div class="flex justify-between items-start pl-2">
                  <div>
                    <h3 class="font-bold text-stone-900 text-base mb-1">{{ health.campsiteName }}</h3>
                    <div class="flex items-center gap-2 text-xs text-stone-500">
                      <span>Last Inspected: {{ health.lastInspectionDate | date:'MMM d' }}</span>
                      <span>•</span>
                      <span>Next: <strong class="text-stone-700">{{ health.nextScheduledInspection | date:'MMM d' }}</strong></span>
                    </div>
                  </div>
                  
                  <div class="flex flex-col items-end">
                    <div class="relative flex items-center justify-center w-12 h-12">
                      <!-- Circular Progress approximation -->
                      <svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <path class="text-stone-100" stroke-width="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        <path 
                          [attr.stroke-dasharray]="health.healthScore + ', 100'" 
                          [ngClass]="{
                            'text-emerald-500': health.healthScore >= 80,
                            'text-yellow-500': health.healthScore >= 50 && health.healthScore < 80,
                            'text-red-500': health.healthScore < 50
                          }"
                          stroke-width="3" stroke-linecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                        />
                      </svg>
                      <div class="absolute text-[11px] font-black text-stone-700">{{ health.healthScore }}</div>
                    </div>
                    <span 
                      class="mt-1 text-[10px] font-bold uppercase tracking-wider"
                      [ngClass]="{
                        'text-emerald-600': health.status === 'Good',
                        'text-yellow-600': health.status === 'Needs Attention',
                        'text-red-600': health.status === 'Critical'
                      }"
                    >
                      {{ health.status }}
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

      </div>
    </div>

    <!-- Ticket Form Modal -->
    <app-modal 
      [isOpen]="isTicketModalOpen()" 
      title="Create Maintenance Ticket"
      size="md"
      (close)="closeTicketModal()"
    >
      <form [formGroup]="ticketForm" (ngSubmit)="saveTicket()" class="p-6">
        <div class="space-y-5">
          
          <div>
            <label class="block text-sm font-semibold text-stone-700 mb-1.5">Campsite</label>
            <select 
              formControlName="campsiteId"
              class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-medium text-stone-800"
            >
              <option value="" disabled>Select a campsite...</option>
              <option *ngFor="let site of healthData()" [value]="site.campsiteId">{{ site.campsiteName }}</option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-semibold text-stone-700 mb-1.5">Issue Type</label>
              <select 
                formControlName="issueType"
                class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-medium text-stone-800"
              >
                <option value="Water">Water / Plumbing</option>
                <option value="Electricity">Electricity</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Trail Damage">Trail Damage</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-semibold text-stone-700 mb-1.5">Priority</label>
              <select 
                formControlName="priority"
                class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-medium text-stone-800"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-stone-700 mb-1.5">Description</label>
            <textarea 
              formControlName="description"
              rows="4"
              class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-stone-800 resize-none"
              placeholder="Describe the issue in detail..."
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-semibold text-stone-700 mb-1.5">Assign Technician <span class="text-stone-400 font-normal">(Optional)</span></label>
            <input 
              type="text" 
              formControlName="assignedTechnician"
              class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-stone-800"
              placeholder="e.g. John Doe"
            />
          </div>

        </div>

        <div class="mt-8 flex justify-end gap-3 pt-5 border-t border-stone-100">
          <button 
            type="button" 
            (click)="closeTicketModal()"
            class="px-5 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-100 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            [disabled]="ticketForm.invalid"
            class="px-5 py-2.5 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-600/20"
          >
            Submit Ticket
          </button>
        </div>
      </form>
    </app-modal>
  `,
    styles: [`
    .custom-scrollbar::-webkit-scrollbar {
      width: 6px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: transparent;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: #e7e5e4;
      border-radius: 4px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
      background: #d6d3d1;
    }
  `]
})
export class CampsiteMaintenanceDashboardComponent {
    // Icons
    readonly Wrench = Wrench;
    readonly AlertTriangle = AlertTriangle;
    readonly CheckCircle = CheckCircle;
    readonly Clock = Clock;
    readonly Plus = Plus;
    readonly Filter = Filter;
    readonly Activity = Activity;
    readonly ActivitySquare = ActivitySquare;

    // State
    tickets = signal<MaintenanceTicket[]>([
        { id: 't1', campsiteId: 'c1', campsiteName: 'Pine Ridge Oasis', issueType: 'Electricity', priority: 'High', reportedDate: '2026-02-20T10:00:00Z', status: 'Open', assignedTechnician: 'Mike R.', description: 'Power grid failure in sector B' },
        { id: 't2', campsiteId: 'c2', campsiteName: 'Desert Star Camp', issueType: 'Water', priority: 'Critical', reportedDate: '2026-02-21T14:30:00Z', status: 'In Progress', assignedTechnician: 'Sarah W.', description: 'Main pipe leak near entrance' },
        { id: 't3', campsiteId: 'c4', campsiteName: 'Mountain Echoes', issueType: 'Trail Damage', priority: 'Medium', reportedDate: '2026-02-15T09:15:00Z', status: 'Resolved', assignedTechnician: 'Alex K.', description: 'Fallen tree blocking main hiking trail' },
        { id: 't4', campsiteId: 'c5', campsiteName: 'Whispering Pines', issueType: 'Sanitation', priority: 'Low', reportedDate: '2026-02-23T08:00:00Z', status: 'Open', assignedTechnician: null, description: 'Restroom 3 needs deep cleaning' },
        { id: 't5', campsiteId: 'c1', campsiteName: 'Pine Ridge Oasis', issueType: 'Other', priority: 'Medium', reportedDate: '2026-02-18T16:45:00Z', status: 'Resolved', assignedTechnician: 'Mike R.', description: 'Broken picnic table' }
    ]);

    healthData = signal<InfrastructureHealth[]>([
        { campsiteId: 'c1', campsiteName: 'Pine Ridge Oasis', healthScore: 78, lastInspectionDate: '2026-01-15', nextScheduledInspection: '2026-03-15', status: 'Needs Attention' },
        { campsiteId: 'c2', campsiteName: 'Desert Star Camp', healthScore: 45, lastInspectionDate: '2026-02-01', nextScheduledInspection: '2026-03-01', status: 'Critical' },
        { campsiteId: 'c3', campsiteName: 'Riviera Cove', healthScore: 95, lastInspectionDate: '2026-02-10', nextScheduledInspection: '2026-04-10', status: 'Good' },
        { campsiteId: 'c4', campsiteName: 'Mountain Echoes', healthScore: 88, lastInspectionDate: '2026-01-20', nextScheduledInspection: '2026-03-20', status: 'Good' },
        { campsiteId: 'c5', campsiteName: 'Whispering Pines', healthScore: 62, lastInspectionDate: '2025-12-05', nextScheduledInspection: '2026-02-25', status: 'Needs Attention' },
        { campsiteId: 'c6', campsiteName: 'Lakeview Retreat', healthScore: 92, lastInspectionDate: '2026-02-15', nextScheduledInspection: '2026-05-15', status: 'Good' }
    ]);

    // Filters
    statusFilter = signal<string>('All');
    priorityFilter = signal<string>('All');

    // Modal State
    isTicketModalOpen = signal<boolean>(false);
    ticketForm: FormGroup;

    constructor(private fb: FormBuilder) {
        this.ticketForm = this.fb.group({
            campsiteId: ['', Validators.required],
            issueType: ['Water', Validators.required],
            priority: ['Medium', Validators.required],
            description: ['', Validators.required],
            assignedTechnician: ['']
        });
    }

    // Computed Values
    filteredTickets = computed(() => {
        let result = this.tickets();
        const stat = this.statusFilter();
        const prio = this.priorityFilter();

        if (stat !== 'All') result = result.filter((t: MaintenanceTicket) => t.status === stat);
        if (prio !== 'All') result = result.filter((t: MaintenanceTicket) => t.priority === prio);

        // Sort by date descending
        return result.sort((a: MaintenanceTicket, b: MaintenanceTicket) => new Date(b.reportedDate).getTime() - new Date(a.reportedDate).getTime());
    });

    activeTicketsCount = computed(() => this.tickets().filter((t: MaintenanceTicket) => t.status === 'Open' || t.status === 'In Progress').length);
    criticalTicketsCount = computed(() => this.tickets().filter((t: MaintenanceTicket) => t.priority === 'Critical' && t.status !== 'Resolved').length);
    resolvedTicketsCount = computed(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        return this.tickets().filter((t: MaintenanceTicket) => {
            if (t.status !== 'Resolved') return false;
            const tDate = new Date(t.reportedDate); // Simple proxy for resolved date in this mock
            return tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear;
        }).length;
    });

    // Actions
    openTicketModal() {
        this.ticketForm.reset({ issueType: 'Water', priority: 'Medium' });
        this.isTicketModalOpen.set(true);
    }

    closeTicketModal() {
        this.isTicketModalOpen.set(false);
    }

    saveTicket() {
        if (this.ticketForm.invalid) return;

        const formValue = this.ticketForm.value;
        const campsite = this.healthData().find((c: InfrastructureHealth) => c.campsiteId === formValue.campsiteId);

        const newTicket: MaintenanceTicket = {
            id: 't' + Math.random().toString(36).substring(2, 7),
            campsiteId: formValue.campsiteId,
            campsiteName: campsite?.campsiteName || 'Unknown Site',
            issueType: formValue.issueType,
            priority: formValue.priority,
            reportedDate: new Date().toISOString(),
            status: 'Open',
            assignedTechnician: formValue.assignedTechnician || null,
            description: formValue.description
        };

        this.tickets.update((curr: MaintenanceTicket[]) => [...curr, newTicket]);
        this.closeTicketModal();

        // Optionally update health score down slightly on new ticket
        if (formValue.priority === 'Critical' || formValue.priority === 'High') {
            this.healthData.update((curr: InfrastructureHealth[]) => curr.map((h: InfrastructureHealth) => {
                if (h.campsiteId === formValue.campsiteId) {
                    const newScore = Math.max(0, h.healthScore - (formValue.priority === 'Critical' ? 15 : 5));
                    let newStatus: 'Good' | 'Needs Attention' | 'Critical' = 'Good';
                    if (newScore < 50) newStatus = 'Critical';
                    else if (newScore < 80) newStatus = 'Needs Attention';

                    return { ...h, healthScore: newScore, status: newStatus };
                }
                return h;
            }));
        }
    }

    getInitials(name: string): string {
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    }
}
