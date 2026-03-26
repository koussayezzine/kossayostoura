import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LucideAngularModule, ShieldCheck, ShieldAlert, AlertOctagon, Map, Calendar, Users, Briefcase, Info, CheckCircle, AlertTriangle, FileText, ChevronRight, Compass } from 'lucide-angular';

interface Equipment {
  id: string;
  name: string;
  icon: string;
  selected: boolean;
}

interface ComplianceResult {
  status: 'Allowed' | 'Restricted' | 'Prohibited';
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  impactScore: number; // 0-100
  explanation: string;
  recommendedActions: string[];
  legalReferences: { title: string; link?: string }[];
}

@Component({
  selector: 'app-smart-compliance-checker',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-[#F4F7F4] p-6 md:p-8 font-sans font-medium text-stone-800">
      
      <!-- Eco-Themed Header -->
      <header class="mb-10 max-w-7xl mx-auto">
        <div class="flex items-center gap-4 mb-3">
          <div class="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 shadow-sm border border-emerald-200">
            <lucide-icon [img]="ShieldCheck" size="28" strokeWidth="2.5"></lucide-icon>
          </div>
          <div>
            <h1 class="text-3xl md:text-4xl font-extrabold text-stone-900 tracking-tight">Smart Compliance Checker</h1>
            <p class="text-emerald-700/80 mt-1 text-lg font-medium">Evaluate environmental impact and validate activities against conservation rules.</p>
          </div>
        </div>
      </header>

      <main class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        <!-- Left Panel: Input Form (5 columns) -->
        <section class="lg:col-span-5 bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-stone-100 overflow-hidden relative z-10">
          <div class="h-2 w-full bg-gradient-to-r from-emerald-400 to-teal-500"></div>
          
          <form [formGroup]="checkForm" (ngSubmit)="runCheck()" class="p-8 space-y-7">
            
            <!-- Activity Type -->
            <div>
              <label class="flex items-center gap-2 text-sm font-bold text-stone-700 mb-2 uppercase tracking-wide">
                <lucide-icon [img]="Compass" size="16" class="text-emerald-600"></lucide-icon>
                Proposed Activity
              </label>
              <select 
                formControlName="activityType"
                class="w-full px-5 py-3.5 bg-stone-50 border-2 border-transparent focus:border-emerald-500 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-semibold text-stone-800 appearance-none cursor-pointer"
              >
                <option value="" disabled>Select primary activity...</option>
                <option value="Hiking">Hiking & Trekking</option>
                <option value="Camping">Overnight Camping</option>
                <option value="Fire Lighting">Campfire / Cooking Fire</option>
                <option value="Fishing">Recreational Fishing</option>
                <option value="Wildlife Photography">Wildlife Photography</option>
              </select>
            </div>

            <!-- Zone Selector -->
            <div>
              <label class="flex items-center gap-2 text-sm font-bold text-stone-700 mb-2 uppercase tracking-wide">
                <lucide-icon [img]="Map" size="16" class="text-emerald-600"></lucide-icon>
                Location / Environmental Zone
              </label>
              <select 
                formControlName="zoneId"
                class="w-full px-5 py-3.5 bg-stone-50 border-2 border-transparent focus:border-emerald-500 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-semibold text-stone-800 appearance-none cursor-pointer"
              >
                <option value="" disabled>Select destination zone...</option>
                <option value="Z1">Pine Ridge National Park (Standard)</option>
                <option value="Z2">Desert Star Protected Dune (Fragile)</option>
                <option value="Z3">Riviera Coastal Reserve (Marine Protected)</option>
                <option value="Z4">Mountain Echoes Summit (Alpine Tundra)</option>
              </select>
            </div>

            <div class="grid grid-cols-2 gap-5">
              <!-- Date -->
              <div>
                <label class="flex items-center gap-2 text-sm font-bold text-stone-700 mb-2 uppercase tracking-wide">
                  <lucide-icon [img]="Calendar" size="16" class="text-emerald-600"></lucide-icon>
                  Planned Date
                </label>
                <input 
                  type="date" 
                  formControlName="date"
                  class="w-full px-5 py-3.5 bg-stone-50 border-2 border-transparent focus:border-emerald-500 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-semibold text-stone-800"
                />
              </div>

              <!-- Group Size -->
              <div>
                <label class="flex items-center gap-2 text-sm font-bold text-stone-700 mb-2 uppercase tracking-wide">
                  <lucide-icon [img]="Users" size="16" class="text-emerald-600"></lucide-icon>
                  Group Size
                </label>
                <input 
                  type="number" 
                  formControlName="groupSize"
                  min="1" max="100"
                  class="w-full px-5 py-3.5 bg-stone-50 border-2 border-transparent focus:border-emerald-500 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-semibold text-stone-800"
                />
              </div>
            </div>

            <!-- Equipment -->
            <div>
              <label class="flex items-center gap-2 text-sm font-bold text-stone-700 mb-3 uppercase tracking-wide">
                <lucide-icon [img]="Briefcase" size="16" class="text-emerald-600"></lucide-icon>
                Regulated Equipment
              </label>
              <div class="grid grid-cols-2 gap-3">
                <label *ngFor="let eq of equipmentList()" class="relative flex items-start p-4 cursor-pointer rounded-xl border-2 transition-all duration-200" [ngClass]="eq.selected ? 'border-emerald-500 bg-emerald-50/50 shadow-[0_4px_12px_rgba(16,185,129,0.1)]' : 'border-stone-100 bg-stone-50 hover:border-stone-200'">
                  <div class="flex items-center h-5">
                    <input type="checkbox" class="sr-only" [checked]="eq.selected" (change)="toggleEquipment(eq.id)">
                  </div>
                  <div class="flex flex-col ml-3">
                    <span class="text-sm font-bold" [ngClass]="eq.selected ? 'text-emerald-900' : 'text-stone-700'">{{ eq.name }}</span>
                  </div>
                  <div *ngIf="eq.selected" class="absolute top-3 right-3 text-emerald-500 animate-in zoom-in duration-200">
                    <lucide-icon [img]="CheckCircle" size="18" fill="currentColor" class="text-white"></lucide-icon>
                  </div>
                </label>
              </div>
            </div>

            <button 
              type="submit" 
              [disabled]="checkForm.invalid || isChecking()"
              class="w-full mt-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_8px_20px_rgba(16,185,129,0.25)] flex justify-center items-center gap-2 text-lg"
            >
              <span *ngIf="!isChecking()">Run Compliance Check</span>
              <span *ngIf="isChecking()" class="flex items-center gap-2">
                <svg class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing Impact...
              </span>
            </button>

          </form>
        </section>

        <!-- Right Panel: Result Display (7 columns) -->
        <section class="lg:col-span-7 h-full min-h-[600px] flex flex-col">
          
          <!-- Empty State -->
          <div *ngIf="!result() && !isChecking()" class="flex-1 bg-white/60 backdrop-blur-sm border-2 border-dashed border-stone-200 rounded-3xl flex flex-col items-center justify-center p-12 text-center">
            <div class="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-200 mb-6">
              <lucide-icon [img]="ShieldCheck" size="48" strokeWidth="1.5"></lucide-icon>
            </div>
            <h3 class="text-2xl font-bold text-stone-800 mb-2">Ready to Evaluate</h3>
            <p class="text-stone-500 max-w-md mx-auto text-lg leading-relaxed">Fill out the proposed activity parameters on the left and run the check to see the environmental compliance prediction.</p>
          </div>

          <!-- Loading State inside panel context -->
          <div *ngIf="isChecking()" class="flex-1 bg-white rounded-3xl shadow-sm border border-stone-100 flex flex-col items-center justify-center p-12 text-center animate-pulse">
             <div class="w-20 h-20 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin mb-6"></div>
             <p class="text-xl font-bold text-stone-700">Cross-referencing regulations...</p>
             <p class="text-stone-500 mt-2">Calculating ecological impact score based on local ordnances.</p>
          </div>

          <!-- Result State -->
          <div *ngIf="result() && !isChecking()" class="flex-1 bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-stone-100 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-500">
            
            <!-- Result Header -->
            <div 
              class="p-8 text-white relative overflow-hidden"
              [ngClass]="{
                'bg-emerald-600': result()?.status === 'Allowed',
                'bg-amber-500': result()?.status === 'Restricted',
                'bg-red-600': result()?.status === 'Prohibited'
              }"
            >
               <!-- Decorative Background Pattern -->
               <div class="absolute -right-10 -top-10 opacity-10 transform rotate-12 scale-150">
                  <lucide-icon *ngIf="result()?.status === 'Allowed'" [img]="CheckCircle" size="200"></lucide-icon>
                  <lucide-icon *ngIf="result()?.status === 'Restricted'" [img]="AlertTriangle" size="200"></lucide-icon>
                  <lucide-icon *ngIf="result()?.status === 'Prohibited'" [img]="AlertOctagon" size="200"></lucide-icon>
               </div>
               
               <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                 <div>
                   <div class="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-sm font-bold tracking-wider uppercase mb-3">
                     Status Prediction
                   </div>
                   <h2 class="text-4xl md:text-5xl font-black tracking-tight mb-2">{{ result()?.status }}</h2>
                   <p class="text-white/90 text-lg font-medium max-w-lg leading-relaxed">{{ result()?.explanation }}</p>
                 </div>
                 
                 <!-- Impact Score Circle -->
                 <div class="shrink-0 flex flex-col items-center justify-center p-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
                   <div class="text-xs font-bold uppercase tracking-wider mb-2 text-white/80">Impact Score</div>
                   <div class="relative w-24 h-24 flex items-center justify-center">
                      <svg class="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <path class="text-white/20" stroke-width="4" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        <path 
                          class="text-white transition-all duration-1000 ease-out"
                          [attr.stroke-dasharray]="result()?.impactScore + ', 100'" 
                          stroke-width="4" stroke-linecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                        />
                      </svg>
                      <span class="text-3xl font-black">{{ result()?.impactScore }}</span>
                   </div>
                   <div class="mt-2 text-sm font-bold bg-white/20 px-3 py-0.5 rounded-full">
                     Risk: {{ result()?.riskLevel }}
                   </div>
                 </div>
               </div>
            </div>

            <!-- Result Body -->
            <div class="p-8 space-y-8">
              
              <!-- Required/Recommended Actions -->
              <div>
                <h3 class="flex items-center gap-2 text-lg font-bold text-stone-800 mb-4">
                  <div class="p-1.5 bg-blue-100 text-blue-600 rounded-lg"><lucide-icon [img]="Info" size="18"></lucide-icon></div>
                  Required Actions & Mitigations
                </h3>
                <ul class="space-y-3">
                  <li *ngFor="let action of result()?.recommendedActions" class="flex items-start gap-3 p-4 bg-stone-50 rounded-xl border border-stone-100">
                    <lucide-icon [img]="ChevronRight" size="20" class="text-emerald-500 shrink-0 mt-0.5"></lucide-icon>
                    <span class="text-stone-700 font-medium leading-relaxed">{{ action }}</span>
                  </li>
                </ul>
              </div>

              <hr class="border-stone-100">

              <!-- Legal References -->
              <div>
                <h3 class="flex items-center gap-2 text-lg font-bold text-stone-800 mb-4">
                  <div class="p-1.5 bg-stone-100 text-stone-600 rounded-lg"><lucide-icon [img]="FileText" size="18"></lucide-icon></div>
                  Regulatory References
                </h3>
                <div class="grid gap-3">
                  <a *ngFor="let ref of result()?.legalReferences" href="javascript:void(0)" class="flex justify-between items-center p-4 bg-white border border-stone-200 hover:border-emerald-300 hover:bg-emerald-50 rounded-xl transition-colors group">
                    <span class="font-semibold text-stone-700 group-hover:text-emerald-800 transition-colors">{{ ref.title }}</span>
                    <span class="text-xs font-bold uppercase tracking-wider text-stone-400 group-hover:text-emerald-600 flex items-center gap-1">Read Policy <lucide-icon [img]="ChevronRight" size="14"></lucide-icon></span>
                  </a>
                </div>
              </div>

            </div>

          </div>

        </section>

      </main>
    </div>
  `
})
export class SmartComplianceCheckerComponent {
  // Icons
  readonly ShieldCheck = ShieldCheck;
  readonly ShieldAlert = ShieldAlert;
  readonly AlertOctagon = AlertOctagon;
  readonly Compass = Compass;
  readonly Map = Map;
  readonly Calendar = Calendar;
  readonly Users = Users;
  readonly Briefcase = Briefcase;
  readonly Info = Info;
  readonly CheckCircle = CheckCircle;
  readonly AlertTriangle = AlertTriangle;
  readonly FileText = FileText;
  readonly ChevronRight = ChevronRight;

  // Form State
  checkForm: FormGroup;
  isChecking = signal<boolean>(false);
  result = signal<ComplianceResult | null>(null);

  // Equipment List
  equipmentList = signal<Equipment[]>([
    { id: 'eq1', name: 'Portable Gas Stove', icon: 'flame', selected: false },
    { id: 'eq2', name: 'Open Fire Material', icon: 'bonfire', selected: false },
    { id: 'eq3', name: 'UAV / Drone', icon: 'camera', selected: false },
    { id: 'eq4', name: 'Fuel Generator', icon: 'zap', selected: false }
  ]);

  constructor(private fb: FormBuilder) {
    this.checkForm = this.fb.group({
      activityType: ['', Validators.required],
      zoneId: ['', Validators.required],
      date: ['', Validators.required],
      groupSize: [2, [Validators.required, Validators.min(1)]]
    });
  }

  toggleEquipment(id: string) {
    this.equipmentList.update((curr: Equipment[]) =>
      curr.map((eq: Equipment) => eq.id === id ? { ...eq, selected: !eq.selected } : eq)
    );
  }

  runCheck() {
    if (this.checkForm.invalid) return;

    this.isChecking.set(true);
    this.result.set(null); // clear previous

    const formValues = this.checkForm.value;
    const selectedEq = this.equipmentList().filter((e: Equipment) => e.selected).map((e: Equipment) => e.name);

    // Simulate network delay and rule engine processing
    setTimeout(() => {
      const evaluation = this.mockRuleEngine(
        formValues.activityType,
        formValues.zoneId,
        formValues.groupSize,
        selectedEq
      );

      this.result.set(evaluation);
      this.isChecking.set(false);
    }, 1500);
  }

  // Very basic mock rule engine to generate dynamic-looking results based on inputs
  private mockRuleEngine(activity: string, zoneId: string, groupSize: number, equipment: string[]): ComplianceResult {
    let score = 20; // Base impact
    let actions: string[] = ['Pack out all trash and leave no trace.'];
    let refs: { title: string }[] = [{ title: 'General Park Access Rules 2026' }];

    // Impact calculations
    score += groupSize * 2;
    if (activity === 'Fire Lighting') score += 40;
    if (equipment.includes('Open Fire Material')) score += 30;
    if (equipment.includes('UAV / Drone')) score += 15;
    if (equipment.includes('Fuel Generator')) score += 25;

    // Zone specific rules
    if (zoneId === 'Z2' || zoneId === 'Z3') {
      // Fragile zones
      score += 20;
      if (equipment.includes('UAV / Drone')) {
        return {
          status: 'Prohibited',
          riskLevel: 'Critical',
          impactScore: Math.min(100, score + 20),
          explanation: 'Drones are strictly prohibited in protected wildlife habitats to prevent nesting disturbance.',
          recommendedActions: ['Remove Drone from equipment list or select a different non-protected zone (e.g., Zone 1).', 'Review local aviation laws regarding protected airspace.'],
          legalReferences: [{ title: 'Wildlife Disturbance Act Ch. 4' }, { title: 'Protected Aerospace Zoning' }]
        };
      }
      if (activity === 'Fire Lighting' || equipment.includes('Open Fire Material')) {
        return {
          status: 'Prohibited',
          riskLevel: 'Critical',
          impactScore: Math.min(100, score + 30),
          explanation: 'Open flames are absolutely forbidden in this fragile environment due to high risk of uncontrollable spread and habitat destruction.',
          recommendedActions: ['Switch to cold-camping or a certified enclosed portable gas stove.', 'Secure an alternate campsite outside the protected boundary.'],
          legalReferences: [{ title: 'Wildfire Prevention Mandate' }, { title: 'Fragile Dune/Reserve Protection Act' }]
        };
      }
    }

    if (groupSize > 15) {
      actions.push('Large groups require a registered permit 48 hours in advance.');
      actions.push('Must designate a primary safety officer.');
      refs.push({ title: 'Large Assembly Ordinance' });
      score += 15;
    }

    if (equipment.includes('Portable Gas Stove')) {
      actions.push('Ensure gas stoves are used on cleared, non-flammable surfaces only.');
    }

    if (score >= 80) {
      return {
        status: 'Prohibited',
        riskLevel: 'Critical',
        impactScore: Math.min(100, score),
        explanation: 'Cumulative environmental impact of proposed activities exceeds sustainable thresholds for this area.',
        recommendedActions: actions.concat(['Radically reduce group size', 'Eliminate high-impact equipment']),
        legalReferences: refs
      };
    } else if (score >= 50) {
      return {
        status: 'Restricted',
        riskLevel: 'Medium',
        impactScore: score,
        explanation: 'Activity is conditionally permitted but carries notable environmental tension. Strict adherence to mitigations required.',
        recommendedActions: actions,
        legalReferences: refs
      };
    } else {
      return {
        status: 'Allowed',
        riskLevel: 'Low',
        impactScore: score,
        explanation: 'Proposed activity complies with all current environmental regulations and carries minimal projected impact.',
        recommendedActions: actions,
        legalReferences: refs
      };
    }
  }
}

