import { Routes } from '@angular/router';
import { soloRoles } from './core/auth.guard';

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
  {
    path: 'admin/inventario',
    title: 'Inventario · Hotel Bahía',
    canActivate: [soloRoles('ADMINISTRADOR')],
    loadComponent: () => import('./pages/admin-inventario/inventario').then((m) => m.Inventario),
  },
  { path: '**', redirectTo: '' },
];
