
  /* ---------- Pulso semanal ---------- */
  function renderPulso() {
    const firstDay = daySeries[0];
    const lastDay = daySeries[daySeries.length - 1];
    const seriesSpanText = firstDay.month === lastDay.month
      ? 'del ' + firstDay.day + ' al ' + lastDay.day + ' de ' + MONTHS_LONG[firstDay.month]
      : 'del ' + firstDay.day + ' de ' + MONTHS_LONG[firstDay.month] + ' al ' + lastDay.day + ' de ' + MONTHS_LONG[lastDay.month];
    const beforeLate = total - lateCount;
    const devopsCount = categoryTotals.get('DevOps') || 0;
    const sreCount = categoryTotals.get('SRE') || 0;
    const otherFamilies = total - devopsCount - sreCount;
    const remoteTotal = modalityTotals.get('Remoto') || 0;
    const hybridTotal = modalityTotals.get('Híbrido') || 0;
    const noespTotal = modalityTotals.get('No especificado') || 0;
    const peakDay = daySeries[peakIndex];
    const lateEndDay = lateDays[lateDays.length - 1];
    const lateStartDay = lateDays[0];

    const salarySignal = salaryPublishedTotal === 0
      ? 'Ninguna de las ' + total + ' vacantes publica un monto. ' + qualitativePayCount + ' mencionan compensación de forma cualitativa, como «competitive salary» o «excellent compensation», sin cifras.'
      : salaryPublishedTotal + ' de ' + total + ' vacantes publican un monto; el resto queda como «No especificado». ' + qualitativePayCount + ' mencionan compensación sin cifras.';

    const signals = [
      {
        title: 'Concentración en tres días',
        text: lateCount + ' de ' + total + ' (' + latePct + '%) se publicaron ' + lateSpanText + '; las otras ' + beforeLate + ' son anteriores al ' + lateStartDay.day + ' de ' + MONTHS_LONG[lateStartDay.month] + '.'
      },
      {
        title: 'DevOps y SRE lideran',
        text: 'DevOps aporta ' + devopsCount + ' vacantes y SRE ' + sreCount + '; juntas reúnen ' + (devopsCount + sreCount) + ' de ' + total + '. Las otras cuatro familias suman ' + otherFamilies + '.'
      },
      {
        title: 'Mayoría remota',
        text: remoteTotal + ' vacantes son remotas, ' + hybridTotal + ' híbridas y ' + noespTotal + ' no declaran modalidad. «No especificado» no se deduce por empresa.'
      },
      {
        title: 'Sueldo sin cifras',
        text: salarySignal
      }
    ];

    const signalsHTML = signals.map((signal) =>
      '<div class="signal"><h3>' + esc(signal.title) + '</h3><p>' + esc(signal.text) + '</p></div>'
    ).join('');
    const noespFoot = noespTotal
      ? noespTotal + ' vacantes no declaran modalidad; no se infiere por empresa ni por otros avisos.'
      : 'Todas las vacantes declaran una modalidad.';
    const devopsPct = Math.round((devopsCount / total) * 100);

    view.innerHTML = '' +
      '<section class="page page-pulso" aria-labelledby="pulso-heading">' +
        '<header class="page-head">' +
          '<div class="page-head-text">' +
            '<h1 id="pulso-heading" tabindex="-1">Pulso semanal</h1>' +
            '<p class="page-sub">Cómo se repartieron las ' + total + ' vacantes del corte por fecha de publicación, modalidad y familia de rol. Todos los porcentajes se calculan sobre esas ' + total + ' fichas. Este análisis cubre solo el corte de Perú; las ' + latamJobs.length + ' vacantes del extranjero con remoto LATAM están en Vacantes.</p>' +
          '</div>' +
          '<div class="page-actions">' +
            '<a class="btn btn-secondary btn-icon-mobile" href="#/vacantes" aria-label="Ver las ' + total + ' vacantes" title="Ver vacantes">' + icon('file') + '<span class="btn-label">Ver vacantes</span></a>' +
          '</div>' +
        '</header>' +

        '<div class="lead-finding">' +
          '<p class="finding-lead"><strong>' + lateCount + ' de ' + total + '</strong> vacantes se publicaron ' + esc(lateSpanText) + '.</p>' +
          '<p class="finding-sub">El ' + latePct + '% de la muestra se concentra en los últimos tres días del rango. El corte se cerró el ' + esc(meta.snapshot.localFull) + '; las fechas se muestran tal como las entrega LinkedIn.</p>' +
        '</div>' +

        '<div class="pulse-top">' +
          '<section class="panel panel-timeline" aria-labelledby="pulse-days-title">' +
            '<div class="panel-head">' +
              '<div><h2 id="pulse-days-title">Publicación por día</h2><p class="panel-sub">Avisos únicos del corte según la fecha que indica LinkedIn</p></div>' +
              '<span class="panel-meta">' + esc(firstDay.label) + ' – ' + esc(lastDay.label) + ' · ' + total + ' avisos</span>' +
            '</div>' +
            '<div class="chart chart-days" id="chart-pulse-days"></div>' +
            '<p class="panel-foot"><strong>' + peakCount + ' avisos el ' + esc(peakDay.label) + '.</strong> La serie cubre ' + esc(seriesSpanText) + ' e incluye los días sin publicaciones (' + esc(missingDaysText) + ').</p>' +
          '</section>' +
          '<section class="panel panel-signals" aria-labelledby="pulse-signals-title">' +
            '<div class="panel-head"><div><h2 id="pulse-signals-title">Lectura rápida</h2><p class="panel-sub">Cuatro señales de este corte</p></div></div>' +
            '<div class="signal-list">' + signalsHTML + '</div>' +
          '</section>' +
        '</div>' +

        '<div class="analysis-grid">' +
          '<section class="panel panel-analysis" aria-labelledby="pulse-modality-title">' +
            '<div class="panel-head">' +
              '<div><h2 id="pulse-modality-title">Modalidad declarada</h2><p class="panel-sub">Lo que dice el aviso, sin deducirlo por empresa</p></div>' +
              '<span class="panel-meta">' + total + ' vacantes</span>' +
            '</div>' +
            '<div class="chart chart-barlist" id="chart-modality"></div>' +
            '<div class="pulse-read"><strong>Cómo se lee</strong>Remoto incluye puestos 100% remotos y remotos con viajes puntuales. Híbrido exige días de oficina o beneficios declarados. No especificado aparece cuando el aviso no lo indica.</div>' +
            '<p class="panel-foot">' + esc(noespFoot) + '</p>' +
          '</section>' +
          '<section class="panel panel-analysis" aria-labelledby="pulse-family-title">' +
            '<div class="panel-head">' +
              '<div><h2 id="pulse-family-title">Familia del rol</h2><p class="panel-sub">Clasificación editorial a partir del título, las funciones y el stack</p></div>' +
              '<span class="panel-meta">6 familias</span>' +
            '</div>' +
            '<div class="chart chart-barlist" id="chart-category"></div>' +
            '<p class="panel-foot"><strong>DevOps concentra ' + devopsCount + ' de ' + total + ' vacantes (' + devopsPct + '%)</strong> y SRE suma ' + sreCount + '. DevSecOps, CloudOps, MLOps y AIOps completan el mapa con ' + otherFamilies + ' fichas en conjunto.</p>' +
          '</section>' +
        '</div>' +
      '</section>';

    mountPulsoCharts();
  }

  function mountPulsoCharts() {
    if (!window.Charts) return;
    const daysEl = document.getElementById('chart-pulse-days');
    const modEl = document.getElementById('chart-modality');
    const catEl = document.getElementById('chart-category');
    const labels = daySeries.map((d) => d.label);
    const values = daySeries.map((d) => d.count);
    const narrow = window.innerWidth <= 560;
    if (daysEl) {
      Charts.bars(daysEl, {
        labels,
        values,
        highlight: [peakIndex],
        height: narrow ? 226 : 240,
        format: Charts.fmt.int,
        annotations: [{
          at: peakIndex,
          label: peakCount + ' avisos el ' + daySeries[peakIndex].label,
          short: peakCount + ' el ' + daySeries[peakIndex].label
        }]
      });
    }
    if (modEl) {
      Charts.barList(modEl, ['Remoto', 'Híbrido', 'No especificado'].map((name) => ({
        label: name,
        value: modalityTotals.get(name) || 0
      })), { format: Charts.fmt.int });
    }
    if (catEl) {
      const rows = meta.categoryOrder.filter((cat) => cat !== 'Todas').map((name) => ({
        label: name,
        value: categoryTotals.get(name) || 0
      })).sort((a, b) => b.value - a.value || meta.categoryOrder.indexOf(a.label) - meta.categoryOrder.indexOf(b.label));
      Charts.barList(catEl, rows, { format: Charts.fmt.int });
    }
  }
