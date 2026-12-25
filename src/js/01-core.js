/* Radar de guardia · núcleo: datos derivados, estado y utilidades */
(function () {
  'use strict';

  const DATA = window.RADAR_DATA;
  if (!DATA || !Array.isArray(DATA.jobs)) return;
  const meta = DATA.meta;
  const allJobs = DATA.jobs;
  // «jobs» es el corte de Perú: base de Pulso, Mapa de stack y Metodología.
  const jobs = allJobs.filter((j) => j.scope !== 'latam');
  const latamJobs = allJobs.filter((j) => j.scope === 'latam');
  const tagGroups = DATA.tagGroups;
  const total = jobs.length;
  const companyTotal = new Set(jobs.map((j) => j.company)).size;

  const view = document.getElementById('view');
  const live = document.getElementById('live-region');
  const sidebar = document.getElementById('sidebar');
  const sheet = document.getElementById('contenido');
  const topbar = document.querySelector('.topbar');
  const scrim = document.getElementById('nav-scrim');
  const menuBtn = document.getElementById('menu-btn');
  const navClose = document.getElementById('nav-close');
  const mobileSearchBtn = document.getElementById('mobile-search-btn');
  const globalSearch = document.getElementById('global-search');
  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');
  const mobileSearchInput = document.getElementById('mobile-search-input');
  const mobileSearchClear = document.getElementById('mobile-search-clear');
  const csvAllSide = document.getElementById('csv-all-side');
  const navItems = Array.from(document.querySelectorAll('.nav-item'));
  const mobileQuery = window.matchMedia('(max-width: 1100px)');
  const isMobile = () => mobileQuery.matches;

  const ROUTES = ['vacantes', 'pulso', 'stack', 'metodologia'];
  const ROUTE_TITLES = {
    vacantes: 'Vacantes SRE y DevOps · Perú y remoto LATAM',
    pulso: 'Pulso semanal',
    stack: 'Mapa de stack',
    metodologia: 'Metodología y límites del corte'
  };

  const state = {
    route: 'vacantes',
    query: '',
    category: 'Todas',
    scope: 'todas',
    modality: 'todas',
    tech: 'todas',
    sort: 'recent',
    open: new Set(),
    rendered: false
  };

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ESC[ch]);
  const normalize = (value) => String(value == null ? '' : value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const pad2 = (n) => (n < 10 ? '0' : '') + n;
  const nfInt = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 });

  const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const MONTHS_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  function icon(name, className) {
    const cls = className ? ' class="' + className + '"' : '';
    const open = '<svg' + cls + ' viewBox="0 0 20 20" aria-hidden="true" focusable="false">';
    const paths = {
      download: '<path d="M10 3v9m0 0 3.5-3.5M10 12 6.5 8.5M4 16.2h12"/>',
      external: '<path d="M11 4h5v5M16 4l-7 7M8.5 5.5H4.2v10.3h10.3V11.5"/>',
      chevron: '<path d="m5.5 7.8 4.5 4.4 4.5-4.4"/>',
      alert: '<path d="M10 3.2 17.2 16H2.8L10 3.2Z"/><path d="M10 8v3.6M10 13.9h.01"/>',
      reset: '<path d="M4.5 6.2V3.4m0 0h2.8m-2.8 0 2.3 2.2a5.5 5.5 0 1 1-1.2 4.1"/>',
      info: '<circle cx="10" cy="10" r="7.2"/><path d="M10 9v4.4M10 6.4h.01"/>',
      search: '<circle cx="8.7" cy="8.7" r="4.9"/><path d="m12.4 12.4 4 4"/>',
      file: '<path d="M5 2.8h6.2L15 6.6v10.6H5V2.8Z"/><path d="M11.2 2.8v3.8H15M7.5 10h5M7.5 13h5"/>',
      check: '<path d="m4.4 10.4 3.4 3.4 7.8-7.8"/>',
      link: '<path d="M8.2 11.8a3.2 3.2 0 0 0 4.5 0l2.2-2.2a3.2 3.2 0 0 0-4.5-4.5L9.2 6.3M11.8 8.2a3.2 3.2 0 0 0-4.5 0l-2.2 2.2a3.2 3.2 0 0 0 4.5 4.5l1.2-1.2"/>',
      refresh: '<path d="M16.2 10a6.2 6.2 0 1 1-1.8-4.4M16.2 3.5v3.1h-3.1"/>'
    };
    return open + (paths[name] || '') + '</svg>';
  }

  function modalityClass(modality) {
    if (modality === 'Remoto') return 'remoto';
    if (modality === 'Híbrido') return 'hibrido';
    return 'noesp';
  }

  function modalityMarkup(job) {
    return '<span class="modality"><span class="mod-dot mod-' + modalityClass(job.modality) + '" aria-hidden="true"></span>' + esc(job.modality) + '</span>';
  }

  // ---------- agregados de stack ----------
  const tagCounts = new Map();
  for (const job of jobs) {
    for (const tag of job.stack) tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
  }
  const tagsByCount = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'));
  const topTags = tagsByCount.slice(0, 12);
  const allTagsAlpha = Array.from(tagCounts.keys()).sort((a, b) => a.localeCompare(b, 'es'));
  const tagCountsAll = new Map();
  for (const job of allJobs) {
    for (const tag of job.stack) tagCountsAll.set(tag, (tagCountsAll.get(tag) || 0) + 1);
  }
  const allTagsAll = Array.from(tagCountsAll.keys()).sort((a, b) => a.localeCompare(b, 'es'));
  const tagsSixPlus = tagsByCount.filter((entry) => entry[1] >= 6).length;

  // ---------- serie continua de fechas para Pulso y Metodología ----------
  function isoToDate(iso) {
    const parts = iso.split('-').map(Number);
    return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  }
  function dateToIso(date) {
    return date.getUTCFullYear() + '-' + pad2(date.getUTCMonth() + 1) + '-' + pad2(date.getUTCDate());
  }
  function shortDay(date) { return date.getUTCDate() + ' ' + MONTHS[date.getUTCMonth()]; }

  const daySeries = (() => {
    const dates = jobs.map((j) => j.postedDate).sort();
    const first = isoToDate(dates[0]);
    const last = isoToDate(dates[dates.length - 1]);
    const days = [];
    for (let cursor = first.getTime(); cursor <= last.getTime(); cursor += 86400000) {
      const date = new Date(cursor);
      const iso = dateToIso(date);
      days.push({
        iso,
        day: date.getUTCDate(),
        month: date.getUTCMonth(),
        label: shortDay(date),
        count: jobs.filter((j) => j.postedDate === iso).length
      });
    }
    return days;
  })();
  const peakCount = Math.max.apply(null, daySeries.map((d) => d.count));
  const peakIndex = daySeries.findIndex((d) => d.count === peakCount);
  const lateDays = daySeries.slice(-3);
  const lateCount = lateDays.reduce((sum, d) => sum + d.count, 0);
  const latePct = Math.round((lateCount / total) * 100);
  const missingDays = daySeries.filter((d) => d.count === 0);
  const missingDayLabels = missingDays.map((d) => d.label);
  const rangeDays = daySeries.length;
  const lateSpanText = (() => {
    if (!lateDays.length) return '';
    const a = lateDays[0];
    const b = lateDays[lateDays.length - 1];
    if (a.month === b.month) return 'entre el ' + a.day + ' y el ' + b.day + ' de ' + MONTHS_LONG[a.month];
    return 'entre el ' + a.day + ' de ' + MONTHS_LONG[a.month] + ' y el ' + b.day + ' de ' + MONTHS_LONG[b.month];
  })();
  const missingDaysText = (() => {
    if (!missingDayLabels.length) return 'ninguno';
    if (missingDayLabels.length === 1) return missingDayLabels[0];
    return missingDayLabels.slice(0, -1).join(', ') + ' y ' + missingDayLabels[missingDayLabels.length - 1];
  })();

  const categoryTotals = (() => {
    const map = new Map(meta.categoryOrder.map((cat) => [cat, 0]));
    for (const job of jobs) map.set(job.category, (map.get(job.category) || 0) + 1);
    map.set('Todas', jobs.length);
    return map;
  })();
  const modalityTotals = new Map([['Remoto', 0], ['Híbrido', 0], ['No especificado', 0]]);
  for (const job of jobs) modalityTotals.set(job.modality, (modalityTotals.get(job.modality) || 0) + 1);
  const qualitativePayCount = jobs.filter((j) => /competitiv|excellent compensation|tailored compensation/i.test(j.salaryNote || '')).length;
  const salaryPublishedTotal = jobs.filter((j) => j.salaryPublished).length;

  // ---------- filtros de Vacantes ----------
  function queryTokens() {
    return normalize(state.query).split(/\s+/).filter(Boolean);
  }
  function matchesQuery(job, tokens) {
    if (!tokens.length) return true;
    const haystack = normalize([
      job.title, job.company, job.location, job.category, job.modality,
      job.summary, job.experience, job.contract, job.sourceTitle, job.stack.join(' '),
      job.scope === 'latam' ? 'extranjero remoto latam latinoamerica ' + (job.latam ? job.latam.evidence : '') : 'peru'
    ].join(' '));
    return tokens.every((token) => haystack.includes(token));
  }
  const isLatam = (job) => job.scope === 'latam';
  function viewData() {
    const tokens = queryTokens();
    const pre = allJobs.filter((job) =>
      matchesQuery(job, tokens) &&
      (state.modality === 'todas' || job.modality === state.modality) &&
      (state.tech === 'todas' || job.stack.includes(state.tech))
    );
    const scopeCounts = { todas: pre.length, peru: pre.filter((j) => !isLatam(j)).length, latam: pre.filter(isLatam).length };
    const base = state.scope === 'todas' ? pre : pre.filter((j) => (state.scope === 'latam') === isLatam(j));
    const counts = {};
    for (const cat of meta.categoryOrder) {
      counts[cat] = cat === 'Todas' ? base.length : base.filter((job) => job.category === cat).length;
    }
    if (state.category !== 'Todas' && !counts[state.category]) state.category = 'Todas';
    const filtered = state.category === 'Todas' ? base : base.filter((job) => job.category === state.category);
    const rows = filtered.slice().sort((a, b) => {
      if (state.sort === 'oldest') return a.postedDate.localeCompare(b.postedDate) || b.hoursAgo - a.hoursAgo;
      if (state.sort === 'company') return a.company.localeCompare(b.company, 'es') || b.postedDate.localeCompare(a.postedDate);
      return b.postedDate.localeCompare(a.postedDate) || a.hoursAgo - b.hoursAgo;
    });
    return { base, counts, rows, scopeCounts };
  }

  function announce(message) {
    if (!live) return;
    live.textContent = '';
    window.setTimeout(() => { live.textContent = message; }, 30);
  }
