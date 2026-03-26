import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CampsitesRoutingModule } from './campsites-routing.module';

/**
 * CampsitesModule — Feature module for all campsite CRUD pages.
 *
 * Components are standalone, so they are NOT declared here.
 * This module exists solely to:
 *  1. group the feature's child routes via CampsitesRoutingModule
 *  2. serve as the lazy-load boundary in app.routes.ts
 *
 * Usage in app.routes.ts:
 *   {
 *     path: 'campsites',
 *     loadChildren: () =>
 *       import('./features/campsites/campsites.module').then(m => m.CampsitesModule)
 *   }
 */
@NgModule({
    imports: [
        CommonModule,
        CampsitesRoutingModule
    ]
})
export class CampsitesModule { }
