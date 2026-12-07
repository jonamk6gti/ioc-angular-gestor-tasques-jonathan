import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CategoriaTasca } from '../../models/tasca.model';

@Component({
  imports: [],
  selector: 'app-categoria-etiqueta',
  styleUrl: './categoria-etiqueta.component.scss',
  templateUrl: './categoria-etiqueta.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriaEtiqueta {
  readonly categoria = input.required<CategoriaTasca>();
  readonly prioritaria = input(false);

  // "Pràctica" -> "etiqueta--practica"
  readonly classeCategoria = computed(
    () => 'etiqueta--' + this.categoria().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(),
  );
}
