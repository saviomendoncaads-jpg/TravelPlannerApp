const { app } = require('@azure/functions');
const { getPool, sql } = require('../db');

/**
 * GET /api/mapa/logistica?lat=&lng=&raio=&tipos=
 * Retorna POIs de logística próximos (supermercado, farmácia, lavanderia...)
 * Endpoint PÚBLICO
 */
app.http('mapa-logistica', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'mapa/logistica',
  handler: async (request, context) => {
    const lat   = parseFloat(request.query.get('lat') || '0');
    const lng   = parseFloat(request.query.get('lng') || '0');
    const raio  = parseFloat(request.query.get('raio') || '10'); // km
    const tipos = request.query.get('tipos');

    // Bounding box aproximado (1° lat ≈ 111km)
    const latDelta = raio / 111;
    const lngDelta = raio / (111 * Math.cos(lat * Math.PI / 180));

    try {
      const pool = await getPool();
      const req  = pool.request()
        .input('latMin', sql.Float, lat - latDelta)
        .input('latMax', sql.Float, lat + latDelta)
        .input('lngMin', sql.Float, lng - lngDelta)
        .input('lngMax', sql.Float, lng + lngDelta);

      let where = `WHERE LATITUDE BETWEEN @latMin AND @latMax
                     AND LONGITUDE BETWEEN @lngMin AND @lngMax`;

      if (tipos) {
        const lista = tipos.split(',').map(t => `'${t.trim().replace(/'/g, '')}'`).join(',');
        where += ` AND TIPO IN (${lista})`;
      }

      const result = await req.query(`
        SELECT ID, NOME, TIPO, LATITUDE, LONGITUDE,
               ENDERECO, TELEFONE, HORARIO, AVALIACAO, GRATUITO
        FROM PONTOS_LOGISTICA
        ${where}
        ORDER BY AVALIACAO DESC
      `);

      return { status: 200, jsonBody: result.recordset };

    } catch (err) {
      context.error('Erro em mapa/logistica:', err);
      return { status: 500, jsonBody: { erro: 'Erro interno.' } };
    }
  },
});
