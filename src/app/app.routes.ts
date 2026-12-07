import { Routes } from '@angular/router';
import { TasquesPage } from './pages/tasques/tasques.page';
import { TascaDetallPage } from './pages/tasca-detall/tasca-detall.page';
import { LoginPage } from './pages/login/login.page';

// Mapa de rutes de l'app.
// - data.breadcrumb: el text que surt al fil d'Ariadna. Si porta ":id", es substitueix pel paràmetre.
// - title: el títol de la pestanya del navegador.
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tasques' },

  // Catàleg i detall. El detall penja de "tasques" perquè el fil d'Ariadna quedi Inici › Tasques › Tasca #3.
  {
    path: 'tasques',
    data: { breadcrumb: 'Tasques' },
    children: [
      { path: '', component: TasquesPage, title: 'Tasques | Gestor de Tasques IOC' },
      {
        path: ':id',
        component: TascaDetallPage,
        title: 'Detall de la tasca | Gestor de Tasques IOC',
        data: { breadcrumb: 'Tasca #:id' },
      },
    ],
  },

  // Secció lazy amb un sol component.
  {
    path: 'estadistiques',
    loadComponent: () => import('./pages/estadistiques/estadistiques.page').then((m) => m.EstadistiquesPage),
    title: 'Estadístiques | Gestor de Tasques IOC',
    data: { breadcrumb: 'Estadístiques' },
  },

  { path: 'login', component: LoginPage, title: 'Accés | Gestor de Tasques IOC', data: { breadcrumb: 'Accés' } },

  // Secció de gestió: va en un fitxer de rutes propi i es carrega lazy.
  {
    path: 'gestio',
    loadChildren: () => import('./features/gestio/gestio.routes').then((m) => m.GESTIO_ROUTES),
    data: { breadcrumb: 'Gestió' },
  },

  // Qualsevol URL que no existeixi torna al catàleg.
  { path: '**', redirectTo: 'tasques' },
];
