
  /* ---------- Mapa de stack ---------- */
  const countOf = (tag) => tagCounts.get(tag) || 0;
  const vacantesWord = (n) => n + (n === 1 ? ' vacante' : ' vacantes');
  const pctOf = (n) => Math.round((n / total) * 100) + '%';

  function renderStack() {
    const kube = countOf('Kubernetes');
    const terraform = countOf('Terraform');
    const cicd = countOf('CI/CD');
    const docker = countOf('Docker');
    const azure = countOf('Azure');
    const aws = countOf('AWS');
    const gcp = countOf('Google Cloud');
    const python = countOf('Python');
    const bash = countOf('Bash');
    const powershell = countOf('PowerShell');
    const grafana = countOf('Grafana');
    const prometheus = countOf('Prometheus');
    const sast = countOf('SAST');
    const sca = countOf('SCA');
    const dast = countOf('DAST');
    const owasp = countOf('OWASP');

    const readings = [
      {
        title: 'Kubernetes y Terraform, arriba',
        body: 'Ambos aparecen en ' + kube + ' de ' + total + ' vacantes (' + pctOf(kube) + '%). Les siguen CI/CD (' + cicd + ') y Docker (' + docker + ').'
      },
      {
        title: 'Azure se impone a AWS',
        body: 'Azure figura en ' + vacantesWord(azure) + ' y AWS en ' + aws + '; Google Cloud aparece solo en ' + gcp + '.'
      },
      {
        title: 'Scripting y observabilidad',
        body: 'Python y Bash aparecen en ' + vacantesWord(python) + ' cada uno; PowerShell en ' + powershell + '. En observabilidad lideran Grafana (' + grafana + ') y Prometheus (' + prometheus + ').'
      },
      {
        title: 'Seguridad repartida',
        body: 'SAST, SCA y DAST aparecen en ' + sast + ' vacantes cada uno; OWASP queda en ' + owasp + '. Ninguna herramienta de seguridad domina el corte.'
      }
    ];

    const readingsHTML = readings.map((reading) =>
      '<div class="reading"><h3>' + esc(reading.title) + '</h3><p>' + esc(reading.body) + '</p></div>'
    ).join('');

    const groupsHTML = tagGroups.map((group, index) => {
      const sorted = group.tags.slice().sort((a, b) => countOf(b) - countOf(a) || a.localeCompare(b, 'es'));
      const tags = sorted.map((tag) => {
        const count = countOf(tag);
        return '<button type="button" class="tag-filter" data-action="stack-tag" data-tag="' + esc(tag) + '" title="Ver vacantes con ' + esc(tag) + '" aria-label="Filtrar vacantes por ' + esc(tag) + ', ' + count + ' en el corte">' +
          '<span>' + esc(tag) + '</span><span class="tag-count">' + count + '</span></button>';
      }).join('');
      return '<section class="tag-group" aria-labelledby="tag-group-' + index + '">' +
        '<div class="tag-group-head"><h3 id="tag-group-' + index + '">' + esc(group.name) + '</h3><span>' + group.tags.length + (group.tags.length === 1 ? ' tecnología' : ' tecnologías') + '</span></div>' +
        '<div class="tag-cloud">' + tags + '</div>' +
      '</section>';
    }).join('');

    view.innerHTML = '' +
      '<section class="page page-stack" aria-labelledby="stack-heading">' +
        '<header class="page-head">' +
          '<div class="page-head-text">' +
            '<h1 id="stack-heading" tabindex="-1">Mapa de stack</h1>' +
            '<p class="page-sub">' + allTagsAlpha.length + ' tecnologías mencionadas en las ' + total + ' vacantes, con ' + meta.funnel.tagAssignments + ' asignaciones en total. ' + tagsSixPlus + ' etiquetas aparecen en seis o más vacantes. El mapa cubre solo el corte de Perú; el filtro de tecnología de Vacantes también incluye las ' + latamJobs.length + ' vacantes del extranjero.</p>' +
          '</div>' +
          '<div class="page-actions">' +
            '<a class="btn btn-secondary btn-icon-mobile" href="#/vacantes" aria-label="Ver las ' + total + ' vacantes" title="Ver vacantes">' + icon('file') + '<span class="btn-label">Ver vacantes</span></a>' +
          '</div>' +
        '</header>' +

        '<section class="panel stack-panel" aria-label="Tecnologías más mencionadas y lecturas">' +
          '<div class="stack-chart-col">' +
            '<div class="panel-head">' +
              '<div><h2>Tecnologías más mencionadas</h2><p class="panel-sub">Vacantes en las que aparece cada tecnología, sobre ' + total + ' fichas</p></div>' +
              '<span class="panel-meta">' + topTags.length + ' de ' + allTagsAlpha.length + ' etiquetas</span>' +
            '</div>' +
            '<div class="chart chart-barlist" id="chart-top-stack"></div>' +
          '</div>' +
          '<aside class="stack-readings" aria-labelledby="readings-title">' +
            '<div class="readings-head">' +
              '<h2 id="readings-title">Lecturas del mapa</h2>' +
              '<p>Solo ' + tagsSixPlus + ' tecnologías aparecen en seis o más vacantes. Los conteos son menciones explícitas en la descripción de cada aviso, no una evaluación de dominio.</p>' +
            '</div>' +
            '<div class="readings">' + readingsHTML + '</div>' +
            '<p class="readings-foot">Una tecnología suma una mención por vacante aunque el aviso la repita. Las etiquetas de infraestructura y las de proceso se muestran juntas en el ranking.</p>' +
          '</aside>' +
        '</section>' +

        '<section class="panel stack-groups-panel" aria-labelledby="groups-title">' +
          '<div class="groups-head">' +
            '<h2 id="groups-title">Explorar por grupo</h2>' +
            '<p>Toca una tecnología para abrir Vacantes con ese filtro activo. El número junto a cada etiqueta indica en cuántas de las ' + total + ' vacantes aparece.</p>' +
          '</div>' +
          '<div class="groups-grid">' + groupsHTML + '</div>' +
        '</section>' +
      '</section>';

    mountStackCharts();
  }

  function mountStackCharts() {
    if (!window.Charts) return;
    const el = document.getElementById('chart-top-stack');
    if (!el) return;
    Charts.barList(el, topTags.map((entry) => ({ label: entry[0], value: entry[1] })), { format: Charts.fmt.int });
  }
