import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'cadastro',
    loadComponent: () =>
      import('./features/auth/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'formulario/novo',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/form-builder/form-builder.component').then((m) => m.FormBuilderComponent),
  },
  {
    path: 'formulario/:id/editar',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/form-builder/form-builder.component').then((m) => m.FormBuilderComponent),
  },
  {
    path: 'formulario/:id/respostas',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/results/results.component').then((m) => m.ResultsComponent),
  },
  {
    path: 'r/:slug',
    loadComponent: () =>
      import('./features/form-respond/form-respond.component').then((m) => m.FormRespondComponent),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./shared/components/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
