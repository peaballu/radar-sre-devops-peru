#!/usr/bin/env node
'use strict';

// Build estático de Radar de guardia.
// Entradas: src/dataset.js (curaduría), src/source-meta.json (metadatos de Apify),
// src/index.template.html, src/css/*.css, src/js/*.js, src/fonts y vendor/charts.js.
// Salidas: index.html autocontenido, data.json y radar-sre-devops-peru.csv.

const fs = require('node:fs');
const path = require('node:path');
const { QUERIES, TAG_GROUPS, JOBS, LATAM_JOBS, LATAM_REVIEW } = require('./src/dataset.js');

const readDir = (dir, ext) => fs.readdirSync(path.join(ROOT, dir))
  .filter((name) => name.endsWith(ext))
  .sort()
  .map((name) => fs.readFileSync(path.join(ROOT, dir, name), 'utf8'))
  .join('\n');

const ROOT = __dirname;
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const readJson = (p) => JSON.parse(read(p));
const write = (p, data) => fs.writeFileSync(path.join(ROOT, p), data, 'utf8');
const assert = (cond, message) => { if (!cond) throw new Error('Build detenido: ' + message); };

const source = readJson('src/source-meta.json');
const latamSource = readJson('src/source-latam.json');
const chartsPath = process.env.RADAR_CHARTS_PATH
  || path.join(ROOT, 'vendor', 'charts.js');
const charts = fs.readFileSync(chartsPath, 'utf8');

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const two = (n) => (n < 10 ? '0' : '') + n;

function zonedParts(date, offsetHours) {
  const d = new Date(date.getTime() + offsetHours * 3600 * 1000);
  return {
    day: d.getUTCDate(),
    month: MONTHS[d.getUTCMonth()],
    year: d.getUTCFullYear(),
    time: two(d.getUTCHours()) + ':' + two(d.getUTCMinutes())
  };
}

function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
function formatShort(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

function parseAgo(raw) {
  const text = String(raw || '').trim().toLowerCase();
  const m = /^(\d+)\+?\s+(minute|hour|day|week|month|year)s?\s+ago/.exec(text);
  if (!m) return 100000 + (text.length || 0);
  const n = Number(m[1]);
  const factor = { minute: 1 / 60, hour: 1, day: 24, week: 168, month: 730, year: 8760 }[m[2]];
  return n * factor;
}

function timeAgoEs(raw) {
  const text = String(raw || '').trim();
  const m = /^(\d+)\+?\s+(minute|hour|day|week|month|year)s?\s+ago/i.exec(text);
  if (!m) {
    if (/just now|now/i.test(text)) return 'hace instantes';
    return text ? 'hace ' + text : 'fecha no indicada';
  }
  const n = Number(m[1]);
  const unit = m[2].toLowerCase();
  if (unit === 'minute') return `hace ${n} min`;
  if (unit === 'hour') return `hace ${n} h`;
  if (unit === 'day') return `hace ${n} día${n === 1 ? '' : 's'}`;
  if (unit === 'week') return `hace ${n} semana${n === 1 ? '' : 's'}`;
  if (unit === 'month') return `hace ${n} mes${n === 1 ? '' : 'es'}`;
  return `hace ${n} año${n === 1 ? '' : 's'}`;
}

// ---------- validación de la curaduría contra la respuesta original ----------
const allowedModalities = new Set(['Remoto', 'Híbrido', 'No especificado']);
const categoryOrder = ['Todas', 'DevOps', 'SRE', 'DevSecOps', 'CloudOps', 'MLOps', 'AIOps'];
const groupTags = TAG_GROUPS.flatMap((g) => g.tags);
assert(new Set(groupTags).size === groupTags.length, 'TAG_GROUPS tiene etiquetas repetidas.');
assert(new Set(JOBS.map((j) => j.id)).size === JOBS.length, 'hay IDs de vacante repetidos.');

const seenRelevant = new Set();
const alternates = [];
for (const job of JOBS) {
  const raw = source.postings[job.id];
  assert(raw, `falta el aviso ${job.id} en source-meta.json.`);
  assert(allowedModalities.has(job.modality), `modalidad no prevista en ${job.id}.`);
  assert(categoryOrder.includes(job.category), `categoría no prevista en ${job.id}.`);
  assert(Array.isArray(job.requirements) && job.requirements.length > 0, `faltan requisitos en ${job.id}.`);
  assert(job.summary && job.salaryNote && job.modalityDetail, `faltan notas editoriales en ${job.id}.`);
  assert(new Set(job.stack).size === job.stack.length, `stack duplicado en ${job.id}.`);
  for (const tag of job.stack) assert(groupTags.includes(tag), `etiqueta sin grupo en ${job.id}: ${tag}.`);
  assert(source.totals.hosts.every((h) => h === 'pe.linkedin.com'), 'hay URLs fuera de LinkedIn Perú.');
  assert(/^https:\/\/pe\.linkedin\.com\/jobs\/view\//.test(raw.url), `URL no directa en ${job.id}.`);
  seenRelevant.add(job.id);
  for (const alt of job.alternates || []) {
    const altRaw = source.postings[alt.id];
    assert(altRaw, `falta el aviso alterno ${alt.id}.`);
    assert(/^https:\/\/pe\.linkedin\.com\/jobs\/view\//.test(altRaw.url), `URL alterna no directa en ${alt.id}.`);
    seenRelevant.add(alt.id);
    alternates.push(alt.id);
  }
}
assert(seenRelevant.size === Object.keys(source.postings).length, 'source-meta.json contiene avisos relevantes sin asignar.');
assert(seenRelevant.size === 25, `se esperaban 25 avisos relevantes, hay ${seenRelevant.size}.`);
assert(alternates.length === 3, 'se esperaban 3 avisos alternos agrupados.');
assert(source.totals.rows === 150 && source.totals.uniqueIds === 75, 'totales de origen inesperados.');
assert(QUERIES.length === 3, 'se esperaban tres consultas.');
const queriesMeta = QUERIES.map((q) => {
  const fromSource = source.queries.find((x) => x.q === q.q);
  assert(fromSource, `falta el conteo de la consulta ${q.q}.`);
  return { ...q, results: fromSource.count };
});
assert(queriesMeta.every((q) => q.results === 50), 'alguna consulta no llegó al límite de 50.');

// ---------- enriquecimiento ----------
const jobs = JOBS.map((job) => {
  const raw = source.postings[job.id];
  const published = String(raw.salary || '').trim();
  const altList = (job.alternates || []).map((alt) => {
    const altRaw = source.postings[alt.id];
    const firstPlace = alt.location ? String(alt.location).split(',')[0].trim() : '';
    return {
      ...alt,
      location: alt.location || altRaw.location,
      url: altRaw.url,
      postedDate: altRaw.postedDate,
      postedAgoEs: timeAgoEs(altRaw.postedTimeAgo),
      sourceTitle: altRaw.title,
      linkLabel: firstPlace ? `Ver publicación para ${firstPlace}` : 'Ver aviso variante en LinkedIn'
    };
  });
  return {
    ...job,
    scope: 'peru',
    sourceTitle: raw.title,
    url: raw.url,
    postedDate: raw.postedDate,
    postedDateLabel: formatDate(raw.postedDate),
    postedDateShort: formatShort(raw.postedDate),
    postedTimeAgo: raw.postedTimeAgo,
    postedAgoEs: timeAgoEs(raw.postedTimeAgo),
    hoursAgo: parseAgo(raw.postedTimeAgo),
    salaryPublished: Boolean(published),
    salary: published || 'No especificado',
    sourceLocation: raw.location,
    alternates: altList
  };
});

// ---------- corte «Extranjero · remoto LATAM» ----------
const latamLevels = new Set(['explicit', 'anywhere']);
const directLinkedIn = /^https:\/\/[a-z]{2,3}\.linkedin\.com\/jobs\/view\//;
assert(new Set(LATAM_JOBS.map((j) => j.id)).size === LATAM_JOBS.length, 'hay IDs LATAM repetidos.');
const latamSeen = new Set();
for (const job of LATAM_JOBS) {
  const raw = latamSource.postings[job.id];
  assert(raw, `falta el aviso LATAM ${job.id} en source-latam.json.`);
  assert(job.scope === 'latam', `alcance inesperado en ${job.id}.`);
  assert(job.modality === 'Remoto', `una vacante LATAM debe ser remota: ${job.id}.`);
  assert(job.latam && latamLevels.has(job.latam.level) && job.latam.evidence, `falta la evidencia de elegibilidad en ${job.id}.`);
  assert(categoryOrder.includes(job.category), `categoría no prevista en ${job.id}.`);
  assert(Array.isArray(job.requirements) && job.requirements.length > 0, `faltan requisitos en ${job.id}.`);
  assert(job.summary && job.salaryNote && job.modalityDetail, `faltan notas editoriales en ${job.id}.`);
  assert(new Set(job.stack).size === job.stack.length, `stack duplicado en ${job.id}.`);
  for (const tag of job.stack) assert(groupTags.includes(tag), `etiqueta sin grupo en ${job.id}: ${tag}.`);
  assert(directLinkedIn.test(raw.url), `URL no directa en ${job.id}.`);
  assert(!source.postings[job.id], `${job.id} ya está en el corte de Perú.`);
  latamSeen.add(job.id);
  for (const alt of job.alternates || []) {
    const altRaw = latamSource.postings[alt.id];
    assert(altRaw && directLinkedIn.test(altRaw.url), `aviso alterno LATAM inválido: ${alt.id}.`);
    latamSeen.add(alt.id);
  }
}
assert(latamSeen.size === Object.keys(latamSource.postings).length, 'source-latam.json contiene avisos sin asignar.');
assert(latamSeen.size === latamSource.totals.relevantPostings, 'el total de avisos relevantes LATAM no coincide.');

const latamJobs = LATAM_JOBS.map((job) => {
  const raw = latamSource.postings[job.id];
  const published = String(raw.salary || '').trim();
  const altList = (job.alternates || []).map((alt) => {
    const altRaw = latamSource.postings[alt.id];
    const firstPlace = alt.location ? String(alt.location).split(',')[0].trim() : '';
    return {
      ...alt,
      url: altRaw.url,
      postedDate: altRaw.postedDate,
      postedAgoEs: timeAgoEs(altRaw.postedTimeAgo),
      sourceTitle: altRaw.title,
      linkLabel: firstPlace ? `Ver publicación para ${firstPlace}` : 'Ver aviso variante en LinkedIn'
    };
  });
  return {
    ...job,
    sourceTitle: raw.title,
    url: raw.url,
    postedDate: raw.postedDate,
    postedDateLabel: formatDate(raw.postedDate),
    postedDateShort: formatShort(raw.postedDate),
    postedTimeAgo: raw.postedTimeAgo,
    postedAgoEs: timeAgoEs(raw.postedTimeAgo),
    hoursAgo: parseAgo(raw.postedTimeAgo),
    salaryPublished: Boolean(job.salaryPublished || published),
    salary: job.salaryOverride || published || 'No especificado',
    sourceLocation: raw.location,
    alternates: altList
  };
});
const latamCompanies = new Set(latamJobs.map((j) => j.company));
const latamLocal = zonedParts(new Date(latamSource.fetchedAt), -5);
const latamFunnel = {
  results: latamSource.totals.rows,
  unique: latamSource.totals.uniqueIds,
  reviewed: latamSource.totals.reviewed,
  relevantPostings: latamSeen.size,
  roles: latamJobs.length,
  companies: latamCompanies.size,
  groupedPostings: latamSeen.size - latamJobs.length,
  explicit: latamJobs.filter((j) => j.latam.level === 'explicit').length,
  anywhere: latamJobs.filter((j) => j.latam.level === 'anywhere').length,
  salaryPublished: latamJobs.filter((j) => j.salaryPublished).length
};
const latamMeta = {
  source: 'LinkedIn (búsquedas en Latinoamérica y mundial)',
  snapshot: {
    fetchedAt: latamSource.fetchedAt,
    localFull: `${latamLocal.day} ${latamLocal.month} ${latamLocal.year} · ${latamLocal.time} PET`,
    localShort: `${latamLocal.day} ${latamLocal.month} · ${latamLocal.time} PET`
  },
  funnel: latamFunnel,
  queries: latamSource.queries,
  excludedReasons: LATAM_REVIEW.excludedReasons
};

const uniqueTags = [...new Set(jobs.flatMap((j) => j.stack))];
const tagAssignments = jobs.reduce((n, j) => n + j.stack.length, 0);
const companies = new Set(jobs.map((j) => j.company));
const local = zonedParts(new Date(source.fetchedAt), -5);
const utc = zonedParts(new Date(source.fetchedAt), 0);
const localDateLabel = `${local.day} ${local.month} ${local.year}`;
const utcDateLabel = `${utc.day} ${utc.month} ${utc.year}`;
const localShort = `${local.day} ${local.month} · ${local.time} PET`;

const payload = {
  meta: {
    product: 'Radar de guardia',
    generatedAt: new Date().toISOString(),
    actor: source.sourceActor,
    source: 'LinkedIn Perú',
    datePosted: 'r604800',
    windowDays: 7,
    snapshot: {
      fetchedAt: source.fetchedAt,
      localDateLabel,
      localFull: `${localDateLabel} · ${local.time} PET`,
      localShort,
      utcFull: `${utcDateLabel} · ${utc.time} UTC`
    },
    funnel: {
      results: source.totals.rows,
      unique: source.totals.uniqueIds,
      reviewed: 32,
      excludedAfterReview: 7,
      relevantPostings: seenRelevant.size,
      roles: jobs.length,
      companies: companies.size,
      groupedPostings: alternates.length,
      uniqueTags: uniqueTags.length,
      tagAssignments,
      emptySalaryRows: source.totals.emptySalary,
      emptyApplyUrlRows: source.totals.emptyApplyUrl
    },
    queries: queriesMeta,
    categoryOrder,
    latam: latamMeta
  },
  tagGroups: TAG_GROUPS,
  jobs: [...jobs, ...latamJobs]
};

assert(payload.meta.funnel.roles === 22 && payload.meta.funnel.companies === 16, 'totales de la curaduría inesperados.');
const allUsedTags = new Set([...jobs, ...latamJobs].flatMap((j) => j.stack));
assert(allUsedTags.size === groupTags.length, 'hay etiquetas del grupo que no aparecen en las vacantes.');

// ---------- overlay opcional: actualización en vivo (src/live-snapshot.json) ----------
const liveSnapshotPath = path.join(ROOT, 'src', 'live-snapshot.json');
function resolveAlternates(alternatesList, postingsMap) {
  return (alternatesList || []).map((alt) => {
    const altRaw = postingsMap[alt.id];
    if (!altRaw) return alt.url ? alt : null;
    const firstPlace = alt.location ? String(alt.location).split(',')[0].trim() : '';
    return {
      ...alt,
      location: alt.location || altRaw.location,
      url: altRaw.url,
      postedDate: altRaw.postedDate,
      postedAgoEs: timeAgoEs(altRaw.postedTimeAgo),
      sourceTitle: altRaw.title,
      linkLabel: firstPlace ? `Ver publicación para ${firstPlace}` : 'Ver aviso variante en LinkedIn'
    };
  }).filter(Boolean);
}

function hydrateLiveJob(rawJob, scope, postingsMap) {
  const postedDate = String(rawJob.postedDate || '').slice(0, 10);
  const postedTimeAgo = rawJob.postedTimeAgo || '';
  const published = String(rawJob.rawSalary || rawJob.salary || '').trim();
  const isNoSpec = !published || /^no especificado$/i.test(published);
  const hasSalary = Boolean(rawJob.salaryPublished || !isNoSpec);
  const salaryValue = rawJob.salaryOverride || (!isNoSpec ? published : 'No especificado');
  return {
    ...rawJob,
    scope,
    postedDate,
    postedDateLabel: /^\d{4}-\d{2}-\d{2}$/.test(postedDate) ? formatDate(postedDate) : postedDate,
    postedDateShort: /^\d{4}-\d{2}-\d{2}$/.test(postedDate) ? formatShort(postedDate) : postedDate,
    postedTimeAgo,
    postedAgoEs: timeAgoEs(postedTimeAgo),
    hoursAgo: parseAgo(postedTimeAgo),
    salaryPublished: hasSalary,
    salary: salaryValue,
    stack: (rawJob.stack || []).filter((tag) => groupTags.includes(tag)),
    alternates: resolveAlternates(rawJob.alternates, postingsMap)
  };
}

let finalJobs = jobs;
let finalLatamJobs = latamJobs;
if (fs.existsSync(liveSnapshotPath)) {
  const live = JSON.parse(fs.readFileSync(liveSnapshotPath, 'utf8'));
  const liveDate = new Date(live.fetchedAt);
  const liveLocal = zonedParts(liveDate, -5);
  const liveUtc = zonedParts(liveDate, 0);
  const liveLocalDate = `${liveLocal.day} ${liveLocal.month} ${liveLocal.year}`;
  const liveUtcDate = `${liveUtc.day} ${liveUtc.month} ${liveUtc.year}`;
  const liveLocalShort = `${liveLocal.day} ${liveLocal.month} · ${liveLocal.time} PET`;

  if (live.peru && Array.isArray(live.peru.jobs)) {
    finalJobs = live.peru.jobs.map((j) => hydrateLiveJob(j, 'peru', source.postings));
    const liveCompanies = new Set(finalJobs.map((j) => j.company));
    const liveUniqueTags = [...new Set(finalJobs.flatMap((j) => j.stack))];
    const liveTagAssignments = finalJobs.reduce((n, j) => n + j.stack.length, 0);
    payload.meta.datePosted = live.datePosted || payload.meta.datePosted;
    payload.meta.windowDays = live.windowDays || payload.meta.windowDays;
    payload.meta.snapshot = {
      fetchedAt: live.fetchedAt,
      localDateLabel: liveLocalDate,
      localFull: `${liveLocalDate} · ${liveLocal.time} PET`,
      localShort: liveLocalShort,
      utcFull: `${liveUtcDate} · ${liveUtc.time} UTC`
    };
    payload.meta.funnel = {
      ...payload.meta.funnel,
      results: live.peru.totals.rows,
      unique: live.peru.totals.uniqueIds,
      reviewed: live.peru.totals.reviewed,
      excludedAfterReview: live.peru.totals.excludedAfterReview,
      relevantPostings: live.peru.totals.relevantPostings,
      roles: finalJobs.length,
      companies: liveCompanies.size,
      groupedPostings: 0,
      uniqueTags: liveUniqueTags.length,
      tagAssignments: liveTagAssignments
    };
    payload.meta.queries = live.peru.queries.map((q) => ({ ...q, results: q.count }));
  }

  if (live.latam && Array.isArray(live.latam.jobs)) {
    finalLatamJobs = live.latam.jobs.map((j) => hydrateLiveJob(j, 'latam', latamSource.postings));
    const liveLatamCompanies = new Set(finalLatamJobs.map((j) => j.company));
    payload.meta.latam = {
      ...payload.meta.latam,
      snapshot: {
        fetchedAt: live.fetchedAt,
        localFull: `${liveLocalDate} · ${liveLocal.time} PET`,
        localShort: liveLocalShort
      },
      funnel: {
        results: live.latam.totals.rows,
        unique: live.latam.totals.uniqueIds,
        reviewed: live.latam.totals.reviewed,
        relevantPostings: live.latam.totals.relevantPostings,
        roles: finalLatamJobs.length,
        companies: liveLatamCompanies.size,
        groupedPostings: 0,
        explicit: finalLatamJobs.filter((j) => j.latam && j.latam.level === 'explicit').length,
        anywhere: finalLatamJobs.filter((j) => j.latam && j.latam.level === 'anywhere').length,
        salaryPublished: finalLatamJobs.filter((j) => j.salaryPublished).length
      },
      queries: live.latam.queries
    };
  }

  payload.meta.live = {
    fetchedAt: live.fetchedAt,
    scope: live.scope,
    windowDays: live.windowDays,
    fromDate: live.fromDate,
    toDate: live.toDate,
    limitPerQuery: live.limitPerQuery,
    fromLabel: formatDate(live.fromDate),
    toLabel: formatDate(live.toDate),
    peruAutoAdded: live.peru ? live.peru.totals.autoAdded : 0,
    latamAutoAdded: live.latam ? live.latam.totals.autoAdded : 0
  };
  payload.jobs = [...finalJobs, ...finalLatamJobs];
}

// ---------- exportes ----------
const sortedRecent = [...finalJobs, ...finalLatamJobs].sort((a, b) => b.postedDate.localeCompare(a.postedDate) || a.hoursAgo - b.hoursAgo);
const CSV_COLUMNS = [
  'alcance', 'puesto', 'empresa', 'ubicacion', 'modalidad', 'categoria', 'sueldo', 'stack',
  'publicado', 'publicado_relativo', 'enlace', 'id', 'experiencia', 'contrato',
  'resumen', 'nota_sueldo', 'nota_agrupacion', 'salvedad', 'evidencia_latam'
];
const csvCell = (value) => '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"';
const csvRow = (job) => [
  job.scope === 'latam' ? 'Extranjero · remoto LATAM' : 'Perú', job.title, job.company, job.location, job.modality, job.category, job.salary, job.stack.join('; '),
  job.postedDate, job.postedAgoEs, job.url, job.id, job.experience, job.contract,
  job.summary, job.salaryNote, job.groupNote || '', job.caveat || (job.latam ? job.latam.caveat : '') || '', job.latam ? job.latam.evidence : ''
].map(csvCell).join(',');
const csv = '\uFEFF' + [CSV_COLUMNS.map(csvCell).join(','), ...sortedRecent.map(csvRow)].join('\r\n') + '\r\n';
write('radar-sre-devops-peru.csv', csv);
write('data.json', JSON.stringify(payload, null, 2) + '\n');

// ---------- fuentes incrustadas ----------
const fontMeta = readJson('src/fonts/fonts-meta.json');
const fontCss = fontMeta.map((f) => {
  const bytes = fs.readFileSync(path.join(ROOT, 'src/fonts', f.name));
  const isCodeFace = /Mono$/.test(f.fam);
  const note = isCodeFace ? ' /* taste-skill-ignore: segunda cara para IDs y claves, según la dirección recibida. */' : '';
  return `@font-face { font-family: "${f.fam}"; font-style: normal; font-weight: ${f.wt}; font-display: swap; src: url(data:font/woff2;base64,${bytes.toString('base64')}) format("woff2"); }${note}`;
}).join('\n');

const safeJson = JSON.stringify(payload)
  .replace(/</g, '\\u003c')
  .replace(/>/g, '\\u003e')
  .replace(/&/g, '\\u0026')
  .replace(/\u2028/g, '\\u2028')
  .replace(/\u2029/g, '\\u2029');

const template = read('src/index.template.html');
const replacements = {
  '/*__FONT_CSS__*/': fontCss,
  '/*__STYLES__*/': readDir('src/css', '.css'),
  '/*__CHARTS__*/': charts,
  '/*__APP__*/': readDir('src/js', '.js'),
  '/*__DATA_JSON__*/': safeJson
};
let html = template;
for (const [token, value] of Object.entries(replacements)) {
  assert(html.includes(token), `la plantilla no contiene el marcador ${token}.`);
  html = html.split(token).join(value);
}
write('index.html', html);

const kb = (n) => Math.round(n / 1024) + ' KB';
const finalCompanyCount = new Set(finalJobs.map((j) => j.company)).size;
const finalTagCount = new Set(finalJobs.flatMap((j) => j.stack)).size;
console.log(`Radar de guardia construido: ${finalJobs.length} vacantes Perú + ${finalLatamJobs.length} LATAM (${finalCompanyCount} empresas Perú, ${finalTagCount} etiquetas Perú).${payload.meta.live ? ' [LIVE]' : ''}`);
console.log(`  index.html  ${kb(Buffer.byteLength(html))}`);
console.log(`  data.json   ${kb(Buffer.byteLength(JSON.stringify(payload, null, 2)))}`);
console.log(`  CSV         ${kb(Buffer.byteLength(csv))} · ${sortedRecent.length} filas`);
