import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { CATEGORIES_TASCA, CategoriaTasca, Tasca } from '../../../models/tasca.model';

interface Barra {
  categoria: CategoriaTasca;
  total: number;
  fetes: number;
  hores: number;
  percent: number;
}

// Gràfic de barres (fet només amb CSS) amb les tasques de cada categoria.
// Només el faig servir dins d'un @defer, així Angular el posa en un chunk a part
// i no es descarrega fins que fa falta.
@Component({
  selector: 'app-grafic-categories',
  imports: [DecimalPipe],
  templateUrl: './grafic-categories.component.html',
  styleUrl: './grafic-categories.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraficCategories {
  readonly tasques = input.required<Tasca[]>();

  readonly barres = computed<Barra[]>(() => {
    const tasques = this.tasques();
    const categories: CategoriaTasca[] = [...CATEGORIES_TASCA, 'Altres'];
    const files = categories.map((categoria) => {
      const delGrup = tasques.filter((t) => t.categoria === categoria);
      return {
        categoria,
        total: delGrup.length,
        fetes: delGrup.filter((t) => t.estat === 'Fet').length,
        hores: delGrup.reduce((suma, t) => suma + t.horesEstimades, 0),
      };
    });
    const maxim = Math.max(1, ...files.map((f) => f.total));
    // "Altres" només surt si de veritat hi ha alguna tasca sense categoria coneguda.
    return files
      .filter((f) => f.categoria !== 'Altres' || f.total > 0)
      .map((f) => ({ ...f, percent: Math.round((f.total / maxim) * 100) }));
  });
}
