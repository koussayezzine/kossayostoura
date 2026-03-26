import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

/**
 * Child routes for the /campsites feature area.
 * All paths here are relative — the parent route in app.routes.ts
 * mounts them under the 'campsites' prefix via loadChildren.
 */
const routes: Routes = [
    {
        // /campsites → CRUD list
        path: '',
        loadComponent: () =>
            import('./campsite-list/campsite-list.component').then(
                m => m.CampsiteListComponent
            )
    },
    {
        // /campsites/create → Create form
        path: 'create',
        loadComponent: () =>
            import('./campsite-create/campsite-create.component').then(
                m => m.CampsiteCreateComponent
            )
    },
    {
        // /campsites/edit/:id → Edit form (pre-filled)
        path: 'edit/:id',
        loadComponent: () =>
            import('./campsite-edit/campsite-edit.component').then(
                m => m.CampsiteEditComponent
            )
    },
    {
        // /campsites/:id → Detail view  (must be LAST to avoid shadowing the above)
        path: ':id',
        loadComponent: () =>
            import('./campsite-detail/campsite-detail.component').then(
                m => m.CampsiteDetailComponent
            )
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class CampsitesRoutingModule { }
