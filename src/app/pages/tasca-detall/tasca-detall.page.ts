import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { ESTATS_TASCA, Tasca } from '../../models/tasca.model';
import { TasquesService } from '../../services/tasques.service';
import { CategoriaEtiqueta } from '../../components/categoria-etiqueta/categoria-etiqueta.component';

export type Pestanya = 'resum' | 'planificacio' | 'estat';

export const PESTANYES: { id: Pestanya; text: string }[] = [
  { id: 'resum', text: 'Resum' },
  { id: 'planificacio', text: 'Planificació' },
  { id: 'estat', text: 'Estat' },
];

type Carrega =
  | { estat: 'carregant' }
  | { estat: 'ok'; tasca: Tasca }
  | { estat: 'no-trobada' }
  | { estat: 'error' };

const UN_DIA_MS = 24 * 60 * 60 * 1000;

// Detall d'una tasca (ruta /tasques/:id?tab=resum).
// - El :id el llegeixo d'ActivatedRoute i amb ell demano la tasca a l'API.
// - La pestanya oberta va a ?tab=, així es pot enllaçar directament a "planificació".
@Component({
  selector: 'app-tasca-detall-page',
  imports: [RouterLink, DatePipe, DecimalPipe, CategoriaEtiqueta],
  templateUrl: './tasca-detall.page.html',
  styleUrl: './tasca-detall.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TascaDetallPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly servei = inject(TasquesService);

  readonly pestanyes = PESTANYES;
  readonly estats = ESTATS_TASCA;

  readonly id = toSignal(this.route.paramMap.pipe(map((params) => params.get('id') ?? '')), {
    initialValue: this.route.snapshot.paramMap.get('id') ?? '',
  });

  // Si ?tab= no existeix o és una cosa rara, obro el resum.
  readonly pestanya = toSignal(
    this.route.queryParamMap.pipe(map((params) => pestanyaValida(params.get('tab')))),
    { initialValue: pestanyaValida(this.route.snapshot.queryParamMap.get('tab')) },
  );

  // Cada cop que canvia el :id (per exemple amb Anterior/Següent) torno a demanar la tasca.
  // El switchMap cancel·la la petició anterior si encara no havia acabat.
  readonly carrega = toSignal(
    this.route.paramMap.pipe(
      map((params) => params.get('id') ?? ''),
      switchMap((id) =>
        this.servei.obtenirTasca(id).pipe(
          map((tasca): Carrega => ({ estat: 'ok', tasca })),
          catchError((err: unknown) =>
            of<Carrega>(err instanceof HttpErrorResponse && err.status === 404 ? { estat: 'no-trobada' } : { estat: 'error' }),
          ),
          startWith<Carrega>({ estat: 'carregant' }),
        ),
      ),
    ),
    { initialValue: { estat: 'carregant' } as Carrega },
  );

  readonly tasca = computed(() => {
    const carrega = this.carrega();
    return carrega.estat === 'ok' ? carrega.tasca : null;
  });

  readonly tempsRestant = computed(() => {
    const data = this.tasca()?.dataLimit;
    if (!data) {
      return 'No té data límit.';
    }
    const avui = new Date();
    avui.setHours(0, 0, 0, 0);
    const dies = Math.round((data.getTime() - avui.getTime()) / UN_DIA_MS);
    if (dies < 0) {
      return `Va vèncer fa ${-dies} ${-dies === 1 ? 'dia' : 'dies'}.`;
    }
    if (dies === 0) {
      return 'Venç avui.';
    }
    return `${dies === 1 ? 'Queda 1 dia' : `Queden ${dies} dies`}.`;
  });

  // Posició dins de la llista que s'està mirant al catàleg (amb els filtres que hi hagi).
  private readonly posicio = computed(() => this.servei.tasques().findIndex((t) => t.id === this.id()));
  readonly anterior = computed(() => this.servei.tasques()[this.posicio() - 1] ?? null);
  readonly seguent = computed(() => (this.posicio() >= 0 ? this.servei.tasques()[this.posicio() + 1] ?? null : null));

  // Per tornar al llistat amb la mateixa cerca que tenia abans d'entrar al detall.
  readonly paramsCerca = computed(() => {
    const filtres = this.servei.filtresActuals();
    return { q: filtres.text || null, categoria: filtres.categoria || null };
  });

  constructor() {
    // Si entro directament per URL al detall, la llista encara no s'ha carregat i
    // Anterior/Següent no sabrien on anar. La carrego amb l'última cerca.
    if (this.servei.tasques().length === 0 && !this.servei.carregant()) {
      this.servei.reintentar();
    }
  }

  // Navegació programàtica: canvio de tasca però mantinc la pestanya on era (?tab=).
  anarA(tasca: Tasca): void {
    this.router.navigate(['/tasques', tasca.id], { queryParamsHandling: 'preserve' });
  }
}

function pestanyaValida(valor: string | null): Pestanya {
  return PESTANYES.some((p) => p.id === valor) ? (valor as Pestanya) : 'resum';
}
