-- ============================================================
-- SCHEMA DO BANCO DE DADOS — Planner Viagens BR
-- Banco: Azure SQL Database
-- Tabelas e colunas em PORTUGUÊS BR — LETRAS MAIÚSCULAS
-- ============================================================

-- ------------------------------------------------------------
-- TABELA: DESTINOS
-- ------------------------------------------------------------
CREATE TABLE DESTINOS (
  ID                NVARCHAR(50)   NOT NULL PRIMARY KEY,
  NOME              NVARCHAR(100)  NOT NULL,
  ESTADO            NVARCHAR(100)  NOT NULL,
  SIGLA_ESTADO      NCHAR(2)       NOT NULL,
  REGIAO            NVARCHAR(20)   NOT NULL CHECK (REGIAO IN ('norte','nordeste','centro_oeste','sudeste','sul')),
  LATITUDE          FLOAT          NOT NULL,
  LONGITUDE         FLOAT          NOT NULL,
  DESCRICAO         NVARCHAR(MAX),
  POPULACAO         INT,
  ALTITUDE_METROS   INT            DEFAULT 0,
  TAGS              NVARCHAR(MAX)  DEFAULT '[]',
  FOTO_URL          NVARCHAR(500),
  CRIADO_EM         DATETIME2      DEFAULT GETUTCDATE(),
  ATUALIZADO_EM     DATETIME2      DEFAULT GETUTCDATE()
);

CREATE INDEX IDX_DESTINOS_ESTADO ON DESTINOS(SIGLA_ESTADO);
CREATE INDEX IDX_DESTINOS_REGIAO  ON DESTINOS(REGIAO);

-- ------------------------------------------------------------
-- TABELA: DADOS_SAZONAIS
-- Cruza DESTINOS × mês com clima, preço e eventos
-- ------------------------------------------------------------
CREATE TABLE DADOS_SAZONAIS (
  ID                    INT            IDENTITY(1,1) PRIMARY KEY,
  DESTINO_ID            NVARCHAR(50)   NOT NULL REFERENCES DESTINOS(ID) ON DELETE CASCADE,
  MES                   TINYINT        NOT NULL CHECK (MES BETWEEN 1 AND 12),

  -- Clima
  CLIMA_DESCRICAO       NVARCHAR(100)  NOT NULL,
  TEMPERATURA_MIN       DECIMAL(4,1),
  TEMPERATURA_MAX       DECIMAL(4,1),
  PRECIPITACAO_MM       DECIMAL(6,1)   DEFAULT 0,
  CLIMA_ICONE           NVARCHAR(10),

  -- Preço / Temporada
  TEMPORADA             NVARCHAR(15)   NOT NULL CHECK (TEMPORADA IN ('baixa','media','alta','altissima')),
  INDICE_PRECO          DECIMAL(4,2)   DEFAULT 1.00,
  DIARIA_MEDIA_HOTEL    DECIMAL(8,2),
  REFEICAO_MEDIA        DECIMAL(8,2),

  -- Eventos e perfis (JSON)
  EVENTOS               NVARCHAR(MAX)  DEFAULT '[]',
  PERFIS_RECOMENDADOS   NVARCHAR(MAX)  DEFAULT '[]',
  SCORE_GERAL           TINYINT        DEFAULT 50 CHECK (SCORE_GERAL BETWEEN 0 AND 100),

  CONSTRAINT UQ_SAZONAL_DESTINO_MES UNIQUE (DESTINO_ID, MES)
);

CREATE INDEX IDX_SAZONAL_DESTINO   ON DADOS_SAZONAIS(DESTINO_ID);
CREATE INDEX IDX_SAZONAL_MES       ON DADOS_SAZONAIS(MES);
CREATE INDEX IDX_SAZONAL_TEMPORADA ON DADOS_SAZONAIS(TEMPORADA);

-- ------------------------------------------------------------
-- TABELA: PONTOS_LOGISTICA
-- POIs de Logística Real: supermercado, lavanderia, farmácia...
-- ------------------------------------------------------------
CREATE TABLE PONTOS_LOGISTICA (
  ID            NVARCHAR(50)   NOT NULL PRIMARY KEY,
  DESTINO_ID    NVARCHAR(50)   NOT NULL REFERENCES DESTINOS(ID) ON DELETE CASCADE,
  NOME          NVARCHAR(150)  NOT NULL,
  TIPO          NVARCHAR(30)   NOT NULL CHECK (TIPO IN (
                  'supermercado','lavanderia','farmacia',
                  'hospital','posto_gasolina','wifi_publico',
                  'coworking','banco_caixa'
                )),
  LATITUDE      FLOAT          NOT NULL,
  LONGITUDE     FLOAT          NOT NULL,
  ENDERECO      NVARCHAR(300),
  TELEFONE      NVARCHAR(20),
  HORARIO       NVARCHAR(100),
  AVALIACAO     DECIMAL(2,1)   CHECK (AVALIACAO BETWEEN 0 AND 5),
  GRATUITO      BIT            DEFAULT 0,
  CRIADO_EM     DATETIME2      DEFAULT GETUTCDATE()
);

CREATE INDEX IDX_LOGISTICA_DESTINO ON PONTOS_LOGISTICA(DESTINO_ID);
CREATE INDEX IDX_LOGISTICA_TIPO    ON PONTOS_LOGISTICA(TIPO);

-- ------------------------------------------------------------
-- TABELA: PEDAGIOS
-- Tarifas por eixo/categoria — padrão ANTT/ARTESP brasileiro
-- ------------------------------------------------------------
CREATE TABLE PEDAGIOS (
  ID                  NVARCHAR(50)   NOT NULL PRIMARY KEY,
  NOME                NVARCHAR(150)  NOT NULL,
  RODOVIA             NVARCHAR(20)   NOT NULL,
  KM_RODOVIA          DECIMAL(7,1),
  ESTADO              NCHAR(2)       NOT NULL,
  LATITUDE            FLOAT          NOT NULL,
  LONGITUDE           FLOAT          NOT NULL,
  CONCESSIONARIA      NVARCHAR(100),
  SENTIDO             NVARCHAR(10)   DEFAULT 'ambos' CHECK (SENTIDO IN ('ida','volta','ambos')),

  -- Tarifas por categoria de veículo (R$) — tabela ANTT de eixos
  TARIFA_MOTO         DECIMAL(6,2)   DEFAULT 0,   -- Cat. 1 — 2 eixos moto
  TARIFA_CARRO        DECIMAL(6,2)   DEFAULT 0,   -- Cat. 2 — 2 eixos automóvel
  TARIFA_CAMIONETE    DECIMAL(6,2)   DEFAULT 0,   -- Cat. 2 — camionete/utilitário
  TARIFA_VAN          DECIMAL(6,2)   DEFAULT 0,   -- Cat. 3 — 3 eixos
  TARIFA_ONIBUS       DECIMAL(6,2)   DEFAULT 0,   -- Cat. 3 — ônibus
  TARIFA_CAMINHAO_4   DECIMAL(6,2)   DEFAULT 0,   -- Cat. 4 — 4 eixos
  TARIFA_CAMINHAO_5   DECIMAL(6,2)   DEFAULT 0,   -- Cat. 5 — 5 eixos
  TARIFA_CAMINHAO_6   DECIMAL(6,2)   DEFAULT 0,   -- Cat. 6 — 6 eixos (combinação)

  DESCONTO_TAG_PCT    DECIMAL(4,1)   DEFAULT 0,
  ATIVO               BIT            DEFAULT 1,
  ATUALIZADO_EM       DATETIME2      DEFAULT GETUTCDATE()
);

CREATE INDEX IDX_PEDAGIOS_RODOVIA     ON PEDAGIOS(RODOVIA);
CREATE INDEX IDX_PEDAGIOS_ESTADO      ON PEDAGIOS(ESTADO);
CREATE INDEX IDX_PEDAGIOS_COORDENADAS ON PEDAGIOS(LATITUDE, LONGITUDE);

-- ------------------------------------------------------------
-- TABELA: ZONAS_RISCO
-- Polígonos/marcações de áreas de atenção no mapa
-- ------------------------------------------------------------
CREATE TABLE ZONAS_RISCO (
  ID            NVARCHAR(50)   NOT NULL PRIMARY KEY,
  NOME          NVARCHAR(150)  NOT NULL,
  NIVEL         NVARCHAR(10)   NOT NULL CHECK (NIVEL IN ('baixo','medio','alto','critico')),
  DESCRICAO     NVARCHAR(MAX),
  TIPO_RISCO    NVARCHAR(50),

  -- Polígono como JSON array de {latitude, longitude}
  COORDENADAS   NVARCHAR(MAX)  NOT NULL,

  -- Bounds para query espacial rápida sem parsear JSON
  LAT_MIN       FLOAT,
  LAT_MAX       FLOAT,
  LNG_MIN       FLOAT,
  LNG_MAX       FLOAT,

  FONTE         NVARCHAR(200),
  VALIDO_ATE    DATE,
  ATIVO         BIT            DEFAULT 1,
  ATUALIZADO_EM DATETIME2      DEFAULT GETUTCDATE()
);

CREATE INDEX IDX_RISCO_NIVEL  ON ZONAS_RISCO(NIVEL);
CREATE INDEX IDX_RISCO_BOUNDS ON ZONAS_RISCO(LAT_MIN, LAT_MAX, LNG_MIN, LNG_MAX);
CREATE INDEX IDX_RISCO_ATIVO  ON ZONAS_RISCO(ATIVO);

-- ------------------------------------------------------------
-- TABELA: PERFIS_USUARIO
-- Local-first no dispositivo. Login opcional (Zero Friction).
-- ------------------------------------------------------------
CREATE TABLE PERFIS_USUARIO (
  ID                      INT            IDENTITY(1,1) PRIMARY KEY,
  NOME                    NVARCHAR(100),
  PERFIL_VIAJANTE         NVARCHAR(20)   NOT NULL DEFAULT 'familia'
                            CHECK (PERFIL_VIAJANTE IN ('nomade_digital','familia','aventureiro','casal')),

  -- Financeiro
  ORCAMENTO_MENSAL        DECIMAL(10,2)  DEFAULT 3000,
  ORCAMENTO_POR_VIAGEM    DECIMAL(10,2),

  -- Veículo
  VEICULO_CATEGORIA       NVARCHAR(15)   DEFAULT 'carro'
                            CHECK (VEICULO_CATEGORIA IN (
                              'moto','carro','camionete','van',
                              'onibus','caminhao_4','caminhao_5','caminhao_6'
                            )),
  CONSUMO_VEICULO_KM_L    DECIMAL(5,1)   DEFAULT 12.0,
  USA_TAG_PEDAGIO         BIT            DEFAULT 0,

  -- Preferências
  PREFERE_REGIOES         NVARCHAR(MAX)  DEFAULT '[]',
  EVITA_NIVEL_RISCO       NVARCHAR(10)   DEFAULT 'alto',
  WIFI_PRIORITARIO        BIT            DEFAULT 0,

  -- Auth (opcional — Zero Friction)
  ESTA_LOGADO             BIT            DEFAULT 0,
  EMAIL                   NVARCHAR(200),
  TOKEN_SESSAO            NVARCHAR(500),
  TOKEN_EXPIRA_EM         DATETIME2,

  CRIADO_EM               DATETIME2      DEFAULT GETUTCDATE(),
  ATUALIZADO_EM           DATETIME2      DEFAULT GETUTCDATE(),

  CONSTRAINT UQ_USUARIO_EMAIL UNIQUE (EMAIL)
);

CREATE INDEX IDX_USUARIO_LOGADO ON PERFIS_USUARIO(ESTA_LOGADO);
CREATE INDEX IDX_USUARIO_EMAIL  ON PERFIS_USUARIO(EMAIL);

-- ------------------------------------------------------------
-- TABELA: ROTEIROS_SALVOS
-- Requer login para sincronizar; funciona offline sem login.
-- ------------------------------------------------------------
CREATE TABLE ROTEIROS_SALVOS (
  ID                INT            IDENTITY(1,1) PRIMARY KEY,
  USUARIO_ID        INT            REFERENCES PERFIS_USUARIO(ID) ON DELETE SET NULL,
  TITULO            NVARCHAR(200)  NOT NULL,
  MES_VIAGEM        TINYINT        CHECK (MES_VIAGEM BETWEEN 1 AND 12),
  ANO_VIAGEM        SMALLINT,
  ORCAMENTO_TOTAL   DECIMAL(10,2),

  -- Destinos como JSON array de IDs
  DESTINOS          NVARCHAR(MAX)  DEFAULT '[]',

  -- Cache da rota calculada
  ROTA_CACHE        NVARCHAR(MAX),

  -- Sincronização com nuvem
  SINCRONIZADO      BIT            DEFAULT 0,
  ID_REMOTO         NVARCHAR(50),

  CRIADO_EM         DATETIME2      DEFAULT GETUTCDATE(),
  ATUALIZADO_EM     DATETIME2      DEFAULT GETUTCDATE()
);

CREATE INDEX IDX_ROTEIROS_USUARIO ON ROTEIROS_SALVOS(USUARIO_ID);
CREATE INDEX IDX_ROTEIROS_MES     ON ROTEIROS_SALVOS(MES_VIAGEM, ANO_VIAGEM);

-- ------------------------------------------------------------
-- TABELA: CACHE_ROTAS
-- Evita recalcular rotas já consultadas
-- ------------------------------------------------------------
CREATE TABLE CACHE_ROTAS (
  ID              INT            IDENTITY(1,1) PRIMARY KEY,
  CHAVE           NVARCHAR(200)  NOT NULL,
  ORIGEM_NOME     NVARCHAR(100)  NOT NULL,
  DESTINO_NOME    NVARCHAR(100)  NOT NULL,
  CATEGORIA       NVARCHAR(15)   NOT NULL,
  RESULTADO       NVARCHAR(MAX)  NOT NULL,
  VALIDO_ATE      DATETIME2      NOT NULL,
  CRIADO_EM       DATETIME2      DEFAULT GETUTCDATE(),

  CONSTRAINT UQ_CACHE_CHAVE UNIQUE (CHAVE)
);

CREATE INDEX IDX_CACHE_CHAVE     ON CACHE_ROTAS(CHAVE);
CREATE INDEX IDX_CACHE_VALIDADE  ON CACHE_ROTAS(VALIDO_ATE);
GO

-- ============================================================
-- SEED INICIAL — DESTINOS
-- ============================================================
INSERT INTO DESTINOS (ID, NOME, ESTADO, SIGLA_ESTADO, REGIAO, LATITUDE, LONGITUDE, TAGS) VALUES
('florianopolis',     'Florianópolis',       'Santa Catarina',        'SC', 'sul',           -27.5954, -48.5480, '["praia","surf","gastronomia","família"]'),
('bonito',            'Bonito',              'Mato Grosso do Sul',    'MS', 'centro_oeste',  -21.1267, -56.4869, '["ecoturismo","mergulho","natureza"]'),
('jericoacoara',      'Jericoacoara',        'Ceará',                 'CE', 'nordeste',       -2.7975, -40.5121, '["kitesurf","dunas","nômade digital"]'),
('gramado',           'Gramado',             'Rio Grande do Sul',     'RS', 'sul',           -29.3778, -50.8769, '["frio","gastronomia","chocolate","natal"]'),
('chapada_diamantina','Chapada Diamantina',  'Bahia',                 'BA', 'nordeste',      -12.4584, -41.3306, '["trekking","cachoeiras","grutas"]'),
('ouro_preto',        'Ouro Preto',          'Minas Gerais',          'MG', 'sudeste',       -20.3856, -43.5035, '["história","cultura","patrimônio"]'),
('alter_do_chao',     'Alter do Chão',       'Pará',                  'PA', 'norte',          -2.5218, -54.9511, '["praia fluvial","amazônia","natureza"]'),
('fernando_noronha',  'Fernando de Noronha', 'Pernambuco',            'PE', 'nordeste',       -3.8539, -32.4284, '["mergulho","snorkel","ecoturismo"]');
GO

-- ============================================================
-- SEED INICIAL — PEDÁGIOS (padrão ANTT por eixo)
-- ============================================================
INSERT INTO PEDAGIOS (ID, NOME, RODOVIA, KM_RODOVIA, ESTADO, LATITUDE, LONGITUDE, CONCESSIONARIA,
  TARIFA_MOTO, TARIFA_CARRO, TARIFA_CAMIONETE, TARIFA_VAN, TARIFA_ONIBUS,
  TARIFA_CAMINHAO_4, TARIFA_CAMINHAO_5, TARIFA_CAMINHAO_6, DESCONTO_TAG_PCT) VALUES
('pd_br116_001', 'Praça São Roque',       'BR-116', 250.3, 'SP', -23.8900, -46.4200, 'Autopista Régis Bittencourt', 3.50, 7.00, 7.00, 10.50, 10.50, 14.00, 17.50, 21.00, 5.0),
('pd_br116_002', 'Praça Pariquera-Açu',   'BR-116', 320.1, 'SP', -24.7100, -47.8900, 'Autopista Régis Bittencourt', 3.50, 7.00, 7.00, 10.50, 10.50, 14.00, 17.50, 21.00, 5.0),
('pd_sp070_001', 'Praça Limeira Anhanguera','SP-070',143.0, 'SP', -22.5640, -47.4010, 'AutoBAn',                    2.40, 4.80, 4.80,  7.20,  7.20,  9.60, 12.00, 14.40,10.0),
('pd_br376_001', 'Praça Garuva BR-376',   'BR-376',  42.5, 'PR', -26.0300, -48.8500, 'Autopista Litoral Sul',       3.20, 6.40, 6.40,  9.60,  9.60, 12.80, 16.00, 19.20, 5.0),
('pd_br101_001', 'Praça Palhoça BR-101',  'BR-101', 215.0, 'SC', -27.6450, -48.6640, 'Arteris Litoral Sul',         2.80, 5.60, 5.60,  8.40,  8.40, 11.20, 14.00, 16.80, 5.0);
GO
