import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';

// Detall d'una tasca (ruta /tasques/:id).
// De moment només llegeix el paràmetre :id; el contingut complet arriba a l'exercici 2.
@Component({
  selector: 'app-tasca-detall-page',
  imports: [RouterLink],
  templateUrl: './tasca-detall.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TascaDetallPage {
  private readonly route = inject(ActivatedRoute);

  readonly id = toSignal(this.route.paramMap.pipe(map((params) => params.get('id') ?? '')), { initialValue: '' });
}
