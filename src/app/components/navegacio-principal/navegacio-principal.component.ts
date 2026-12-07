import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface Destinacio {
  ruta: string;
  text: string;
}

// Menú principal. RouterLinkActive posa la classe "actiu" i aria-current="page"
// a l'enllaç de la secció on estàs (també a les rutes filles, com /tasques/3).
@Component({
  selector: 'app-navegacio-principal',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navegacio-principal.component.html',
  styleUrl: './navegacio-principal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavegacioPrincipal {
  readonly destinacions: Destinacio[] = [
    { ruta: '/tasques', text: 'Tasques' },
    { ruta: '/estadistiques', text: 'Estadístiques' },
    { ruta: '/gestio', text: 'Gestió' },
    { ruta: '/login', text: 'Accés' },
  ];
}
