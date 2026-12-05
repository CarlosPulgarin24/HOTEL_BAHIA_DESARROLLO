import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Hotel Bahía',
    loadComponent: () => import('./pages/inicio/inicio').then((m) => m.Inicio),
  },
  { path: '**', redirectTo: '' },
];
