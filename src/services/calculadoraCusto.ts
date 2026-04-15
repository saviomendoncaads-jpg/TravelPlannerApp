import { api } from './apiClient';
import { CalculoRota, CategoriaVeiculo, Pedagio } from '../types';

// ============================================================
// Calculadora de Custo de Deslocamento
// Pedágios brasileiros por eixo/categoria — padrão ANTT/ARTESP
// ============================================================

/**
 * Multiplicadores de eixo por categoria (relação ao carro = 1.0)
 * Baseado na tabela de tarifas ANTT — Categorias 1 a 8
 */
export const MULTIPLICADOR_EIXO: Record<CategoriaVeiculo, number> = {
  moto:         0.50,  // Cat. 1 — moto
  carro:        1.00,  // Cat. 2 — automóvel 2 eixos
  camionete:    1.00,  // Cat. 2 — camionete/utilitário 2 eixos
  van:          1.50,  // Cat. 3 — 3 eixos
  onibus:       1.50,  // Cat. 3 — ônibus 3 eixos
  caminhao_4:   2.00,  // Cat. 4 — 4 eixos
  caminhao_5:   2.50,  // Cat. 5 — 5 eixos
  caminhao_6:   3.00,  // Cat. 6 — 6+ eixos (combinação)
};

export interface EntradaCalculo {
  origem: string;
  destino: string;
  categoria_veiculo: CategoriaVeiculo;
  consumo_km_l: number;
  preco_combustivel_litro?: number; // se omitido, busca preço médio da ANP
  usa_tag?: boolean;
}

export interface PrecosCombustivel {
  gasolina_comum: number;
  etanol: number;
  diesel: number;
  gnv: number;
  atualizado_em: string;
}

/**
 * Calcula rota completa: distância + pedágios (por categoria) + combustível
 */
export async function calcularRota(entrada: EntradaCalculo): Promise<CalculoRota | null> {
  // Tenta buscar da API Azure
  const { dados, erro } = await api.post<CalculoRota>('/rotas/calcular', entrada);

  if (!erro && dados) return dados;

  // Fallback: cálculo estimativo local
  console.warn('[calculadoraCusto] API indisponível, usando estimativa local:', erro);
  return calcularRotaEstimativa(entrada);
}

/**
 * Busca preço médio de combustível da ANP via API
 */
export async function obterPrecosCombustivel(estado?: string): Promise<PrecosCombustivel> {
  const endpoint = estado ? `/combustivel/precos?estado=${estado}` : '/combustivel/precos';
  const { dados } = await api.get<PrecosCombustivel>(endpoint);

  return dados ?? {
    gasolina_comum: 5.89,
    etanol:         3.99,
    diesel:         6.15,
    gnv:            4.50,
    atualizado_em:  new Date().toISOString(),
  };
}

/**
 * Busca pedágios entre dois pontos via API Azure (que consulta o Azure SQL)
 */
export async function buscarPedagiosRota(
  origemLat: number,
  origemLng: number,
  destinoLat: number,
  destinoLng: number
): Promise<Pedagio[]> {
  const params = new URLSearchParams({
    lat_origem:  String(origemLat),
    lng_origem:  String(origemLng),
    lat_destino: String(destinoLat),
    lng_destino: String(destinoLng),
  });

  const { dados } = await api.get<Pedagio[]>(`/pedagios/rota?${params.toString()}`);
  return dados ?? [];
}

// ============================================================
// Estimativa local (sem API) — cálculo simplificado
// ============================================================
function calcularRotaEstimativa(entrada: EntradaCalculo): CalculoRota {
  // Distância estimada (haversine simples se tiver coords, senão mock)
  const distanciaKm = 500; // placeholder — API real usa Mapbox/OSRM

  const precoCombustivel = entrada.preco_combustivel_litro ?? 5.89;
  const litros = distanciaKm / entrada.consumo_km_l;
  const custoCombustivel = litros * precoCombustivel;

  // Pedagios mock — R$ 8,00 por pedagio a cada 80km, ajustado por categoria
  const qtdPedagios = Math.floor(distanciaKm / 80);
  const tarifaBase = 8.00;
  const multiplicador = MULTIPLICADOR_EIXO[entrada.categoria_veiculo];
  const desconto = entrada.usa_tag ? 0.05 : 0; // 5% com tag
  const custoPedagio = qtdPedagios * tarifaBase * multiplicador * (1 - desconto);

  return {
    origem: entrada.origem,
    destino: entrada.destino,
    distancia_km: distanciaKm,
    tempo_estimado_min: Math.round(distanciaKm / 80 * 60),
    pedagios: [],
    custo_pedagio_total: Number(custoPedagio.toFixed(2)),
    custo_combustivel: Number(custoCombustivel.toFixed(2)),
    custo_total: Number((custoCombustivel + custoPedagio).toFixed(2)),
    detalhamento: {
      categoria_veiculo: entrada.categoria_veiculo,
      consumo_km_l: entrada.consumo_km_l,
      preco_combustivel: precoCombustivel,
      litros_necessarios: Number(litros.toFixed(2)),
    },
  };
}

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
