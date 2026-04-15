const { app } = require('@azure/functions');
const { getPool, sql } = require('../db');

/**
 * GET /api/destinos/{id}
 * Retorna destino + todos os dados sazonais (12 meses) + logística
 */
app.http('destinos-id', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'destinos/{id}',
  handler: async (request, context) => {
    const id = request.params.id;

    try {
      const pool = await getPool();

      const [destinoResult, sazonalResult, logisticaResult] = await Promise.all([
        pool.request()
          .input('id', sql.NVarChar, id)
          .query('SELECT * FROM DESTINOS WHERE ID = @id'),

        pool.request()
          .input('id', sql.NVarChar, id)
          .query('SELECT * FROM DADOS_SAZONAIS WHERE DESTINO_ID = @id ORDER BY MES'),

        pool.request()
          .input('id', sql.NVarChar, id)
          .query('SELECT * FROM PONTOS_LOGISTICA WHERE DESTINO_ID = @id'),
      ]);

      if (!destinoResult.recordset.length) {
        return { status: 404, jsonBody: { erro: 'Destino não encontrado.' } };
      }

      const d = destinoResult.recordset[0];
      return {
        status: 200,
        jsonBody: {
          ...d,
          TAGS: JSON.parse(d.TAGS || '[]'),
          dados_sazonais: sazonalResult.recordset.map(s => ({
            ...s,
            EVENTOS: JSON.parse(s.EVENTOS || '[]'),
            PERFIS_RECOMENDADOS: JSON.parse(s.PERFIS_RECOMENDADOS || '[]'),
          })),
          pontos_logistica: logisticaResult.recordset,
        },
      };

    } catch (err) {
      context.error('Erro em destinos/{id}:', err);
      return { status: 500, jsonBody: { erro: 'Erro interno.' } };
    }
  },
});
