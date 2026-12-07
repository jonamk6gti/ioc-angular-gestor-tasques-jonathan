import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavegacioPrincipal } from './components/navegacio-principal/navegacio-principal.component';
import { FilAriadna } from './components/fil-ariadna/fil-ariadna.component';

// L'App ja només és l'esquelet: capçalera, menú, fil d'Ariadna i el router-outlet.
// El contingut de cada pantalla viu a pages/ i a features/.
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavegacioPrincipal, FilAriadna],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly appName = 'Gestor de Tasques IOC';
}
