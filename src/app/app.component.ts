import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { NavegacioPrincipal } from './components/navegacio-principal/navegacio-principal.component';
import { FilAriadna } from './components/fil-ariadna/fil-ariadna.component';
import { AuthService } from './services/auth.service';

// L'App ja només és l'esquelet: capçalera, menú, fil d'Ariadna i el router-outlet.
// El contingut de cada pantalla viu a pages/ i a features/.
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, NavegacioPrincipal, FilAriadna],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly appName = 'Gestor de Tasques IOC';

  // En tancar la sessió surto de la zona privada, perquè el guard només mira en entrar.
  sortir(): void {
    this.auth.logout();
    this.router.navigate(['/tasques']);
  }
}
