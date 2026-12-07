import { Routes } from '@angular/router';

// Rutes de la secció de gestió. Tot aquest fitxer es carrega amb loadChildren,
// així que el codi de la secció no entra al bundle inicial.
export const GESTIO_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/gestio-inici/gestio-inici.page').then((m) => m.GestioIniciPage),
    title: 'Gestió | Gestor de Tasques IOC',
  },
];
