import { FormControl } from '@angular/forms';
import { firstValueFrom, Observable, of, throwError } from 'rxjs';
import { ValidationErrors } from '@angular/forms';
import { teResultatsValidator } from './te-resultats.validator';
import { TasquesService } from '../services/tasques.service';

// Servei fals: només em cal comptarResultats.
function serveiAmb(resposta: Observable<number>): TasquesService {
  return { comptarResultats: () => resposta } as unknown as TasquesService;
}

function validar(servei: TasquesService, text: string) {
  return firstValueFrom(
    teResultatsValidator(servei)(new FormControl(text)) as Observable<ValidationErrors | null>,
  );
}

describe('teResultatsValidator', () => {
  it('és vàlid si l\'API troba resultats', async () => {
    expect(await validar(serveiAmb(of(2)), 'angular')).toBeNull();
  });

  it('dona error senseResultats si no hi ha cap tasca', async () => {
    expect(await validar(serveiAmb(of(0)), 'xyz')).toEqual({ senseResultats: { text: 'xyz' } });
  });

  it('no consulta l\'API si el text és massa curt', async () => {
    const servei = serveiAmb(of(0));
    const espia = vi.spyOn(servei, 'comptarResultats');
    expect(await validar(servei, 'ab')).toBeNull();
    expect(espia).not.toHaveBeenCalled();
  });

  it('si l\'API falla no bloqueja el formulari', async () => {
    expect(await validar(serveiAmb(throwError(() => new Error('caiguda'))), 'angular')).toBeNull();
  });
});
