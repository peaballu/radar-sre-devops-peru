
  /* ---------- Metodología y límites ---------- */
  function renderMetodologia() {
    const f = meta.funnel;
    const groupedRoles = jobs.filter((job) => job.alternates && job.alternates.length).length;
    const firstDay = daySeries[0];
    const lastDay = daySeries[daySeries.length - 1];
    const seriesSpan = firstDay.month === lastDay.month
      ? 'del ' + firstDay.day + ' al ' + lastDay.day + ' de ' + MONTHS_LONG[firstDay.month]
      : 'del ' + firstDay.day + ' de ' + MONTHS_LONG[firstDay.month] + ' al ' + lastDay.day + ' de ' + MONTHS_LONG[lastDay.month];

    const steps = [
      { count: f.results, name: 'Resultados devueltos', note: meta.queries.length + ' consultas × 50 resultados: el límite pedido a cada una.' },
      { count: f.unique, name: 'Avisos únicos', note: 'El mismo ID de LinkedIn se cuenta una sola vez aunque aparezca en varias búsquedas.' },
      { count: f.reviewed, name: 'Avisos revisados a texto completo', note: 'Títulos compatibles con SRE, DevOps, operaciones cloud o seguridad.' },
      { count: f.relevantPostings, name: 'Avisos relevantes', note: 'Quedaron fuera ' + f.excludedAfterReview + ' tras leer la descripción por no corresponder a SRE, DevOps u operaciones cloud.' },
      { count: f.roles, name: 'Vacantes finales curadas', note: f.groupedPostings + ' avisos alternos quedaron dentro de ' + groupedRoles + ' fichas: dos ubicaciones de FullStack y una variante de Coforge.' }
    ];

    const funnelHTML = steps.map((step) => {
      const pct = Math.round((step.count / steps[0].count) * 100);
      return '<li class="funnel-step">' +
        '<span class="funnel-count">' + step.count + '</span>' +
        '<div class="funnel-body">' +
          '<div class="funnel-top"><span class="funnel-name">' + esc(step.name) + '</span><span class="funnel-pct">' + pct + '% de ' + steps[0].count + '</span></div>' +
          '<div class="funnel-track" aria-hidden="true"><span style="width: ' + pct + '%"></span></div>' +
          '<p class="funnel-note">' + esc(step.note) + '</p>' +
        '</div>' +
      '</li>';
    }).join('');

    const queryRows = meta.queries.map((query) =>
      '<tr><td>' + esc(query.q) + '</td><td class="num">' + query.results + '</td><td><code class="code-id">' + esc(query.runId) + '</code></td><td><code class="code-id">' + esc(query.datasetId) + '</code></td></tr>'
    ).join('');

    const lm = meta.latam;
    const lf = lm.funnel;
    const latamSteps = [
      { count: lf.results, name: 'Resultados devueltos', note: lm.queries.length + ' consultas de hasta 50 resultados, con ubicación «Latin America» o «Worldwide», filtro remoto y ventana de 7 o de 30 días según la consulta.' },
      { count: lf.unique, name: 'Avisos únicos', note: 'El mismo ID se cuenta una vez aunque aparezca en varias búsquedas.' },
      { count: lf.reviewed, name: 'Avisos revisados a texto completo', note: 'Los que sugerían remoto, LATAM o «desde cualquier lugar», o que estaban publicados para un país latinoamericano.' },
      { count: lf.relevantPostings, name: 'Avisos que admiten remoto desde LATAM', note: lf.explicit + ' fichas con mención expresa de LatAm y ' + lf.anywhere + ' con remoto «desde cualquier lugar».' },
      { count: lf.roles, name: 'Vacantes finales curadas', note: lf.groupedPostings + ' avisos alternos agrupados en sus fichas (BairesDev, FullStack, Sezzle, Bluelight y Skydropx repiten el mismo puesto por país).' }
    ];
    const latamFunnelHTML = latamSteps.map((step) => {
      const pct = Math.max(1, Math.round((step.count / latamSteps[0].count) * 100));
      return '<li class="funnel-step">' +
        '<span class="funnel-count">' + step.count + '</span>' +
        '<div class="funnel-body">' +
          '<div class="funnel-top"><span class="funnel-name">' + esc(step.name) + '</span><span class="funnel-pct">' + pct + '% de ' + latamSteps[0].count + '</span></div>' +
          '<div class="funnel-track" aria-hidden="true"><span style="width: ' + pct + '%"></span></div>' +
          '<p class="funnel-note">' + esc(step.note) + '</p>' +
        '</div>' +
      '</li>';
    }).join('');
    const latamQueryRows = lm.queries.map((query) =>
      '<tr><td>' + esc(query.q) + '</td><td>' + esc(query.location) + ' · ' + esc(query.window) + '</td><td class="num">' + query.count + '</td><td><code class="code-id">' + esc(query.runId) + '</code></td><td><code class="code-id">' + esc(query.datasetId) + '</code></td></tr>'
    ).join('');
    const latamRules = [
      { title: 'Qué cuenta como «acepta LATAM»', text: 'El texto del aviso dice de forma expresa «LatAm» o «Latin America», o declara trabajo remoto «desde cualquier lugar», y no limita la postulación a residentes de un solo país distinto de Perú. Cada ficha muestra la frase que sostiene esa lectura.' },
      { title: 'Qué se descartó', text: lm.excludedReasons.join(' ') },
      { title: 'Lo que no se puede confirmar', text: 'Un aviso que acepta remoto desde LATAM no garantiza que contraten en Perú: puede exigir autorización de trabajo en el país del aviso (FullStack) o no enumerar los países elegibles (Sezzle). Confirma con la empresa antes de postular.' },
      { title: 'Sueldo', text: 'El campo de sueldo de LinkedIn vino vacío en los ' + lf.relevantPostings + ' avisos. ' + lf.salaryPublished + ' fichas publican un monto en el texto (Sezzle, Tecla y AllianceIT) y se registran como sueldo publicado; el resto queda como «No especificado».' },
      { title: 'Ventana de fechas', text: 'Las primeras siete consultas usaron los últimos 7 días, igual que el corte de Perú. Las seis siguientes ampliaron la ventana a 30 días, y por eso hay fichas publicadas entre el 26 de noviembre y el 23 de diciembre. La fecha de cada aviso se muestra en su ficha.' }
    ];
    const latamRulesHTML = latamRules.map((rule) =>
      '<div class="rule"><h3>' + esc(rule.title) + '</h3><p>' + esc(rule.text) + '</p></div>'
    ).join('');

    const rules = [
      { title: 'Alcance', text: 'Solo LinkedIn Perú. Tres búsquedas (DevOps, SRE y Site Reliability Engineer) con ubicación Peru, fecha de publicación r604800 (últimos 7 días) y un máximo de 50 resultados cada una. No se consultaron otros portales ni otros países.' },
      { title: 'Selección', text: 'Se revisó el texto completo de 32 avisos con títulos compatibles. 25 eran relevantes para SRE, DevOps u operaciones cloud; 7 se descartaron por quedar fuera de alcance. De los 25 salieron 22 fichas tras agrupar duplicados.' },
      { title: 'Duplicados', text: 'FullStack publicó el mismo puesto para Cusco, Lima e Iquitos: se conserva la ficha de Cusco y se enlazan las otras dos ubicaciones. Coforge tiene dos avisos del mismo puesto y equipo (#21013-18-1): se conserva 4504324101 y se enlaza la variante 4504308781.' },
      { title: 'Sueldo', text: 'El campo de sueldo vino vacío en los 75 avisos únicos, así que las 22 fichas muestran «No especificado». Cuando el texto menciona compensación sin cifra, se anota en el detalle y no se convierte en monto.' },
      { title: 'Modalidad', text: 'Remoto cuando el aviso declara trabajo remoto (100% o con viajes puntuales); Híbrido cuando exige días de oficina o beneficios declarados; No especificado cuando no lo indica. Paysafe Senior CloudOps no declara modalidad y no se deduce por el otro aviso de Paysafe.' },
      { title: 'Stack', text: 'Solo tecnologías nombradas en la descripción de cada aviso. No se infieren herramientas por el título, la empresa o el sector. Cada etiqueta cuenta una vez por vacante; hay ' + f.uniqueTags + ' etiquetas y ' + f.tagAssignments + ' asignaciones.' },
      { title: 'Salvedad sobre Inetum', text: 'El párrafo de «Misión» del aviso de Inetum habla de liderar pruebas ISTQB y testing ágil, en desacuerdo con los requisitos DevOps y APIOps del mismo texto. Se conserva la vacante por sus requisitos y su enlace, con una nota visible en el detalle.' }
    ];
    const rulesHTML = rules.map((rule, index) =>
      '<div class="rule' + (index === rules.length - 1 ? ' rule-wide' : '') + '"><h3>' + esc(rule.title) + '</h3><p>' + esc(rule.text) + '</p></div>'
    ).join('');

    const missingLimit = missingDays.length === 0
      ? 'La serie continua ' + seriesSpan + ' no tiene días vacíos en esta muestra.'
      : 'La serie continua ' + seriesSpan + ' tiene ' + rangeDays + ' días; ' + missingDaysText + ' no tienen publicaciones en esta muestra. Eso no implica que LinkedIn no tuviera otras vacantes esos días.';
    const limits = [
      { lead: 'Muestra acotada, no un censo.', text: 'Se pidieron 50 resultados por consulta y las tres consultas alcanzaron el tope: ' + f.results + ' filas que dejaron ' + f.unique + ' avisos únicos. Empresas y puestos fuera de esa muestra no aparecen.' },
      { lead: 'Fechas sin hora.', text: 'LinkedIn publica el día y una antigüedad relativa, no la hora de publicación. El corte fue el ' + meta.snapshot.localFull + ' (' + meta.snapshot.utcFull + '). Por eso una vacante fechada el 23 dic puede decir «hace 3 h». Las fechas se muestran como las entrega la fuente, sin corregirlas.' },
      { lead: 'Días sin avisos.', text: missingLimit },
      { lead: 'Instantánea estática.', text: 'Los archivos se generaron una vez; no hay actualización automática. Los enlaces van directo a LinkedIn Perú y pueden caducar o cambiar. El campo de sueldo y la URL de postulación vinieron vacíos en los ' + f.unique + ' avisos únicos; por eso se usa «No especificado» y el enlace directo al aviso.' },
      { lead: 'Títulos y textos editados.', text: 'Los títulos visibles se acortaron o tradujeron para facilitar el escaneo; el título original, el ID y la fecha quedan en cada detalle. Los resúmenes y requisitos son una síntesis editorial del aviso, no una transcripción literal.' }
    ];
    const limitsHTML = limits.map((limit) =>
      '<li><strong>' + esc(limit.lead) + '</strong> ' + esc(limit.text) + '</li>'
    ).join('');

    view.innerHTML = '' +
      '<section class="page page-metodologia" aria-labelledby="meta-heading">' +
        '<header class="page-head">' +
          '<div class="page-head-text">' +
            '<h1 id="meta-heading" tabindex="-1">Metodología y límites</h1>' +
            '<p class="page-sub">De ' + f.results + ' resultados de Apify a ' + f.roles + ' vacantes curadas: qué se buscó, cómo se filtró, qué se agrupó y qué no puede afirmar este corte.</p>' +
          '</div>' +
        '</header>' +

        '<div class="meta-layout">' +
          '<div class="meta-main">' +
            '<section class="panel meta-section" aria-labelledby="meta-funnel-title">' +
              '<div class="panel-head"><div><h2 id="meta-funnel-title">Del resultado a la ficha</h2><p class="panel-sub">Cada paso reduce la muestra; las barras comparan contra los ' + f.results + ' resultados iniciales.</p></div></div>' +
              '<ol class="funnel">' + funnelHTML + '</ol>' +
            '</section>' +

            '<section class="panel meta-section" aria-labelledby="meta-queries-title">' +
              '<div class="panel-head"><div><h2 id="meta-queries-title">Consultas ejecutadas en Apify</h2><p class="panel-sub">Tres búsquedas sobre LinkedIn Perú con el mismo filtro semanal y el mismo tope.</p></div></div>' +
              '<div class="table-scroll">' +
                '<table class="data-table">' +
                  '<caption class="sr-only">Consultas, resultados, identificadores de ejecución y de conjunto de datos</caption>' +
                  '<thead><tr><th scope="col">Consulta</th><th scope="col" class="num">Avisos devueltos</th><th scope="col">Run ID</th><th scope="col">Dataset ID</th></tr></thead>' +
                  '<tbody>' + queryRows + '</tbody>' +
                '</table>' +
              '</div>' +
              '<p class="section-note">Cada ejecución pidió 50 resultados. Los identificadores permiten auditar la salida original en Apify; las tres consultas alcanzaron el tope.</p>' +
            '</section>' +

            '<section class="panel meta-section" aria-labelledby="meta-rules-title">' +
              '<div class="panel-head"><div><h2 id="meta-rules-title">Reglas de curaduría</h2><p class="panel-sub">Criterios aplicados antes de publicar cada ficha.</p></div></div>' +
              '<div class="rules-grid">' + rulesHTML + '</div>' +
            '</section>' +

            '<section class="panel meta-section" aria-labelledby="meta-latam-title">' +
              '<div class="panel-head"><div><h2 id="meta-latam-title">Corte «Extranjero · remoto LATAM»</h2><p class="panel-sub">' + lf.roles + ' vacantes de ' + lf.companies + ' empresas del extranjero que admiten trabajo remoto desde Latinoamérica. Corte del ' + esc(lm.snapshot.localFull) + '.</p></div></div>' +
              '<ol class="funnel">' + latamFunnelHTML + '</ol>' +
              '<div class="table-scroll">' +
                '<table class="data-table">' +
                  '<caption class="sr-only">Consultas del corte LATAM con ubicación, resultados y identificadores</caption>' +
                  '<thead><tr><th scope="col">Consulta</th><th scope="col">Ubicación y ventana</th><th scope="col" class="num">Avisos devueltos</th><th scope="col">Run ID</th><th scope="col">Dataset ID</th></tr></thead>' +
                  '<tbody>' + latamQueryRows + '</tbody>' +
                '</table>' +
              '</div>' +
              '<div class="rules-grid">' + latamRulesHTML + '</div>' +
            '</section>' +

            '<section class="panel meta-section" aria-labelledby="meta-limits-title">' +
              '<div class="panel-head"><div><h2 id="meta-limits-title">Lo que este corte no puede afirmar</h2><p class="panel-sub">Límites de la muestra, de la fuente y de esta página.</p></div></div>' +
              '<ul class="limit-list">' + limitsHTML + '</ul>' +
            '</section>' +
          '</div>' +

          '<aside class="meta-aside" aria-labelledby="aside-title">' +
            '<h2 id="aside-title">Descargar el corte</h2>' +
            '<p>Los mismos datos de esta página en archivos estáticos.</p>' +
            '<div class="aside-downloads">' +
              '<button type="button" class="btn btn-secondary btn-full" data-action="open-refresh">' + icon('refresh') + 'Actualizar ofertas (14 días)</button>' +
              '<a class="btn btn-primary btn-full" href="radar-sre-devops-peru.csv" download>' + icon('download') + 'Descargar CSV</a>' +
              '<a class="btn btn-secondary btn-full" href="data.json" download>' + icon('file') + 'Descargar data.json</a>' +
            '</div>' +
            '<dl class="meta-dl">' +
              '<div class="fact"><dt>Corte local</dt><dd>' + esc(meta.snapshot.localFull) + '</dd></div>' +
              '<div class="fact"><dt>UTC</dt><dd>' + esc(meta.snapshot.utcFull) + '</dd></div>' +
              '<div class="fact"><dt>Fuente</dt><dd>LinkedIn Perú y búsquedas LATAM</dd></div>' +
              '<div class="fact"><dt>Corte LATAM</dt><dd>' + esc(meta.latam.snapshot.localFull) + '</dd></div>' +
              '<div class="fact"><dt>Ventana</dt><dd>' + (meta.live ? 'Del ' + esc(meta.live.fromLabel) + ' al ' + esc(meta.live.toLabel) + ' (' + esc(meta.live.windowDays) + ' días)' : 'Últimos ' + esc(meta.windowDays || 7) + ' días (<code class="code-id">' + esc(meta.datePosted || 'r604800') + '</code>)') + '</dd></div>' +
              '<div class="fact"><dt>Recolector</dt><dd><code class="code-id">' + esc(meta.actor) + '</code></dd></div>' +
              '<div class="fact"><dt>Muestra</dt><dd>' + f.results + ' filas · ' + f.unique + ' avisos únicos</dd></div>' +
              '<div class="fact"><dt>Fichas</dt><dd>' + f.roles + ' de Perú · ' + meta.latam.funnel.roles + ' del extranjero</dd></div>' +
              '<div class="fact"><dt>Archivo CSV</dt><dd>' + (f.roles + meta.latam.funnel.roles) + ' filas · 19 columnas</dd></div>' +
            '</dl>' +
            '<p class="aside-note">' + (meta.live ? 'Actualización automática del ' + esc(meta.snapshot.localDateLabel) + ' vía GitHub Actions.' : 'Instantánea del ' + esc(meta.snapshot.localDateLabel) + '. Puedes actualizarla con el botón superior.') + '</p>' +
          '</aside>' +
        '</div>' +
      '</section>';
  }
