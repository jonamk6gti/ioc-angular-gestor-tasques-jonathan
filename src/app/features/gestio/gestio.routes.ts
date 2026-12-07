import { Routes } from '@angular/router';

// Rutes de la secció de gestió. Tot aquest fitxer es carrega amb loadChildren,
// així que el codi de la secció no entra al bundle inicial.
// El guard no va aquí: el poso a la ruta pare (/gestio) d'app.routes.ts i protegeix totes les filles.
export const GESTIO_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/gestio-inici/gestio-inici.page').then((m) => m.GestioIniciPage),
    title: 'Gestió | Gestor de Tasques IOC',
  },
  {
    path: 'nova',
    loadComponent: () => import('./pages/nova-tasca/nova-tasca.page').then((m) => m.NovaTascaPage),
    title: 'Nova tasca | Gestor de Tasques IOC',
    data: { breadcrumb: 'Nova tasca' },
  },
];
