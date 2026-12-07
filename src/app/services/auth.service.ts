import { Injectable, computed, signal } from '@angular/core';
import { Usuari } from '../models/usuari.model';

export const CLAU_SESSIO = 'gestor-tasques.sessio';

// Credencials de prova. En una app de veritat això ho comprovaria un servidor,
// però per a l'EAC n'hi ha prou amb un usuari fix.
export const CREDENCIALS_PROVA = { usuari: 'admin', contrasenya: 'angular22', nom: 'Jonathan' } as const;

// Autenticació simulada.
// L'estat de l'usuari va en un signal: el menú, la capçalera i el guard el llegeixen
// i s'actualitzen sols quan inicio o tanco la sessió.
// El guardo a sessionStorage perquè si recarrego la pàgina no em faci tornar a entrar.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _usuari = signal<Usuari | null>(this.llegir());

  readonly usuari = this._usuari.asReadonly();
  readonly autenticat = computed(() => this._usuari() !== null);

  // Torna true si les credencials són bones. Si no, no canvia res.
  login(usuari: string, contrasenya: string): boolean {
    const ok = usuari.trim().toLowerCase() === CREDENCIALS_PROVA.usuari && contrasenya === CREDENCIALS_PROVA.contrasenya;
    if (!ok) {
      return false;
    }
    const sessio: Usuari = { usuari: CREDENCIALS_PROVA.usuari, nom: CREDENCIALS_PROVA.nom };
    this._usuari.set(sessio);
    this.desar(sessio);
    return true;
  }

  logout(): void {
    this._usuari.set(null);
    try {
      sessionStorage.removeItem(CLAU_SESSIO);
    } catch {
      // Si no es pot esborrar, com a mínim el signal ja està a null.
    }
  }

  private llegir(): Usuari | null {
    try {
      const dades: unknown = JSON.parse(sessionStorage.getItem(CLAU_SESSIO) ?? 'null');
      // Només me la crec si té la forma que toca.
      if (dades && typeof dades === 'object' && 'usuari' in dades && 'nom' in dades) {
        const { usuari, nom } = dades as Usuari;
        return typeof usuari === 'string' && typeof nom === 'string' ? { usuari, nom } : null;
      }
      return null;
    } catch {
      return null;
    }
  }

  private desar(usuari: Usuari): void {
    try {
      sessionStorage.setItem(CLAU_SESSIO, JSON.stringify(usuari));
    } catch {
      // Sense sessionStorage la sessió dura fins que recarregui, però l'app funciona igual.
    }
  }
}
