import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Guard funcional per a les rutes que necessiten sessió.
// Si no hi ha usuari, no deixo passar i envio a /login guardant on volia anar:
//   /gestio/nova  ->  /login?returnUrl=%2Fgestio%2Fnova
// Torno un UrlTree en lloc de fer router.navigate perquè així el router cancel·la
// la navegació original i fa la redirecció ell mateix, sense dues navegacions seguides.
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.autenticat()) {
    return true;
  }
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
