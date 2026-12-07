import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { map } from 'rxjs';
import { CATEGORIES_TASCA, CategoriaTasca, FiltresTasca, Tasca } from '../../models/tasca.model';
import { TasquesService } from '../../services/tasques.service';
import { FiltresTasques } from '../../components/filtres-tasques/filtres-tasques.component';
import { TascaLlista } from '../../components/tasca-llista/tasca-llista.component';
import { NovaTasca } from '../../components/nova-tasca/nova-tasca.component';

// Pàgina de cerca / catàleg (ruta /tasques).
// La cerca viu a la URL: /tasques?q=angular&categoria=Estudi
// Així, si recarrego, comparteixo l'enllaç o torno enrere, surten els mateixos resultats.
@Component({
  selector: 'app-tasques-page',
  imports: [FiltresTasques, TascaLlista, NovaTasca],
  templateUrl: './tasques.page.html',
  styleUrl: './tasques.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasquesPage {
  readonly servei = inject(TasquesService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly categories = CATEGORIES_TASCA;

  // Els filtres que hi ha ara mateix a la URL. Els passo al formulari perquè s'hi posi.
  readonly filtresUrl = toSignal(this.route.queryParamMap.pipe(map(llegirFiltres)), {
    initialValue: llegirFiltres(this.route.snapshot.queryParamMap),
  });

  constructor() {
    // La URL mana: cada cop que canvien els queryParams, faig la cerca.
    this.route.queryParamMap
      .pipe(map(llegirFiltres), takeUntilDestroyed())
      .subscribe((filtres) => this.servei.cercar(filtres));
  }

  // El formulari no cerca directament: només canvia la URL i la cerca ve sola pel constructor.
  aplicarFiltres(filtres: FiltresTasca): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: filtres.text || null, categoria: filtres.categoria || null },
    });
  }

  restablirFiltres(): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: {} });
  }

  // Navegació programàtica: en clicar una targeta vaig al detall, a la pestanya de resum.
  obrirTasca(tasca: Tasca): void {
    this.router.navigate(['/tasques', tasca.id], { queryParams: { tab: 'resum' } });
  }
}

// Llegeix ?q= i ?categoria=. Si la categoria de la URL no és cap de les meves, la ignoro.
function llegirFiltres(params: ParamMap): FiltresTasca {
  const categoria = params.get('categoria') ?? '';
  return {
    text: (params.get('q') ?? '').trim(),
    categoria: CATEGORIES_TASCA.includes(categoria as CategoriaTasca) ? (categoria as CategoriaTasca) : '',
  };
}
