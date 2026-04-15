import { api } from './apiClient';
import { Destino, DadoSazonal, FiltrosBusca, PerfilViajante, PontoLogistica } from '../types';
import destinosRaw    from '../data/destinos.json';
import dadosSazonais  from '../data/dados_sazonais.json';

// ============================================================
// Serviço de Destinos — consome Azure Functions
// Fallback: dados locais (destinos.json + dados_sazonais.json)
// ============================================================

export interface ResultadoBusca {
  destino: Destino;
  sazonal: DadoSazonal;
  score_ajustado: number;
  motivo_recomendacao: string;
}

/**
 * Busca destinos com base nos filtros: mês + orçamento + perfil.
 * Endpoint público — sem necessidade de token (Zero Friction).
 */
export async function buscarDestinos(
  filtros: FiltrosBusca
): Promise<ResultadoBusca[]> {
  const params = new URLSearchParams({
    mes:       String(filtros.mes),
    orcamento: String(filtros.orcamento_total),
    perfil:    filtros.perfil,
    ...(filtros.regiao            && { regiao:  filtros.regiao }),
    ...(filtros.max_distancia_km  && { max_km:  String(filtros.max_distancia_km) }),
    ...(filtros.cidade_origem     && { origem:  filtros.cidade_origem }),
  });

  const { dados, erro } = await api.get<ResultadoBusca[]>(
    `/destinos/buscar?${params.toString()}`
  );

  if (erro || !dados) {
    console.warn('[destinosService] API indisponível — usando dados locais:', erro);
    return buscarDestinosMock(filtros);
  }

  return dados;
}

export async function obterDestino(id: string): Promise<Destino | null> {
  const { dados } = await api.get<Destino>(`/destinos/${id}`);
  return dados;
}

export async function obterPontosLogistica(
  destinoId: string,
  tipos?: string[]
): Promise<PontoLogistica[]> {
  const params = tipos ? `?tipos=${tipos.join(',')}` : '';
  const { dados } = await api.get<PontoLogistica[]>(
    `/destinos/${destinoId}/logistica${params}`
  );
  return dados ?? [];
}

// ============================================================
// MOCK — lê destinos.json + dados_sazonais.json locais
// ============================================================

type SazonalRaw = {
  clima: string;
  temp_min: number;
  temp_max: number;
  chuva_mm: number;
  icone: string;
  temporada: string;
  indice: number;
  hotel: number;
  refeicao: number;
  score: number;
  perfis: string[];
  eventos: { nome: string; tipo: string; impacto: string }[];
};

type SazonaisPorDestino = Record<string, Record<string, SazonalRaw>>;

const SAZONAIS = dadosSazonais as SazonaisPorDestino;
const DESTINOS = destinosRaw  as Destino[];

/** Gera o motivo de recomendação com base nos dados sazonais e perfil. */
function gerarMotivo(
  nomeDestino: string,
  s: SazonalRaw,
  perfil: PerfilViajante
): string {
  const evento = s.eventos[0];
  const eventoStr = evento ? ` — atenção ao ${evento.nome}` : '';

  if (s.score >= 90) {
    const motivos: Record<PerfilViajante, string> = {
      familia:  'infraestrutura completa para famílias',
      casal:    'clima e experiências ideais para casais',
      solo:     'liberdade e custo acessível para viagem solo',
      amigos:   'atividades em grupo e agito garantido',
    };
    return `Melhor época do ano: ${s.clima.toLowerCase()}. Ótimo para ${motivos[perfil]}${eventoStr}.`;
  }

  if (s.score >= 75) {
    return `Boa época: ${s.clima.toLowerCase()}, ${s.temp_min}–${s.temp_max}°C${eventoStr}.`;
  }

  if (s.score >= 60) {
    return `Época razoável: ${s.clima.toLowerCase()}. Considere alternativas no mesmo mês${eventoStr}.`;
  }

  return `Fora da temporada ideal para ${nomeDestino}: ${s.clima.toLowerCase()}${eventoStr}.`;
}

/** Calcula custo estimado de 5 diárias + 3 refeições/dia. */
function calcularCusto(s: SazonalRaw): number {
  return s.hotel * 5 + s.refeicao * 3 * 5;
}

/** Score ajustado: penaliza levemente se o perfil não é recomendado. */
function calcularScoreAjustado(s: SazonalRaw, perfil: PerfilViajante): number {
  const perfilCompativel = s.perfis.includes(perfil);
  return perfilCompativel ? s.score : Math.round(s.score * 0.75);
}

function buscarDestinosMock(filtros: FiltrosBusca): ResultadoBusca[] {
  const mesKey = String(filtros.mes);
  const resultados: ResultadoBusca[] = [];

  for (const destino of DESTINOS) {
    // Filtra por região (se selecionada)
    if (filtros.regiao && destino.regiao !== filtros.regiao) continue;

    const sazonalPorMes = SAZONAIS[destino.id];
    if (!sazonalPorMes) continue;

    const raw = sazonalPorMes[mesKey];
    if (!raw) continue;

    // Filtra pelo orçamento
    const custo = calcularCusto(raw);
    if (custo > filtros.orcamento_total) continue;

    const scoreAjustado = calcularScoreAjustado(raw, filtros.perfil);

    // Monta o objeto DadoSazonal conforme o tipo oficial
    const sazonal: DadoSazonal = {
      destino_id: destino.id,
      mes: filtros.mes,
      clima: {
        descricao:       raw.clima,
        temperatura_min: raw.temp_min,
        temperatura_max: raw.temp_max,
        precipitacao_mm: raw.chuva_mm,
        icone:           raw.icone,
      },
      preco: {
        temporada:          raw.temporada as DadoSazonal['preco']['temporada'],
        indice:             raw.indice,
        diaria_media_hotel: raw.hotel,
        refeicao_media:     raw.refeicao,
      },
      eventos: raw.eventos.map(e => ({
        nome:          e.nome,
        data_inicio:   '',
        data_fim:      '',
        tipo:          e.tipo as DadoSazonal['eventos'][number]['tipo'],
        impacto_preco: e.impacto as DadoSazonal['eventos'][number]['impacto_preco'],
      })),
      recomendado_perfis: raw.perfis as PerfilViajante[],
      score_geral:        raw.score,
    };

    resultados.push({
      destino,
      sazonal,
      score_ajustado:       scoreAjustado,
      motivo_recomendacao:  gerarMotivo(destino.nome, raw, filtros.perfil),
    });
  }

  // Ordena por: perfil compatível primeiro, depois score decrescente
  return resultados.sort((a, b) => {
    const aCompat = a.sazonal.recomendado_perfis.includes(filtros.perfil) ? 1 : 0;
    const bCompat = b.sazonal.recomendado_perfis.includes(filtros.perfil) ? 1 : 0;
    if (bCompat !== aCompat) return bCompat - aCompat;
    return b.score_ajustado - a.score_ajustado;
  });
}
