const sql = require('mssql');

const config = {
  server: 'planner-viagens-sql.database.windows.net',
  database: 'planner_viagens',
  user: 'planneradmin',
  password: 'PlannerViagens@2024!',
  options: { encrypt: true, trustServerCertificate: false },
};

// Dados sazonais completos — 12 meses para cada destino
const SAZONAIS = [
  // FLORIANÓPOLIS
  { id:'florianopolis', mes:1,  clima:'Verão pleno',        tmin:22,tmax:32,chuva:150,icone:'☀️', temporada:'altissima',indice:2.2,hotel:480,ref:70,score:75,perfis:['casal','familia'],       eventos:[{nome:'Reveillon',tipo:'reveillon',data_inicio:'01-01',data_fim:'01-01',impacto_preco:'muito_aumenta'}] },
  { id:'florianopolis', mes:2,  clima:'Verão com chuvas',   tmin:22,tmax:31,chuva:160,icone:'🌦️',temporada:'altissima',indice:2.0,hotel:440,ref:68,score:70,perfis:['casal','aventureiro'],   eventos:[{nome:'Carnaval',tipo:'carnaval',data_inicio:'02-10',data_fim:'02-14',impacto_preco:'muito_aumenta'}] },
  { id:'florianopolis', mes:3,  clima:'Final do verão',     tmin:21,tmax:29,chuva:130,icone:'⛅', temporada:'alta',    indice:1.5,hotel:290,ref:60,score:80,perfis:['casal','familia','nomade_digital'], eventos:[] },
  { id:'florianopolis', mes:4,  clima:'Outono agradável',   tmin:18,tmax:26,chuva:90, icone:'🍂', temporada:'media',   indice:1.1,hotel:210,ref:58,score:85,perfis:['nomade_digital','casal','familia'], eventos:[] },
  { id:'florianopolis', mes:5,  clima:'Outono seco',        tmin:16,tmax:23,chuva:70, icone:'🍁', temporada:'baixa',   indice:0.85,hotel:170,ref:55,score:82,perfis:['nomade_digital','casal'], eventos:[] },
  { id:'florianopolis', mes:6,  clima:'Inverno frio',       tmin:13,tmax:20,chuva:80, icone:'🌨️',temporada:'baixa',   indice:0.80,hotel:155,ref:55,score:70,perfis:['nomade_digital'],         eventos:[] },
  { id:'florianopolis', mes:7,  clima:'Inverno com sol',    tmin:12,tmax:20,chuva:65, icone:'❄️', temporada:'media',   indice:1.2,hotel:230,ref:60,score:72,perfis:['nomade_digital','familia'], eventos:[{nome:'Festa da Tainha',tipo:'gastronomico',data_inicio:'07-01',data_fim:'07-31',impacto_preco:'neutro'}] },
  { id:'florianopolis', mes:8,  clima:'Inverno ventoso',    tmin:12,tmax:21,chuva:60, icone:'💨', temporada:'media',   indice:1.1,hotel:210,ref:58,score:73,perfis:['nomade_digital','aventureiro'], eventos:[] },
  { id:'florianopolis', mes:9,  clima:'Primavera chegando', tmin:14,tmax:23,chuva:100,icone:'🌸', temporada:'media',   indice:1.15,hotel:220,ref:60,score:78,perfis:['casal','nomade_digital','familia'], eventos:[] },
  { id:'florianopolis', mes:10, clima:'Primavera quente',   tmin:17,tmax:27,chuva:120,icone:'🌤️',temporada:'alta',    indice:1.4,hotel:270,ref:62,score:82,perfis:['casal','familia','aventureiro'], eventos:[] },
  { id:'florianopolis', mes:11, clima:'Pré-verão',          tmin:19,tmax:29,chuva:140,icone:'🌞', temporada:'alta',    indice:1.7,hotel:340,ref:65,score:78,perfis:['familia','casal'],          eventos:[] },
  { id:'florianopolis', mes:12, clima:'Verão intenso',      tmin:21,tmax:31,chuva:155,icone:'☀️', temporada:'altissima',indice:2.1,hotel:460,ref:70,score:72,perfis:['familia','casal'],         eventos:[{nome:'Natal/Reveillon',tipo:'reveillon',data_inicio:'12-24',data_fim:'12-31',impacto_preco:'muito_aumenta'}] },
  // BONITO
  { id:'bonito', mes:1,  clima:'Chuvas intensas',           tmin:22,tmax:34,chuva:220,icone:'🌧️',temporada:'alta',    indice:1.6,hotel:310,ref:60,score:50,perfis:['familia'],                  eventos:[] },
  { id:'bonito', mes:2,  clima:'Rios turbulentos',          tmin:22,tmax:33,chuva:200,icone:'⛈️',temporada:'alta',    indice:1.5,hotel:290,ref:58,score:45,perfis:[],                            eventos:[{nome:'Carnaval',tipo:'carnaval',data_inicio:'02-10',data_fim:'02-14',impacto_preco:'aumenta'}] },
  { id:'bonito', mes:3,  clima:'Final das chuvas',          tmin:21,tmax:32,chuva:160,icone:'🌦️',temporada:'media',   indice:1.2,hotel:230,ref:55,score:60,perfis:['aventureiro'],               eventos:[] },
  { id:'bonito', mes:4,  clima:'Rios clareando',            tmin:19,tmax:29,chuva:100,icone:'⛅', temporada:'media',   indice:1.1,hotel:210,ref:54,score:72,perfis:['casal','aventureiro','nomade_digital'], eventos:[] },
  { id:'bonito', mes:5,  clima:'Seco — ideal',              tmin:17,tmax:27,chuva:50, icone:'☀️', temporada:'media',   indice:1.2,hotel:230,ref:55,score:90,perfis:['familia','casal','aventureiro','nomade_digital'], eventos:[] },
  { id:'bonito', mes:6,  clima:'Seco e fresco',             tmin:15,tmax:24,chuva:30, icone:'🌤️',temporada:'alta',    indice:1.6,hotel:310,ref:60,score:95,perfis:['familia','casal','aventureiro'], eventos:[] },
  { id:'bonito', mes:7,  clima:'Alta temporada seco',       tmin:14,tmax:24,chuva:25, icone:'☀️', temporada:'altissima',indice:2.0,hotel:390,ref:65,score:92,perfis:['familia','casal','aventureiro'], eventos:[] },
  { id:'bonito', mes:8,  clima:'Seco e ensolarado',         tmin:15,tmax:26,chuva:30, icone:'☀️', temporada:'alta',    indice:1.7,hotel:330,ref:62,score:91,perfis:['familia','aventureiro','nomade_digital'], eventos:[] },
  { id:'bonito', mes:9,  clima:'Início das chuvas',         tmin:17,tmax:29,chuva:80, icone:'🌦️',temporada:'media',   indice:1.3,hotel:250,ref:57,score:78,perfis:['aventureiro','nomade_digital'], eventos:[] },
  { id:'bonito', mes:10, clima:'Chuvas crescentes',         tmin:19,tmax:31,chuva:140,icone:'🌧️',temporada:'media',   indice:1.2,hotel:230,ref:55,score:62,perfis:['aventureiro'],               eventos:[] },
  { id:'bonito', mes:11, clima:'Chuvas fortes',             tmin:21,tmax:33,chuva:190,icone:'⛈️',temporada:'alta',    indice:1.4,hotel:270,ref:58,score:52,perfis:[],                            eventos:[] },
  { id:'bonito', mes:12, clima:'Chuvas intensas',           tmin:22,tmax:34,chuva:230,icone:'🌧️',temporada:'alta',    indice:1.6,hotel:310,ref:60,score:48,perfis:[],                            eventos:[] },
  // JERICOACOARA
  { id:'jericoacoara', mes:1,  clima:'Chuvas do Nordeste',  tmin:26,tmax:33,chuva:60, icone:'🌦️',temporada:'altissima',indice:2.0,hotel:380,ref:65,score:65,perfis:['casal'],                   eventos:[] },
  { id:'jericoacoara', mes:2,  clima:'Início chuvas',       tmin:26,tmax:32,chuva:80, icone:'🌧️',temporada:'alta',    indice:1.5,hotel:290,ref:62,score:60,perfis:['casal'],                     eventos:[{nome:'Carnaval',tipo:'carnaval',data_inicio:'02-10',data_fim:'02-14',impacto_preco:'muito_aumenta'}] },
  { id:'jericoacoara', mes:3,  clima:'Chuvas máximas',      tmin:26,tmax:31,chuva:130,icone:'⛈️',temporada:'baixa',   indice:0.80,hotel:150,ref:55,score:50,perfis:['nomade_digital'],           eventos:[] },
  { id:'jericoacoara', mes:4,  clima:'Final das chuvas',    tmin:26,tmax:32,chuva:100,icone:'🌦️',temporada:'baixa',   indice:0.85,hotel:160,ref:55,score:58,perfis:['nomade_digital'],           eventos:[] },
  { id:'jericoacoara', mes:5,  clima:'Ventos chegando',     tmin:25,tmax:31,chuva:50, icone:'💨', temporada:'media',   indice:1.1,hotel:210,ref:58,score:78,perfis:['aventureiro','nomade_digital','casal'], eventos:[] },
  { id:'jericoacoara', mes:6,  clima:'Alta dos ventos',     tmin:24,tmax:31,chuva:10, icone:'🌬️',temporada:'alta',    indice:1.6,hotel:310,ref:62,score:97,perfis:['aventureiro','casal','nomade_digital'], eventos:[] },
  { id:'jericoacoara', mes:7,  clima:'Máximo dos ventos',   tmin:24,tmax:30,chuva:5,  icone:'💨', temporada:'altissima',indice:2.1,hotel:400,ref:68,score:95,perfis:['aventureiro','casal'],       eventos:[] },
  { id:'jericoacoara', mes:8,  clima:'Vento forte e seco',  tmin:24,tmax:30,chuva:5,  icone:'🌬️',temporada:'altissima',indice:2.0,hotel:380,ref:66,score:94,perfis:['aventureiro','casal','nomade_digital'], eventos:[] },
  { id:'jericoacoara', mes:9,  clima:'Ventos diminuindo',   tmin:25,tmax:31,chuva:10, icone:'⛅', temporada:'alta',    indice:1.7,hotel:330,ref:63,score:88,perfis:['aventureiro','casal','nomade_digital'], eventos:[] },
  { id:'jericoacoara', mes:10, clima:'Calma pré-chuvas',    tmin:25,tmax:32,chuva:20, icone:'🌤️',temporada:'media',   indice:1.2,hotel:230,ref:59,score:80,perfis:['casal','nomade_digital'],    eventos:[] },
  { id:'jericoacoara', mes:11, clima:'Início chuvosa',      tmin:25,tmax:32,chuva:35, icone:'🌦️',temporada:'alta',    indice:1.4,hotel:270,ref:61,score:70,perfis:['casal'],                     eventos:[] },
  { id:'jericoacoara', mes:12, clima:'Chuvas e calor',      tmin:26,tmax:33,chuva:55, icone:'🌧️',temporada:'altissima',indice:1.9,hotel:360,ref:64,score:68,perfis:['casal'],                    eventos:[] },
  // GRAMADO
  { id:'gramado', mes:1,  clima:'Verão chuvoso',    tmin:14,tmax:27,chuva:160,icone:'🌦️',temporada:'altissima',indice:2.3,hotel:500,ref:75,score:70,perfis:['familia','casal'],  eventos:[] },
  { id:'gramado', mes:2,  clima:'Verão quente',     tmin:14,tmax:26,chuva:150,icone:'⛅', temporada:'alta',    indice:1.8,hotel:380,ref:70,score:68,perfis:['familia','casal'],  eventos:[{nome:'Carnaval',tipo:'carnaval',data_inicio:'02-10',data_fim:'02-14',impacto_preco:'muito_aumenta'}] },
  { id:'gramado', mes:3,  clima:'Outono ameno',     tmin:12,tmax:23,chuva:120,icone:'🍂', temporada:'media',   indice:1.2,hotel:250,ref:62,score:80,perfis:['casal','familia','nomade_digital'], eventos:[] },
  { id:'gramado', mes:4,  clima:'Outono fresco',    tmin:9, tmax:20,chuva:90, icone:'🍁', temporada:'media',   indice:1.1,hotel:220,ref:60,score:82,perfis:['casal','nomade_digital'],           eventos:[] },
  { id:'gramado', mes:5,  clima:'Frio chegando',    tmin:6, tmax:17,chuva:100,icone:'🧥', temporada:'baixa',   indice:0.9,hotel:190,ref:58,score:78,perfis:['casal','familia'],                  eventos:[] },
  { id:'gramado', mes:6,  clima:'Inverno rigoroso', tmin:3, tmax:14,chuva:110,icone:'❄️', temporada:'media',   indice:1.3,hotel:270,ref:65,score:85,perfis:['casal','familia'],                  eventos:[] },
  { id:'gramado', mes:7,  clima:'Inverno com neve', tmin:2, tmax:13,chuva:105,icone:'⛄', temporada:'alta',    indice:1.7,hotel:360,ref:70,score:90,perfis:['casal','familia'],                  eventos:[{nome:'Festival de Cinema',tipo:'cultural',data_inicio:'07-15',data_fim:'07-25',impacto_preco:'aumenta'}] },
  { id:'gramado', mes:8,  clima:'Frio intenso',     tmin:3, tmax:15,chuva:95, icone:'🥶', temporada:'alta',    indice:1.6,hotel:340,ref:68,score:88,perfis:['casal','familia'],                  eventos:[] },
  { id:'gramado', mes:9,  clima:'Primavera fria',   tmin:6, tmax:18,chuva:130,icone:'🌸', temporada:'media',   indice:1.2,hotel:250,ref:62,score:80,perfis:['casal','familia','nomade_digital'], eventos:[] },
  { id:'gramado', mes:10, clima:'Primavera florida', tmin:9,tmax:22,chuva:140,icone:'🌺', temporada:'media',   indice:1.3,hotel:270,ref:64,score:82,perfis:['casal','familia'],                  eventos:[] },
  { id:'gramado', mes:11, clima:'Pré-Natal',        tmin:11,tmax:24,chuva:130,icone:'🎄', temporada:'alta',    indice:1.8,hotel:380,ref:72,score:92,perfis:['familia','casal'],                  eventos:[{nome:'Natal Luz',tipo:'cultural',data_inicio:'11-01',data_fim:'01-07',impacto_preco:'muito_aumenta'}] },
  { id:'gramado', mes:12, clima:'Natal Luz',        tmin:12,tmax:25,chuva:145,icone:'🎅', temporada:'altissima',indice:2.5,hotel:550,ref:80,score:88,perfis:['familia','casal'],                 eventos:[{nome:'Natal Luz',tipo:'cultural',data_inicio:'12-01',data_fim:'12-31',impacto_preco:'muito_aumenta'}] },
  // OURO PRETO
  { id:'ouro_preto', mes:1,  clima:'Chuvas de verão', tmin:16,tmax:26,chuva:250,icone:'🌧️',temporada:'alta',  indice:1.5,hotel:280,ref:55,score:62,perfis:['familia','casal'],                eventos:[{nome:'Verão Histórico',tipo:'cultural',data_inicio:'01-01',data_fim:'02-28',impacto_preco:'neutro'}] },
  { id:'ouro_preto', mes:2,  clima:'Carnaval histórico',tmin:16,tmax:25,chuva:220,icone:'🎭',temporada:'altissima',indice:2.2,hotel:420,ref:70,score:75,perfis:['aventureiro','casal'],         eventos:[{nome:'Carnaval de OP',tipo:'carnaval',data_inicio:'02-10',data_fim:'02-14',impacto_preco:'muito_aumenta'}] },
  { id:'ouro_preto', mes:3,  clima:'Chuvas diminuindo',tmin:15,tmax:24,chuva:180,icone:'🌦️',temporada:'media',indice:1.2,hotel:230,ref:55,score:70,perfis:['familia','casal','nomade_digital'],eventos:[] },
  { id:'ouro_preto', mes:4,  clima:'Outono ameno',    tmin:13,tmax:22,chuva:90, icone:'🍂', temporada:'media', indice:1.1,hotel:210,ref:52,score:82,perfis:['familia','casal','nomade_digital'], eventos:[] },
  { id:'ouro_preto', mes:5,  clima:'Seco e fresco',   tmin:10,tmax:20,chuva:40, icone:'☀️', temporada:'baixa', indice:0.85,hotel:170,ref:50,score:88,perfis:['familia','casal','aventureiro','nomade_digital'], eventos:[] },
  { id:'ouro_preto', mes:6,  clima:'Inverno seco',    tmin:8, tmax:19,chuva:20, icone:'❄️', temporada:'media', indice:1.2,hotel:230,ref:54,score:90,perfis:['familia','casal','nomade_digital'], eventos:[] },
  { id:'ouro_preto', mes:7,  clima:'Frio e seco',     tmin:7, tmax:18,chuva:15, icone:'🥶', temporada:'alta',  indice:1.6,hotel:320,ref:60,score:88,perfis:['familia','casal'],                 eventos:[{nome:'Festival de Inverno',tipo:'cultural',data_inicio:'07-01',data_fim:'07-31',impacto_preco:'aumenta'}] },
  { id:'ouro_preto', mes:8,  clima:'Seco e ventoso',  tmin:8, tmax:20,chuva:18, icone:'💨', temporada:'alta',  indice:1.5,hotel:300,ref:58,score:85,perfis:['familia','casal','aventureiro'],   eventos:[] },
  { id:'ouro_preto', mes:9,  clima:'Primavera seca',  tmin:10,tmax:22,chuva:50, icone:'🌸', temporada:'media', indice:1.2,hotel:230,ref:54,score:83,perfis:['familia','casal','nomade_digital'], eventos:[] },
  { id:'ouro_preto', mes:10, clima:'Primavera úmida', tmin:13,tmax:24,chuva:110,icone:'🌺', temporada:'media', indice:1.3,hotel:250,ref:56,score:78,perfis:['familia','casal'],                 eventos:[] },
  { id:'ouro_preto', mes:11, clima:'Chuvas voltando', tmin:15,tmax:25,chuva:160,icone:'🌦️',temporada:'alta',  indice:1.4,hotel:270,ref:57,score:70,perfis:['familia','casal'],                  eventos:[] },
  { id:'ouro_preto', mes:12, clima:'Verão chuvoso',   tmin:16,tmax:26,chuva:220,icone:'🌧️',temporada:'alta',  indice:1.6,hotel:310,ref:60,score:65,perfis:['familia','casal'],                  eventos:[] },
];

async function run() {
  const pool = await sql.connect(config);
  console.log('Conectado. Inserindo dados sazonais...');
  let ok = 0;

  for (const s of SAZONAIS) {
    try {
      await pool.request()
        .input('destino_id',      sql.NVarChar, s.id)
        .input('mes',             sql.TinyInt,  s.mes)
        .input('clima_desc',      sql.NVarChar, s.clima)
        .input('tmin',            sql.Decimal,  s.tmin)
        .input('tmax',            sql.Decimal,  s.tmax)
        .input('chuva',           sql.Decimal,  s.chuva)
        .input('icone',           sql.NVarChar, s.icone)
        .input('temporada',       sql.NVarChar, s.temporada)
        .input('indice',          sql.Decimal,  s.indice)
        .input('hotel',           sql.Decimal,  s.hotel)
        .input('refeicao',        sql.Decimal,  s.ref)
        .input('eventos',         sql.NVarChar, JSON.stringify(s.eventos))
        .input('perfis',          sql.NVarChar, JSON.stringify(s.perfis))
        .input('score',           sql.TinyInt,  s.score)
        .query(`
          INSERT INTO DADOS_SAZONAIS
            (DESTINO_ID, MES, CLIMA_DESCRICAO, TEMPERATURA_MIN, TEMPERATURA_MAX,
             PRECIPITACAO_MM, CLIMA_ICONE, TEMPORADA, INDICE_PRECO,
             DIARIA_MEDIA_HOTEL, REFEICAO_MEDIA, EVENTOS, PERFIS_RECOMENDADOS, SCORE_GERAL)
          VALUES
            (@destino_id, @mes, @clima_desc, @tmin, @tmax,
             @chuva, @icone, @temporada, @indice,
             @hotel, @refeicao, @eventos, @perfis, @score)
        `);
      ok++;
      process.stdout.write('.');
    } catch (e) {
      if (e.message.includes('Violation of UNIQUE') || e.message.includes('duplicate')) {
        process.stdout.write('s');
      } else {
        console.error(`\nErro ${s.id} mes ${s.mes}:`, e.message.split('\n')[0]);
      }
    }
  }

  console.log(`\n\nInseridos: ${ok}/${SAZONAIS.length} registros sazonais.`);
  await pool.close();
}

run().catch(e => { console.error('Falha:', e.message); process.exit(1); });
