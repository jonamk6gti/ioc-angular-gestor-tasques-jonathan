import { TascaApi, TascaApiNova } from '../models/tasca-api.model';
import { CategoriaTasca, EstatTasca, Tasca } from '../models/tasca.model';

const SENSE_TITOL = 'Tasca sense títol';
const SENSE_DESCRIPCIO = 'Sense descripció';

// Les claus van en minúscules i sense accents, perquè l'API no és gens constant.
const CATEGORIES: Record<string, CategoriaTasca> = {
  estudi: 'Estudi',
  practica: 'Pràctica',
  lliurament: 'Lliurament',
  personal: 'Personal',
  reunio: 'Reunió',
};

const ESTATS: Record<string, EstatTasca> = {
  pendent: 'Pendent',
  'en curs': 'En curs',
  fet: 'Fet',
};

// "  PRÀCTICA " -> "practica"
function clau(text: string | undefined | null): string {
  return (text ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

// Treu espais i, si queda buit, posa el text per defecte.
function textNet(text: string | undefined | null, perDefecte: string): string {
  const net = (text ?? '').trim();
  return net.length > 0 ? net : perDefecte;
}

// Accepta 3, "3", "1.5" i "1,5". Si no és un número vàlid ("dues"), torna 0.
function numeroSegur(valor: number | string | undefined | null): number {
  if (typeof valor === 'number') {
    return Number.isFinite(valor) && valor >= 0 ? valor : 0;
  }
  const numero = Number((valor ?? '').trim().replace(',', '.'));
  return Number.isFinite(numero) && numero >= 0 ? numero : 0;
}

// L'API dona "2026-11-05". Ho passo a Date (hora local) o null si no és vàlida.
export function dataSegura(valor: string | undefined | null): Date | null {
  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})/.exec((valor ?? '').trim());
  if (!coincidencia) {
    return null;
  }
  const [, any, mes, dia] = coincidencia;
  const data = new Date(Number(any), Number(mes) - 1, Number(dia));
  return isNaN(data.getTime()) ? null : data;
}

export function adaptarTasca(api: TascaApi): Tasca {
  return {
    id: String(api.id),
    titol: textNet(api.title, SENSE_TITOL),
    descripcio: textNet(api.description, SENSE_DESCRIPCIO),
    categoria: CATEGORIES[clau(api.category)] ?? 'Altres',
    dataLimit: dataSegura(api.due_date),
    estat: ESTATS[clau(api.status)] ?? 'Pendent',
    horesEstimades: numeroSegur(api.estimated_hours),
    prioritaria: api.priority ?? false,
  };
}

export function adaptarTasques(llista: TascaApi[] | null | undefined): Tasca[] {
  return (llista ?? []).map(adaptarTasca);
}

// El camí invers, per al POST: del model intern al format que espera l'API.
export function tascaPerApi(tasca: Omit<Tasca, 'id'>): TascaApiNova {
  return {
    title: tasca.titol.trim(),
    description: tasca.descripcio.trim(),
    category: tasca.categoria,
    due_date: tasca.dataLimit ? formatData(tasca.dataLimit) : '',
    estimated_hours: tasca.horesEstimades,
    priority: tasca.prioritaria,
    status: tasca.estat,
  };
}

function formatData(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}
