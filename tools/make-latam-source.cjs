// Genera src/source-latam.json desde las respuestas crudas de Apify (corte "Extranjero · remoto LATAM").
// Uso: node tools/make-latam-source.cjs <carpeta-con-los-json-crudos>
const fs = require('node:fs');
const path = require('node:path');
const dir = process.argv[2];
const D7 = '7 días';
const D30 = '30 días';
const RUNS = [
  { q: 'DevOps', loc: 'Latin America', window: D7, file: 'latam-devops.json', runId: '7Acrbk2z8UmcMKgPv', datasetId: 'pYw9bK3HsqvCGa7jC' },
  { q: 'SRE', loc: 'Latin America', window: D7, file: 'latam-sre.json', runId: 'IdFlXG99y5iGKqexM', datasetId: 'l7QTvOZn8h7OVhAEk' },
  { q: 'Site Reliability Engineer', loc: 'Latin America', window: D7, file: 'latam-ser.json', runId: 'PjjVYJfeAbOjvPFCu', datasetId: 'fPityiSb6bSgdIGdd' },
  { q: 'DevOps Engineer LATAM remote', loc: 'Worldwide', window: D7, file: 'latam2-a.json', runId: 'wBnIRAcNZ6glqhEgT', datasetId: 'HQybqWgAplWs2h7T1' },
  { q: 'Site Reliability Engineer LATAM remote', loc: 'Worldwide', window: D7, file: 'latam2-b.json', runId: 'Xzskt8hl4EyAA1zZ1', datasetId: 'gvxlKhigDuECLLzhh' },
  { q: 'Platform Engineer Latin America', loc: 'Worldwide', window: D7, file: 'latam2-c.json', runId: 'GarMg07iwyhRSyeUU', datasetId: 'cegqTBhFwFD0d5fyl' },
  { q: 'DevOps', loc: 'Worldwide', window: D7, file: 'worldwide-devops-raw.json', runId: 'TxgWg4NYcYVEwfvkc', datasetId: '9IUrZedNKIQijz67U' },
  { q: 'DevOps', loc: 'Latin America', window: D30, file: 'l30-devops.json', runId: 'F3dQYsBfU1vBTm3pY', datasetId: 'V7q1p48zqpCgPYW7w' },
  { q: 'SRE', loc: 'Latin America', window: D30, file: 'l30-sre.json', runId: 'JdEhEPt0z22BDOi72', datasetId: '2KE5ndTpcwmuVkOfX' },
  { q: 'Site Reliability Engineer', loc: 'Latin America', window: D30, file: 'l30-ser.json', runId: 'ya4Jsr8vYbeaqPDFA', datasetId: 'WsOyvArpnfVfohqLe' },
  { q: 'DevOps Engineer LATAM remote', loc: 'Worldwide', window: D30, file: 'l30-a.json', runId: 'nlx5VQ6HcnGca4Qbu', datasetId: 'e9Fp7tFJnciZuBxJ7' },
  { q: 'Site Reliability Engineer LATAM remote', loc: 'Worldwide', window: D30, file: 'l30-b.json', runId: 'VgUKMrbb21ww4rR1X', datasetId: 'goSxIXJmveouhRuAG' },
  { q: 'Platform Engineer Latin America', loc: 'Worldwide', window: D30, file: 'l30-c.json', runId: 'TRZSZITz80RBFXpS5', datasetId: 'xV3SoHsPWYy7zhfIG' }
];
const SELECTED = [
  // primera tanda (7 días)
  '4504497452', '4505495404', '4505498249', '4479205968', '4504478941', '4491711398',
  '4407591740', '4407574884', '4407582801', '4407579805', '4407584790',
  '4503733514', '4502059820', '4502057876', '4502067545', '4503054924',
  // segunda tanda (30 días)
  '4501287595', '4504530821', '4504530815', '4504536506', '4504542283', '4358371813',
  '4468305330', '4468321009', '4468317026', '4468301996', '4468300983', '4468317024', '4468317022', '4467900415',
  '4495542554', '4495807953', '4501801823', '4496583291', '4498101498', '4496579508', '4476690527',
  '4505499072', '4505492617', '4497018278', '4487013561', '4505487728', '4497004824', '4487012641',
  '4487023510', '4487011617', '4505488818', '4505493644'
];
const REVIEWED_EXTRA = [
  '4504307804', '4440178770', '4478513356', '4478507643', '4472372453', '4451885797', '4501600340', '4502027869',
  '4504052675', '4504073318', '4503023891', '4494185140', '4504882501', '4504862074', '4503223246', '4503131830',
  '4407588767', '4488457884', '4502160064', '4503208288', '4440189416', '4472384044', '4503026879', '4502922499',
  '4504461681', '4477560755', '4503153013',
  '4498324290', '4499762571', '4496639246', '4498784586', '4498777938', '4455894531', '4420986141', '4458584619',
  '4496926460', '4489630873', '4490522401', '4417420829'
];
const REVIEWED = [...new Set(SELECTED.concat(REVIEWED_EXTRA))];
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^\uFEFF/, ''));
const byId = new Map(); let rows = 0; const queries = [];
for (const run of RUNS) {
  const items = read(run.file); rows += items.length;
  queries.push({ q: run.q, location: run.loc, window: run.window, count: items.length, runId: run.runId, datasetId: run.datasetId });
  for (const it of items) if (!byId.has(it.id)) byId.set(it.id, it);
}
const postings = {};
for (const id of SELECTED) {
  const it = byId.get(id); if (!it) throw new Error('falta ' + id);
  postings[id] = {
    id, title: String(it.title).replace(/\s+/g, ' ').trim(), company: it.companyName, location: it.location,
    postedDate: String(it.postedDate).slice(0, 10), postedTimeAgo: it.postedTimeAgo, salary: it.salary || '',
    url: it.url, experienceLevel: it.experienceLevel, contractType: it.contractType, applyType: it.applyType
  };
}
const missing = REVIEWED.filter((id) => !byId.has(id));
if (missing.length) throw new Error('revisados ausentes: ' + missing);
const out = {
  fetchedAt: '2026-12-23T15:03:30.348Z', sourceActor: 'valig/linkedin-jobs-scraper',
  totals: { rows, uniqueIds: byId.size, reviewed: REVIEWED.length, relevantPostings: SELECTED.length },
  queries, postings
};
fs.writeFileSync(path.join(__dirname, '..', 'src', 'source-latam.json'), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out.totals), Object.keys(postings).length);
