import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService, CLAU_SESSIO } from '../services/auth.service';

describe('authGuard', () => {
  const executar = (url: string) =>
    TestBed.runInInjectionContext(() => authGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot));

  beforeEach(() => {
    sessionStorage.removeItem(CLAU_SESSIO);
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('redirigeix a /login amb returnUrl si no hi ha sessió', () => {
    const resultat = executar('/gestio/nova');
    expect(resultat instanceof UrlTree).toBe(true);
    expect(TestBed.inject(Router).serializeUrl(resultat as UrlTree)).toBe('/login?returnUrl=%2Fgestio%2Fnova');
  });

  it('deixa passar si les credencials són bones', () => {
    expect(TestBed.inject(AuthService).login('admin', 'angular22')).toBe(true);
    expect(executar('/gestio')).toBe(true);
  });

  it('no inicia sessió amb una contrasenya incorrecta', () => {
    const auth = TestBed.inject(AuthService);
    expect(auth.login('admin', 'dolenta')).toBe(false);
    expect(auth.autenticat()).toBe(false);
  });
});
