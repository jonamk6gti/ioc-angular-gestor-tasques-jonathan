import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';

// Pàgina principal de la gestió (ruta /gestio). Només s'hi arriba amb sessió iniciada.
@Component({
  selector: 'app-gestio-inici-page',
  imports: [RouterLink],
  templateUrl: './gestio-inici.page.html',
  styleUrl: './gestio-inici.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GestioIniciPage {
  readonly auth = inject(AuthService);
}
