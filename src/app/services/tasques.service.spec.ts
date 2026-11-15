import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TasquesService } from './tasques.service';
import { API_ENDPOINTS } from '../config/api.config';
import { TascaApi } from '../models/tasca-api.model';

const DADES: TascaApi[] = [
  { id: '1', title: ' Llegir la unitat 3 ', category: 'ESTUDI', due_date: '2026-11-05', estimated_hours: '4' },
  { id: '2', title: 'Anar al gimnàs', category: 'personal', due_date: '2026-11-10', estimated_hours: 1 },
];

describe('TasquesService', () => {
  let servei: TasquesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servei = TestBed.inject(TasquesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('fa el GET, adapta les dades i treu el carregant', () => {
    servei.cercar({ text: '', categoria: '' });
    expect(servei.carregant()).toBe(true);

    http.expectOne(API_ENDPOINTS.tasques).flush(DADES);

    expect(servei.carregant()).toBe(false);
    expect(servei.tasques().length).toBe(2);
    expect(servei.tasques()[0].titol).toBe('Llegir la unitat 3');
    expect(servei.tasques()[0].categoria).toBe('Estudi');
  });

  it('filtra per text i categoria amb les dades ja netes', () => {
    servei.cercar({ text: 'gimnàs', categoria: 'Personal' });
    http.expectOne(API_ENDPOINTS.tasques).flush(DADES);
    expect(servei.tasques().map((t) => t.id)).toEqual(['2']);
  });

  it('amb switchMap, una cerca nova cancel·la la que encara no ha acabat', () => {
    servei.cercar({ text: 'llegir', categoria: '' });
    const primera = http.expectOne(API_ENDPOINTS.tasques);
    servei.cercar({ text: 'gimnàs', categoria: '' });
    const segona = http.expectOne(API_ENDPOINTS.tasques);

    expect(primera.cancelled).toBe(true);
    segona.flush(DADES);
    expect(servei.tasques().map((t) => t.id)).toEqual(['2']);
  });

  it("si l'API falla posa l'error, i reintentar torna a fer la mateixa consulta", () => {
    servei.cercar({ text: 'gimnàs', categoria: '' });
    http.expectOne(API_ENDPOINTS.tasques).error(new ProgressEvent('error'));

    expect(servei.error()).toContain('npm run api');
    expect(servei.carregant()).toBe(false);

    servei.reintentar();
    expect(servei.error()).toBeNull();
    http.expectOne(API_ENDPOINTS.tasques).flush(DADES);
    expect(servei.tasques().map((t) => t.id)).toEqual(['2']);
  });

  it('crea una tasca amb POST i després recarrega la llista', () => {
    let creada = '';
    servei
      .crear({
        titol: 'Tasca nova',
        descripcio: '',
        categoria: 'Estudi',
        dataLimit: new Date(2026, 10, 20),
        horesEstimades: 2,
        estat: 'Pendent',
        prioritaria: false,
      })
      .subscribe((tasca) => (creada = tasca.titol));

    const post = http.expectOne({ method: 'POST', url: API_ENDPOINTS.tasques });
    expect(post.request.body.due_date).toBe('2026-11-20');
    post.flush({ id: 'ab12', ...post.request.body });

    expect(creada).toBe('Tasca nova');
    http.expectOne({ method: 'GET', url: API_ENDPOINTS.tasques }).flush(DADES);
  });
});
