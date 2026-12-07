import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';

export interface Molla {
  etiqueta: string;
  url: string;
}

// Fil d'Ariadna (breadcrumbs).
// Cada cop que acaba una navegació, recorro l'arbre de rutes actiu de dalt a baix
// i, per cada ruta que tingui data.breadcrumb, afegeixo una molla amb la URL acumulada.
@Component({
  selector: 'app-fil-ariadna',
  imports: [RouterLink],
  templateUrl: './fil-ariadna.component.html',
  styleUrl: './fil-ariadna.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilAriadna {
  private readonly router = inject(Router);

  readonly molles = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => construirMolles(this.router.routerState.snapshot.root)),
    ),
    { initialValue: construirMolles(this.router.routerState.snapshot.root) },
  );
}

export function construirMolles(arrel: ActivatedRouteSnapshot): Molla[] {
  const molles: Molla[] = [{ etiqueta: 'Inici', url: '/' }];
  let url = '';
  let ruta: ActivatedRouteSnapshot | null = arrel;

  while (ruta) {
    const segments = ruta.url.map((segment) => segment.path).join('/');
    if (segments) {
      url += '/' + segments;
    }
    // Faig servir routeConfig.data (no ruta.data) perquè les rutes filles amb path ''
    // hereten el data del pare i sortiria la mateixa molla dues vegades.
    const etiqueta: unknown = ruta.routeConfig?.data?.['breadcrumb'];
    if (typeof etiqueta === 'string') {
      const actual: ActivatedRouteSnapshot = ruta;
      molles.push({
        etiqueta: etiqueta.replace(/:(\w+)/g, (_, nom: string) => actual.paramMap.get(nom) ?? ''),
        url,
      });
    }
    ruta = ruta.firstChild;
  }
  return molles;
}
