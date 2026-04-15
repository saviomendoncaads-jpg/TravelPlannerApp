const { app } = require('@azure/functions');
const { getPool, sql } = require('../db');

/**
 * POST /api/rotas/calcular
 * Calcula custo de rota: combustível + pedágios por categoria de veículo
 * Padrão ANTT por eixo
 */

const COLUNA_TARIFA = {
  moto:        'TARIFA_MOTO',
  carro:       'TARIFA_CARRO',
  camionete:   'TARIFA_CAMIONETE',
  van:         'TARIFA_VAN',
  onibus:      'TARIFA_ONIBUS',
  caminhao_4:  'TARIFA_CAMINHAO_4',
  caminhao_5:  'TARIFA_CAMINHAO_5',
  caminhao_6:  'TARIFA_CAMINHAO_6',
};

app.http('rotas-calcular', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'rotas/calcular',
  handler: async (request, context) => {
    const body = await request.json();
    const {
      origem,
      destino,
      categoria_veiculo = 'carro',
      consumo_km_l = 12,
      preco_combustivel_litro = 5.89,
      usa_tag = false,
    } = body;

    if (!origem || !destino) {
      return { status: 400, jsonBody: { erro: 'Origem e destino são obrigatórios.' } };
    }

    const colTarifa = COLUNA_TARIFA[categoria_veiculo];
    if (!colTarifa) {
      return { status: 400, jsonBody: { erro: `Categoria de veículo inválida: ${categoria_veiculo}` } };
    }

    try {
      const pool = await getPool();

      // Busca pedágios (todos — rota real viria de Mapbox/OSRM)
      // Por ora retorna os pedágios cadastrados para estimativa
      const pedagiosResult = await pool.request()
        .query(`
          SELECT ID, NOME, RODOVIA, ESTADO, LATITUDE, LONGITUDE,
                 ${colTarifa} AS TARIFA_BASE, DESCONTO_TAG_PCT
          FROM PEDAGIOS
          WHERE ATIVO = 1
          ORDER BY RODOVIA, KM_RODOVIA
        `);

      // Distância estimada — placeholder até integrar Mapbox
      const distanciaKm = 500;
      const tempMin = Math.round(distanciaKm / 80 * 60);

      // Custo combustível
      const litros = distanciaKm / consumo_km_l;
      const custoCombustivel = litros * preco_combustivel_litro;

      // Custo pedágios
      const desconto = usa_tag ? 0.05 : 0;
      let custoPedagioTotal = 0;
      const pedagios = pedagiosResult.recordset.map(p => {
        const valor = p.TARIFA_BASE * (1 - desconto);
        custoPedagioTotal += valor;
        return {
          id:            p.ID,
          nome:          p.NOME,
          rodovia:       p.RODOVIA,
          estado:        p.ESTADO,
          latitude:      p.LATITUDE,
          longitude:     p.LONGITUDE,
          valor_cobrado: parseFloat(valor.toFixed(2)),
        };
      });

      return {
        status: 200,
        jsonBody: {
          origem,
          destino,
          distancia_km:       distanciaKm,
          tempo_estimado_min: tempMin,
          pedagios,
          custo_pedagio_total:  parseFloat(custoPedagioTotal.toFixed(2)),
          custo_combustivel:    parseFloat(custoCombustivel.toFixed(2)),
          custo_total:          parseFloat((custoCombustivel + custoPedagioTotal).toFixed(2)),
          detalhamento: {
            categoria_veiculo,
            consumo_km_l,
            preco_combustivel: preco_combustivel_litro,
            litros_necessarios: parseFloat(litros.toFixed(2)),
          },
        },
      };

    } catch (err) {
      context.error('Erro em rotas/calcular:', err);
      return { status: 500, jsonBody: { erro: 'Erro interno ao calcular rota.' } };
    }
  },
});
