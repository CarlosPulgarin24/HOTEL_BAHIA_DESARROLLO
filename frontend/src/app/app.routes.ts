import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Hotel Bahía',
    loadComponent: () => import('./pages/inicio/inicio').then((m) => m.Inicio),
  },
  {
    path: 'catalogo',
    title: 'Habitaciones · Hotel Bahía',
    loadComponent: () => import('./pages/catalogo/catalogo').then((m) => m.Catalogo),
  },
  {
    path: 'login',
    title: 'Ingresar · Hotel Bahía',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  { path: '**', redirectTo: '' },
];
