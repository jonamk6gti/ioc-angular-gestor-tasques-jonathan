import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { Tasca } from '../../models/tasca.model';
import { TascaTargeta } from '../tasca-targeta/tasca-targeta.component';

// Alçada fixa de cada fila (targeta + separació). El viewport virtual la necessita
// per saber quantes files caben i quines ha de pintar.
export const ALCADA_FILA = 112;
const FILES_VISIBLES = 5;

// Llista de tasques virtualitzada amb Angular CDK.
// Només es creen al DOM les targetes que es veuen (més unes quantes de marge),
// encara que n'hi hagi centenars.
//
// OnPush: ja és el valor per defecte a Angular 22, però el poso explícit perquè es vegi la decisió.
// És segur perquè les entrades són signals (input()) i el servei sempre em passa un array nou
// quan canvien les tasques, mai el modifica per dins.
@Component({
  selector: 'app-tasca-llista',
  imports: [ScrollingModule, TascaTargeta],
  templateUrl: './tasca-llista.component.html',
  styleUrl: './tasca-llista.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TascaLlista {
  readonly tasques = input.required<Tasca[]>();
  readonly seleccionar = output<Tasca>();

  readonly alcadaFila = ALCADA_FILA;

  // Si hi ha poques tasques, el quadre s'encongeix i no deixa espai en blanc.
  readonly alcadaViewport = computed(() => Math.min(this.tasques().length, FILES_VISIBLES) * ALCADA_FILA);

  readonly perId = (_index: number, tasca: Tasca) => tasca.id;
}
