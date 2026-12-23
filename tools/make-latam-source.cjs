// Genera src/source-latam.json desde las respuestas crudas de Apify (corte "Extranjero · remoto LATAM").
// Uso: node tools/make-latam-source.cjs <carpeta-con-los-json-crudos>
const fs = require('node:fs');
const path = require('node:path');
const dir = process.argv[2];
const RUNS = [
  { q: 'DevOps', loc: 'Latin America', file: 'latam-devops.json', runId: '7Acrbk2z8UmcMKgPv', datasetId: 'pYw9bK3HsqvCGa7jC' },
  { q: 'SRE', loc: 'Latin America', file: 'latam-sre.json', runId: 'IdFlXG99y5iGKqexM', datasetId: 'l7QTvOZn8h7OVhAEk' },
  { q: 'Site Reliability Engineer', loc: 'Latin America', file: 'latam-ser.json', runId: 'PjjVYJfeAbOjvPFCu', datasetId: 'fPityiSb6bSgdIGdd' },
  { q: 'DevOps Engineer LATAM remote', loc: 'Worldwide', file: 'latam2-a.json', runId: 'wBnIRAcNZ6glqhEgT', datasetId: 'HQybqWgAplWs2h7T1' },
  { q: 'Site Reliability Engineer LATAM remote', loc: 'Worldwide', file: 'latam2-b.json', runId: 'Xzskt8hl4EyAA1zZ1', datasetId: 'gvxlKhigDuECLLzhh' },
  { q: 'Platform Engineer Latin America', loc: 'Worldwide', file: 'latam2-c.json', runId: 'GarMg07iwyhRSyeUU', datasetId: 'cegqTBhFwFD0d5fyl' },
  { q: 'DevOps', loc: 'Worldwide', file: 'worldwide-devops-raw.json', runId: 'TxgWg4NYcYVEwfvkc', datasetId: '9IUrZedNKIQijz67U' }
];
const SELECTED = ['4504497452','4505495404','4505498249','4479205968','4504478941','4491711398',
  '4407591740','4407574884','4407582801','4407579805','4503733514','4502059820','4502057876','4502067545','4503054924'];
const REVIEWED = [...new Set(SELECTED.concat(['4504307804','4440178770','4478513356','4478507643','4472372453','4451885797','4501600340','4502027869','4504052675','4504073318','4503023891','4494185140','4504882501','4504862074','4503223246','4503131830','4407588767','4488457884','4502160064','4503208288','4440189416','4472384044','4503026879','4502922499','4504461681','4477560755','4503153013']))];
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^\uFEFF/, ''));
const byId = new Map(); let rows = 0; const queries = [];
for (const run of RUNS) {
  const items = read(run.file); rows += items.length;
  queries.push({ q: run.q, location: run.loc, count: items.length, runId: run.runId, datasetId: run.datasetId });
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
  fetchedAt: '2026-12-23T05:09:16.356Z', sourceActor: 'valig/linkedin-jobs-scraper',
  totals: { rows, uniqueIds: byId.size, reviewed: REVIEWED.length, relevantPostings: SELECTED.length },
  queries, postings
};
fs.writeFileSync(path.join(__dirname, '..', 'src', 'source-latam.json'), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out.totals), Object.keys(postings).length);
