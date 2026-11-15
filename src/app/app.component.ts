import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CATEGORIES_TASCA, FiltresTasca, Tasca } from './models/tasca.model';
import { TasquesService } from './services/tasques.service';
import { FiltresTasques } from './components/filtres-tasques/filtres-tasques.component';
import { TascaLlista } from './components/tasca-llista/tasca-llista.component';
import { TascaDetall } from './components/tasca-detall/tasca-detall.component';
import { NovaTasca } from './components/nova-tasca/nova-tasca.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, FiltresTasques, TascaLlista, TascaDetall, NovaTasca],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class App implements OnInit {
  // El component ja no sap res d'URLs ni d'HTTP: tot ho fa el servei.
  readonly servei = inject(TasquesService);

  appName = 'Gestor de Tasques IOC';
  categories = CATEGORIES_TASCA;

  private readonly idSeleccionat = signal<string | null>(null);

  // Si la tasca seleccionada desapareix de la llista (per un filtre), el detall es buida sol.
  readonly tascaSeleccionada = computed(
    () => this.servei.tasques().find((tasca) => tasca.id === this.idSeleccionat()) ?? null,
  );

  ngOnInit(): void {
    this.servei.cercar({ text: '', categoria: '' });
  }

  aplicarFiltres(filtres: FiltresTasca): void {
    this.servei.cercar(filtres);
  }

  restablirFiltres(): void {
    this.servei.cercar({ text: '', categoria: '' });
  }

  seleccionarTasca(tasca: Tasca): void {
    this.idSeleccionat.set(tasca.id);
  }
}
