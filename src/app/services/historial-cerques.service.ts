import { Injectable, signal } from '@angular/core';

export const CLAU_HISTORIAL = 'gestor-tasques.historial-cerques';
const MAXIM_TERMES = 5;

// Guarda les últimes cerques a localStorage.
// Tot l'accés a localStorage va dins de try/catch perquè pot fallar
// (navegació privada, quota plena, dades corruptes...). Si falla, l'app segueix funcionant
// i simplement l'historial no es desa.
@Injectable({ providedIn: 'root' })
export class HistorialCerquesService {
  private readonly _termes = signal<string[]>(this.llegir());
  readonly termes = this._termes.asReadonly();

  afegir(terme: string): void {
    const net = terme.trim();
    if (!net) {
      return;
    }
    const actuals = this._termes();
    // Si és el mateix que l'últim que he desat, no el repeteixo.
    if (actuals[0]?.toLowerCase() === net.toLowerCase()) {
      return;
    }
    const nous = [net, ...actuals].slice(0, MAXIM_TERMES);
    this._termes.set(nous);
    this.desar(nous);
  }

  esborrar(): void {
    this._termes.set([]);
    try {
      localStorage.removeItem(CLAU_HISTORIAL);
    } catch {
      // No passa res si no es pot esborrar.
    }
  }

  private llegir(): string[] {
    try {
      const guardat = localStorage.getItem(CLAU_HISTORIAL);
      const dades: unknown = guardat ? JSON.parse(guardat) : [];
      // Només em quedo amb el que siguin textos, per si algú ha tocat el localStorage a mà.
      return Array.isArray(dades) ? dades.filter((t): t is string => typeof t === 'string').slice(0, MAXIM_TERMES) : [];
    } catch {
      return [];
    }
  }

  private desar(termes: string[]): void {
    try {
      localStorage.setItem(CLAU_HISTORIAL, JSON.stringify(termes));
    } catch {
      console.warn("No s'ha pogut desar l'historial de cerques a localStorage.");
    }
  }
}
