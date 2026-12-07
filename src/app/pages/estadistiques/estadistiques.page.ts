import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { catchError, map, of } from 'rxjs';
import { Tasca } from '../../models/tasca.model';
import { TasquesService } from '../../services/tasques.service';
import { GraficCategories } from './grafic-categories/grafic-categories.component';

type Carrega = { estat: 'carregant' } | { estat: 'ok'; tasques: Tasca[] } | { estat: 'error' };

// Resum numèric de totes les tasques (ruta /estadistiques, carregada amb loadComponent).
@Component({
  selector: 'app-estadistiques-page',
  // GraficCategories només es fa servir dins del @defer, per això Angular el separa en un altre chunk.
  imports: [DecimalPipe, GraficCategories],
  templateUrl: './estadistiques.page.html',
  styleUrl: './estadistiques.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstadistiquesPage {
  private readonly servei = inject(TasquesService);

  // Demano totes les tasques sense filtres, independentment de la cerca del catàleg.
  readonly carrega = toSignal(
    this.servei.obtenirTasques().pipe(
      map((tasques): Carrega => ({ estat: 'ok', tasques })),
      catchError(() => of<Carrega>({ estat: 'error' })),
    ),
    { initialValue: { estat: 'carregant' } as Carrega },
  );

  readonly tasques = computed(() => {
    const carrega = this.carrega();
    return carrega.estat === 'ok' ? carrega.tasques : [];
  });

  readonly total = computed(() => this.tasques().length);
  readonly fetes = computed(() => this.tasques().filter((t) => t.estat === 'Fet').length);
  readonly pendents = computed(() => this.total() - this.fetes());
  readonly prioritaries = computed(() => this.tasques().filter((t) => t.prioritaria && t.estat !== 'Fet').length);
  readonly hores = computed(() => this.tasques().reduce((suma, t) => suma + t.horesEstimades, 0));
}
