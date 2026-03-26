import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

/**
 * Child routes for the /seasons feature area.
 * Paths are relative — mounted under 'seasons' via loadChildren in app.routes.ts.
 */
const routes: Routes = [
    {
        // /seasons → List
        path: '',
        loadComponent: () =>
            import('./season-list/season-list.component').then(
                m => m.SeasonListComponent
            )
    },
    {
        // /seasons/create → Create form
        path: 'create',
        loadComponent: () =>
            import('./season-create/season-create.component').then(
                m => m.SeasonCreateComponent
            )
    },
    {
        // /seasons/edit/:id → Edit form (pre-filled)
        path: 'edit/:id',
        loadComponent: () =>
            import('./season-edit/season-edit.component').then(
                m => m.SeasonEditComponent
            )
    }
    // /seasons/:id → SeasonDetailComponent (à créer si besoin)
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class SeasonsRoutingModule { }
