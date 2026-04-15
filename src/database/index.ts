import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export function getDB(): SQLite.SQLiteDatabase {
  if (!db) {
    db = SQLite.openDatabaseSync('planner_viagens.db');
  }
  return db;
}

export async function inicializarBanco(): Promise<void> {
  const banco = getDB();

  await banco.execAsync(`PRAGMA journal_mode = WAL;`);
  await banco.execAsync(`PRAGMA foreign_keys = ON;`);

  // destinos
  await banco.execAsync(`
    CREATE TABLE IF NOT EXISTS destinos (
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      estado TEXT NOT NULL,
      sigla_estado TEXT NOT NULL,
      regiao TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      descricao TEXT,
      populacao INTEGER,
      altitude_metros INTEGER DEFAULT 0,
      tags TEXT DEFAULT '[]',
      foto_url TEXT,
      criado_em TEXT DEFAULT (datetime('now')),
      atualizado_em TEXT DEFAULT (datetime('now'))
    );
  `);

  // dados_sazonais
  await banco.execAsync(`
    CREATE TABLE IF NOT EXISTS dados_sazonais (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      destino_id TEXT NOT NULL REFERENCES destinos(id) ON DELETE CASCADE,
      mes INTEGER NOT NULL CHECK (mes BETWEEN 1 AND 12),
      clima_descricao TEXT NOT NULL,
      temperatura_min REAL,
      temperatura_max REAL,
      precipitacao_mm REAL DEFAULT 0,
      clima_icone TEXT,
      temporada TEXT NOT NULL,
      indice_preco REAL DEFAULT 1.0,
      diaria_media_hotel REAL,
      refeicao_media REAL,
      eventos TEXT DEFAULT '[]',
      perfis_recomendados TEXT DEFAULT '[]',
      score_geral INTEGER DEFAULT 50,
      UNIQUE (destino_id, mes)
    );
  `);

  // pontos_logistica
  await banco.execAsync(`
    CREATE TABLE IF NOT EXISTS pontos_logistica (
      id TEXT PRIMARY KEY,
      destino_id TEXT NOT NULL REFERENCES destinos(id) ON DELETE CASCADE,
      nome TEXT NOT NULL,
      tipo TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      endereco TEXT,
      telefone TEXT,
      horario TEXT,
      avaliacao REAL,
      gratuito INTEGER DEFAULT 0,
      criado_em TEXT DEFAULT (datetime('now'))
    );
  `);

  // pedagios
  await banco.execAsync(`
    CREATE TABLE IF NOT EXISTS pedagios (
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      rodovia TEXT NOT NULL,
      km_rodovia REAL,
      estado TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      concessionaria TEXT,
      sentido TEXT DEFAULT 'ambos',
      tarifa_moto REAL DEFAULT 0,
      tarifa_carro REAL DEFAULT 0,
      tarifa_camionete REAL DEFAULT 0,
      tarifa_van REAL DEFAULT 0,
      tarifa_onibus REAL DEFAULT 0,
      tarifa_caminhao_4 REAL DEFAULT 0,
      tarifa_caminhao_5 REAL DEFAULT 0,
      tarifa_caminhao_6 REAL DEFAULT 0,
      desconto_tag_pct REAL DEFAULT 0,
      ativo INTEGER DEFAULT 1,
      atualizado_em TEXT DEFAULT (datetime('now'))
    );
  `);

  // zonas_risco
  await banco.execAsync(`
    CREATE TABLE IF NOT EXISTS zonas_risco (
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      nivel TEXT NOT NULL,
      descricao TEXT,
      tipo_risco TEXT,
      coordenadas TEXT NOT NULL,
      lat_min REAL,
      lat_max REAL,
      lng_min REAL,
      lng_max REAL,
      fonte TEXT,
      valido_ate TEXT,
      ativo INTEGER DEFAULT 1,
      atualizado_em TEXT DEFAULT (datetime('now'))
    );
  `);

  // perfis_usuario
  await banco.execAsync(`
    CREATE TABLE IF NOT EXISTS perfis_usuario (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT,
      perfil_viajante TEXT NOT NULL DEFAULT 'familia',
      orcamento_mensal REAL DEFAULT 3000,
      orcamento_por_viagem REAL,
      veiculo_categoria TEXT DEFAULT 'carro',
      consumo_veiculo_km_l REAL DEFAULT 12.0,
      usa_tag_pedagio INTEGER DEFAULT 0,
      prefere_regioes TEXT DEFAULT '[]',
      evita_nivel_risco TEXT DEFAULT 'alto',
      wifi_prioritario INTEGER DEFAULT 0,
      esta_logado INTEGER DEFAULT 0,
      email TEXT UNIQUE,
      token_sessao TEXT,
      token_expira_em TEXT,
      criado_em TEXT DEFAULT (datetime('now')),
      atualizado_em TEXT DEFAULT (datetime('now'))
    );
  `);

  // roteiros_salvos
  await banco.execAsync(`
    CREATE TABLE IF NOT EXISTS roteiros_salvos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER REFERENCES perfis_usuario(id) ON DELETE SET NULL,
      titulo TEXT NOT NULL,
      mes_viagem INTEGER,
      ano_viagem INTEGER,
      orcamento_total REAL,
      destinos TEXT DEFAULT '[]',
      rota_cache TEXT,
      sincronizado INTEGER DEFAULT 0,
      id_remoto TEXT,
      criado_em TEXT DEFAULT (datetime('now')),
      atualizado_em TEXT DEFAULT (datetime('now'))
    );
  `);

  // cache_rotas
  await banco.execAsync(`
    CREATE TABLE IF NOT EXISTS cache_rotas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chave TEXT UNIQUE NOT NULL,
      origem_nome TEXT NOT NULL,
      destino_nome TEXT NOT NULL,
      categoria TEXT NOT NULL,
      resultado TEXT NOT NULL,
      valido_ate TEXT NOT NULL,
      criado_em TEXT DEFAULT (datetime('now'))
    );
  `);

  // Índices
  await banco.execAsync(`
    CREATE INDEX IF NOT EXISTS idx_destinos_regiao ON destinos(regiao);
    CREATE INDEX IF NOT EXISTS idx_sazonal_destino ON dados_sazonais(destino_id);
    CREATE INDEX IF NOT EXISTS idx_sazonal_mes ON dados_sazonais(mes);
    CREATE INDEX IF NOT EXISTS idx_logistica_tipo ON pontos_logistica(tipo);
    CREATE INDEX IF NOT EXISTS idx_pedagios_rodovia ON pedagios(rodovia);
    CREATE INDEX IF NOT EXISTS idx_risco_nivel ON zonas_risco(nivel);
    CREATE INDEX IF NOT EXISTS idx_risco_bounds ON zonas_risco(lat_min, lat_max, lng_min, lng_max);
  `);

  await popularDadosIniciais(banco);
}

async function popularDadosIniciais(banco: SQLite.SQLiteDatabase): Promise<void> {
  const existente = await banco.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) as total FROM destinos'
  );
  if (existente && existente.total > 0) return;

  // Seed de destinos brasileiros
  const destinos = [
    { id: 'florianopolis', nome: 'Florianópolis', estado: 'Santa Catarina', sigla: 'SC', regiao: 'sul', lat: -27.5954, lng: -48.5480 },
    { id: 'bonito', nome: 'Bonito', estado: 'Mato Grosso do Sul', sigla: 'MS', regiao: 'centro_oeste', lat: -21.1267, lng: -56.4869 },
    { id: 'jericoacoara', nome: 'Jericoacoara', estado: 'Ceará', sigla: 'CE', regiao: 'nordeste', lat: -2.7975, lng: -40.5121 },
    { id: 'gramado', nome: 'Gramado', estado: 'Rio Grande do Sul', sigla: 'RS', regiao: 'sul', lat: -29.3778, lng: -50.8769 },
    { id: 'chapada_diamantina', nome: 'Chapada Diamantina', estado: 'Bahia', sigla: 'BA', regiao: 'nordeste', lat: -12.4584, lng: -41.3306 },
    { id: 'fernando_noronha', nome: 'Fernando de Noronha', estado: 'Pernambuco', sigla: 'PE', regiao: 'nordeste', lat: -3.8539, lng: -32.4284 },
    { id: 'ouro_preto', nome: 'Ouro Preto', estado: 'Minas Gerais', sigla: 'MG', regiao: 'sudeste', lat: -20.3856, lng: -43.5035 },
    { id: 'alter_do_chao', nome: 'Alter do Chão', estado: 'Pará', sigla: 'PA', regiao: 'norte', lat: -2.5218, lng: -54.9511 },
  ];

  for (const d of destinos) {
    await banco.runAsync(
      `INSERT OR IGNORE INTO destinos (id, nome, estado, sigla_estado, regiao, latitude, longitude, tags)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [d.id, d.nome, d.estado, d.sigla, d.regiao, d.lat, d.lng, '[]']
    );
  }
}
