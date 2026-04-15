// ============================================================
// Unsplash Service — busca imagens reais para atrativos
// Plano gratuito (Demo): 50 req/hora sem autenticação de usuário
// Configure EXPO_PUBLIC_UNSPLASH_ACCESS_KEY no .env
//
// Docs: https://unsplash.com/developers
// Endpoint: GET /photos/random?query={q}&orientation=landscape
// ============================================================

import { getCache, setCache, TTL_7D } from './cacheService';

const UNSPLASH_KEY = process.env.EXPO_PUBLIC_UNSPLASH_ACCESS_KEY ?? '';
const BASE_URL     = 'https://api.unsplash.com/photos/random';

// Imagem picsum usada como fallback quando não há chave ou rate-limit
const fallbackUrl = (semente: string) =>
  `https://picsum.photos/seed/${encodeURIComponent(semente)}/800/500`;

// ── Tipos ─────────────────────────────────────────────────────

interface UnsplashPhoto {
  urls: {
    regular: string; // ~1080px largura — ideal para cards
    small:   string; // ~400px largura
  };
  alt_description: string | null;
  user: { name: string };
}

// ── Função principal ──────────────────────────────────────────

/**
 * Busca uma imagem para o atrativo via Unsplash.
 * Cacheia por 7 dias para não consumir a cota.
 *
 * @param nomeAtrativo  Nome do ponto turístico (ex: "Lagoa da Conceição")
 * @param uf            Sigla do estado para refinar a busca (ex: "SC")
 * @returns             URL da imagem (~800px)
 */
export async function buscarImagemUnsplash(
  nomeAtrativo: string,
  uf?: string
): Promise<string> {
  const chaveCache = `unsplash:${nomeAtrativo.toLowerCase()}:${uf ?? ''}`;

  // 1. Verificar cache
  const cached = await getCache<string>(chaveCache);
  if (cached) return cached;

  // 2. Sem chave configurada → fallback imediato
  if (!UNSPLASH_KEY) {
    return fallbackUrl(nomeAtrativo);
  }

  // 3. Montar query: nome + "Brasil" + UF para resultados relevantes
  const termos = [nomeAtrativo, 'Brasil'];
  if (uf) termos.push(uf);
  const query = encodeURIComponent(termos.join(' '));

  const url = `${BASE_URL}?query=${query}&orientation=landscape&client_id=${UNSPLASH_KEY}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6_000);

    const resp = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (resp.status === 403 || resp.status === 401) {
      console.warn('[unsplashService] Chave inválida ou rate-limit atingido.');
      return fallbackUrl(nomeAtrativo);
    }

    if (!resp.ok) {
      return fallbackUrl(nomeAtrativo);
    }

    const foto: UnsplashPhoto = await resp.json();
    const imagemUrl = foto.urls.regular;

    // 4. Cachear por 7 dias
    await setCache(chaveCache, imagemUrl, TTL_7D);

    return imagemUrl;
  } catch {
    return fallbackUrl(nomeAtrativo);
  }
}

/**
 * Busca imagens para uma lista de atrativos em paralelo (com limite de
 * concorrência para não estourar o rate limit de 50 req/hora).
 */
export async function buscarImagensEmLote(
  atrativos: Array<{ nome: string; uf?: string }>,
  concorrencia = 5
): Promise<Record<string, string>> {
  const resultado: Record<string, string> = {};

  // Processa em grupos para respeitar o rate limit
  for (let i = 0; i < atrativos.length; i += concorrencia) {
    const grupo = atrativos.slice(i, i + concorrencia);
    const promessas = grupo.map(a =>
      buscarImagemUnsplash(a.nome, a.uf).then(url => ({ nome: a.nome, url }))
    );
    const respostas = await Promise.all(promessas);
    respostas.forEach(({ nome, url }) => { resultado[nome] = url; });
  }

  return resultado;
}
