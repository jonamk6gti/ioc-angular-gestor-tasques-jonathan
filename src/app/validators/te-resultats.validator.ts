import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, timer } from 'rxjs';
import { TasquesService } from '../services/tasques.service';

export const DEBOUNCE_CERCA_MS = 400;

// Validador asíncron: pregunta a l'API si el text té algun resultat.
// - Si el text és curt (menys de 3), no diu res: això ja ho controla el minLength.
// - Espera 400 ms abans de fer la petició. Si l'usuari torna a escriure,
//   Angular cancel·la aquesta validació i en comença una de nova, així que
//   només es consulta l'API quan para d'escriure (debounce).
// - Si l'API falla, no bloquejo el formulari: ja sortirà el banner d'error.
export function teResultatsValidator(servei: TasquesService, minim = 3): AsyncValidatorFn {
  return (control: AbstractControl<string>): Observable<ValidationErrors | null> => {
    const text = (control.value ?? '').trim();
    if (text.length < minim) {
      return of(null);
    }
    return timer(DEBOUNCE_CERCA_MS).pipe(
      switchMap(() => servei.comptarResultats(text)),
      map((total) => (total > 0 ? null : { senseResultats: { text } })),
      catchError(() => of(null)),
    );
  };
}
