// Model intern: és el que fan servir els components.
// Les dades de l'API passen sempre per l'adaptador abans d'arribar aquí.
export type CategoriaTasca = 'Estudi' | 'Pràctica' | 'Lliurament' | 'Personal' | 'Reunió' | 'Altres';

export const CATEGORIES_TASCA: CategoriaTasca[] = ['Estudi', 'Pràctica', 'Lliurament', 'Personal', 'Reunió'];

export type EstatTasca = 'Pendent' | 'En curs' | 'Fet';

export const ESTATS_TASCA: EstatTasca[] = ['Pendent', 'En curs', 'Fet'];

export interface Tasca {
  id: string;
  titol: string;
  descripcio: string;
  categoria: CategoriaTasca;
  dataLimit: Date | null;
  estat: EstatTasca;
  horesEstimades: number;
  prioritaria: boolean;
}

export interface FiltresTasca {
  text: string;
  categoria: CategoriaTasca | '';
}
