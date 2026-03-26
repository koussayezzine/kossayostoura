import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LucideAngularModule, ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle, Info, Map, Calendar, Activity, XOctagon } from 'lucide-angular';

interface ComplianceResult {
    status: 'Allowed' | 'Forbidden' | 'Restricted';
    reason: string;
    riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
}

@Component({
    selector: 'app-compliance-checker',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, LucideAngularModule],
    template: `
    <div class="min-h-screen bg-stone-50 p-4 md:p-8 font-sans text-stone-800">
      
      <!-- Header -->
      <header class="mb-8 max-w-6xl mx-auto flex flex-col gap-2">
        <h1 class="text-3xl font-extrabold text-stone-900 tracking-tight flex items-center gap-3">
          <lucide-icon [img]="ShieldCheck" size="32" class="text-emerald-600"></lucide-icon>
          Compliance Checker
        </h1>
        <p class="text-stone-500 text-lg font-medium">Verify if an activity is permitted in a specific location on a given date.</p>
      </header>

      <main class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        <!-- Left Panel: Form -->
        <section class="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-200 overflow-hidden">
          <div class="p-6 md:p-8 border-b border-stone-100 bg-stone-50/50">
            <h2 class="text-xl font-bold text-stone-800 flex items-center gap-2">
              <lucide-icon [img]="Activity" size="20" class="text-stone-400"></lucide-icon>
              Verification Parameters
            </h2>
          </div>
          
          <form [formGroup]="checkForm" (ngSubmit)="runCheck()" class="p-6 md:p-8 space-y-6">
            
            <!-- Activity -->
            <div>
              <label class="block text-sm font-bold text-stone-700 mb-2">Planned Activity <span class="text-red-500">*</span></label>
              <select formControlName="activity" class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium text-stone-800 appearance-none bg-no-repeat" style="background-image: url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20stroke%3D%22%236b7280%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M6%209l6%206%206-6%22%2F%3E%3C%2Fsvg%3E'); background-position: right 12px center; padding-right: 40px;">
                <option value="" disabled>Select activity...</option>
                <option value="Hiking">Hiking & Trekking</option>
                <option value="Camping">Overnight Camping</option>
                <option value="Fishing">Recreational Fishing</option>
                <option value="Fire Building">Fire Building / Campfire</option>
                <option value="Off-roading">Off-road Vehicle Usage</option>
              </select>
            </div>

            <!-- Location -->
            <div>
              <label class="block text-sm font-bold text-stone-700 mb-2 flex items-center gap-1.5"><lucide-icon [img]="Map" size="14" class="text-stone-400"></lucide-icon> Zone / Location <span class="text-red-500">*</span></label>
              <select formControlName="location" class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium text-stone-800 appearance-none bg-no-repeat" style="background-image: url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20stroke%3D%22%236b7280%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M6%209l6%206%206-6%22%2F%3E%3C%2Fsvg%3E'); background-position: right 12px center; padding-right: 40px;">
                <option value="" disabled>Select location...</option>
                <option value="Zone A">Protected Flora Zone (Zone A)</option>
                <option value="Zone B">Wildlife Nesting Area (Zone B)</option>
                <option value="Zone C">General Access Region (Zone C)</option>
                <option value="Lake View">Lake View Campsite</option>
                <option value="Pine Trail">Pine Trail Pathway</option>
              </select>
            </div>

            <!-- Date -->
            <div>
              <label class="block text-sm font-bold text-stone-700 mb-2 flex items-center gap-1.5"><lucide-icon [img]="Calendar" size="14" class="text-stone-400"></lucide-icon> Planned Date <span class="text-red-500">*</span></label>
              <input type="date" formControlName="date" class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium text-stone-800">
            </div>

            <!-- Submit -->
            <button 
              type="submit" 
              [disabled]="checkForm.invalid || isChecking()"
              class="w-full bg-stone-900 hover:bg-emerald-600 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-md mt-4 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <span *ngIf="isChecking()">
                 <svg class="animate-spin -ml-1 mr-2 h-5 w-5 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                   <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                   <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                 </svg>
                 Processing Check...
              </span>
              <span *ngIf="!isChecking()">Check Compliance</span>
            </button>
          </form>
        </section>

        <!-- Right Panel: Results -->
        <section class="h-full flex flex-col">
          
          <!-- Empty State -->
          <div *ngIf="!result() && !isChecking()" class="flex-1 bg-white/50 backdrop-blur-md rounded-2xl border-2 border-dashed border-stone-200 flex flex-col items-center justify-center p-10 min-h-[400px] text-center">
             <div class="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center text-stone-300 mb-4">
                <lucide-icon [img]="ShieldAlert" size="36"></lucide-icon>
             </div>
             <h3 class="text-xl font-bold text-stone-700 mb-2">Awaiting Parameters</h3>
             <p class="text-stone-500 max-w-sm">Select an activity, location, and date to verify environmental compliance and restrictions.</p>
          </div>

          <!-- Loading State -->
          <div *ngIf="isChecking()" class="flex-1 bg-white rounded-2xl border border-stone-100 shadow-sm flex flex-col items-center justify-center p-10 min-h-[400px] animate-pulse">
             <div class="w-16 h-16 border-4 border-stone-100 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
             <p class="font-bold text-stone-600">Cross-referencing legal database...</p>
          </div>

          <!-- Result State -->
          <div *ngIf="result() && !isChecking()" class="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-stone-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
             
             <!-- Result Status Header -->
             <div class="p-8 text-white relative overflow-hidden" 
                 [ngClass]="{
                   'bg-emerald-500': result()?.status === 'Allowed',
                   'bg-amber-500': result()?.status === 'Restricted',
                   'bg-red-500': result()?.status === 'Forbidden'
                 }">
                
                <div class="absolute -right-4 -top-4 opacity-10 transform rotate-12">
                   <lucide-icon *ngIf="result()?.status === 'Allowed'" [img]="CheckCircle" size="140"></lucide-icon>
                   <lucide-icon *ngIf="result()?.status === 'Restricted'" [img]="AlertTriangle" size="140"></lucide-icon>
                   <lucide-icon *ngIf="result()?.status === 'Forbidden'" [img]="XOctagon" size="140"></lucide-icon>
                </div>

                <div class="relative z-10">
                   <div class="text-white/80 font-bold uppercase tracking-wider text-xs mb-2">Status</div>
                   <h2 class="text-4xl font-black mb-1 flex items-center gap-3">
                      {{ result()?.status }}
                   </h2>
                </div>
             </div>

             <!-- Result Body -->
             <div class="p-8 space-y-6">
                
                <!-- Risk Badge -->
                <div class="flex items-center justify-between border-b border-stone-100 pb-6">
                   <div class="font-bold text-stone-500 uppercase tracking-wider text-sm">Environmental Risk</div>
                   <div class="px-3 py-1 rounded-full font-bold text-xs uppercase tracking-wider"
                       [ngClass]="{
                         'bg-emerald-100 text-emerald-700': result()?.riskLevel === 'Low',
                         'bg-amber-100 text-amber-700': result()?.riskLevel === 'Medium',
                         'bg-orange-100 text-orange-700': result()?.riskLevel === 'High',
                         'bg-red-100 text-red-700': result()?.riskLevel === 'Critical'
                       }">
                      {{ result()?.riskLevel }}
                   </div>
                </div>

                <!-- Reason / Message -->
                <div>
                   <h3 class="text-stone-800 font-bold mb-3 flex items-center gap-2">
                     <lucide-icon [img]="Info" size="18" class="text-stone-400"></lucide-icon>
                     Compliance Details
                   </h3>
                   <p class="text-stone-600 leading-relaxed bg-stone-50 p-4 rounded-xl border border-stone-100">
                     {{ result()?.reason }}
                   </p>
                </div>

                <!-- Optional Map Snippet Context (Mock UI) -->
                <div class="mt-4 pt-4 border-t border-stone-100">
                   <div class="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">Location Context</div>
                   <div class="w-full h-32 bg-stone-100 rounded-xl overflow-hidden relative border border-stone-200">
                      <!-- Mock map background -->
                      <div class="absolute inset-0 opacity-40" style="background-image: radial-gradient(#d6d3d1 1px, transparent 1px); background-size: 16px 16px;"></div>
                      
                      <!-- Overlay indicator -->
                      <div class="absolute inset-0 flex items-center justify-center">
                         <div class="flex flex-col items-center">
                            <lucide-icon [img]="Map" size="24" class="text-stone-400 mb-1"></lucide-icon>
                            <span class="text-xs font-bold text-stone-500 bg-white/80 px-2 py-0.5 rounded shadow-sm">{{ checkForm.get('location')?.value || 'Unknown Region' }}</span>
                         </div>
                      </div>
                   </div>
                </div>

             </div>
             
             <!-- Reset button -->
             <div class="bg-stone-50 p-4 border-t border-stone-100">
                <button (click)="resetCheck()" class="w-full py-2.5 font-bold text-stone-500 hover:text-stone-800 hover:bg-stone-200 rounded-xl transition-colors text-sm">
                   New Verification
                </button>
             </div>

          </div>

        </section>

      </main>
    </div>
  `
})
export class ComplianceCheckerComponent {
    readonly ShieldCheck = ShieldCheck;
    readonly ShieldAlert = ShieldAlert;
    readonly AlertTriangle = AlertTriangle;
    readonly CheckCircle = CheckCircle;
    readonly Info = Info;
    readonly Map = Map;
    readonly Calendar = Calendar;
    readonly Activity = Activity;
    readonly XOctagon = XOctagon;

    checkForm: FormGroup;
    isChecking = signal<boolean>(false);
    result = signal<ComplianceResult | null>(null);

    constructor(private fb: FormBuilder) {
        this.checkForm = this.fb.group({
            activity: ['', Validators.required],
            location: ['', Validators.required],
            date: ['', Validators.required]
        });
    }

    runCheck() {
        if (this.checkForm.invalid) return;

        this.isChecking.set(true);
        this.result.set(null);

        const { activity, location, date } = this.checkForm.value;

        // Simulate backend decision lookup
        setTimeout(() => {
            const evaluation = this.mockComplianceEngine(activity, location, date);
            this.result.set(evaluation);
            this.isChecking.set(false);
        }, 1200);
    }

    resetCheck() {
        this.result.set(null);
        this.checkForm.reset();
    }

    private mockComplianceEngine(activity: string, location: string, date: string): ComplianceResult {
        const month = new Date(date).getMonth() + 1; // 1-12

        // Off-roading restricted almost everywhere except specific trails
        if (activity === 'Off-roading' && location !== 'Pine Trail') {
            return {
                status: 'Forbidden',
                riskLevel: 'Critical',
                reason: 'Off-roading is strictly prohibited in this zone to prevent severe soil erosion and habitat destruction. Violators are subject to heavy fines.'
            };
        }

        // Fire building prohibited in protected flora or dry seasons
        if (activity === 'Fire Building') {
            if (location === 'Zone A' || location === 'Pine Trail') {
                return {
                    status: 'Forbidden',
                    riskLevel: 'Critical',
                    reason: 'Open fires are permanently banned in identified high-risk vegetation areas to prevent uncontrollable wildfires.'
                };
            }
            // Summer months dry season restriction (June - August)
            if (month >= 6 && month <= 8) {
                return {
                    status: 'Forbidden',
                    riskLevel: 'High',
                    reason: 'Seasonal fire ban in effect due to dry summer conditions and elevated wildfire risks. Use established gas stoves only.'
                };
            }
            return {
                status: 'Restricted',
                riskLevel: 'Medium',
                reason: 'Fires are permitted but must be kept fully contained within designated fire rings. Ensure thoroughly extinguished before leaving.'
            };
        }

        // Fishing rules
        if (activity === 'Fishing') {
            if (location === 'Zone B') {
                return {
                    status: 'Forbidden',
                    riskLevel: 'High',
                    reason: 'Fishing is not allowed in wildlife sanctuaries out of respect for nesting bird populations and natural fish stock preservation.'
                };
            }
            // Spring spawning restriction (Mar - May)
            if (month >= 3 && month <= 5) {
                return {
                    status: 'Restricted',
                    riskLevel: 'Medium',
                    reason: 'Spawning season. Catch and release only allowed. Barbless hooks must be used.'
                };
            }
        }

        // Hiking/Camping rules
        if (location === 'Zone B' && (month >= 4 && month <= 7)) { // Nesting season
            return {
                status: 'Restricted',
                riskLevel: 'Medium',
                reason: 'Active bird nesting season. Stick to designated trails strictly. Noise must be minimized. Dogs must be on a short leash.'
            };
        }

        // Default Allow
        return {
            status: 'Allowed',
            riskLevel: 'Low',
            reason: 'The proposed activity at the selected location and date complies with all current environmental regulations and has no known restrictions.'
        };
    }
}
