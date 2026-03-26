import { Component, signal, effect, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LucideAngularModule, Activity, Map, Calendar, Calculator, BarChart3, TrendingUp, AlertTriangle, CheckCircle, Info, ShieldAlert } from 'lucide-angular';
import { HighchartsChartComponent, provideHighcharts } from 'highcharts-angular';
import * as Highcharts from 'highcharts';

interface ImpactBreakdown {
  name: string;
  value: number;
}

interface ImpactResult {
  score: number;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  breakdown: ImpactBreakdown[];
  summary: string;
}

@Component({
  selector: 'app-environmental-impact-score',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, LucideAngularModule, HighchartsChartComponent],
  template: `
    <div class="min-h-screen bg-[#FAFAFA] text-stone-800 font-sans p-4 md:p-8">
      
      <!-- Header -->
      <header class="mb-10 max-w-7xl mx-auto flex flex-col gap-2">
        <h1 class="text-3xl md:text-4xl font-black text-stone-900 tracking-tight flex items-center gap-3">
          <div class="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-200 shrink-0">
             <lucide-icon [img]="BarChart3" size="24"></lucide-icon>
          </div>
          Environmental Impact Score
        </h1>
        <p class="text-stone-500 text-lg font-medium max-w-3xl leading-relaxed">Quantify and analyze the projected ecological footprint of proposed activities across different conservation zones.</p>
      </header>

      <main class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        <!-- Left Panel: Input Form (4 columns) -->
        <section class="lg:col-span-5 bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-stone-100 overflow-hidden relative z-10 transition-all">
          <div class="h-2 w-full bg-gradient-to-r from-emerald-400 to-teal-500"></div>
          
          <div class="p-6 md:p-8 border-b border-stone-50">
            <h2 class="text-xl font-bold text-stone-800 flex items-center gap-2">
              <lucide-icon [img]="Calculator" size="20" class="text-stone-400"></lucide-icon>
              Impact Parameters
            </h2>
            <p class="text-sm font-medium text-stone-500 mt-1">Configure the activity variables to calculate the projected score.</p>
          </div>
          
          <form [formGroup]="impactForm" (ngSubmit)="calculateImpact()" class="p-6 md:p-8 space-y-7 pt-6">
            
            <!-- Activity -->
            <div>
              <label class="flex items-center gap-2 text-sm font-bold text-stone-700 mb-2 uppercase tracking-wide">
                <lucide-icon [img]="Activity" size="16" class="text-emerald-500"></lucide-icon> Planned Activity <span class="text-red-500">*</span>
              </label>
              <select formControlName="activity" class="w-full px-5 py-3.5 bg-stone-50 border-2 border-transparent focus:border-emerald-500 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-semibold text-stone-800 appearance-none cursor-pointer">
                <option value="" disabled>Select activity...</option>
                <option value="Hiking">Day Hiking</option>
                <option value="Camping">Overnight Camping</option>
                <option value="Off-roading">Off-road Driving (4x4)</option>
                <option value="Large Event">Large Group Event (>50)</option>
                <option value="Drone Operation">Drone Operation</option>
              </select>
            </div>

            <!-- Location -->
            <div>
              <label class="flex items-center gap-2 text-sm font-bold text-stone-700 mb-2 uppercase tracking-wide">
                <lucide-icon [img]="Map" size="16" class="text-emerald-500"></lucide-icon> Operational Zone <span class="text-red-500">*</span>
              </label>
              <select formControlName="location" class="w-full px-5 py-3.5 bg-stone-50 border-2 border-transparent focus:border-emerald-500 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-semibold text-stone-800 appearance-none cursor-pointer">
                <option value="" disabled>Select location...</option>
                <option value="Standard Use">Standard Use Area</option>
                <option value="Fragile Habitat">Fragile Wildlife Habitat</option>
                <option value="Alpine Tundra">Alpine Tundra (High Alt)</option>
                <option value="Riparian">Riparian / River Bank</option>
              </select>
            </div>

            <!-- Date -->
            <div>
              <label class="flex items-center gap-2 text-sm font-bold text-stone-700 mb-2 uppercase tracking-wide">
                <lucide-icon [img]="Calendar" size="16" class="text-emerald-500"></lucide-icon> Target Date <span class="text-red-500">*</span>
              </label>
              <input type="date" formControlName="date" class="w-full px-5 py-3.5 bg-stone-50 border-2 border-transparent focus:border-emerald-500 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-semibold text-stone-800">
            </div>

            <!-- Submit -->
            <button 
              type="submit" 
              [disabled]="impactForm.invalid || isCalculating()"
              class="w-full mt-4 bg-stone-900 hover:bg-stone-800 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_8px_20px_rgba(0,0,0,0.15)] flex justify-center items-center gap-2 text-lg"
            >
              <span *ngIf="isCalculating()" class="flex items-center gap-2">
                 <svg class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                   <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                   <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                 </svg>
                 Computing Model...
              </span>
              <span *ngIf="!isCalculating()">Calculate Impact</span>
            </button>
            
            <!-- Context Info -->
            <div class="p-4 bg-stone-50 rounded-xl flex gap-3 border border-stone-100 mt-6">
               <lucide-icon [img]="Info" size="18" class="text-stone-400 shrink-0 mt-0.5"></lucide-icon>
               <p class="text-xs font-semibold text-stone-500 leading-relaxed">The Impact Score utilizes the proprietary EcoIndex algorithms integrating variables spanning fauna disruption, soil erosion, and legal liabilities.</p>
            </div>
            
          </form>
        </section>

        <!-- Right Panel: Visualization (8 columns) -->
        <section class="lg:col-span-7 h-full flex flex-col">
          
          <!-- Empty State -->
          <div *ngIf="!result() && !isCalculating()" class="flex-1 bg-white/70 backdrop-blur-sm rounded-3xl border-2 border-dashed border-stone-200 flex flex-col items-center justify-center p-12 text-center min-h-[600px] transition-all">
             <div class="w-24 h-24 bg-stone-100 rounded-full flex items-center justify-center text-stone-300 mb-6 font-black text-4xl">?</div>
             <h3 class="text-2xl font-bold text-stone-800 mb-2 tracking-tight">Impact Analysis Pending</h3>
             <p class="text-stone-500 max-w-sm text-lg leading-relaxed">Provide the activity parameters on the left to generate a comprehensive environmental impact visualization.</p>
          </div>

          <!-- Loading State -->
          <div *ngIf="isCalculating()" class="flex-1 bg-white rounded-3xl border border-stone-100 shadow-sm flex flex-col items-center justify-center p-12 min-h-[600px] animate-pulse">
             <div class="relative w-24 h-24 mb-6">
                <div class="absolute inset-0 border-4 border-stone-100 rounded-full"></div>
                <div class="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
             </div>
             <p class="text-xl font-bold text-stone-700 tracking-tight">Modeling ecological variables...</p>
             <p class="text-stone-400 mt-2 font-medium">Running seasonal heuristics against protected zones.</p>
          </div>

          <!-- Result State -->
          <div *ngIf="result() && !isCalculating()" class="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-stone-100 overflow-hidden animate-in fade-in zoom-in-95 duration-500 min-h-[600px] flex flex-col">
             
             <!-- Top KPI Ribbon -->
             <div class="p-8 relative overflow-hidden" 
                 [ngClass]="{
                   'bg-emerald-600 text-white': result()?.riskLevel === 'Low',
                   'bg-amber-500 text-white': result()?.riskLevel === 'Medium',
                   'bg-orange-500 text-white': result()?.riskLevel === 'High',
                   'bg-red-600 text-white': result()?.riskLevel === 'Critical'
                 }">
                <!-- Background Pattern -->
                <div class="absolute inset-0 opacity-10 mix-blend-overlay" style="background-image: radial-gradient(circle at 2px 2px, white 1px, transparent 0); background-size: 24px 24px;"></div>
                
                <div class="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                   <div>
                      <div class="font-bold uppercase tracking-widest text-xs mb-3 opacity-90">Cumulative Impact Score</div>
                      <div class="flex items-end gap-3">
                         <h2 class="text-6xl md:text-7xl font-black leading-none tracking-tighter">{{ result()?.score }}</h2>
                         <span class="text-2xl font-bold opacity-70 mb-2">/ 100</span>
                      </div>
                   </div>
                   
                   <div class="text-left sm:text-right flex flex-col sm:items-end border-t sm:border-t-0 sm:border-l border-white/20 pt-4 sm:pt-0 sm:pl-6">
                      <div class="font-bold uppercase tracking-widest text-xs mb-2 opacity-90">Severity Assessement</div>
                      <div class="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md rounded-full font-black tracking-wide">
                         <lucide-icon *ngIf="result()?.riskLevel === 'Low'" [img]="CheckCircle" size="20"></lucide-icon>
                         <lucide-icon *ngIf="result()?.riskLevel === 'Medium'" [img]="Info" size="20"></lucide-icon>
                         <lucide-icon *ngIf="result()?.riskLevel === 'High'" [img]="AlertTriangle" size="20"></lucide-icon>
                         <lucide-icon *ngIf="result()?.riskLevel === 'Critical'" [img]="ShieldAlert" size="20"></lucide-icon>
                         {{ result()?.riskLevel }} RISK
                      </div>
                   </div>
                </div>
             </div>

             <!-- Charts & Details Area -->
             <div class="p-6 md:p-8 flex-1 flex flex-col">
                
                <p class="text-stone-600 text-lg leading-relaxed font-medium bg-stone-50 p-5 rounded-2xl border border-stone-100 mb-8">
                   {{ result()?.summary }}
                </p>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-8 flex-1">
                   
                   <!-- Breakdown Column -->
                   <div class="flex flex-col">
                      <h3 class="font-bold text-stone-800 text-sm uppercase tracking-wider mb-6 flex items-center gap-2">
                        <lucide-icon [img]="TrendingUp" size="16" class="text-emerald-500"></lucide-icon> Factor Breakdown
                      </h3>
                      
                      <!-- Highcharts Circular Visualization -->
                      <div class="flex-1 w-full relative -mt-4">
                         <highcharts-chart 
                           *ngIf="chartOptions"
                           [options]="chartOptions"
                           style="width: 100%; height: 300px; display: block;"
                         ></highcharts-chart>
                      </div>
                   </div>

                   <!-- Detail Metrics -->
                   <div>
                      <h3 class="font-bold text-stone-800 text-sm uppercase tracking-wider mb-6 flex items-center gap-2">
                        <lucide-icon [img]="BarChart3" size="16" class="text-emerald-500"></lucide-icon> Metric Focus
                      </h3>
                      <div class="space-y-4">
                         <div *ngFor="let item of result()?.breakdown" class="bg-stone-50 rounded-xl p-4 border border-stone-100">
                            <div class="flex justify-between items-center mb-2">
                               <span class="font-bold text-stone-700 text-sm">{{ item.name }}</span>
                               <span class="font-black" [ngStyle]="{'color': getColorForMetric(item.name)}">{{ item.value }} pts</span>
                            </div>
                            <!-- Mini Progress Bar -->
                            <div class="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                               <div class="h-1.5 rounded-full transition-all duration-1000 ease-out" 
                                    [style.width.%]="(item.value / 100) * 100"
                                    [ngStyle]="{'background-color': getColorForMetric(item.name)}">
                               </div>
                            </div>
                         </div>
                      </div>
                   </div>

                </div>

             </div>
             
          </div>

        </section>

      </main>
    </div>
  `
})
export class EnvironmentalImpactScoreComponent {
  // Icons
  readonly Activity = Activity;
  readonly Map = Map;
  readonly Calendar = Calendar;
  readonly Calculator = Calculator;
  readonly BarChart3 = BarChart3;
  readonly TrendingUp = TrendingUp;
  readonly AlertTriangle = AlertTriangle;
  readonly CheckCircle = CheckCircle;
  readonly Info = Info;
  readonly ShieldAlert = ShieldAlert;

  impactForm: FormGroup;
  isCalculating = signal<boolean>(false);
  result = signal<ImpactResult | null>(null);

  Highcharts: typeof Highcharts = Highcharts;
  chartOptions: Highcharts.Options | null = null;

  constructor(private fb: FormBuilder) {
    this.impactForm = this.fb.group({
      activity: ['', Validators.required],
      location: ['', Validators.required],
      date: ['', Validators.required]
    });
  }

  getColorForMetric(name: string): string {
    switch (name) {
      case 'Fauna Disruption': return '#f87171'; // red
      case 'Flora & Soil Damage': return '#4ade80'; // green
      case 'Legal & Regulatory': return '#fb923c'; // orange
      case 'Carbon/Emissions': return '#60a5fa'; // blue
      default: return '#a8a29e';
    }
  }

  calculateImpact() {
    if (this.impactForm.invalid) return;

    this.isCalculating.set(true);
    this.result.set(null);
    this.chartOptions = null;

    const { activity, location, date } = this.impactForm.value;

    setTimeout(() => {
      const evaluation = this.mockImpactEngine(activity, location, date);
      this.result.set(evaluation);

      // Configure highcharts pie chart
      this.chartOptions = {
        chart: {
          type: 'pie',
          backgroundColor: 'transparent',
          style: { fontFamily: 'inherit' }
        },
        title: { text: undefined }, // no title
        credits: { enabled: false }, // disable highcharts watermark
        plotOptions: {
          pie: {
            innerSize: '60%', // makes it a donut chart
            dataLabels: {
              enabled: false // disable lines connecting slices to labels, rely on standard UI
            },
            showInLegend: true,
            borderWidth: 0
          }
        },
        legend: {
          itemStyle: { fontSize: '12px', fontWeight: 'bold', color: '#57534e' },
          align: 'center',
          verticalAlign: 'bottom',
          layout: 'horizontal'
        },
        tooltip: {
          pointFormat: '<b>{point.y} pts</b>',
          backgroundColor: '#ffffff',
          borderColor: '#e7e5e4',
          style: { fontSize: '13px', fontWeight: 'bold', color: '#1c1917' }
        },
        series: [{
          type: 'pie',
          name: 'Impact Factor',
          data: evaluation.breakdown.map(b => ({
            name: b.name,
            y: b.value,
            color: this.getColorForMetric(b.name)
          }))
        }]
      };

      this.isCalculating.set(false);
    }, 1500);
  }

  private mockImpactEngine(activity: string, location: string, date: string): ImpactResult {
    let fauna = 5;
    let flora = 5;
    let legal = 0;
    let carbon = 2;

    const month = new Date(date).getMonth() + 1;

    // Activity Base Modifiers
    if (activity === 'Off-roading') {
      flora += 35;
      fauna += 20;
      carbon += 25;
    } else if (activity === 'Large Event') {
      flora += 25;
      fauna += 30;
      carbon += 15;
    } else if (activity === 'Drone Operation') {
      fauna += 35;
      legal += 15;
    } else if (activity === 'Camping') {
      flora += 10;
      fauna += 10;
      carbon += 5;
    }

    // Location Modifiers
    if (location === 'Fragile Habitat') {
      fauna *= 1.8;
      flora *= 1.5;
      legal += 20;
    } else if (location === 'Alpine Tundra') {
      flora *= 2.0;
      fauna *= 1.2;
    } else if (location === 'Riparian') {
      flora *= 1.4;
      fauna *= 1.5;
    }

    // Seasonal Modifiers
    if (month >= 3 && month <= 6) { fauna *= 1.3; }
    if (month >= 6 && month <= 9 && location !== 'Riparian') { flora *= 1.2; }

    fauna = Math.min(100, Math.round(fauna));
    flora = Math.min(100, Math.round(flora));
    legal = Math.min(100, Math.round(legal));
    carbon = Math.min(100, Math.round(carbon));

    let totalScore = Math.round((flora * 0.35) + (fauna * 0.35) + (legal * 0.20) + (carbon * 0.10));
    totalScore = Math.min(100, totalScore);

    let riskLevel: 'Low' | 'Medium' | 'High' | 'Critical' = 'Low';
    if (totalScore >= 80) riskLevel = 'Critical';
    else if (totalScore >= 50) riskLevel = 'High';
    else if (totalScore >= 30) riskLevel = 'Medium';

    let summary = '';
    if (riskLevel === 'Critical') {
      summary = `The projected impact of \${activity} at \${location} is unsustainable. Severe damage to local wildlife and vegetation is highly probable based on historical telemetry. Recommend immediate cancellation or relocation.`;
    } else if (riskLevel === 'High') {
      summary = `Elevated ecological footprint detected. The combination of \${activity} during month \${month} carries significant risk. Strict mitigation protocols and possible permits required.`;
    } else if (riskLevel === 'Medium') {
      summary = `Moderate impact anticipated. Standard leave-no-trace principles must be strictly enforced. Monitor noise levels and stick to established hardened surfaces.`;
    } else {
      summary = `The activity presents a minimal disruption profile to the selected \${location} zone. Normal recreational usage rules apply.`;
    }

    return {
      score: totalScore,
      riskLevel,
      summary,
      breakdown: [
        { name: 'Fauna Disruption', value: fauna },
        { name: 'Flora & Soil Damage', value: flora },
        { name: 'Legal & Regulatory', value: legal },
        { name: 'Carbon/Emissions', value: carbon }
      ]
    };
  }
}

