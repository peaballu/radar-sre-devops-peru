
  /* ---------- Vacantes ---------- */
  function jobDetailHtml(job) {
    const requirements = job.requirements.map((req) => '<li>' + esc(req) + '</li>').join('');
    const chips = job.stack.map((tag) =>
      '<button type="button" class="chip" data-action="filter-tech" data-tag="' + esc(tag) + '" aria-label="Filtrar vacantes por ' + esc(tag) + '">' + esc(tag) + '</button>'
    ).join('');
    const contract = esc(job.contract) + (job.contractDetail ? '<span class="detail-inline-note">' + esc(job.contractDetail) + '</span>' : '');
    const groups = job.groupNote
      ? '<div class="detail-group"><span class="detail-group-title">Publicaciones agrupadas.</span> ' + esc(job.groupNote) + '</div>'
      : '';
    const alternates = job.alternates && job.alternates.length
      ? '<ul class="alt-list">' + job.alternates.map((alt) =>
          '<li><a href="' + esc(alt.url) + '" target="_blank" rel="noopener noreferrer">' + esc(alt.linkLabel) + '</a>' +
          '<span>ID <code class="code-id">' + esc(alt.id) + '</code> · ' + esc(alt.postedAgoEs) +
          (alt.note ? ' · ' + esc(alt.note) : '') + '</span></li>'
        ).join('') + '</ul>'
      : '';
    const caveat = job.caveat
      ? '<p class="detail-caveat">' + icon('alert') + '<span><strong>Salvedad del aviso.</strong> ' + esc(job.caveat) + '</span></p>'
      : '';
    const latamBlock = job.latam
      ? '<div class="detail-latam"><span class="detail-latam-title">' + (job.latam.level === 'explicit' ? 'Elegibilidad desde Latinoamérica: mención expresa.' : 'Elegibilidad desde Latinoamérica: remoto «desde cualquier lugar».') + '</span> ' + esc(job.latam.evidence) + (job.latam.caveat ? ' <span class="detail-latam-caveat">' + esc(job.latam.caveat) + '</span>' : '') + '</div>'
      : '';
    return '' +
      '<p class="detail-summary">' + esc(job.summary) + '</p>' +
      '<div class="detail-grid">' +
        '<div class="detail-block">' +
          '<h3 class="detail-label">Responsabilidades y requisitos</h3>' +
          '<ul class="req-list">' + requirements + '</ul>' +
        '</div>' +
        '<div class="detail-block">' +
          '<h3 class="detail-label">Datos de la oferta</h3>' +
          '<dl class="detail-facts">' +
            '<div class="fact"><dt>Publicado</dt><dd>' + esc(job.postedDateLabel) + ' · ' + esc(job.postedAgoEs) + '</dd></div>' +
            '<div class="fact"><dt>Modalidad</dt><dd>' + modalityMarkup(job) + '<span class="detail-inline-note">' + esc(job.modalityDetail) + '</span></dd></div>' +
            '<div class="fact"><dt>Experiencia</dt><dd>' + esc(job.experience) + '</dd></div>' +
            '<div class="fact"><dt>Contrato</dt><dd>' + contract + '</dd></div>' +
            '<div class="fact"><dt>Sueldo</dt><dd><span class="salary-state">' + esc(job.salary) + '</span><span class="salary-note">' + esc(job.salaryNote) + '</span></dd></div>' +
          '</dl>' +
        '</div>' +
      '</div>' +
      '<div class="detail-stack">' +
        '<h4 class="detail-label">Tecnologías mencionadas (' + job.stack.length + ')</h4>' +
        '<div class="chips">' + chips + '</div>' +
      '</div>' +
      latamBlock + groups + alternates + caveat +
      '<div class="detail-source">' +
        '<p class="detail-source-text">Título original en LinkedIn: «' + esc(job.sourceTitle) + '» · ID <code class="code-id">' + esc(job.id) + '</code></p>' +
        '<a class="btn btn-secondary btn-sm detail-linkedin" href="' + esc(job.url) + '" target="_blank" rel="noopener noreferrer">Abrir en LinkedIn ' + icon('external') + '</a>' +
      '</div>';
  }

  // La vista previa muestra hasta tres etiquetas; si las tres primeras son muy largas,
  // se queda en dos para que el contador «+N» no caiga solo a una segunda línea.
  function previewCountOf(job) {
    let count = Math.min(3, job.stack.length);
    while (count > 2) {
      const preview = job.stack.slice(0, count);
      const width = preview.reduce((sum, tag) => sum + tag.length, 0) + (count - 1) * 2;
      if (width <= 30) break;
      count -= 1;
    }
    return count;
  }

  function jobRowHtml(job) {
    const open = state.open.has(job.id);
    const detailId = 'detail-' + job.id;
    const titleId = 'job-title-' + job.id;
    const previewCount = previewCountOf(job);
    const top = job.stack.slice(0, previewCount);
    const extra = job.stack.length - top.length;
    const chips = top.map((tag) =>
      '<button type="button" class="chip" data-action="filter-tech" data-tag="' + esc(tag) + '" aria-label="Filtrar vacantes por ' + esc(tag) + '">' + esc(tag) + '</button>'
    ).join('');
    const more = extra > 0
      ? '<button type="button" class="chip chip-more" data-action="toggle" data-id="' + esc(job.id) + '" aria-expanded="' + open + '" aria-controls="' + detailId + '" aria-label="' + (open ? 'Ocultar detalle de ' : 'Ver detalle y stack completo de ') + esc(job.title) + '">' + (open ? 'Menos' : '+' + extra) + '</button>'
      : '';
    return '' +
      '<article class="job" data-id="' + esc(job.id) + '" role="listitem">' +
        '<div class="job-row">' +
          '<div class="job-main">' +
            '<h3 class="job-title-wrap" id="' + titleId + '">' +
              '<button type="button" class="job-title-btn" data-action="toggle" data-id="' + esc(job.id) + '" aria-expanded="' + open + '" aria-controls="' + detailId + '">' +
                '<span>' + esc(job.title) + '</span>' + icon('chevron', 'chev') +
              '</button>' +
            '</h3>' +
            '<p class="job-sub"><span class="job-company">' + esc(job.company) + '</span><span class="meta-sep" aria-hidden="true">·</span><span class="job-loc">' + esc(job.location) + '</span>' + (job.scope === 'latam' ? '<span class="scope-badge" title="Aviso del extranjero que acepta trabajo remoto desde Latinoamérica">Extranjero · LATAM</span>' : '') + '</p>' +
          '</div>' +
          '<div class="job-cell job-modality" aria-label="Modalidad: ' + esc(job.modality) + '">' +
            '<span class="cell-label" aria-hidden="true">Modalidad</span>' + modalityMarkup(job) +
          '</div>' +
          '<div class="job-cell job-salary" aria-label="Sueldo: ' + esc(job.salary) + '">' +
            '<span class="cell-label" aria-hidden="true">Sueldo</span><span class="salary-value' + (job.salaryPublished ? ' salary-published' : '') + '">' + esc(job.salary) + '</span>' +
          '</div>' +
          '<div class="job-cell job-stack">' +
            '<span class="cell-label" aria-hidden="true">Stack</span>' +
            '<div class="chips">' + chips + more + '</div>' +
          '</div>' +
          '<div class="job-cell job-date" aria-label="Publicado: ' + esc(job.postedDateLabel) + ', ' + esc(job.postedAgoEs) + '">' +
            '<span class="cell-label" aria-hidden="true">Publicado</span>' +
            '<span class="job-date-short">' + esc(job.postedDateShort) + '</span>' +
            '<span class="job-date-ago">' + esc(job.postedAgoEs) + '</span>' +
          '</div>' +
          '<div class="job-cell job-actions">' +
            '<a class="btn btn-secondary btn-sm job-link" href="' + esc(job.url) + '" target="_blank" rel="noopener noreferrer" aria-label="Ver oferta de ' + esc(job.company) + ': ' + esc(job.title) + ' en LinkedIn (se abre en una pestaña nueva)">Ver oferta' + icon('external') + '</a>' +
          '</div>' +
        '</div>' +
        '<div class="job-detail" id="' + detailId + '"' + (open ? '' : ' hidden') + '>' + jobDetailHtml(job) + '</div>' +
      '</article>';
  }

  function renderVacantes() {
    view.innerHTML = '' +
      '<section class="page page-vacantes" aria-labelledby="vac-heading">' +
        '<header class="page-head">' +
          '<div class="page-head-text">' +
            '<h1 id="vac-heading" tabindex="-1">Radar SRE &amp; DevOps</h1>' +
            '<p class="page-sub" id="page-sub"></p>' +
          '</div>' +
          '<div class="page-actions">' +
            '<button type="button" class="btn btn-secondary btn-refresh" id="open-refresh" data-action="open-refresh" title="Recuperar ofertas recientes desde Apify vía GitHub Actions">' + icon('refresh') + '<span class="btn-label-wide">Actualizar ofertas</span><span class="btn-label-short">Actualizar</span></button>' +
            '<button type="button" class="btn btn-primary btn-export" id="export-csv" title="Exportar las vacantes que cumplen los filtros actuales">' + icon('download') + '<span class="btn-label-wide">Exportar CSV</span><span class="btn-label-short">CSV</span></button>' +
            '<a class="btn btn-secondary btn-icon-mobile" href="#/metodologia" aria-label="Ver metodología del corte" title="Metodología">' + icon('info') + '<span class="btn-label">Metodología</span></a>' +
          '</div>' +
        '</header>' +

        '<div class="scope-switch" id="scope-switch" role="group" aria-label="Alcance geográfico de las vacantes">' +
          '<button type="button" class="scope-btn" data-scope="todas" aria-pressed="true">Todas<span class="scope-count">0</span></button>' +
          '<button type="button" class="scope-btn" data-scope="peru" aria-pressed="false">Perú<span class="scope-count">0</span></button>' +
          '<button type="button" class="scope-btn" data-scope="latam" aria-pressed="false">Extranjero · remoto LATAM<span class="scope-count">0</span></button>' +
        '</div>' +

        '<div class="kpis" role="group" aria-label="Indicadores de la vista actual">' +
          '<div class="kpi"><p class="kpi-label">Vacantes en vista</p><p class="kpi-line"><span class="kpi-value" id="kpi-roles">' + allJobs.length + '</span><span class="kpi-unit">de <span id="kpi-roles-total">' + allJobs.length + '</span></span></p><p class="kpi-note" id="kpi-roles-note"></p></div>' +
          '<div class="kpi"><p class="kpi-label">Empresas</p><p class="kpi-line"><span class="kpi-value" id="kpi-companies">0</span><span class="kpi-unit">en la vista</span></p><p class="kpi-note" id="kpi-companies-note"></p></div>' +
          '<div class="kpi"><p class="kpi-label">Modalidad</p><p class="kpi-line"><span class="kpi-value" id="kpi-remote">0</span><span class="kpi-unit">remotas</span></p><p class="kpi-note" id="kpi-mod-note"></p></div>' +
          '<div class="kpi"><p class="kpi-label">Sueldo publicado</p><p class="kpi-line"><span class="kpi-value" id="kpi-salary">0</span><span class="kpi-unit">de <span id="kpi-salary-total">' + allJobs.length + '</span></span></p><p class="kpi-note" id="kpi-salary-note"></p></div>' +
        '</div>' +

        '<div class="tabs" id="category-tabs" role="tablist" aria-label="Filtrar por familia de rol"></div>' +

        '<div class="toolbar">' +
          '<div class="toolbar-filters">' +
            '<label class="field field-modality"><span class="field-label">Modalidad</span><span class="select-wrap"><select id="filter-modality">' +
              '<option value="todas">Todas</option><option value="Remoto">Remoto</option><option value="Híbrido">Híbrido</option><option value="No especificado">No especificado</option>' +
            '</select></span></label>' +
            '<label class="field field-tech"><span class="field-label">Tecnología</span><span class="select-wrap"><select id="filter-tech"><option value="todas">Todas las tecnologías</option>' +
              allTagsAll.map((tag) => '<option value="' + esc(tag) + '">' + esc(tag) + '</option>').join('') +
            '</select></span></label>' +
            '<label class="field field-sort"><span class="field-label">Orden</span><span class="select-wrap"><select id="sort-by">' +
              '<option value="recent">Más recientes</option><option value="oldest">Más antiguas</option><option value="company">Empresa (A–Z)</option>' +
            '</select></span></label>' +
            '<button type="button" class="btn-text" id="clear-filters" hidden>' + icon('reset') + 'Limpiar filtros</button>' +
          '</div>' +
          '<p class="result-count" id="result-count" aria-live="polite"></p>' +
        '</div>' +

        '<div id="results-region" role="tabpanel" aria-labelledby="tab-todas" tabindex="-1">' +
          '<div class="job-head" id="job-head" aria-hidden="true">' +
            '<span>Puesto y empresa</span><span>Modalidad</span><span>Sueldo</span><span>Stack principal</span><span>Publicado</span><span>Enlace</span>' +
          '</div>' +
          '<div class="job-list" id="job-list" role="list" aria-label="Vacantes"></div>' +
          '<div class="empty" id="empty-state" hidden>' +
            '<span class="empty-icon" aria-hidden="true">' + icon('search') + '</span>' +
            '<h2>Sin vacantes con estos filtros</h2>' +
            '<p id="empty-copy"></p>' +
            '<button type="button" class="btn btn-secondary" id="empty-reset">' + icon('reset') + 'Limpiar búsqueda y filtros</button>' +
          '</div>' +
        '</div>' +

        '<footer class="list-foot" id="vacantes-foot">' +
          '<p id="foot-text"></p>' +
          '<a href="#/metodologia">Cómo se eligió este corte</a>' +
        '</footer>' +
      '</section>';

    const tabsEl = document.getElementById('category-tabs');
    tabsEl.innerHTML = meta.categoryOrder.map((cat) => {
      const id = 'tab-' + normalize(cat).replace(/[^a-z0-9]+/g, '-');
      return '<button type="button" class="tab" role="tab" id="' + id + '" data-category="' + esc(cat) + '" aria-selected="false" aria-controls="results-region" tabindex="-1">' +
        esc(cat) + '<span class="tab-count">0</span></button>';
    }).join('');

    updateVacantes();
  }

  function updateVacantes() {
    if (state.route !== 'vacantes' || !document.getElementById('category-tabs')) return;
    const { counts, rows, scopeCounts } = viewData();
    const tabsEl = document.getElementById('category-tabs');
    const poolJobs = state.scope === 'todas' ? allJobs : allJobs.filter((j) => (state.scope === 'latam') === isLatam(j));
    const poolTotal = poolJobs.length;
    const poolFirms = new Set(poolJobs.map((j) => j.company)).size;
    const lf = meta.latam.funnel;
    for (const btn of document.querySelectorAll('#scope-switch .scope-btn')) {
      const key = btn.dataset.scope;
      btn.setAttribute('aria-pressed', state.scope === key ? 'true' : 'false');
      btn.querySelector('.scope-count').textContent = String(scopeCounts[key]);
    }
    const subEl = document.getElementById('page-sub');
    if (subEl) {
      const windowLabel = meta.live
        ? 'del ' + meta.live.fromLabel + ' al ' + meta.live.toLabel + ' (' + meta.live.windowDays + ' días)'
        : 'durante los últimos ' + (meta.windowDays || 7) + ' días';
      subEl.textContent = state.scope === 'peru'
        ? total + ' vacantes de SRE, DevOps y operaciones cloud publicadas en LinkedIn Perú ' + windowLabel + '. Puesto, empresa, sueldo, stack y enlace directo en cada ficha.'
        : state.scope === 'latam'
          ? latamJobs.length + ' vacantes de empresas del extranjero cuyo texto admite trabajo remoto desde Latinoamérica. Revisa la elegibilidad en cada detalle: algunas piden autorización de trabajo en el país del aviso.'
          : allJobs.length + ' vacantes de SRE, DevOps y operaciones cloud: ' + total + ' publicadas en LinkedIn Perú y ' + latamJobs.length + ' del extranjero que admiten trabajo remoto desde Latinoamérica. Puesto, empresa, sueldo, stack y enlace directo en cada ficha.';
    }
    const rolesNote = document.getElementById('kpi-roles-note');
    if (rolesNote) {
      rolesNote.textContent = state.scope === 'peru' ? 'curadas de ' + meta.funnel.unique + ' avisos únicos'
        : state.scope === 'latam' ? 'curadas de ' + lf.unique + ' avisos únicos'
        : 'dos cortes: Perú y remoto LATAM';
    }
    const footEl = document.getElementById('foot-text');
    if (footEl) {
      footEl.textContent = (state.scope === 'peru' ? total + ' vacantes curadas de ' + meta.funnel.unique + ' avisos únicos en LinkedIn Perú.'
        : state.scope === 'latam' ? latamJobs.length + ' vacantes curadas de ' + lf.unique + ' avisos únicos en búsquedas de LinkedIn para Latinoamérica y el mundo.'
        : allJobs.length + ' vacantes de dos cortes: ' + total + ' de LinkedIn Perú y ' + latamJobs.length + ' del extranjero con remoto LATAM.') + ' «No especificado» significa que el campo de sueldo no publica monto.';
    }
    const roleTotalEl = document.getElementById('kpi-roles-total');
    if (roleTotalEl) roleTotalEl.textContent = String(poolTotal);

    for (const btn of tabsEl.querySelectorAll('.tab')) {
      const cat = btn.dataset.category;
      const count = counts[cat] || 0;
      const selected = state.category === cat;
      btn.querySelector('.tab-count').textContent = String(count);
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
      btn.disabled = cat !== 'Todas' && count === 0;
    }
    const selectedTab = tabsEl.querySelector('.tab[aria-selected="true"]');
    const region = document.getElementById('results-region');
    if (selectedTab && region) region.setAttribute('aria-labelledby', selectedTab.id);

    const firms = new Set(rows.map((j) => j.company)).size;
    const remote = rows.filter((j) => j.modality === 'Remoto').length;
    const hybrid = rows.filter((j) => j.modality === 'Híbrido').length;
    const unspecified = rows.filter((j) => j.modality === 'No especificado').length;
    const withSalary = rows.filter((j) => j.salaryPublished).length;
    const missingSalary = rows.length - withSalary;
    document.getElementById('kpi-roles').textContent = String(rows.length);
    document.getElementById('kpi-companies').textContent = String(firms);
    document.getElementById('kpi-companies-note').textContent = 'de ' + poolFirms + ' en el alcance elegido';
    document.getElementById('kpi-remote').textContent = String(remote);
    document.getElementById('kpi-mod-note').textContent = hybrid + ' híbridas · ' + unspecified + ' sin indicar';
    document.getElementById('kpi-salary').textContent = String(withSalary);
    document.getElementById('kpi-salary-total').textContent = String(rows.length);
    document.getElementById('kpi-salary-note').textContent = missingSalary + ' con «No especificado»';

    const modSelect = document.getElementById('filter-modality');
    const techSelect = document.getElementById('filter-tech');
    const sortSelect = document.getElementById('sort-by');
    if (modSelect) modSelect.value = state.modality;
    if (techSelect) techSelect.value = state.tech;
    if (sortSelect) sortSelect.value = state.sort;

    const hasFilters = Boolean(state.query.trim()) || state.modality !== 'todas' || state.tech !== 'todas' || state.category !== 'Todas' || state.scope !== 'todas';
    const clearBtn = document.getElementById('clear-filters');
    if (clearBtn) clearBtn.hidden = !hasFilters;
    const exportBtn = document.getElementById('export-csv');
    if (exportBtn) {
      exportBtn.disabled = rows.length === 0;
      exportBtn.setAttribute('aria-disabled', rows.length === 0 ? 'true' : 'false');
    }
    const countEl = document.getElementById('result-count');
    if (countEl) countEl.textContent = rows.length + ' de ' + poolTotal + ' vacantes';

    const head = document.getElementById('job-head');
    const list = document.getElementById('job-list');
    const empty = document.getElementById('empty-state');
    const hasRows = rows.length > 0;
    if (head) head.hidden = !hasRows;
    if (list) {
      list.hidden = !hasRows;
      list.innerHTML = hasRows ? rows.map(jobRowHtml).join('') : '';
    }
    if (empty) {
      empty.hidden = hasRows;
      if (!hasRows) {
        const parts = [];
        if (state.query.trim()) parts.push('la búsqueda «' + state.query.trim() + '»');
        if (state.scope !== 'todas') parts.push('el alcance «' + (state.scope === 'latam' ? 'Extranjero · remoto LATAM' : 'Perú') + '»');
        if (state.category !== 'Todas') parts.push('la familia ' + state.category);
        if (state.modality !== 'todas') parts.push('la modalidad ' + state.modality);
        if (state.tech !== 'todas') parts.push('la tecnología ' + state.tech);
        document.getElementById('empty-copy').textContent = parts.length
          ? 'Ninguna de las ' + allJobs.length + ' vacantes del radar combina ' + parts.join(', ') + '. Prueba quitar un filtro o vuelve al listado completo.'
          : 'No hay vacantes que mostrar con los filtros actuales.';
      }
    }
    syncSearchControls();
  }

  function toggleDetail(id) {
    if (!allJobs.some((job) => job.id === id)) return;
    const opening = !state.open.has(id);
    if (opening) state.open.add(id); else state.open.delete(id);
    const jobEl = view.querySelector('.job[data-id="' + id + '"]');
    if (!jobEl) return;
    const detail = jobEl.querySelector('.job-detail');
    if (detail) detail.hidden = !opening;
    jobEl.querySelectorAll('[data-action="toggle"]').forEach((btn) => {
      btn.setAttribute('aria-expanded', opening ? 'true' : 'false');
      const job = allJobs.find((item) => item.id === id);
      if (btn.classList.contains('chip-more') && job) btn.textContent = opening ? 'Menos' : '+' + (job.stack.length - previewCountOf(job));
    });
  }

  function applyTechFromRow(tag) {
    if (!tagCountsAll.has(tag)) return;
    state.tech = tag;
    syncSearchControls();
    updateVacantes();
    const techSelect = document.getElementById('filter-tech');
    if (techSelect) techSelect.focus({ preventScroll: true });
  }

  function openTechFromStack(tag) {
    if (!tagCounts.has(tag)) return;
    state.query = '';
    state.modality = 'todas';
    state.category = 'Todas';
    state.scope = 'todas';
    state.tech = tag;
    syncSearchControls();
    if (state.route === 'vacantes') {
      updateVacantes();
      window.scrollTo(0, 0);
    } else {
      window.location.hash = '#/vacantes';
    }
  }

  function resetFilters() {
    state.query = '';
    state.category = 'Todas';
    state.scope = 'todas';
    state.modality = 'todas';
    state.tech = 'todas';
    syncSearchControls();
    updateVacantes();
    const tab = view.querySelector('#category-tabs .tab[aria-selected="true"]');
    if (tab) tab.focus({ preventScroll: true });
  }

  const CSV_COLUMNS = [
    'alcance', 'puesto', 'empresa', 'ubicacion', 'modalidad', 'categoria', 'sueldo', 'stack',
    'publicado', 'publicado_relativo', 'enlace', 'id', 'experiencia', 'contrato',
    'resumen', 'nota_sueldo', 'nota_agrupacion', 'salvedad', 'evidencia_latam'
  ];
  const csvCell = (value) => '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"';
  function csvFor(rows) {
    const lines = rows.map((job) => [
      isLatam(job) ? 'Extranjero · remoto LATAM' : 'Perú', job.title, job.company, job.location, job.modality, job.category, job.salary, job.stack.join('; '),
      job.postedDate, job.postedAgoEs, job.url, job.id, job.experience, job.contract,
      job.summary, job.salaryNote, job.groupNote || '', job.caveat || (job.latam ? job.latam.caveat : '') || '', job.latam ? job.latam.evidence : ''
    ].map(csvCell).join(','));
    return '\uFEFF' + [CSV_COLUMNS.map(csvCell).join(','), ...lines].join('\r\n') + '\r\n';
  }
  function downloadText(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = filename;
    document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function exportFiltered() {
    const { rows } = viewData();
    if (!rows.length) return;
    downloadText('radar-sre-devops-vista.csv', csvFor(rows), 'text/csv;charset=utf-8');
    announce(rows.length + ' vacantes exportadas en CSV.');
  }
  function downloadFullCsv() {
    const link = document.createElement('a');
    link.href = 'radar-sre-devops-peru.csv';
    link.download = 'radar-sre-devops-peru.csv';
    document.body.appendChild(link); link.click(); link.remove();
    announce('Descargando el CSV completo del corte.');
  }
