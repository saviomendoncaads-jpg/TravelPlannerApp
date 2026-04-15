// ============================================================
// Atrativos Públicos — Dados do Ministério do Turismo (MTUR)
//
// Fonte: Inventário Nacional de Atrativos Turísticos
// Portal: https://dados.gov.br/dados/conjuntos-dados/inventario-nacional-de-atrativos-turisticos
//
// Como obter o RESOURCE_ID:
//   1. Acesse a URL acima
//   2. Clique em "Explorar" na linha do arquivo CSV
//   3. Copie o ID hexadecimal da URL (ex: e84ec5c5-...)
//   4. Cole em RESOURCE_ID abaixo
//
// Fluxo: CKAN API → parse → sanitização → Unsplash (imagens) → SQLite cache
// Fallback: dados locais de atracoes.ts quando a API estiver indisponível
// ============================================================

import { Atracao, CategoriaAtracao, getAtracoes } from '../data/atracoes';
import { getCache, setCache, TTL_24H, TTL_7D } from './cacheService';
import { buscarImagemUnsplash } from './unsplashService';
import {
  titularizar,
  sanitizarDescricao,
  coalesceString,
  parseFloat_BR,
  mapearCategoria,
} from '../utils/sanitizarTexto';

// ── Configuração ──────────────────────────────────────────────

/**
 * Resource ID do dataset "Inventário Nacional de Atrativos Turísticos"
 * em dados.gov.br. Substitua pelo ID real obtido no portal.
 * Deixe vazio ('') para usar apenas dados locais.
 */
const RESOURCE_ID = process.env.EXPO_PUBLIC_MTUR_RESOURCE_ID ?? '';

const CKAN_BASE = 'https://dados.gov.br/api/3/action/datastore_search';
const LIMITE_POR_UF = 30; // máximo de atrativos por estado (preserva quota)

// ── Mapeamento destino.id → sigla UF ─────────────────────────

const UF_POR_DESTINO: Record<string, string> = {
  florianopolis:      'SC',
  bonito:             'MS',
  jericoacoara:       'CE',
  gramado:            'RS',
  chapada_diamantina: 'BA',
  ouro_preto:         'MG',
};

// Regiões brasileiras agrupadas por UF
const UFS_POR_REGIAO: Record<string, string[]> = {
  norte:        ['AC', 'AM', 'AP', 'PA', 'RO', 'RR', 'TO'],
  nordeste:     ['AL', 'BA', 'CE', 'MA', 'PB', 'PE', 'PI', 'RN', 'SE'],
  centro_oeste: ['DF', 'GO', 'MS', 'MT'],
  sudeste:      ['ES', 'MG', 'RJ', 'SP'],
  sul:          ['PR', 'RS', 'SC'],
};

// ── Tipos do CKAN ─────────────────────────────────────────────

/** Estrutura genérica de um registro do CKAN (campos variáveis por dataset). */
type RegistroCKAN = Record<string, unknown>;

interface RespostaCKAN {
  success: boolean;
  result: {
    records: RegistroCKAN[];
    total: number;
  };
}

// ── Parse / Normalização ──────────────────────────────────────

/**
 * Converte um registro bruto do CKAN em Atracao.
 * Tenta vários nomes de campo comuns nos datasets MTUR.
 */
function registroParaAtracao(rec: RegistroCKAN, uf: string): Atracao | null {
  // Nome — tenta diferentes colunas
  const nomeRaw =
    coalesceString(rec['NO_NOME']) ||
    coalesceString(rec['NOME']) ||
    coalesceString(rec['DS_NOME']) ||
    coalesceString(rec['NM_ATRATIVO']);

  if (!nomeRaw) return null;

  // Lat/Lng
  const lat = parseFloat_BR(rec['VL_LATITUDE'] ?? rec['LATITUDE'] ?? rec['LAT']);
  const lng = parseFloat_BR(rec['VL_LONGITUDE'] ?? rec['LONGITUDE'] ?? rec['LNG']);

  if (!lat || !lng) return null;

  // Categoria
  const tipoRaw =
    coalesceString(rec['DS_TIPO']) ||
    coalesceString(rec['NO_TIPO']) ||
    coalesceString(rec['TP_ATRATIVO']) ||
    'Cultura';

  const categoria: CategoriaAtracao = mapearCategoria(tipoRaw);

  // Descrição
  const descricaoRaw =
    coalesceString(rec['DS_DESCRICAO']) ||
    coalesceString(rec['DESCRICAO']) ||
    coalesceString(rec['DS_COMPLEMENTO']) ||
    '';

  const municipio = titularizar(
    coalesceString(rec['NO_MUNICIPIO'] ?? rec['MUNICIPIO'] ?? rec['NM_MUNICIPIO'] ?? '')
  );

  const descricao = descricaoRaw
    ? sanitizarDescricao(descricaoRaw)
    : `Ponto turístico em ${municipio}, ${uf}.`;

  // ID único
  const id = `pub_${uf}_${nomeRaw.toLowerCase().replace(/\s+/g, '_').slice(0, 30)}`;

  return {
    id,
    nome:      titularizar(nomeRaw),
    descricao,
    categoria,
    imagemUrl: '', // será preenchido pelo Unsplash
    latitude:  lat,
    longitude: lng,
  };
}

// ── Busca na API CKAN ─────────────────────────────────────────

async function buscarNoCKAN(uf: string): Promise<Atracao[]> {
  if (!RESOURCE_ID) return [];

  const params = new URLSearchParams({
    resource_id: RESOURCE_ID,
    limit:       String(LIMITE_POR_UF),
    filters:     JSON.stringify({ SG_UF: uf }),
  });

  const url = `${CKAN_BASE}?${params.toString()}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    const resp = await fetch(url, {
      headers: { 'Accept': 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!resp.ok) return [];

    const json: RespostaCKAN = await resp.json();
    if (!json.success || !json.result?.records?.length) return [];

    const atrativos: Atracao[] = [];
    for (const rec of json.result.records) {
      const atrativo = registroParaAtracao(rec, uf);
      if (atrativo) atrativos.push(atrativo);
    }

    return atrativos;
  } catch {
    return [];
  }
}

// ── Enriquecimento com imagens ────────────────────────────────

/**
 * Preenche o campo `imagemUrl` de cada atrativo via Unsplash.
 * Prioriza o cache para não consumir a cota da API.
 */
async function enriquecerComImagens(
  atrativos: Atracao[],
  uf: string
): Promise<Atracao[]> {
  const CONCORRENCIA = 3;
  const resultado: Atracao[] = [...atrativos];

  for (let i = 0; i < resultado.length; i += CONCORRENCIA) {
    const grupo = resultado.slice(i, i + CONCORRENCIA);
    await Promise.all(
      grupo.map(async (a, idx) => {
        if (!a.imagemUrl) {
          resultado[i + idx] = {
            ...a,
            imagemUrl: await buscarImagemUnsplash(a.nome, uf),
          };
        }
      })
    );
  }

  return resultado;
}

// ── Funções públicas ──────────────────────────────────────────

/**
 * Busca atrativos para um destino específico do app.
 * Ordem de prioridade:
 *   1. Cache SQLite (24 h)
 *   2. API dados.gov.br CKAN (com imagens Unsplash)
 *   3. Dados locais de atracoes.ts (sempre disponível)
 */
export async function buscarAtrativosParaDestino(
  destinoId: string
): Promise<Atracao[]> {
  const uf = UF_POR_DESTINO[destinoId];
  const chaveCache = `atrativos:destino:${destinoId}`;

  // 1. Cache
  const cached = await getCache<Atracao[]>(chaveCache);
  if (cached?.length) return cached;

  // 2. Dados públicos (CKAN) quando UF conhecida
  if (uf) {
    const publicos = await buscarNoCKAN(uf);
    if (publicos.length > 0) {
      const comImagens = await enriquecerComImagens(publicos, uf);
      await setCache(chaveCache, comImagens, TTL_24H);
      return comImagens;
    }
  }

  // 3. Fallback: dados locais já com imagens reais
  const locais = getAtracoes(destinoId);
  return locais;
}

/**
 * Busca atrativos para qualquer estado (UF).
 * Útil para exploração de novos destinos fora do conjunto mockado.
 */
export async function buscarAtrativosPorUF(uf: string): Promise<Atracao[]> {
  const chaveCache = `atrativos:uf:${uf}`;

  const cached = await getCache<Atracao[]>(chaveCache);
  if (cached?.length) return cached;

  const publicos = await buscarNoCKAN(uf);
  if (!publicos.length) return [];

  const comImagens = await enriquecerComImagens(publicos, uf);
  await setCache(chaveCache, comImagens, TTL_24H);
  return comImagens;
}

/**
 * Busca atrativos de toda uma região geográfica (ex: 'nordeste').
 * Retorna até LIMITE_POR_UF atrativos por estado da região.
 */
export async function buscarAtrativosPorRegiao(
  regiao: keyof typeof UFS_POR_REGIAO
): Promise<Atracao[]> {
  const chaveCache = `atrativos:regiao:${regiao}`;

  const cached = await getCache<Atracao[]>(chaveCache);
  if (cached?.length) return cached;

  const ufs = UFS_POR_REGIAO[regiao] ?? [];

  // Busca todos os estados da região em paralelo
  const resultados = await Promise.all(ufs.map(uf => buscarNoCKAN(uf)));
  const todos = resultados.flat();

  if (!todos.length) return [];

  // Enriquece com imagens (mesclando UFs)
  const comImagens = await enriquecerComImagens(todos, ufs[0]);
  await setCache(chaveCache, comImagens, TTL_7D);
  return comImagens;
}

/**
 * Pré-aquece o cache para os 6 destinos do app.
 * Chame isso em background durante a inicialização.
 */
export async function preAquecer(): Promise<void> {
  const destinos = Object.keys(UF_POR_DESTINO);
  for (const id of destinos) {
    // Não força recarregamento se já estiver em cache
    buscarAtrativosParaDestino(id).catch(() => {});
  }
}
