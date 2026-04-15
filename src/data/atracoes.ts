// ============================================================
// Pontos turísticos por destino — imagens reais do Wikimedia Commons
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

const ATRACOES: Record<string, Atracao[]> = {
  florianopolis: [
    {
      id: 'flp_lagoa', nome: 'Lagoa da Conceição',
      descricao: 'Lagoa de água salgada cercada por dunas e morros, centro cultural e gastronômico da ilha.',
      categoria: 'Natureza',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/c6/Lagoa_Da_Conceicao.jpg',
      latitude: -27.5954, longitude: -48.4613,
    },
    {
      id: 'flp_joaquina', nome: 'Praia de Joaquina',
      descricao: 'Famosa pelas ondas fortes e pelo sandboard nas dunas, cartão-postal de Floripa.',
      categoria: 'Aventura',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b6/Dunas_da_Joaquina_Douglas_Ricardo_Martins_%2801%29.jpg',
      latitude: -27.6422, longitude: -48.4434,
    },
    {
      id: 'flp_mercado', nome: 'Mercado Público Central',
      descricao: 'Patrimônio histórico de 1851 com bares, restaurantes e a lenda do Boi-de-Mamão.',
      categoria: 'Cultura',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/60/DanielVianna_MercadoPublico_Florianopolis_SC_%2840676589915%29.jpg',
      latitude: -27.5940, longitude: -48.5487,
    },
    {
      id: 'flp_forte', nome: 'Forte de São José',
      descricao: 'Fortaleza do século XVIII com vista panorâmica para o canal norte da ilha.',
      categoria: 'Histórico',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/c4/Fortaleza_Sao_Jose-Florianopolis-Brasil.JPG',
      latitude: -27.4975, longitude: -48.5508,
    },
  ],

  bonito: [
    {
      id: 'bon_prata', nome: 'Rio da Prata',
      descricao: 'Snorkel em rios cristalinos com visibilidade de 50 m e centenas de dourados.',
      categoria: 'Natureza',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/55/RiodaPrataemBonito.jpg',
      latitude: -21.2500, longitude: -56.5833,
    },
    {
      id: 'bon_lago_azul', nome: 'Gruta do Lago Azul',
      descricao: 'Caverna com lago de cor azul turquesa causada pela refração da luz solar no calcário.',
      categoria: 'Natureza',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3d/O_Azul%2C_Gruta_do_lago_azul_Bonito-MS.JPG',
      latitude: -21.0756, longitude: -56.6614,
    },
    {
      id: 'bon_buraco', nome: 'Buraco das Araras',
      descricao: 'Dolina de 500 m de diâmetro habitada por araras-vermelhas e bugios.',
      categoria: 'Natureza',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Buraco_das_Araras%2C_Bonito%2C_MS.jpg',
      latitude: -21.2167, longitude: -56.3833,
    },
    {
      id: 'bon_balnea', nome: 'Balneário Municipal',
      descricao: 'Piscinas naturais de água límpida no Rio Formoso, ideal para famílias.',
      categoria: 'Lazer',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d7/Bonito_MS_-_Rio_Formoso_-_Balne%C3%A1rio_do_Sol_-_panoramio.jpg',
      latitude: -21.1267, longitude: -56.4869,
    },
  ],

  jericoacoara: [
    {
      id: 'jeri_pedra', nome: 'Pedra Furada',
      descricao: 'Formação rochosa icônica esculpida pelo vento — símbolo de Jericoacoara.',
      categoria: 'Natureza',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/Pedra_Furada_-_Jericoacoara_-_Cear%C3%A1.jpg',
      latitude: -2.8006, longitude: -40.5178,
    },
    {
      id: 'jeri_paraiso', nome: 'Lagoa do Paraíso',
      descricao: 'Lagoa de água doce entre dunas com estrutura para kitesurf.',
      categoria: 'Aventura',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/83/Lagoa_do_Para%C3%ADso_Jijoca_de_Jericoacoara.jpg',
      latitude: -2.8167, longitude: -40.4667,
    },
    {
      id: 'jeri_duna', nome: 'Duna do Pôr do Sol',
      descricao: 'Ritual diário: centenas de pessoas sobem a duna para aplaudir o pôr do sol.',
      categoria: 'Natureza',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Duna_do_P%C3%B4r_do_Sol_-_Jericoacoara.JPG',
      latitude: -2.7935, longitude: -40.5224,
    },
    {
      id: 'jeri_lagoa_azul', nome: 'Lagoa Azul',
      descricao: 'Lagoa de água doce cristalina com cor que muda conforme a incidência solar.',
      categoria: 'Natureza',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/59/JadeQueiroz_Lagoa_Azul_Jericoacoara_CE_%2840929114082%29.jpg',
      latitude: -2.7750, longitude: -40.5300,
    },
  ],

  gramado: [
    {
      id: 'grm_lago_negro', nome: 'Lago Negro',
      descricao: 'Lago artificial rodeado de araucárias, perfeito para pedalinhos e piqueniques.',
      categoria: 'Natureza',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Lago_Negro_-_Gramado_RS.jpg',
      latitude: -29.3806, longitude: -50.8769,
    },
    {
      id: 'grm_mini_mundo', nome: 'Mini Mundo',
      descricao: 'Parque com réplicas em miniatura das maiores construções do planeta.',
      categoria: 'Cultura',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/9a/Centro_de_Gramado_-_RS.jpg',
      latitude: -29.3833, longitude: -50.8544,
    },
    {
      id: 'grm_snowland', nome: 'Snowland',
      descricao: 'O único parque de neve indoor das Américas — esqui e snowboard o ano inteiro.',
      categoria: 'Aventura',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/ee/Snowland_3.jpg',
      latitude: -29.3758, longitude: -50.8469,
    },
    {
      id: 'grm_rua_coberta', nome: 'Rua Coberta',
      descricao: 'Galeria charmosa com chocolates artesanais, fondue e cervejarias locais.',
      categoria: 'Gastronomia',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d8/Av._Borges_de_Medeiros_-_Gramado_-_panoramio.jpg',
      latitude: -29.3778, longitude: -50.8761,
    },
  ],

  chapada_diamantina: [
    {
      id: 'chap_fumaca', nome: 'Cachoeira da Fumaça',
      descricao: 'A mais alta cachoeira do Brasil (340 m): a névoa gerada cria efeito permanente.',
      categoria: 'Natureza',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/99/Cachoeira_da_Fuma%C3%A7a_-_Chapada_Diamantina.JPG',
      latitude: -12.6028, longitude: -41.4639,
    },
    {
      id: 'chap_poco', nome: 'Poço Encantado',
      descricao: 'Gruta com lago subterrâneo de cor azul elétrico — um dos mais fotogênicos do país.',
      categoria: 'Natureza',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/41/Po%C3%A7o_Encantado_-_Chapada_Diamantina_-_BA.JPG',
      latitude: -13.1167, longitude: -41.6333,
    },
    {
      id: 'chap_morro', nome: 'Morro do Pai Inácio',
      descricao: 'Trekking moderado com vista de 360° sobre o Parque Nacional.',
      categoria: 'Aventura',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/dc/Morro_do_Pai_In%C3%A1cio%2C_Chapada_Diamantina.JPG',
      latitude: -12.4518, longitude: -41.4753,
    },
    {
      id: 'chap_pratinha', nome: 'Gruta da Pratinha',
      descricao: 'Natação em lago subterrâneo de águas azuis a temperatura constante de 23°C.',
      categoria: 'Natureza',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Gruta_da_Pratinha_-_Lago_azul_-_Chapada_Diamantina.jpg',
      latitude: -12.5167, longitude: -41.4167,
    },
  ],

  ouro_preto: [
    {
      id: 'op_sao_francisco', nome: 'Igreja de São Francisco',
      descricao: 'Obra-prima do barroco colonial com entalhes em pedra-sabão de Aleijadinho.',
      categoria: 'Histórico',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/69/Igreja_de_S%C3%A3o_Francisco_de_Assis_%28Ouro_Preto%2C_MG%29_por_Rodrigo_Tetsuo_Argenton.jpg',
      latitude: -20.3862, longitude: -43.5034,
    },
    {
      id: 'op_inconfidencia', nome: 'Museu da Inconfidência',
      descricao: 'Acervo do séc. XVIII com documentos e relíquias da Inconfidência Mineira.',
      categoria: 'Histórico',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/0c/Museu_da_inconfidencia.JPG',
      latitude: -20.3856, longitude: -43.5035,
    },
    {
      id: 'op_mina', nome: 'Mina do Chico Rei',
      descricao: 'A mais antiga mina de ouro ainda aberta à visitação, com 300 anos de história.',
      categoria: 'Histórico',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/61/PedroVilela_Mina_do_Chico_Rei_Ouro_Preto_MG_%2826995677578%29.jpg',
      latitude: -20.3897, longitude: -43.5072,
    },
    {
      id: 'op_praca', nome: 'Praça Tiradentes',
      descricao: 'Coração histórico de Ouro Preto, cercada por museus e casarões coloniais.',
      categoria: 'Cultura',
      imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Pra%C3%A7a_Tiradentes%2C_Ouro_Preto_-_MG.jpg',
      latitude: -20.3854, longitude: -43.5033,
    },
  ],
};

export function getAtracoes(destinoId: string): Atracao[] {
  return ATRACOES[destinoId] ?? [];
}
