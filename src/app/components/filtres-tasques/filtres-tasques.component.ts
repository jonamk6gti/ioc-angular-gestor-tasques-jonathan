import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, debounceTime, filter, map, startWith, switchMap, take } from 'rxjs';
import { CategoriaTasca, FiltresTasca } from '../../models/tasca.model';
import { TasquesService } from '../../services/tasques.service';
import { HistorialCerquesService } from '../../services/historial-cerques.service';
import { DEBOUNCE_CERCA_MS, teResultatsValidator } from '../../validators/te-resultats.validator';

// Formulari reactiu de cerca.
// Cerca sol mentre escrius (amb debounce) i, quan confirmes amb Cercar o Enter,
// desa el terme a l'historial.
@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-filtres-tasques',
  styleUrl: './filtres-tasques.component.scss',
  templateUrl: './filtres-tasques.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FiltresTasques implements OnChanges {
  @Input({ required: true }) categories: CategoriaTasca[] = [];
  // Els filtres que hi ha a la URL. Quan entro amb un enllaç o faig enrere, el formulari s'hi posa sol.
  @Input() inicials: FiltresTasca = { text: '', categoria: '' };
  @Output() aplicar = new EventEmitter<FiltresTasca>();
  @Output() restablir = new EventEmitter<void>();

  private readonly servei = inject(TasquesService);
  readonly historial = inject(HistorialCerquesService);

  readonly longitudMinima = 3;
  readonly longitudMaxima = 50;

  readonly form = new FormGroup({
    text: new FormControl('', {
      nonNullable: true,
      validators: [Validators.minLength(this.longitudMinima), Validators.maxLength(this.longitudMaxima)],
      asyncValidators: [teResultatsValidator(this.servei, this.longitudMinima)],
    }),
    categoria: new FormControl<CategoriaTasca | ''>('', { nonNullable: true }),
  });

  // L'última cerca que he enviat, per no repetir la mateixa dues vegades.
  private ultimaEnviada: FiltresTasca = { text: '', categoria: '' };

  constructor() {
    this.form.valueChanges
      .pipe(
        // Espero que l'usuari pari d'escriure.
        debounceTime(DEBOUNCE_CERCA_MS),
        // Després espero que acabi la validació asíncrona i només continuo si el formulari és vàlid.
        switchMap(() => this.esperarValidacio()),
        filter((valid) => valid),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.enviar());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['inicials']) {
      return;
    }
    const { text, categoria } = this.inicials;
    // Primer marco aquests filtres com a "ja enviats", així quan el formulari canviï no tornarà a cercar.
    this.ultimaEnviada = { text, categoria };
    const actual = this.form.getRawValue();
    // Si el formulari ja té aquests valors (perquè la URL ha canviat per culpa meva), no el toco
    // i així no es mou el cursor mentre escric.
    if (actual.text.trim() !== text || actual.categoria !== categoria) {
      this.form.setValue({ text, categoria });
    }
  }

  get text() {
    return this.form.controls.text;
  }

  // Els errors només surten quan l'usuari ja ha tocat el camp.
  get mostrarErrors(): boolean {
    return this.text.dirty || this.text.touched;
  }

  // Botó Cercar o Enter: envia la cerca i la desa a l'historial.
  cercar(): void {
    if (this.form.invalid || this.form.pending) {
      this.text.markAsTouched();
      return;
    }
    this.enviar();
    this.historial.afegir(this.text.value);
  }

  netejar(): void {
    this.form.reset({ text: '', categoria: '' });
    this.ultimaEnviada = { text: '', categoria: '' };
    this.restablir.emit();
  }

  // Clic a un terme de l'historial: el torno a posar al camp i es cerca sol.
  recuperar(terme: string): void {
    this.text.setValue(terme);
    this.text.markAsDirty();
  }

  private esperarValidacio(): Observable<boolean> {
    return this.form.statusChanges.pipe(
      startWith(this.form.status),
      filter((estat) => estat !== 'PENDING'),
      take(1),
      map((estat) => estat === 'VALID'),
    );
  }

  private enviar(): void {
    const { text, categoria } = this.form.getRawValue();
    const criteris: FiltresTasca = { text: text.trim(), categoria };
    if (criteris.text === this.ultimaEnviada.text && criteris.categoria === this.ultimaEnviada.categoria) {
      return;
    }
    this.ultimaEnviada = criteris;
    this.aplicar.emit(criteris);
  }
}
