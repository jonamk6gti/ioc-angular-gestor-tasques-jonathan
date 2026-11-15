import { TestBed } from '@angular/core/testing';
import { CLAU_HISTORIAL, HistorialCerquesService } from './historial-cerques.service';

describe('HistorialCerquesService', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  const crear = () => TestBed.inject(HistorialCerquesService);

  it('desa els termes a localStorage, el més nou primer', () => {
    const historial = crear();
    historial.afegir('angular');
    historial.afegir('  json  ');
    expect(historial.termes()).toEqual(['json', 'angular']);
    expect(JSON.parse(localStorage.getItem(CLAU_HISTORIAL)!)).toEqual(['json', 'angular']);
  });

  it('no repeteix el mateix terme si és consecutiu', () => {
    const historial = crear();
    historial.afegir('angular');
    historial.afegir('Angular');
    expect(historial.termes()).toEqual(['angular']);
  });

  it('només guarda els 5 últims', () => {
    const historial = crear();
    ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'].forEach((t) => historial.afegir(t));
    expect(historial.termes()).toEqual(['a6', 'a5', 'a4', 'a3', 'a2']);
  });

  it('si el localStorage té brossa, comença amb la llista buida', () => {
    localStorage.setItem(CLAU_HISTORIAL, '{no és json');
    expect(crear().termes()).toEqual([]);
  });

  it('si localStorage falla en desar, no peta', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const historial = crear();
    expect(() => historial.afegir('angular')).not.toThrow();
    expect(historial.termes()).toEqual(['angular']);
  });
});
