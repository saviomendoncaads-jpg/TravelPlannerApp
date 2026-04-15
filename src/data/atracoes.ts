// ============================================================
// Pontos turísticos por destino — dados mock com lat/lng reais
// ============================================================

export type CategoriaAtracao =
  | 'Natureza'
  | 'Histórico'
  | 'Aventura'
  | 'Gastronomia'
  | 'Cultura'
  | 'Lazer';

export interface Atracao {
  id:        string;
  nome:      string;
  descricao: string;
  categoria: CategoriaAtracao;
  imagemUrl: string;
  latitude:  number;
  longitude: number;
}

const img = (seed: string) =>
  `https://picsum.photos/seed/${seed}/600/380`;

const ATRACOES: Record<string, Atracao[]> = {
  florianopolis: [
    {
      id: 'flp_lagoa', nome: 'Lagoa da Conceição',
      descricao: 'Lagoa de água salgada cercada por dunas e morros, centro cultural e gastronômico da ilha.',
      categoria: 'Natureza', imagemUrl: img('lagoa-conceicao'),
      latitude: -27.5954, longitude: -48.4613,
    },
    {
      id: 'flp_joaquina', nome: 'Praia de Joaquina',
      descricao: 'Famosa pelas ondas fortes e pelo sandboard nas dunas, cartão-postal de Floripa.',
      categoria: 'Aventura', imagemUrl: img('joaquina-beach'),
      latitude: -27.6422, longitude: -48.4434,
    },
    {
      id: 'flp_mercado', nome: 'Mercado Público Central',
      descricao: 'Patrimônio histórico de 1851 com bares, restaurantes e a lenda do Boi-de-Mamão.',
      categoria: 'Cultura', imagemUrl: img('mercado-floripa'),
      latitude: -27.5940, longitude: -48.5487,
    },
    {
      id: 'flp_forte', nome: 'Forte de São José',
      descricao: 'Fortaleza do século XVIII com vista panorâmica para o canal norte da ilha.',
      categoria: 'Histórico', imagemUrl: img('forte-florianopolis'),
      latitude: -27.4975, longitude: -48.5508,
    },
  ],

  bonito: [
    {
      id: 'bon_prata', nome: 'Rio da Prata',
      descricao: 'Snorkel em rios cristalinos com visibilidade de 50 m e centenas de dourados.',
      categoria: 'Natureza', imagemUrl: img('rio-prata-bonito'),
      latitude: -21.2500, longitude: -56.5833,
    },
    {
      id: 'bon_lago_azul', nome: 'Gruta do Lago Azul',
      descricao: 'Caverna com lago de cor azul turquesa causada pela refração da luz solar no calcário.',
      categoria: 'Natureza', imagemUrl: img('gruta-lago-azul'),
      latitude: -21.0756, longitude: -56.6614,
    },
    {
      id: 'bon_buraco', nome: 'Buraco das Araras',
      descricao: 'Dolina de 500 m de diâmetro habitada por araras-vermelhas e bugios.',
      categoria: 'Natureza', imagemUrl: img('buraco-araras'),
      latitude: -21.2167, longitude: -56.3833,
    },
    {
      id: 'bon_balnea', nome: 'Balneário Municipal',
      descricao: 'Piscinas naturais de água límpida no Rio Formoso, ideal para famílias.',
      categoria: 'Lazer', imagemUrl: img('balneario-bonito'),
      latitude: -21.1267, longitude: -56.4869,
    },
  ],

  jericoacoara: [
    {
      id: 'jeri_pedra', nome: 'Pedra Furada',
      descricao: 'Formação rochosa icônica esculpida pelo vento — símbolo de Jericoacoara.',
      categoria: 'Natureza', imagemUrl: img('pedra-furada-jeri'),
      latitude: -2.8006, longitude: -40.5178,
    },
    {
      id: 'jeri_paraiso', nome: 'Lagoa do Paraíso',
      descricao: 'Lagoa de água doce entre dunas com estrutura para kitesurf.',
      categoria: 'Aventura', imagemUrl: img('lagoa-paraiso-jeri'),
      latitude: -2.8167, longitude: -40.4667,
    },
    {
      id: 'jeri_duna', nome: 'Duna do Pôr do Sol',
      descricao: 'Ritual diário: centenas de pessoas sobem a duna para aplaudir o pôr do sol.',
      categoria: 'Natureza', imagemUrl: img('duna-por-sol'),
      latitude: -2.7935, longitude: -40.5224,
    },
    {
      id: 'jeri_lagoa_azul', nome: 'Lagoa Azul',
      descricao: 'Lagoa de água doce cristalina com cor que muda conforme a incidência solar.',
      categoria: 'Natureza', imagemUrl: img('lagoa-azul-jeri'),
      latitude: -2.7750, longitude: -40.5300,
    },
  ],

  gramado: [
    {
      id: 'grm_lago_negro', nome: 'Lago Negro',
      descricao: 'Lago artificial rodeado de araucárias, perfeito para pedalinhos e piqueniques.',
      categoria: 'Natureza', imagemUrl: img('lago-negro-gramado'),
      latitude: -29.3806, longitude: -50.8769,
    },
    {
      id: 'grm_mini_mundo', nome: 'Mini Mundo',
      descricao: 'Parque com réplicas em miniatura das maiores construções do planeta.',
      categoria: 'Cultura', imagemUrl: img('mini-mundo'),
      latitude: -29.3833, longitude: -50.8544,
    },
    {
      id: 'grm_snowland', nome: 'Snowland',
      descricao: 'O único parque de neve indoor das Américas — esqui e snowboard o ano inteiro.',
      categoria: 'Aventura', imagemUrl: img('snowland-gramado'),
      latitude: -29.3758, longitude: -50.8469,
    },
    {
      id: 'grm_rua_coberta', nome: 'Rua Coberta',
      descricao: 'Galeria charmosa com chocolates artesanais, fondue e cervejarias locais.',
      categoria: 'Gastronomia', imagemUrl: img('rua-coberta-gramado'),
      latitude: -29.3778, longitude: -50.8761,
    },
  ],

  chapada_diamantina: [
    {
      id: 'chap_fumaca', nome: 'Cachoeira da Fumaça',
      descricao: 'A mais alta cachoeira do Brasil (340 m): a névoa gerada cria efeito permanente.',
      categoria: 'Natureza', imagemUrl: img('cachoeira-fumaca'),
      latitude: -12.6028, longitude: -41.4639,
    },
    {
      id: 'chap_poco', nome: 'Poço Encantado',
      descricao: 'Gruta com lago subterrâneo de cor azul elétrico — um dos mais fotogênicos do país.',
      categoria: 'Natureza', imagemUrl: img('poco-encantado'),
      latitude: -13.1167, longitude: -41.6333,
    },
    {
      id: 'chap_morro', nome: 'Morro do Pai Inácio',
      descricao: 'Trekking moderado com vista de 360° sobre o Parque Nacional.',
      categoria: 'Aventura', imagemUrl: img('morro-pai-inacio'),
      latitude: -12.4518, longitude: -41.4753,
    },
    {
      id: 'chap_pratinha', nome: 'Gruta da Pratinha',
      descricao: 'Natação em lago subterrâneo de águas azuis a temperatura constante de 23°C.',
      categoria: 'Natureza', imagemUrl: img('gruta-pratinha'),
      latitude: -12.5167, longitude: -41.4167,
    },
  ],

  ouro_preto: [
    {
      id: 'op_sao_francisco', nome: 'Igreja de São Francisco',
      descricao: 'Obra-prima do barroco colonial com entalhes em pedra-sabão de Aleijadinho.',
      categoria: 'Histórico', imagemUrl: img('sao-francisco-ouro-preto'),
      latitude: -20.3862, longitude: -43.5034,
    },
    {
      id: 'op_inconfidencia', nome: 'Museu da Inconfidência',
      descricao: 'Acervo do séc. XVIII com documentos e relíquias da Inconfidência Mineira.',
      categoria: 'Histórico', imagemUrl: img('museu-inconfidencia'),
      latitude: -20.3856, longitude: -43.5035,
    },
    {
      id: 'op_mina', nome: 'Mina do Chico Rei',
      descricao: 'A mais antiga mina de ouro ainda aberta à visitação, com 300 anos de história.',
      categoria: 'Histórico', imagemUrl: img('mina-chico-rei'),
      latitude: -20.3897, longitude: -43.5072,
    },
    {
      id: 'op_praca', nome: 'Praça Tiradentes',
      descricao: 'Coração histórico de Ouro Preto, cercada por museus e casarões coloniais.',
      categoria: 'Cultura', imagemUrl: img('praca-tiradentes'),
      latitude: -20.3854, longitude: -43.5033,
    },
  ],
};

export function getAtracoes(destinoId: string): Atracao[] {
  return ATRACOES[destinoId] ?? [];
}
