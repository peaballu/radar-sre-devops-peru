#!/usr/bin/env node
'use strict';

// Recupera vacantes recientes desde Apify (valig/linkedin-jobs-scraper),
// filtra estrictamente la ventana solicitada (por defecto 14 días hasta hoy en PET),
// reutiliza la curaduría existente cuando el ID ya existe en src/dataset.js
// y extrae campos estructurados para las ofertas nuevas.
//
// Salida: src/live-snapshot.json (consumido por build.js).
// Uso:
//   APIFY_TOKEN=... node tools/refresh-jobs.cjs [--scope ambos|peru|latam] [--days 14] [--limit 50]
//   node tools/refresh-jobs.cjs --from-dir <carpeta-con-json> [--scope ambos] [--days 14]

const fs = require('node:fs');
const path = require('node:path');
const { TAG_GROUPS, JOBS, LATAM_JOBS } = require('../src/dataset.js');

const ROOT = path.join(__dirname, '..');
const ACTOR = 'valig~linkedin-jobs-scraper';
const ACTOR_DISPLAY = 'valig/linkedin-jobs-scraper';
const API_BASE = 'https://api.apify.com/v2';
const PET_OFFSET_MS = -5 * 3600 * 1000;

const PERU_QUERIES = [
  { q: 'DevOps', location: 'Peru' },
  { q: 'SRE', location: 'Peru' },
  { q: 'Site Reliability Engineer', location: 'Peru' }
];

const LATAM_QUERIES = [
  { q: 'DevOps', location: 'Latin America' },
  { q: 'SRE', location: 'Latin America' },
  { q: 'Site Reliability Engineer', location: 'Latin America' },
  { q: 'DevOps Engineer LATAM remote', location: 'Worldwide' },
  { q: 'Site Reliability Engineer LATAM remote', location: 'Worldwide' },
  { q: 'Platform Engineer Latin America', location: 'Worldwide' }
];

function parseArgs(argv) {
  const args = {
    scope: process.env.REFRESH_SCOPE || 'ambos',
    days: Number(process.env.REFRESH_DAYS || 14),
    limit: Number(process.env.REFRESH_LIMIT || 50),
    fromDir: null,
    output: path.join(ROOT, 'src', 'live-snapshot.json')
  };
  for (let i = 2; i < argv.length; i += 1) {
    const flag = argv[i];
    if (flag === '--scope' && argv[i + 1]) args.scope = argv[++i];
    else if (flag === '--days' && argv[i + 1]) args.days = Number(argv[++i]);
    else if (flag === '--limit' && argv[i + 1]) args.limit = Number(argv[++i]);
    else if (flag === '--from-dir' && argv[i + 1]) args.fromDir = argv[++i];
    else if (flag === '--output' && argv[i + 1]) args.output = path.resolve(argv[++i]);
  }
  if (!['ambos', 'peru', 'latam'].includes(args.scope)) {
    throw new Error(`Alcance inválido: "${args.scope}". Usa ambos, peru o latam.`);
  }
  if (!Number.isFinite(args.days) || args.days < 1 || args.days > 30) {
    throw new Error(`Ventana de días inválida: "${args.days}". Usa un entero entre 1 y 30.`);
  }
  if (!Number.isFinite(args.limit) || args.limit < 5 || args.limit > 200) {
    throw new Error(`Límite inválido: "${args.limit}". Usa un entero entre 5 y 200.`);
  }
  args.days = Math.round(args.days);
  args.limit = Math.round(args.limit);
  return args;
}

function petIsoDate(date) {
  const shifted = new Date(date.getTime() + PET_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function shiftIsoDate(iso, deltaDays) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d) + deltaDays * 86400000);
  return dt.toISOString().slice(0, 10);
}

function datePostedParam(days) {
  if (days <= 1) return 'r86400';
  if (days <= 7) return 'r604800';
  return 'r2592000';
}

function cleanText(raw) {
  return String(raw || '')
    .replace(/\r\n?/g, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ---------- Apify REST client ----------
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function apifyRequest(urlPath, token, options = {}) {
  const url = `${API_BASE}${urlPath}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {})
  };
  const res = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Apify API ${res.status} en ${urlPath}: ${text.slice(0, 300)}`);
  }
  return res.json();
}

async function runApifyQuery(query, days, limit, token) {
  const input = {
    keywords: query.q,
    location: query.location,
    datePosted: datePostedParam(days),
    limit
  };
  console.log(`→ Apify: "${query.q}" (${query.location}) · ${input.datePosted} · límite ${limit}`);
  const started = await apifyRequest(`/acts/${ACTOR}/runs`, token, { method: 'POST', body: input });
  const run = started.data;
  if (!run || !run.id || !run.defaultDatasetId) {
    throw new Error(`Respuesta inesperada al iniciar Apify para "${query.q}" (${query.location}).`);
  }

  const deadline = Date.now() + 8 * 60 * 1000;
  let status = run.status;
  while (status === 'READY' || status === 'RUNNING') {
    if (Date.now() > deadline) {
      throw new Error(`Timeout esperando run ${run.id} (${query.q} · ${query.location}).`);
    }
    await sleep(5000);
    const poll = await apifyRequest(`/actor-runs/${run.id}`, token);
    status = poll.data && poll.data.status;
  }

  if (status !== 'SUCCEEDED') {
    throw new Error(`Run ${run.id} terminó con estado ${status} (${query.q} · ${query.location}).`);
  }

  const items = await apifyRequest(`/datasets/${run.defaultDatasetId}/items?clean=true&limit=${limit}`, token);
  const rows = Array.isArray(items) ? items : [];
  console.log(`  ✓ ${rows.length} avisos (run ${run.id})`);
  return {
    meta: {
      q: query.q,
      location: query.location,
      window: `${days} días`,
      count: rows.length,
      runId: run.id,
      datasetId: run.defaultDatasetId
    },
    items: rows
  };
}

// ---------- Clasificación y extracción editorial automática ----------
const ALL_TAGS = TAG_GROUPS.flatMap((g) => g.tags);

const TAG_PATTERNS = ALL_TAGS.map((tag) => {
  let pattern;
  switch (tag) {
    case 'Cloud': pattern = /\b(?:cloud[- ]native|multi[- ]cloud|cloud infrastructure|nube pública|arquitectura cloud|servicios cloud)\b/i; break;
    case 'Google Cloud': pattern = /\b(?:google cloud|\bgcp\b)/i; break;
    case 'AWS': pattern = /\b(?:aws|amazon web services)\b/i; break;
    case 'Azure': pattern = /\bazure\b/i; break;
    case 'Kubernetes': pattern = /\b(?:kubernetes|k8s)\b/i; break;
    case 'ARM templates': pattern = /\barm templates?\b|\bplantillas arm\b/i; break;
    case 'AWS CDK': pattern = /\b(?:aws cdk|\bcdk\b)\b/i; break;
    case 'IaC': pattern = /\b(?:infrastructure as code|infraestructura como código|\biac\b)\b/i; break;
    case 'CI/CD': pattern = /\bci\s*\/\s*cd\b|\bcontinuous integration\b|\bintegración continua\b/i; break;
    case 'GitHub Actions': pattern = /\bgithub actions\b/i; break;
    case 'GitLab CI': pattern = /\bgitlab(?:\s*ci(?:\/cd)?)?\b/i; break;
    case 'Azure DevOps': pattern = /\bazure devops\b/i; break;
    case 'Argo CD': pattern = /\bargo\s*cd\b/i; break;
    case 'FluxCD': pattern = /\bflux\s*cd\b|\bfluxcd\b/i; break;
    case 'Git': pattern = /\bgit\b(?!hub|lab)/i; break;
    case 'GitHub': pattern = /\bgithub\b(?!\s+(?:actions|advanced))/i; break;
    case 'Cloud Build': pattern = /\bcloud build\b/i; break;
    case 'Log Analytics (KQL)': pattern = /\blog analytics\b|\bkql\b/i; break;
    case 'Application Insights': pattern = /\bapplication insights\b|\bapp insights\b/i; break;
    case 'SLO/SLI': pattern = /\bslos?\b|\bslis?\b|\berror budgets?\b|\bpresupuestos? de error\b/i; break;
    case 'Go': pattern = /\bgolang\b|\bgo\s+(?:language|programming|or python|\/ python|, python)\b/i; break;
    case 'Java': pattern = /\bjava\b(?!script)/i; break;
    case 'SQL': pattern = /\bsql\b(?!\s*server)/i; break;
    case 'SQL Server': pattern = /\bsql server\b|\bmssql\b/i; break;
    case 'Aurora RDS': pattern = /\baurora\b|\brds\b/i; break;
    case 'MongoDB Atlas': pattern = /\bmongodb(?:\s+atlas)?\b/i; break;
    case 'Apache Spark': pattern = /\b(?:apache\s+)?spark\b|\bpyspark\b/i; break;
    case 'DBT': pattern = /\bdbt\b/i; break;
    case 'Vertex AI': pattern = /\bvertex\s*ai\b/i; break;
    case 'Azure ML': pattern = /\bazure\s*ml\b|\bazure machine learning\b/i; break;
    case 'GitHub Advanced Security': pattern = /\bgithub advanced security\b|\bghas\b/i; break;
    case 'Entra ID': pattern = /\bentra\s*id\b|\bazure\s*ad\b/i; break;
    case 'IAM': pattern = /\biam\b|\bidentity and access management\b/i; break;
    case 'Copilot': pattern = /\bgithub copilot\b|\bcopilot\b/i; break;
    case 'Claude Code': pattern = /\bclaude code\b/i; break;
    case 'Windows Server': pattern = /\bwindows server\b/i; break;
    case 'Salt': pattern = /\bsaltstack\b|\bsalt\b/i; break;
    case 'CloudWatch': pattern = /\bcloudwatch\b/i; break;
    case 'New Relic': pattern = /\bnew relic\b/i; break;
    case 'Stackdriver': pattern = /\bstackdriver\b|\bcloud operations suite\b/i; break;
    case 'OpenTelemetry': pattern = /\bopentelemetry\b|\botel\b/i; break;
    case 'Azure Monitor': pattern = /\bazure monitor\b/i; break;
    default:
      pattern = new RegExp(`\\b${escapeRegExp(tag)}\\b`, 'i');
  }
  return { tag, pattern };
});

function extractStack(text) {
  const found = [];
  for (const { tag, pattern } of TAG_PATTERNS) {
    if (pattern.test(text)) found.push(tag);
  }
  return found.slice(0, 14);
}

const RELEVANT_TITLE_RE = /\b(?:devops|sre|site reliability|devsecops|cloudops|cloud\s*(?:ops|engineer|architect|platform|infrastructure)|mlops|aiops|platform engineer|infrastructure engineer|production engineer|reliability engineer|kubernetes|observability|release engineer|ingenier[oa]\s+(?:devops|sre|cloud|plataforma|infraestructura))\b/i;

function isRelevantRole(item) {
  const title = cleanText(item.title);
  if (!title) return false;
  if (/\b(?:recruiter|sales|account executive|marketing|intern|pasante|practicante|qa manual|scrum master|product manager)\b/i.test(title) && !/\b(?:devops|sre|site reliability|devsecops|cloudops|mlops|aiops)\b/i.test(title)) {
    return false;
  }
  return RELEVANT_TITLE_RE.test(title);
}

function classifyCategory(title, text) {
  const t = String(title || '');
  const full = `${t}\n${text}`;
  if (/\baiops\b/i.test(full)) return 'AIOps';
  if (/\bmlops\b/i.test(t) || /\b(?:mlops|machine learning platform|ml platform)\b/i.test(full)) return 'MLOps';
  if (/\bdevsecops\b/i.test(t) || (/\bsecurity\b|\bseguridad\b/i.test(t) && /\b(?:cloud|devops|appsec|infra)\b/i.test(full))) return 'DevSecOps';
  if (/\bcloudops\b|\bcloud operations\b|\boperaciones cloud\b|\bcloud ops\b/i.test(full)) return 'CloudOps';
  if (/\bsre\b|\bsite reliability\b|\breliability engineer\b|\bfiabilidad\b/i.test(t)) return 'SRE';
  return 'DevOps';
}

function classifyModality(title, text) {
  const t = String(title || '');
  const full = `${t}\n${text}`;
  if (/\b(?:h[ií]brido|hybrid)\b/i.test(t) || /\b(?:h[ií]brido|hybrid|d[ií]as? (?:de|en) oficina|days? (?:a|per) week (?:in|on[- ]?site)|on[- ]?site.*days)\b/i.test(full)) {
    return { modality: 'Híbrido', modalityDetail: 'Detectado como híbrido en la descripción o título del aviso.' };
  }
  if (/\b(?:100%\s*remoto|100%\s*remote|fully remote|remote work|trabajo remoto|remoto|remote)\b/i.test(t) ||
      /\b(?:100%\s*remote|100%\s*remoto|fully remote|work from anywhere|remote[- ]first|remoto desde cualquier|trabajo 100%\s*remoto|modalidad remota)\b/i.test(full)) {
    return { modality: 'Remoto', modalityDetail: 'Remoto declarado en el título o en la descripción del aviso.' };
  }
  if (/\b(?:presencial|on[- ]?site only|100% presencial)\b/i.test(full)) {
    return { modality: 'No especificado', modalityDetail: 'La descripción menciona trabajo presencial; revisa el aviso original.' };
  }
  return { modality: 'No especificado', modalityDetail: 'La descripción no declara claramente la modalidad.' };
}

function evaluateLatamEligibility(item, text) {
  const title = cleanText(item.title);
  const loc = cleanText(item.location);
  const full = `${title}\n${loc}\n${text}`;
  const mod = classifyModality(title, text);
  if (mod.modality !== 'Remoto') return null;

  // Descartar restricciones exclusivas a otros países/regiones
  const nonPeruOnly = /\b(?:us citizens? only|u\.s\. citizens? only|must reside in the (?:us|u\.s\.|united states|uk|canada|eu|europe)|residents? of (?:the us|united states|canada|uk|brazil|mexico|argentina|colombia|chile) only|only open to (?:us|eu|uk|brazil|mexico|argentina|colombia) residents|authorized to work in the (?:us|u\.s\.|united states|uk|canada|eu) without sponsorship|w-?2 only|must be based in (?:the )?(?:us|u\.s\.|united states|uk|canada|europe|eu|india|brazil|mexico|argentina|colombia))\b/i;
  if (nonPeruOnly.test(full) && !/\b(?:peru|perú|latam|latin america|latinoam[eé]rica|south america)\b/i.test(full)) {
    return null;
  }

  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  const explicitRe = /\b(?:latam|latin america|latinoam[eé]rica|sudam[eé]rica|south america|per[uú])\b/i;
  const anywhereRe = /\b(?:from anywhere|desde cualquier lugar|anywhere in the world|worldwide|100%\s*remote\s*\(from anywhere\)|global remote|remote worldwide)\b/i;

  const explicitHit = sentences.find((s) => explicitRe.test(s) && /\b(?:remote|remoto|work|trabaj|hire|contrat|open|based|ubicad|disponible|region|regi[oó]n|time\s*zone|zona horaria|country|pa[ií]s|latin|latam|per[uú])\b/i.test(s));
  const anywhereHit = sentences.find((s) => anywhereRe.test(s));

  let caveat = '';
  if (/\b(?:work authorization|autorizaci[oó]n de trabajo|legally authorized|permiso de trabajo)\b/i.test(text)) {
    caveat = 'El aviso menciona requisitos de autorización de trabajo; confirma si contratan en Perú antes de postular.';
  }

  if (explicitHit || explicitRe.test(title) || /\blatin america\b/i.test(loc)) {
    const evidence = (explicitHit || `Título/ubicación del aviso: «${title}» (${loc}).`).slice(0, 260);
    return { level: 'explicit', evidence, ...(caveat ? { caveat } : {}) };
  }
  if (anywhereHit) {
    return { level: 'anywhere', evidence: anywhereHit.slice(0, 260), ...(caveat ? { caveat } : {}) };
  }
  return null;
}

function extractExperience(text) {
  const m = /(\d{1,2})\s*(?:\+|or more|o m[aá]s|-?\s*\d{1,2})?\s*(?:years?|yrs?|a[ñn]os?)(?:\s+of|\s+de)?\s+(?:experience|experiencia|relevant|professional)/i.exec(text)
    || /\b(\d{1,2})\+\s*(?:years?|yrs?|a[ñn]os?)\b/i.exec(text);
  if (m) return `${m[1]}+ años`;
  return 'No especificado';
}

function mapContract(rawContract) {
  const c = String(rawContract || '').toLowerCase();
  if (c.includes('full')) return 'Tiempo completo';
  if (c.includes('part')) return 'Tiempo parcial';
  if (c.includes('contract')) return 'Contrato';
  if (c.includes('intern')) return 'Prácticas';
  if (c.includes('temp')) return 'Temporal';
  return rawContract ? cleanText(rawContract) : 'No especificado';
}

function extractSalaryFromText(rawSalary, text) {
  const direct = cleanText(rawSalary);
  if (direct) {
    return { salary: direct, salaryPublished: true, salaryNote: 'Monto reportado directamente en el campo de sueldo de LinkedIn.' };
  }
  const m = /(?:US\$|USD|\$)\s?(\d{1,3}(?:[.,]\d{3})+|\d{2,6})(?:\s*[-–—to]{1,4}\s*(?:US\$|USD|\$)?\s?(\d{1,3}(?:[.,]\d{3})+|\d{2,6}))?\s*(?:\/?\s*(?:per\s+|al\s+|por\s+)?(?:monthly|month|mes|mo|hourly|hour|hora|hr|annual|anual|year|yr|año))\b/i.exec(text);
  if (m) {
    return {
      salary: m[0].replace(/\s+/g, ' ').trim(),
      salaryPublished: true,
      salaryNote: 'Monto detectado automáticamente en el texto del aviso; confirma moneda y modalidad en LinkedIn.'
    };
  }
  if (/\b(?:competitive salary|competitive compensation|excellent compensation|tailored compensation|salario competitivo|compensaci[oó]n competitiva)\b/i.test(text)) {
    return {
      salary: 'No especificado',
      salaryPublished: false,
      salaryNote: 'Sin monto. El texto menciona compensación competitiva sin publicar cifras.'
    };
  }
  return {
    salary: 'No especificado',
    salaryPublished: false,
    salaryNote: 'Sin monto publicado en el campo de sueldo ni en el texto del aviso.'
  };
}

function extractSummary(text) {
  const cleaned = cleanText(text);
  if (!cleaned) return 'Sin descripción disponible en la respuesta de Apify; revisa el aviso original en LinkedIn.';
  const sentences = cleaned.split(/(?<=[.!?])\s+/).filter((s) => s.length >= 40);
  // Saltar intros muy genéricas de staffing
  const substantive = sentences.find((s) => !/leading the way in technology projects for over|we'?ve been leading|when you apply for this position/i.test(s)) || sentences[0];
  const textOut = substantive ? substantive.slice(0, 320).trim() : cleaned.slice(0, 320).trim();
  return textOut.length >= 319 ? textOut.replace(/\s+\S*$/, '') + '…' : textOut;
}

function extractRequirements(html, plainText) {
  const items = [];
  const liRe = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let match;
  while ((match = liRe.exec(String(html || ''))) !== null) {
    const line = cleanText(match[1]);
    if (line.length >= 20 && line.length <= 240 && !/^apply now/i.test(line)) {
      items.push(line);
    }
    if (items.length >= 5) break;
  }
  if (!items.length) {
    const lines = String(plainText || '').split(/\n|\s+-\s+|\s+•\s+/).map(cleanText);
    for (const line of lines) {
      if (line.length >= 25 && line.length <= 220) items.push(line);
      if (items.length >= 5) break;
    }
  }
  if (!items.length) {
    items.push('Revisa el detalle completo y los requisitos actualizados directamente en LinkedIn.');
  }
  return items;
}

function formatLocationEs(loc) {
  return cleanText(loc)
    .replace(/\bPeru\b/g, 'Perú')
    .replace(/\bMexico\b/g, 'México')
    .replace(/\bBrazil\b/g, 'Brasil')
    .replace(/\bLatin America\b/g, 'Latinoamérica');
}

function normalizeUrl(rawUrl, scope) {
  const u = cleanText(rawUrl);
  if (/^https:\/\/[a-z]{2,3}\.linkedin\.com\/jobs\/view\//.test(u)) return u;
  return u;
}

function buildAutoJob(raw, scope, curatedMap) {
  const id = String(raw.id || '').trim();
  const postedDate = String(raw.postedDate || '').slice(0, 10);
  const postedTimeAgo = cleanText(raw.postedTimeAgo || '');
  const sourceTitle = cleanText(raw.title || '');
  const url = normalizeUrl(raw.url, scope);
  const sourceLocation = cleanText(raw.location || '');

  // Si el aviso ya fue curado a mano en src/dataset.js, preservamos su ficha editorial.
  const curated = curatedMap.get(id);
  if (curated) {
    return {
      ...curated,
      scope,
      sourceTitle,
      url,
      postedDate,
      postedTimeAgo,
      sourceLocation,
      rawSalary: cleanText(raw.salary || ''),
      autoCurated: false
    };
  }

  const plain = cleanText(raw.description || '');
  const mod = scope === 'latam'
    ? { modality: 'Remoto', modalityDetail: 'Remoto declarado en el aviso (clasificado automáticamente).' }
    : classifyModality(sourceTitle, plain);
  const sal = extractSalaryFromText(raw.salary, plain);
  const stack = extractStack(`${sourceTitle}\n${plain}`);
  const summary = extractSummary(plain);
  const requirements = extractRequirements(raw.descriptionHtml, raw.description);
  const latam = scope === 'latam' ? evaluateLatamEligibility(raw, plain) : null;

  return {
    id,
    scope,
    title: sourceTitle,
    sourceTitle,
    company: cleanText(raw.companyName || 'Empresa no indicada'),
    location: formatLocationEs(sourceLocation || (scope === 'peru' ? 'Perú' : 'Latinoamérica')),
    sourceLocation,
    category: classifyCategory(sourceTitle, plain),
    modality: mod.modality,
    modalityDetail: mod.modalityDetail,
    experience: extractExperience(plain),
    contract: mapContract(raw.contractType),
    contractDetail: '',
    summary,
    requirements,
    stack,
    salary: sal.salary,
    salaryPublished: sal.salaryPublished,
    salaryNote: sal.salaryNote,
    rawSalary: cleanText(raw.salary || ''),
    url,
    postedDate,
    postedTimeAgo,
    alternates: [],
    autoCurated: true,
    ...(latam ? { latam } : {})
  };
}

function loadFromDir(dir, scope) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  const results = [];
  for (const file of files) {
    if (scope === 'peru' && !/peru/i.test(file)) continue;
    if (scope === 'latam' && !/latam|l30|worldwide/i.test(file)) continue;
    const raw = fs.readFileSync(path.join(dir, file), 'utf8').replace(/^\uFEFF/, '');
    const items = JSON.parse(raw);
    if (!Array.isArray(items)) continue;
    results.push({
      meta: { q: path.basename(file, '.json'), location: scope === 'peru' ? 'Peru' : 'Latin America / Worldwide', window: 'local', count: items.length, runId: 'local', datasetId: 'local' },
      items
    });
  }
  return results;
}

async function runBatched(items, concurrency, fn) {
  const results = [];
  for (let i = 0; i < items.length; i += concurrency) {
    const chunk = items.slice(i, i + concurrency);
    const chunkResults = await Promise.all(chunk.map(fn));
    results.push(...chunkResults);
  }
  return results;
}

async function main() {
  const args = parseArgs(process.argv);
  const now = new Date();
  const toDate = petIsoDate(now);
  const fromDate = shiftIsoDate(toDate, -args.days);
  const token = process.env.APIFY_TOKEN || '';

  if (!args.fromDir && !token) {
    throw new Error('Falta APIFY_TOKEN en el entorno (configúralo como Secret en GitHub Actions o pásalo por env).');
  }

  console.log(`Radar de guardia · Actualización en vivo`);
  console.log(`  Alcance: ${args.scope} | Ventana: ${fromDate} → ${toDate} (${args.days} días) | Límite/consulta: ${args.limit}`);

  const curatedPeruMap = new Map(JOBS.map((j) => [j.id, j]));
  const curatedLatamMap = new Map(LATAM_JOBS.map((j) => [j.id, j]));

  const snapshot = {
    fetchedAt: now.toISOString(),
    actor: ACTOR_DISPLAY,
    scope: args.scope,
    windowDays: args.days,
    fromDate,
    toDate,
    datePosted: datePostedParam(args.days),
    limitPerQuery: args.limit,
    peru: null,
    latam: null
  };

  const peruIds = new Set();

  if (args.scope === 'ambos' || args.scope === 'peru') {
    const queryRuns = args.fromDir
      ? loadFromDir(args.fromDir, 'peru')
      : await runBatched(PERU_QUERIES, 3, (q) => runApifyQuery(q, args.days, args.limit, token));

    let rows = 0;
    const byId = new Map();
    const queries = [];
    for (const r of queryRuns) {
      rows += r.items.length;
      queries.push(r.meta);
      for (const item of r.items) {
        const id = String(item && item.id || '').trim();
        if (id && !byId.has(id)) byId.set(id, item);
      }
    }
    if (rows === 0) throw new Error('Las consultas de Perú devolvieron 0 resultados; se aborta para no borrar datos.');

    const inWindow = [];
    for (const item of byId.values()) {
      const posted = String(item.postedDate || '').slice(0, 10);
      if (posted && posted >= fromDate && posted <= toDate) inWindow.push(item);
    }

    const relevant = inWindow.filter((item) => {
      if (!/^https:\/\/[a-z]{2,3}\.linkedin\.com\/jobs\/view\//.test(cleanText(item.url))) return false;
      return curatedPeruMap.has(String(item.id)) || isRelevantRole(item);
    });

    const jobs = relevant.map((item) => {
      peruIds.add(String(item.id));
      return buildAutoJob(item, 'peru', curatedPeruMap);
    });

    snapshot.peru = {
      queries,
      totals: {
        rows,
        uniqueIds: byId.size,
        inWindow: inWindow.length,
        reviewed: byId.size,
        relevantPostings: jobs.length,
        excludedAfterReview: Math.max(0, inWindow.length - jobs.length),
        curatedPreserved: jobs.filter((j) => !j.autoCurated).length,
        autoAdded: jobs.filter((j) => j.autoCurated).length
      },
      jobs
    };
    console.log(`✓ Perú: ${rows} filas → ${byId.size} únicos → ${inWindow.length} en ventana → ${jobs.length} vacantes.`);
  }

  if (args.scope === 'ambos' || args.scope === 'latam') {
    const queryRuns = args.fromDir
      ? loadFromDir(args.fromDir, 'latam')
      : await runBatched(LATAM_QUERIES, 3, (q) => runApifyQuery(q, args.days, args.limit, token));

    let rows = 0;
    const byId = new Map();
    const queries = [];
    for (const r of queryRuns) {
      rows += r.items.length;
      queries.push(r.meta);
      for (const item of r.items) {
        const id = String(item && item.id || '').trim();
        if (id && !byId.has(id)) byId.set(id, item);
      }
    }
    if (rows === 0) throw new Error('Las consultas LATAM devolvieron 0 resultados; se aborta para no borrar datos.');

    const inWindow = [];
    for (const item of byId.values()) {
      const id = String(item.id || '').trim();
      if (peruIds.has(id)) continue;
      const posted = String(item.postedDate || '').slice(0, 10);
      if (posted && posted >= fromDate && posted <= toDate) inWindow.push(item);
    }

    const jobs = [];
    for (const item of inWindow) {
      if (!/^https:\/\/[a-z]{2,3}\.linkedin\.com\/jobs\/view\//.test(cleanText(item.url))) continue;
      const id = String(item.id || '').trim();
      if (curatedLatamMap.has(id)) {
        jobs.push(buildAutoJob(item, 'latam', curatedLatamMap));
        continue;
      }
      if (!isRelevantRole(item)) continue;
      const plain = cleanText(item.description || '');
      const latam = evaluateLatamEligibility(item, plain);
      if (!latam) continue;
      jobs.push(buildAutoJob(item, 'latam', curatedLatamMap));
    }

    snapshot.latam = {
      queries,
      totals: {
        rows,
        uniqueIds: byId.size,
        inWindow: inWindow.length,
        reviewed: byId.size,
        relevantPostings: jobs.length,
        curatedPreserved: jobs.filter((j) => !j.autoCurated).length,
        autoAdded: jobs.filter((j) => j.autoCurated).length
      },
      jobs
    };
    console.log(`✓ LATAM: ${rows} filas → ${byId.size} únicos → ${inWindow.length} en ventana → ${jobs.length} vacantes.`);
  }

  fs.mkdirSync(path.dirname(args.output), { recursive: true });
  fs.writeFileSync(args.output, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
  console.log(`Guardado: ${path.relative(ROOT, args.output)}`);
}

main().catch((err) => {
  console.error('Error en refresh-jobs:', err.message);
  process.exit(1);
});
