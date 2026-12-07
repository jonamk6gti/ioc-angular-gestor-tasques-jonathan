import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TasquesService } from '../../../../services/tasques.service';
import { dataSegura } from '../../../../adapters/tasca.adapter';
import { CategoriaTasca, ESTATS_TASCA, Tasca } from '../../../../models/tasca.model';

// Formulari per afegir una tasca. No fa cap petició pel seu compte:
// li passa les dades al servei i ell s'encarrega del POST.
@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-nova-tasca',
  styleUrl: './nova-tasca.component.scss',
  templateUrl: './nova-tasca.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NovaTasca {
  @Input({ required: true }) categories: CategoriaTasca[] = [];
  @Output() creada = new EventEmitter<Tasca>();

  private readonly servei = inject(TasquesService);
  private readonly fb = inject(FormBuilder);

  readonly estats = ESTATS_TASCA;
  readonly enviant = signal(false);
  readonly missatgeOk = signal<string | null>(null);
  readonly missatgeError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    titol: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    descripcio: [''],
    categoria: ['' as CategoriaTasca | '', Validators.required],
    dataLimit: ['', Validators.required],
    horesEstimades: [1, [Validators.required, Validators.min(0.5), Validators.max(100)]],
    estat: [this.estats[0]],
    prioritaria: [false],
  });

  // Només ensenyo l'error d'un camp si l'usuari ja l'ha tocat.
  mostrarError(camp: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[camp];
    return control.invalid && (control.dirty || control.touched);
  }

  enviar(): void {
    if (this.form.invalid || this.enviant()) {
      this.form.markAllAsTouched();
      return;
    }

    const valors = this.form.getRawValue();
    this.enviant.set(true);
    this.missatgeOk.set(null);
    this.missatgeError.set(null);

    this.servei
      .crear({
        titol: valors.titol,
        descripcio: valors.descripcio,
        categoria: valors.categoria as CategoriaTasca,
        dataLimit: dataSegura(valors.dataLimit),
        horesEstimades: valors.horesEstimades,
        estat: valors.estat,
        prioritaria: valors.prioritaria,
      })
      .subscribe({
        next: (tasca) => {
          this.enviant.set(false);
          this.missatgeOk.set(`S'ha creat la tasca "${tasca.titol}" (id ${tasca.id}).`);
          this.form.reset();
          this.creada.emit(tasca);
        },
        error: () => {
          this.enviant.set(false);
          this.missatgeError.set("No s'ha pogut desar la tasca. Comprova que l'API està en marxa i torna-ho a provar.");
        },
      });
  }
}
