import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, Subject, catchError, map, of, switchMap, tap } from 'rxjs';
import { API_ENDPOINTS } from '../config/api.config';
import { adaptarTasca, adaptarTasques, tascaPerApi } from '../adapters/tasca.adapter';
import { TascaApi } from '../models/tasca-api.model';
import { FiltresTasca, Tasca } from '../models/tasca.model';

// Resultat d'una consulta: o tinc tasques o tinc un missatge d'error.
type Resultat = { ok: true; tasques: Tasca[] } | { ok: false; missatge: string };

// Tota la comunicació amb l'API passa per aquí.
// Els components no veuen mai una URL ni fan servir HttpClient directament.
@Injectable({ providedIn: 'root' })
export class TasquesService {
  private readonly http = inject(HttpClient);
  private readonly url = API_ENDPOINTS.tasques;

  // Cada cop que algú vol carregar o cercar, els filtres entren per aquí.
  private readonly cerques$ = new Subject<FiltresTasca>();
  private ultimsFiltres: FiltresTasca = { text: '', categoria: '' };

  // L'última cerca feta. El detall la fa servir per tornar al llistat amb els mateixos filtres.
  private readonly _filtresActuals = signal<FiltresTasca>({ text: '', categoria: '' });
  readonly filtresActuals = this._filtresActuals.asReadonly();

  private readonly _tasques = signal<Tasca[]>([]);
  private readonly _carregant = signal(false);
  private readonly _error = signal<string | null>(null);

  // El que llegeix la interfície (només lectura).
  readonly tasques = this._tasques.asReadonly();
  readonly carregant = this._carregant.asReadonly();
  readonly error = this._error.asReadonly();

  constructor() {
    this.cerques$
      .pipe(
        tap(() => {
          this._carregant.set(true);
          this._error.set(null);
        }),
        // Si arriba una cerca nova mentre l'anterior encara no ha acabat,
        // switchMap cancel·la la petició vella i només em quedo amb l'última.
        switchMap((filtres) =>
          this.obtenirTasques().pipe(
            map((tasques): Resultat => ({ ok: true, tasques: filtrarTasques(tasques, filtres) })),
            // El catchError va a dins perquè un error no mati el flux de cerques.
            catchError((err: unknown) => of<Resultat>({ ok: false, missatge: missatgeError(err) })),
          ),
        ),
      )
      .subscribe((resultat) => {
        if (resultat.ok) {
          this._tasques.set(resultat.tasques);
        } else {
          this._tasques.set([]);
          this._error.set(resultat.missatge);
        }
        this._carregant.set(false);
      });
  }

  // GET /tasques, ja passat per l'adaptador.
  obtenirTasques(): Observable<Tasca[]> {
    return this.http.get<TascaApi[]>(this.url).pipe(map(adaptarTasques));
  }

  // GET /tasques/:id, per a la pàgina de detall. Si no existeix, json-server torna un 404.
  obtenirTasca(id: string): Observable<Tasca> {
    return this.http.get<TascaApi>(`${this.url}/${encodeURIComponent(id)}`).pipe(map(adaptarTasca));
  }

  // Per al validador asíncron: quantes tasques de l'API contenen aquest text.
  // No toca l'estat de la llista, només respon amb un número.
  comptarResultats(text: string): Observable<number> {
    return this.obtenirTasques().pipe(map((tasques) => filtrarTasques(tasques, { text, categoria: '' }).length));
  }

  // Llança una cerca nova i me la guardo per si s'ha de reintentar.
  cercar(filtres: FiltresTasca): void {
    this.ultimsFiltres = { ...filtres };
    this._filtresActuals.set(this.ultimsFiltres);
    this.cerques$.next(this.ultimsFiltres);
  }

  // Torna a fer l'última consulta (botó Reintentar).
  reintentar(): void {
    this.cerques$.next(this.ultimsFiltres);
  }

  // POST /tasques. Quan acaba, recarrego la llista amb els últims filtres.
  crear(nova: Omit<Tasca, 'id'>): Observable<Tasca> {
    return this.http.post<TascaApi>(this.url, tascaPerApi(nova)).pipe(
      map(adaptarTasca),
      tap(() => this.reintentar()),
    );
  }
}

// El filtre de text el faig aquí, amb les dades ja netes,
// perquè a l'API les categories estan escrites de qualsevol manera.
export function filtrarTasques(tasques: Tasca[], filtres: FiltresTasca): Tasca[] {
  const text = filtres.text.trim().toLowerCase();
  return tasques.filter((tasca) => {
    const coincideixText =
      !text || tasca.titol.toLowerCase().includes(text) || tasca.descripcio.toLowerCase().includes(text);
    const coincideixCategoria = !filtres.categoria || tasca.categoria === filtres.categoria;
    return coincideixText && coincideixCategoria;
  });
}

export function missatgeError(err: unknown): string {
  if (err instanceof HttpErrorResponse && err.status === 0) {
    return "No s'ha pogut connectar amb l'API. Comprova que npm run api està en marxa.";
  }
  if (err instanceof HttpErrorResponse) {
    return `L'API ha respost amb un error (${err.status}).`;
  }
  return 'Ha passat un error inesperat en carregar les tasques.';
}
