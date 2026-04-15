// ============================================================
// Sanitização de strings — dados públicos costumam chegar
// em CAIXA ALTA com erros de encoding.
// ============================================================

import { CategoriaAtracao } from '../data/atracoes';

/** Artigos e preposições portuguesas que NÃO são capitalizadas
 *  a menos que sejam a primeira palavra. */
const MINUSCULAS = new Set([
  'a', 'ao', 'aos', 'à', 'às',
  'da', 'das', 'de', 'do', 'dos',
  'e', 'em', 'na', 'nas', 'no', 'nos',
  'o', 'os', 'ou', 'para', 'pela', 'pelas', 'pelo', 'pelos',
  'por', 'que', 'se', 'um', 'uma', 'uns', 'umas',
]);

/**
 * Converte "PRAIA DE BOA VIAGEM" → "Praia de Boa Viagem"
 * Também lida com hifens: "CHAPADA-DIAMANTINA" → "Chapada-Diamantina"
 */
export function titularizar(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((palavra, indice) => {
      // Primeira palavra sempre capitalizada
      if (indice === 0) return capitalizarPalavra(palavra);
      // Preposições/artigos ficam minúsculos
      if (MINUSCULAS.has(palavra)) return palavra;
      return capitalizarPalavra(palavra);
    })
    .join(' ');
}

/** Capitaliza a primeira letra, mantendo hífen: "boa-viagem" → "Boa-Viagem" */
function capitalizarPalavra(palavra: string): string {
  return palavra
    .split('-')
    .map(parte => parte.charAt(0).toUpperCase() + parte.slice(1))
    .join('-');
}

/**
 * Remove múltiplos espaços, pontos finais desnecessários e
 * corrige encoding básico de strings sujas de CSV.
 */
export function sanitizarDescricao(str: string): string {
  if (!str) return '';
  return str
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\.{2,}/g, '.')
    .replace(/,{2,}/g, ',')
    // Remove aspas dobradas do CSV
    .replace(/^"+|"+$/g, '');
}

/** Converte null / undefined / 'N/A' / '' em string vazia */
export function coalesceString(val: unknown): string {
  if (!val || val === 'N/A' || val === 'NULL' || val === '-') return '';
  return String(val).trim();
}

/** Converte string de número (pt-BR ou en-US) em float */
export function parseFloat_BR(val: unknown): number | null {
  if (!val) return null;
  const limpo = String(val).replace(',', '.').trim();
  const num = parseFloat(limpo);
  return isNaN(num) ? null : num;
}

// ── Mapeamento de tipos MTUR → CategoriaAtracao ──────────────
// Categorias conhecidas do Inventário Nacional de Atrativos:
// PRAIA, CACHOEIRA, PARQUE NATURAL, GRUTAS/CAVERNAS,
// MUSEU, PATRIMÔNIO HISTÓRICO, GASTRONOMIA, PARQUE TEMÁTICO, etc.
const MAPA_CATEGORIA: Record<string, CategoriaAtracao> = {
  // Natureza
  praia:             'Natureza',
  cachoeira:         'Natureza',
  lago:              'Natureza',
  lagoa:             'Natureza',
  'parque natural':  'Natureza',
  'reserva ambiental': 'Natureza',
  grutas:            'Natureza',
  cavernas:          'Natureza',
  montanha:          'Natureza',
  trilha:            'Natureza',
  'área de proteção': 'Natureza',

  // Histórico
  museu:             'Histórico',
  'patrimônio histórico': 'Histórico',
  'sítio arqueológico':   'Histórico',
  fortaleza:         'Histórico',
  castelo:           'Histórico',
  ruínas:            'Histórico',
  'centro histórico':'Histórico',
  catedral:          'Histórico',
  igreja:            'Histórico',

  // Aventura
  'parque de aventura': 'Aventura',
  tirolesa:          'Aventura',
  rapel:             'Aventura',
  kitesurf:          'Aventura',
  surf:              'Aventura',
  mergulho:          'Aventura',
  dunas:             'Aventura',

  // Gastronomia
  restaurante:       'Gastronomia',
  gastronomia:       'Gastronomia',
  feira:             'Gastronomia',
  mercado:           'Gastronomia',
  cervejaria:        'Gastronomia',

  // Cultura
  'centro cultural': 'Cultura',
  teatro:            'Cultura',
  galeria:           'Cultura',
  festival:          'Cultura',
  artesanato:        'Cultura',
  'parque temático': 'Cultura',

  // Lazer
  parque:            'Lazer',
  balneário:         'Lazer',
  resort:            'Lazer',
  shopping:          'Lazer',
};

/**
 * Mapeia o campo DS_TIPO / NO_TIPO do CSV MTUR para CategoriaAtracao.
 * Fallback: 'Cultura'
 */
export function mapearCategoria(tipoRaw: string): CategoriaAtracao {
  const tipo = tipoRaw.toLowerCase().trim();

  // Busca exata
  if (MAPA_CATEGORIA[tipo]) return MAPA_CATEGORIA[tipo];

  // Busca parcial (contém)
  for (const [chave, categoria] of Object.entries(MAPA_CATEGORIA)) {
    if (tipo.includes(chave)) return categoria;
  }

  return 'Cultura';
}
