import { ChangeDetectionStrategy, Component } from '@angular/core';

// Pàgina principal de la secció de gestió (ruta /gestio).
// A l'exercici 3 la protegeixo amb el guard i hi poso el formulari de tasca nova.
@Component({
  selector: 'app-gestio-inici-page',
  template: `
    <section aria-labelledby="gestio-titol">
      <h2 id="gestio-titol">Gestió de tasques</h2>
      <p>Zona de gestió. Aquesta secció es carrega amb lazy loading.</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GestioIniciPage {}
