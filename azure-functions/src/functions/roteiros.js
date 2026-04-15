const { app } = require('@azure/functions');
const { getPool, sql } = require('../db');

/**
 * POST /api/roteiros — Salvar roteiro (requer token JWT)
 * GET  /api/roteiros — Listar roteiros do usuário (requer token JWT)
 *
 * ÚNICO endpoint que exige autenticação — Zero Friction mantido nas demais rotas
 */

function extrairUsuarioDoToken(request) {
  const auth = request.headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  // TODO: validar JWT com Azure AD B2C ou chave própria
  // Por ora retorna ID mockado para dev
  return { id: 1 };
}

app.http('roteiros-salvar', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'roteiros',
  handler: async (request, context) => {
    const usuario = extrairUsuarioDoToken(request);
    if (!usuario) {
      return {
        status: 401,
        jsonBody: { erro: 'Login necessário para salvar roteiros.', acao: 'login' },
      };
    }

    const body = await request.json();
    const { titulo, mes_viagem, ano_viagem, orcamento_total, destinos } = body;

    if (!titulo || !destinos?.length) {
      return { status: 400, jsonBody: { erro: 'Título e ao menos um destino são obrigatórios.' } };
    }

    try {
      const pool = await getPool();
      const result = await pool.request()
        .input('usuario_id',    sql.Int,          usuario.id)
        .input('titulo',        sql.NVarChar,     titulo)
        .input('mes_viagem',    sql.TinyInt,      mes_viagem || null)
        .input('ano_viagem',    sql.SmallInt,     ano_viagem || null)
        .input('orcamento',     sql.Decimal,      orcamento_total || null)
        .input('destinos',      sql.NVarChar,     JSON.stringify(destinos))
        .query(`
          INSERT INTO ROTEIROS_SALVOS
            (USUARIO_ID, TITULO, MES_VIAGEM, ANO_VIAGEM, ORCAMENTO_TOTAL, DESTINOS)
          OUTPUT INSERTED.ID, INSERTED.CRIADO_EM
          VALUES (@usuario_id, @titulo, @mes_viagem, @ano_viagem, @orcamento, @destinos)
        `);

      return { status: 201, jsonBody: result.recordset[0] };

    } catch (err) {
      context.error('Erro ao salvar roteiro:', err);
      return { status: 500, jsonBody: { erro: 'Erro interno ao salvar roteiro.' } };
    }
  },
});

app.http('roteiros-listar', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'roteiros/meus',
  handler: async (request, context) => {
    const usuario = extrairUsuarioDoToken(request);
    if (!usuario) {
      return {
        status: 401,
        jsonBody: { erro: 'Login necessário para ver roteiros salvos.', acao: 'login' },
      };
    }

    try {
      const pool = await getPool();
      const result = await pool.request()
        .input('usuario_id', sql.Int, usuario.id)
        .query(`
          SELECT ID, TITULO, MES_VIAGEM, ANO_VIAGEM,
                 ORCAMENTO_TOTAL, DESTINOS, CRIADO_EM
          FROM ROTEIROS_SALVOS
          WHERE USUARIO_ID = @usuario_id
          ORDER BY CRIADO_EM DESC
        `);

      return {
        status: 200,
        jsonBody: result.recordset.map(r => ({
          ...r,
          DESTINOS: JSON.parse(r.DESTINOS || '[]'),
        })),
      };

    } catch (err) {
      context.error('Erro ao listar roteiros:', err);
      return { status: 500, jsonBody: { erro: 'Erro interno.' } };
    }
  },
});
