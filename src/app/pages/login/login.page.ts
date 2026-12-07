import { ChangeDetectionStrategy, Component } from '@angular/core';

// Pàgina d'accés (ruta /login).
// L'autenticació simulada i el formulari s'afegeixen a l'exercici 3.
@Component({
  selector: 'app-login-page',
  template: `
    <section aria-labelledby="login-titol">
      <h2 id="login-titol">Accés</h2>
      <p>Aquí aniran l'inici de sessió i la tornada a la ruta protegida.</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {}
