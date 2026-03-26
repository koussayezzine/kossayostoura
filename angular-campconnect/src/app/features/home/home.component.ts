import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="overflow-hidden">
      <!-- Hero Section -->
      <section class="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-[var(--color-background)]">
        <!-- Textured background layer -->
        <div class="absolute inset-0 opacity-[0.03]" [ngStyle]="{
          'background-image': 'repeating-linear-gradient(0deg, var(--color-primary-600) 0px, var(--color-primary-600) 1px, transparent 1px, transparent 40px), repeating-linear-gradient(90deg, var(--color-primary-600) 0px, var(--color-primary-600) 1px, transparent 1px, transparent 40px)'
        }"></div>

        <div class="container relative z-10 py-20">
          <div class="max-w-4xl px-4 mx-auto text-center">
            <!-- Badge -->
            <div class="inline-flex items-center gap-2 bg-[var(--color-surface)] border border-[var(--color-border-light)] rounded-full px-4 py-2 mb-6 shadow-sm mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--color-primary-600)]">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <span class="text-sm font-medium text-[var(--color-text-secondary)]">
                Smart Outdoor Planning
              </span>
            </div>

            <!-- Heading -->
            <h1 class="text-4xl md:text-5xl lg:text-6xl mb-6 leading-tight text-[var(--color-text-heading)]">
              Plan Your Next Camping Trip 
              <span class="text-[var(--color-primary-600)]">With Confidence</span>
            </h1>
            
            <!-- Description -->
            <p class="text-lg md:text-xl mb-10 text-[var(--color-text-secondary)] max-w-2xl mx-auto leading-relaxed">
              Real campsite information, weather forecasts, gear planning, and safety compliance — everything you need in one place.
            </p>

            <!-- CTA Buttons -->
            <div class="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <button routerLink="/plan-trip" class="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[var(--color-primary-600)] text-white rounded-lg hover:bg-[var(--color-primary-700)] transition-colors font-medium">
                Start Planning a Trip
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 12h14"></path>
                  <path d="m12 5 7 7-7 7"></path>
                </svg>
              </button>
              <button routerLink="/campsites/explorer" class="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border-light)] rounded-lg hover:bg-[var(--color-neutral-50)] transition-colors font-medium">
                Browse Campsites
              </button>
            </div>

            <!-- Trust Indicators -->
            <div class="flex flex-wrap justify-center gap-6 text-sm text-[var(--color-text-tertiary)]">
              <div class="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--color-success-600)]">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"></path>
                </svg>
                Safety Verified
              </div>
              <div class="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--color-success-600)]">
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path>
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path>
                </svg>
                Leave No Trace
              </div>
              <div class="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--color-success-600)]">
                  <circle cx="12" cy="8" r="6"></circle>
                  <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path>
                </svg>
                Expert Guidance
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Quick Access Features Section -->
      <section class="py-24 bg-white border-t border-[var(--color-border-light)]">
        <div class="container mx-auto px-4">
          <div class="max-w-2xl mx-auto text-center mb-16">
            <h2 class="text-3xl font-bold text-[var(--color-text-heading)] mb-4">Explore Our Features</h2>
            <p class="text-[var(--color-text-secondary)]">Navigate through all the tools and resources available to make your camping experience seamless and safe.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <!-- Environmental Impact -->
            <div routerLink="/environment/impact" class="group cursor-pointer p-8 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border-light)] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div class="w-14 h-14 rounded-xl bg-green-50 flex items-center justify-center mb-6 group-hover:bg-green-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>
              </div>
              <h3 class="text-xl font-semibold text-[var(--color-text-heading)] mb-3">Environmental Impact</h3>
              <p class="text-[var(--color-text-secondary)] leading-relaxed">Analyze and monitor the ecological footprint of your planned activities.</p>
            </div>

            <!-- Environmental Alerts -->
            <div routerLink="/environment/alerts" class="group cursor-pointer p-8 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border-light)] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div class="w-14 h-14 rounded-xl bg-amber-50 flex items-center justify-center mb-6 group-hover:bg-amber-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
              </div>
              <h3 class="text-xl font-semibold text-[var(--color-text-heading)] mb-3">Environmental Alerts</h3>
              <p class="text-[var(--color-text-secondary)] leading-relaxed">Stay updated with real-time warnings and eco-notices for your area.</p>
            </div>

            <!-- Compliance Checker -->
            <div routerLink="/safety/compliance-checker" class="group cursor-pointer p-8 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border-light)] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div class="w-14 h-14 rounded-xl bg-blue-50 flex items-center justify-center mb-6 group-hover:bg-blue-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
              </div>
              <h3 class="text-xl font-semibold text-[var(--color-text-heading)] mb-3">Compliance Checker</h3>
              <p class="text-[var(--color-text-secondary)] leading-relaxed">Verify that your trip plans adhere to local regulations and laws.</p>
            </div>

            <!-- Safety Zones -->
            <div routerLink="/safety/zones" class="group cursor-pointer p-8 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border-light)] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div class="w-14 h-14 rounded-xl bg-indigo-50 flex items-center justify-center mb-6 group-hover:bg-indigo-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <h3 class="text-xl font-semibold text-[var(--color-text-heading)] mb-3">Safety Zones</h3>
              <p class="text-[var(--color-text-secondary)] leading-relaxed">Identify designated safe areas and emergency gathering points.</p>
            </div>

            <!-- Smart Check -->
            <div routerLink="/safety/smart-check" class="group cursor-pointer p-8 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border-light)] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div class="w-14 h-14 rounded-xl bg-teal-50 flex items-center justify-center mb-6 group-hover:bg-teal-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#14b8a6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>
              </div>
              <h3 class="text-xl font-semibold text-[var(--color-text-heading)] mb-3">Smart Check</h3>
              <p class="text-[var(--color-text-secondary)] leading-relaxed">Get automated safety evaluations for your camping equipment.</p>
            </div>

            <!-- Seasonal Dashboard -->
            <div routerLink="/campsites/seasonal-dashboard" class="group cursor-pointer p-8 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border-light)] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div class="w-14 h-14 rounded-xl bg-orange-50 flex items-center justify-center mb-6 group-hover:bg-orange-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>
              </div>
              <h3 class="text-xl font-semibold text-[var(--color-text-heading)] mb-3">Seasonal Dashboard</h3>
              <p class="text-[var(--color-text-secondary)] leading-relaxed">Track campsite availability and seasonal restrictions year-round.</p>
            </div>

            <!-- Campsite Form -->
            <div routerLink="/campsites/form" class="group cursor-pointer p-8 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border-light)] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div class="w-14 h-14 rounded-xl bg-purple-50 flex items-center justify-center mb-6 group-hover:bg-purple-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </div>
              <h3 class="text-xl font-semibold text-[var(--color-text-heading)] mb-3">Campsite Form</h3>
              <p class="text-[var(--color-text-secondary)] leading-relaxed">Contribute to the community by listing new campsites or updating info.</p>
            </div>

            <!-- Maintenance -->
            <div routerLink="/admin/campsites/maintenance" class="group cursor-pointer p-8 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border-light)] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div class="w-14 h-14 rounded-xl bg-rose-50 flex items-center justify-center mb-6 group-hover:bg-rose-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
              </div>
              <h3 class="text-xl font-semibold text-[var(--color-text-heading)] mb-3">Maintenance</h3>
              <p class="text-[var(--color-text-secondary)] leading-relaxed">Monitor facilities and report issues for quick resolution.</p>
            </div>

            <!-- Explorer -->
            <div routerLink="/campsites/explorer" class="group cursor-pointer p-8 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border-light)] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div class="w-14 h-14 rounded-xl bg-cyan-50 flex items-center justify-center mb-6 group-hover:bg-cyan-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              </div>
              <h3 class="text-xl font-semibold text-[var(--color-text-heading)] mb-3">Explorer</h3>
              <p class="text-[var(--color-text-secondary)] leading-relaxed">Discover your next destination with our interactive campsite map.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Stats Section -->
      <section class="py-20 bg-[var(--color-surface)] border-t border-[var(--color-border-light)]">
        <div class="container mx-auto px-4">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto text-center">
            <div>
              <div class="text-3xl md:text-4xl font-bold text-[var(--color-text-heading)] mb-2">2,500+</div>
              <div class="text-sm text-[var(--color-text-secondary)]">Verified Campsites</div>
            </div>
            <div>
              <div class="text-3xl md:text-4xl font-bold text-[var(--color-text-heading)] mb-2">100K+</div>
              <div class="text-sm text-[var(--color-text-secondary)]">Trips Planned</div>
            </div>
            <div>
              <div class="text-3xl md:text-4xl font-bold text-[var(--color-text-heading)] mb-2">500+</div>
              <div class="text-sm text-[var(--color-text-secondary)]">Expert Guides</div>
            </div>
            <div>
              <div class="text-3xl md:text-4xl font-bold text-[var(--color-text-heading)] mb-2">50K+</div>
              <div class="text-sm text-[var(--color-text-secondary)]">Active Campers</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer class="bg-[var(--color-primary-900)] text-white py-12">
        <div class="container mx-auto px-4">
          <div class="text-center text-sm text-gray-400">
            © 2026 CampConnect. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: []
})
export class HomeComponent {
  constructor(private router: Router) { }
}
