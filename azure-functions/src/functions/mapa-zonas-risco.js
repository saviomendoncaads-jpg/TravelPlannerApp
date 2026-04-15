const { app } = require('@azure/functions');
const { getPool, sql } = require('../db');

/**
 * GET /api/mapa/zonas-risco?lat_min=&lat_max=&lng_min=&lng_max=&nivel=
 * Retorna polígonos de risco dentro de um bounding box
 * Endpoint PÚBLICO
 */
app.http('mapa-zonas-risco', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'mapa/zonas-risco',
  handler: async (request, context) => {
    const latMin = parseFloat(request.query.get('lat_min') || '-90');
    const latMax = parseFloat(request.query.get('lat_max') || '90');
    const lngMin = parseFloat(request.query.get('lng_min') || '-180');
    const lngMax = parseFloat(request.query.get('lng_max') || '180');
    const nivel  = request.query.get('nivel') || 'medio';

    const NIVEL_ORDEM = { baixo: 0, medio: 1, alto: 2, critico: 3 };
    const nivelNum = NIVEL_ORDEM[nivel] ?? 1;

    try {
      const pool = await getPool();

      const result = await pool.request()
        .input('latMin', sql.Float, latMin)
        .input('latMax', sql.Float, latMax)
        .input('lngMin', sql.Float, lngMin)
        .input('lngMax', sql.Float, lngMax)
        .query(`
          SELECT ID, NOME, NIVEL, DESCRICAO, TIPO_RISCO,
                 COORDENADAS, FONTE, VALIDO_ATE
          FROM ZONAS_RISCO
          WHERE ATIVO = 1
            AND LAT_MIN <= @latMax AND LAT_MAX >= @latMin
            AND LNG_MIN <= @lngMax AND LNG_MAX >= @lngMin
            AND NIVEL IN (
              SELECT NIVEL FROM ZONAS_RISCO
              WHERE NIVEL IN ('baixo','medio','alto','critico')
            )
          ORDER BY
            CASE NIVEL
              WHEN 'critico' THEN 4
              WHEN 'alto'    THEN 3
              WHEN 'medio'   THEN 2
              ELSE 1
            END DESC
        `);

      const filtrado = result.recordset
        .filter(z => (NIVEL_ORDEM[z.NIVEL] ?? 0) >= nivelNum)
        .map(z => ({
          ...z,
          COORDENADAS: JSON.parse(z.COORDENADAS || '[]'),
        }));

      return { status: 200, jsonBody: filtrado };

    } catch (err) {
      context.error('Erro em mapa/zonas-risco:', err);
      return { status: 500, jsonBody: { erro: 'Erro interno.' } };
    }
  },
});
