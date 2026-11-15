import { adaptarTasca, adaptarTasques, tascaPerApi } from './tasca.adapter';
import { TascaApi } from '../models/tasca-api.model';

describe('adaptador de tasques', () => {
  const bruta: TascaApi = {
    id: '4',
    title: '  Crear models i adaptador  ',
    description: '   ',
    category: ' PRÀCTICA ',
    due_date: '2026-11-11',
    estimated_hours: '1,5',
  };

  it('neteja espais i omple els textos buits', () => {
    const tasca = adaptarTasca(bruta);
    expect(tasca.titol).toBe('Crear models i adaptador');
    expect(tasca.descripcio).toBe('Sense descripció');
  });

  it('normalitza la categoria i posa valors per defecte', () => {
    const tasca = adaptarTasca(bruta);
    expect(tasca.categoria).toBe('Pràctica');
    expect(tasca.estat).toBe('Pendent');
    expect(tasca.prioritaria).toBe(false);
  });

  it('converteix hores i dates amb seguretat', () => {
    expect(adaptarTasca(bruta).horesEstimades).toBe(1.5);
    expect(adaptarTasca({ ...bruta, estimated_hours: 'dues' }).horesEstimades).toBe(0);
    expect(adaptarTasca(bruta).dataLimit).toEqual(new Date(2026, 10, 11));
    expect(adaptarTasca({ ...bruta, due_date: 'demà' }).dataLimit).toBeNull();
  });

  it('una categoria desconeguda passa a Altres', () => {
    expect(adaptarTasca({ ...bruta, category: 'oci' }).categoria).toBe('Altres');
  });

  it('no peta si la llista ve buida', () => {
    expect(adaptarTasques(null)).toEqual([]);
  });

  it('torna la tasca al format de l\'API per al POST', () => {
    const { id, ...sensId } = adaptarTasca(bruta);
    const api = tascaPerApi(sensId);
    expect(api.title).toBe('Crear models i adaptador');
    expect(api.due_date).toBe('2026-11-11');
    expect(api.category).toBe('Pràctica');
  });
});
