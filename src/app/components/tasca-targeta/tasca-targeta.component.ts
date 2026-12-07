import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Tasca } from '../../models/tasca.model';
import { CategoriaEtiqueta } from '../categoria-etiqueta/categoria-etiqueta.component';

// Targeta d'una tasca. Només pinta el que rep i avisa quan la cliquen;
// la navegació al detall la fa la pàgina.
// OnPush explícit: només es torna a pintar si li arriba una tasca diferent (una altra referència).
@Component({
  selector: 'app-tasca-targeta',
  imports: [DatePipe, CategoriaEtiqueta],
  templateUrl: './tasca-targeta.component.html',
  styleUrl: './tasca-targeta.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TascaTargeta {
  readonly tasca = input.required<Tasca>();
  readonly seleccionar = output<Tasca>();
}
