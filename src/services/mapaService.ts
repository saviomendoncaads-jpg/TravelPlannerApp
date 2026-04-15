import { api } from './apiClient';
import { ZonaRisco, PontoLogistica, NivelRisco } from '../types';

// ============================================================
// Serviço de Mapa — Camada de Risco + POIs Logística
// ============================================================

export interface BoundsRegiao {
  latMin: number;
  latMax: number;
  lngMin: number;
  lngMax: number;
}

/**
 * Busca zonas de risco dentro de um bounding box — endpoint público
 */
export async function buscarZonasRisco(
  bounds: BoundsRegiao,
  nivelMinimo: NivelRisco = 'medio'
): Promise<ZonaRisco[]> {
  const params = new URLSearchParams({
    lat_min:  String(bounds.latMin),
    lat_max:  String(bounds.latMax),
    lng_min:  String(bounds.lngMin),
    lng_max:  String(bounds.lngMax),
    nivel:    nivelMinimo,
  });

  const { dados, erro } = await api.get<ZonaRisco[]>(`/mapa/zonas-risco?${params.toString()}`);

  if (erro || !dados) return zonasRiscoMock();
  return dados;
}

/**
 * Busca POIs de logística próximos a uma coordenada
 */
export async function buscarPOIsLogistica(
  latitude: number,
  longitude: number,
  raioKm: number = 5,
  tipos?: Array<PontoLogistica['tipo']>
): Promise<PontoLogistica[]> {
  const params = new URLSearchParams({
    lat:   String(latitude),
    lng:   String(longitude),
    raio:  String(raioKm),
    ...(tipos && { tipos: tipos.join(',') }),
  });

  const { dados } = await api.get<PontoLogistica[]>(`/mapa/logistica?${params.toString()}`);
  return dados ?? [];
}

/**
 * Retorna a cor de fill e borda para cada nível de risco — uso no mapa
 */
export function obterCorRisco(nivel: NivelRisco): { fill: string; stroke: string; opacity: number } {
  const mapa: Record<NivelRisco, { fill: string; stroke: string; opacity: number }> = {
    baixo:   { fill: '#22C55E', stroke: '#16A34A', opacity: 0.20 },
    medio:   { fill: '#F59E0B', stroke: '#D97706', opacity: 0.30 },
    alto:    { fill: '#EF4444', stroke: '#DC2626', opacity: 0.40 },
    critico: { fill: '#7C3AED', stroke: '#6D28D9', opacity: 0.50 },
  };
  return mapa[nivel];
}

/**
 * Ícone por tipo de POI
 */
export function obterIconePOI(tipo: PontoLogistica['tipo']): string {
  const icones: Record<PontoLogistica['tipo'], string> = {
    supermercado:   '🛒',
    lavanderia:     '👕',
    farmacia:       '💊',
    hospital:       '🏥',
    posto_gasolina: '⛽',
    wifi_publico:   '📶',
    coworking:      '💻',
    banco_caixa:    '🏦',
  };
  return icones[tipo] ?? '📍';
}


// ============================================================
// Mock de zonas de risco (fallback offline)
// ============================================================
function zonasRiscoMock(): ZonaRisco[] {
  return [
    {
      id: 'risco_sp_centro',
      nome: 'Centro Histórico SP',
      nivel: 'alto',
      descricao: 'Área com alto índice de furtos a turistas.',
      coordenadas: [
        { latitude: -23.5489, longitude: -46.6388 },
        { latitude: -23.5489, longitude: -46.6288 },
        { latitude: -23.5589, longitude: -46.6288 },
        { latitude: -23.5589, longitude: -46.6388 },
      ],
      fonte: 'SSP-SP 2024 (mock)',
      atualizado_em: '2024-01-01',
    },
  ];
}
