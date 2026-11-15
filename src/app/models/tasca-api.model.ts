// Així és com arriben les tasques des de json-server (api/db.json).
// No me'n puc refiar gaire: hi ha números que venen com a text,
// categories escrites de mil maneres i camps que de vegades no hi són.
export interface TascaApi {
  id: string;
  title: string;
  description?: string;
  category: string;
  due_date: string;
  estimated_hours: number | string;
  priority?: boolean;
  status?: string;
}

// El que envio a l'API quan creo una tasca nova (POST). L'id el posa json-server.
export type TascaApiNova = Omit<TascaApi, 'id'>;
