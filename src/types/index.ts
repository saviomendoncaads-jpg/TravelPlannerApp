// ============================================================
// TIPOS CENTRAIS — Planner de Viagens BR
// ============================================================

export type PerfilViajante = 'familia' | 'casal' | 'solo' | 'amigos';

export type NivelRisco = 'baixo' | 'medio' | 'alto' | 'critico';

export type CategoriaVeiculo =
  | 'moto'          // 2 eixos moto
  | 'carro'         // 2 eixos automóvel
  | 'camionete'     // 2 eixos camionete
  | 'van'           // 3 eixos
  | 'onibus'        // 3 eixos ônibus
  | 'caminhao_4'    // 4 eixos
  | 'caminhao_5'    // 5 eixos
  | 'caminhao_6';   // 6 eixos (combinação)

export type TemporadaPreco = 'baixa' | 'media' | 'alta' | 'altissima';

export interface Destino {
  id: string;
  nome: string;
  estado: string;
  regiao: 'norte' | 'nordeste' | 'centro_oeste' | 'sudeste' | 'sul';
  latitude: number;
  longitude: number;
  descricao: string;
  tags: string[];
  pontos_logistica: PontoLogistica[];
}

export interface DadoSazonal {
  destino_id: string;
  mes: number; // 1-12
  clima: {
    descricao: string;
    temperatura_min: number;
    temperatura_max: number;
    precipitacao_mm: number;
    icone: string; // emoji ou nome do ícone
  };
  preco: {
    temporada: TemporadaPreco;
    indice: number; // 1.0 = referência, 1.5 = 50% mais caro
    diaria_media_hotel: number; // R$
    refeicao_media: number; // R$
  };
  eventos: EventoLocal[];
  recomendado_perfis: PerfilViajante[];
  score_geral: number; // 0-100
}

export interface EventoLocal {
  nome: string;
  data_inicio: string; // MM-DD
  data_fim: string;
  tipo: 'cultural' | 'esportivo' | 'religioso' | 'gastronomico' | 'carnaval' | 'reveillon';
  impacto_preco: 'neutro' | 'aumenta' | 'muito_aumenta';
}

export interface PontoLogistica {
  id: string;
  nome: string;
  tipo: 'supermercado' | 'lavanderia' | 'farmacia' | 'hospital' | 'posto_gasolina' | 'wifi_publico' | 'coworking' | 'banco_caixa';
  latitude: number;
  longitude: number;
  endereco?: string;
  telefone?: string;
  horario?: string;
  avaliacao?: number;
  gratuito?: number;
}

export interface ZonaRisco {
  id: string;
  nome: string;
  nivel: NivelRisco;
  descricao: string;
  coordenadas: Array<{ latitude: number; longitude: number }>; // polígono
  fonte: string;
  atualizado_em: string;
}

export interface Pedagio {
  id: string;
  nome: string;
  rodovia: string;
  km: number;
  estado: string;
  latitude: number;
  longitude: number;
  tarifas: TarifaPedagio[];
  concessionaria: string;
}

export interface TarifaPedagio {
  categoria: CategoriaVeiculo;
  num_eixos: number;
  valor: number; // R$
  valor_com_desconto?: number; // R$ com tag
}

export interface CalculoRota {
  origem: string;
  destino: string;
  distancia_km: number;
  tempo_estimado_min: number;
  pedagios: Pedagio[];
  custo_pedagio_total: number;
  custo_combustivel: number;
  custo_total: number;
  detalhamento: {
    categoria_veiculo: CategoriaVeiculo;
    consumo_km_l: number;
    preco_combustivel: number;
    litros_necessarios: number;
  };
}

export interface PerfilUsuario {
  id?: number;
  nome?: string;
  perfil: PerfilViajante;
  orcamento_mensal: number;
  veiculo_categoria: CategoriaVeiculo;
  consumo_veiculo_km_l: number;
  esta_logado: boolean;
  roteiros_salvos?: RoteiroSalvo[];
}

export interface RoteiroSalvo {
  id?: number;
  titulo: string;
  destinos: string[]; // IDs dos destinos
  mes_viagem: number;
  orcamento_estimado: number;
  criado_em: string;
}

export interface FiltrosBusca {
  mes: number;
  orcamento_total: number;
  perfil: PerfilViajante;
  regiao?: string;
  max_distancia_km?: number;
  cidade_origem?: string;
}
