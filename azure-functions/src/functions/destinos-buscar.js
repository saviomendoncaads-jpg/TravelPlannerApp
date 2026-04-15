const { app } = require('@azure/functions');
const { getPool, sql } = require('../db');

/**
 * GET /api/destinos/buscar?mes=&orcamento=&perfil=&regiao=
 * Endpoint PÚBLICO — sem token obrigatório (Zero Friction)
 */
app.http('destinos-buscar', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'destinos/buscar',
  handler: async (request, context) => {
    const mes       = parseInt(request.query.get('mes') || '0');
    const orcamento = parseFloat(request.query.get('orcamento') || '0');
    const perfil    = request.query.get('perfil') || 'familia';
    const regiao    = request.query.get('regiao') || null;

    if (!mes || mes < 1 || mes > 12) {
      return { status: 400, jsonBody: { erro: 'Parâmetro "mes" inválido (1-12).' } };
    }
    if (!orcamento || orcamento <= 0) {
      return { status: 400, jsonBody: { erro: 'Parâmetro "orcamento" inválido.' } };
    }

    try {
      const pool = await getPool();

      let query = `
        SELECT
          d.ID, d.NOME, d.ESTADO, d.SIGLA_ESTADO, d.REGIAO,
          d.LATITUDE, d.LONGITUDE, d.DESCRICAO, d.TAGS,
          s.MES, s.CLIMA_DESCRICAO, s.TEMPERATURA_MIN, s.TEMPERATURA_MAX,
          s.PRECIPITACAO_MM, s.CLIMA_ICONE,
          s.TEMPORADA, s.INDICE_PRECO, s.DIARIA_MEDIA_HOTEL, s.REFEICAO_MEDIA,
          s.EVENTOS, s.PERFIS_RECOMENDADOS, s.SCORE_GERAL
        FROM DESTINOS d
        INNER JOIN DADOS_SAZONAIS s ON s.DESTINO_ID = d.ID AND s.MES = @mes
        WHERE
          (s.DIARIA_MEDIA_HOTEL * 5 + s.REFEICAO_MEDIA * 3 * 5) <= @orcamento
      `;

      const params = [
        { name: 'mes',       type: sql.TinyInt, value: mes },
        { name: 'orcamento', type: sql.Decimal, value: orcamento },
      ];

      if (regiao) {
        query += ` AND d.REGIAO = @regiao`;
        params.push({ name: 'regiao', type: sql.NVarChar, value: regiao });
      }

      query += ` ORDER BY s.SCORE_GERAL DESC`;

      const req = pool.request();
      params.forEach(p => req.input(p.name, p.type, p.value));
      const result = await req.query(query);

      const resultados = result.recordset.map(row => {
        const perfisRec = JSON.parse(row.PERFIS_RECOMENDADOS || '[]');
        const scoreAjustado = perfisRec.includes(perfil)
          ? Math.min(100, row.SCORE_GERAL + 10)
          : row.SCORE_GERAL;

        return {
          destino: {
            id:          row.ID,
            nome:        row.NOME,
            estado:      row.ESTADO,
            regiao:      row.REGIAO,
            latitude:    row.LATITUDE,
            longitude:   row.LONGITUDE,
            descricao:   row.DESCRICAO,
            tags:        JSON.parse(row.TAGS || '[]'),
            pontos_logistica: [],
          },
          sazonal: {
            destino_id:         row.ID,
            mes:                row.MES,
            clima: {
              descricao:        row.CLIMA_DESCRICAO,
              temperatura_min:  row.TEMPERATURA_MIN,
              temperatura_max:  row.TEMPERATURA_MAX,
              precipitacao_mm:  row.PRECIPITACAO_MM,
              icone:            row.CLIMA_ICONE,
            },
            preco: {
              temporada:         row.TEMPORADA,
              indice:            row.INDICE_PRECO,
              diaria_media_hotel: row.DIARIA_MEDIA_HOTEL,
              refeicao_media:    row.REFEICAO_MEDIA,
            },
            eventos:             JSON.parse(row.EVENTOS || '[]'),
            recomendado_perfis:  perfisRec,
            score_geral:         row.SCORE_GERAL,
          },
          score_ajustado: scoreAjustado,
          motivo_recomendacao: gerarMotivo(row, perfil),
        };
      });

      return { status: 200, jsonBody: resultados };

    } catch (err) {
      context.error('Erro em destinos/buscar:', err);
      return { status: 500, jsonBody: { erro: 'Erro interno ao buscar destinos.' } };
    }
  },
});

function gerarMotivo(row, perfil) {
  const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  const mes = MESES[row.MES - 1];
  if (row.TEMPORADA === 'baixa') return `Baixa temporada em ${mes} — melhor custo-benefício do ano.`;
  if (row.TEMPORADA === 'altissima') return `Alta temporada em ${mes} — reserve com antecedência.`;
  if (perfil === 'nomade_digital') return `Boa infraestrutura para trabalho remoto em ${mes}.`;
  if (perfil === 'familia') return `Destino familiar com boa infraestrutura em ${mes}.`;
  return `Ótima opção para ${mes} com score ${row.SCORE_GERAL}/100.`;
}
