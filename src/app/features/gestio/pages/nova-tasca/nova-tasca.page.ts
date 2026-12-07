import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CATEGORIES_TASCA, Tasca } from '../../../../models/tasca.model';
import { NovaTasca } from '../../components/nova-tasca/nova-tasca.component';

// Ruta protegida /gestio/nova: el formulari per crear tasques.
// Quan la tasca es crea, obro directament el seu detall.
@Component({
  selector: 'app-nova-tasca-page',
  imports: [NovaTasca],
  template: `
    <h2>Nova tasca</h2>
    <app-nova-tasca [categories]="categories" (creada)="obrir($event)" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NovaTascaPage {
  private readonly router = inject(Router);
  readonly categories = CATEGORIES_TASCA;

  obrir(tasca: Tasca): void {
    this.router.navigate(['/tasques', tasca.id], { queryParams: { tab: 'resum' } });
  }
}
