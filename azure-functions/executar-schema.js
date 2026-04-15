const sql = require('mssql');

const config = {
  server:   'planner-viagens-sql.database.windows.net',
  database: 'planner_viagens',
  user:     'planneradmin',
  password: 'PlannerViagens@2024!',
  options:  { encrypt: true, trustServerCertificate: false },
};

// Executa cada bloco separado por GO
const fs = require('fs');
const schemaPath = '../src/database/schema.sql';
const schema = fs.readFileSync(require('path').join(__dirname, schemaPath), 'utf8');
const blocos = schema.split(/^\s*GO\s*$/im).map(b => b.trim()).filter(Boolean);

async function run() {
  const pool = await sql.connect(config);
  console.log('Conectado ao Azure SQL.');
  let ok = 0, err = 0;

  for (const bloco of blocos) {
    try {
      await pool.request().query(bloco);
      ok++;
      process.stdout.write('.');
    } catch (e) {
      // Ignora erros de "já existe" (idempotente)
      if (e.message.includes('already exists') || e.message.includes('já existe') || e.message.includes('There is already')) {
        process.stdout.write('s'); // skip
      } else {
        console.error('\nErro no bloco:', e.message.split('\n')[0]);
        err++;
      }
    }
  }

  console.log(`\n\nConcluído: ${ok} blocos OK, ${err} erros.`);
  await pool.close();
}

run().catch(e => { console.error('Falha fatal:', e.message); process.exit(1); });
