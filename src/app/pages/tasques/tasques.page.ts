import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CATEGORIES_TASCA, FiltresTasca, Tasca } from '../../models/tasca.model';
import { TasquesService } from '../../services/tasques.service';
import { FiltresTasques } from '../../components/filtres-tasques/filtres-tasques.component';
import { TascaLlista } from '../../components/tasca-llista/tasca-llista.component';
import { TascaDetall } from '../../components/tasca-detall/tasca-detall.component';
import { NovaTasca } from '../../components/nova-tasca/nova-tasca.component';

// Pàgina de cerca / catàleg de tasques (ruta /tasques).
// És el que abans hi havia directament a l'App.
@Component({
  selector: 'app-tasques-page',
  imports: [FiltresTasques, TascaLlista, TascaDetall, NovaTasca],
  templateUrl: './tasques.page.html',
  styleUrl: './tasques.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasquesPage implements OnInit {
  readonly servei = inject(TasquesService);
  readonly categories = CATEGORIES_TASCA;

  private readonly idSeleccionat = signal<string | null>(null);

  // Si la tasca seleccionada desapareix de la llista (per un filtre), el detall es buida sol.
  readonly tascaSeleccionada = computed(
    () => this.servei.tasques().find((tasca) => tasca.id === this.idSeleccionat()) ?? null,
  );

  ngOnInit(): void {
    this.servei.cercar({ text: '', categoria: '' });
  }

  aplicarFiltres(filtres: FiltresTasca): void {
    this.servei.cercar(filtres);
  }

  restablirFiltres(): void {
    this.servei.cercar({ text: '', categoria: '' });
  }

  seleccionarTasca(tasca: Tasca): void {
    this.idSeleccionat.set(tasca.id);
  }
}
