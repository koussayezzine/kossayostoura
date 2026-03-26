import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SeasonsRoutingModule } from './seasons-routing.module';

/**
 * SeasonsModule — Feature module for all season CRUD pages.
 *
 * Components are standalone, so they are NOT declared here.
 * This module acts as the lazy-load boundary and imports SeasonsRoutingModule.
 *
 * Usage in app.routes.ts:
 *   {
 *     path: 'seasons',
 *     loadChildren: () =>
 *       import('./features/seasons/seasons.module').then(m => m.SeasonsModule)
 *   }
 */
@NgModule({
    imports: [
        CommonModule,
        SeasonsRoutingModule
    ]
})
export class SeasonsModule { }
