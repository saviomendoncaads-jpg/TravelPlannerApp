const { app } = require('@azure/functions');

/**
 * GET /api/combustivel/precos?estado=
 * Retorna preços médios de combustível (referência ANP)
 * Endpoint PÚBLICO
 */

// Preços médios ANP — atualizar mensalmente ou integrar API ANP futuramente
const PRECOS_POR_ESTADO = {
  SP: { gasolina_comum: 5.79, etanol: 3.89, diesel: 6.09, gnv: 4.39 },
  RJ: { gasolina_comum: 6.05, etanol: 4.10, diesel: 6.30, gnv: 4.60 },
  MG: { gasolina_comum: 5.85, etanol: 3.75, diesel: 6.15, gnv: 4.45 },
  RS: { gasolina_comum: 5.92, etanol: 4.20, diesel: 6.20, gnv: 4.55 },
  SC: { gasolina_comum: 5.88, etanol: 4.15, diesel: 6.18, gnv: 4.50 },
  PR: { gasolina_comum: 5.83, etanol: 3.95, diesel: 6.12, gnv: 4.42 },
  BA: { gasolina_comum: 6.10, etanol: 4.05, diesel: 6.35, gnv: 4.65 },
  CE: { gasolina_comum: 6.15, etanol: 4.30, diesel: 6.40, gnv: 4.70 },
  MS: { gasolina_comum: 5.95, etanol: 3.70, diesel: 6.22, gnv: 4.48 },
  MT: { gasolina_comum: 6.05, etanol: 3.65, diesel: 6.30, gnv: 4.55 },
  PA: { gasolina_comum: 6.30, etanol: 4.50, diesel: 6.55, gnv: 4.80 },
  PE: { gasolina_comum: 6.08, etanol: 4.25, diesel: 6.33, gnv: 4.62 },
};

const MEDIA_NACIONAL = {
  gasolina_comum: 5.89,
  etanol:         3.99,
  diesel:         6.15,
  gnv:            4.50,
};

app.http('combustivel-precos', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'combustivel/precos',
  handler: async (request) => {
    const estado = (request.query.get('estado') || '').toUpperCase();
    const precos = PRECOS_POR_ESTADO[estado] || MEDIA_NACIONAL;

    return {
      status: 200,
      jsonBody: {
        ...precos,
        estado:        estado || 'NACIONAL',
        atualizado_em: new Date().toISOString(),
        fonte:         'ANP — Médias referência Abril/2025',
      },
    };
  },
});
