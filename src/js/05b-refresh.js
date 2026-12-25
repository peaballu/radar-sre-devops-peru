  /* ---------- Modal de actualización en vivo (GitHub Actions + Apify) ---------- */
  const GH_REPO = 'peaballu/radar-sre-devops-peru';
  const GH_WORKFLOW = 'refresh-jobs.yml';
  const GH_TOKEN_KEY = 'radar-gh-pat';
  const REFRESH_POLL_MS = 5000;

  const refreshModal = document.getElementById('refresh-modal');
  const refreshForm = document.getElementById('refresh-form');
  const refreshCloseBtn = document.getElementById('refresh-close');
  const refreshDaysEl = document.getElementById('refresh-days');
  const refreshLimitEl = document.getElementById('refresh-limit');
  const refreshRangeEl = document.getElementById('refresh-range-label');
  const refreshQueriesEl = document.getElementById('refresh-queries-label');
  const refreshCostEl = document.getElementById('refresh-cost-label');
  const refreshTokenEl = document.getElementById('refresh-gh-token');
  const refreshRememberEl = document.getElementById('refresh-remember-token');
  const refreshClearTokenBtn = document.getElementById('refresh-clear-token');
  const refreshStatusEl = document.getElementById('refresh-status');
  const refreshSubmitBtn = document.getElementById('refresh-submit');
  const refreshSubmitLabel = document.getElementById('refresh-submit-label');

  let refreshPollTimer = null;
  let refreshBusy = false;
  let lastRefreshTrigger = null;

  function readStoredGhToken() {
    try { return localStorage.getItem(GH_TOKEN_KEY) || ''; } catch (e) { return ''; }
  }
  function saveStoredGhToken(val) {
    try {
      if (val) localStorage.setItem(GH_TOKEN_KEY, val);
      else localStorage.removeItem(GH_TOKEN_KEY);
    } catch (e) { /* almacenamiento no disponible */ }
  }

  function currentRefreshScope() {
    const checked = refreshForm ? refreshForm.querySelector('input[name="refresh-scope"]:checked') : null;
    return checked ? checked.value : 'ambos';
  }

  function petDateString(date) {
    const shifted = new Date(date.getTime() - 5 * 3600 * 1000);
    return {
      y: shifted.getUTCFullYear(),
      m: shifted.getUTCMonth(),
      d: shifted.getUTCDate()
    };
  }

  function updateRefreshEstimate() {
    if (!refreshDaysEl || !refreshLimitEl || !refreshRangeEl || !refreshQueriesEl || !refreshCostEl) return;
    const scope = currentRefreshScope();
    const days = Number(refreshDaysEl.value || 14);
    const limit = Number(refreshLimitEl.value || 50);
    const queryCount = scope === 'peru' ? 3 : scope === 'latam' ? 6 : 9;
    const estCost = queryCount * (0.001 + 0.0004 * limit);

    const now = new Date();
    const to = petDateString(now);
    const from = petDateString(new Date(now.getTime() - days * 86400000));
    refreshRangeEl.textContent = from.d + ' ' + MONTHS[from.m] + ' ' + from.y + ' – ' + to.d + ' ' + MONTHS[to.m] + ' ' + to.y;
    refreshQueriesEl.textContent = queryCount + ' consultas × ' + limit;
    refreshCostEl.textContent = '≈ US$ ' + estCost.toFixed(2);
  }

  function syncTokenClearBtn() {
    if (!refreshClearTokenBtn || !refreshTokenEl) return;
    refreshClearTokenBtn.hidden = !readStoredGhToken() && !refreshTokenEl.value.trim();
  }

  function setRefreshStatus(kind, title, detail, extraHtml) {
    if (!refreshStatusEl) return;
    refreshStatusEl.hidden = false;
    refreshStatusEl.className = 'refresh-status refresh-status-' + kind;
    refreshStatusEl.innerHTML =
      '<div class="refresh-status-head">' +
        (kind === 'working' ? '<span class="refresh-spinner" aria-hidden="true"></span>' : '') +
        '<strong>' + esc(title) + '</strong>' +
      '</div>' +
      (detail ? '<p class="refresh-status-detail">' + esc(detail) + '</p>' : '') +
      (extraHtml || '');
  }

  function setRefreshBusy(busy, label) {
    refreshBusy = busy;
    if (refreshSubmitBtn) refreshSubmitBtn.disabled = busy;
    if (refreshSubmitLabel) refreshSubmitLabel.textContent = label || (busy ? 'Actualizando…' : 'Actualizar ahora');
    if (refreshDaysEl) refreshDaysEl.disabled = busy;
    if (refreshLimitEl) refreshLimitEl.disabled = busy;
    if (refreshForm) {
      refreshForm.querySelectorAll('input[name="refresh-scope"]').forEach((el) => { el.disabled = busy; });
    }
  }

  function stopRefreshPoll() {
    if (refreshPollTimer) {
      window.clearTimeout(refreshPollTimer);
      refreshPollTimer = null;
    }
  }

  function openRefreshModal(trigger) {
    if (!refreshModal) return;
    lastRefreshTrigger = trigger || document.activeElement;
    const saved = readStoredGhToken();
    if (refreshTokenEl && saved && !refreshTokenEl.value) {
      refreshTokenEl.value = saved;
      if (refreshRememberEl) refreshRememberEl.checked = true;
    }
    syncTokenClearBtn();
    updateRefreshEstimate();
    if (typeof refreshModal.showModal === 'function') {
      if (!refreshModal.open) refreshModal.showModal();
    } else {
      refreshModal.setAttribute('open', '');
    }
  }

  function closeRefreshModal() {
    if (!refreshModal) return;
    if (typeof refreshModal.close === 'function' && refreshModal.open) refreshModal.close();
    else refreshModal.removeAttribute('open');
    if (lastRefreshTrigger && typeof lastRefreshTrigger.focus === 'function' && document.contains(lastRefreshTrigger)) {
      lastRefreshTrigger.focus({ preventScroll: true });
    }
  }

  async function ghRequest(path, token, options) {
    const res = await fetch('https://api.github.com/repos/' + GH_REPO + path, {
      method: (options && options.method) || 'GET',
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(options && options.body ? { 'Content-Type': 'application/json' } : {})
      },
      body: options && options.body ? JSON.stringify(options.body) : undefined
    });
    return res;
  }

  function explainGhError(status, fallback) {
    if (status === 401) return 'Token de GitHub inválido o vencido (HTTP 401). Genera uno nuevo con permiso Actions: Read and write.';
    if (status === 403) return 'El token no tiene permiso para ejecutar workflows en este repositorio (HTTP 403).';
    if (status === 404) return 'No se encontró el workflow ' + GH_WORKFLOW + ' en main (HTTP 404). Asegúrate de que los cambios estén subidos a GitHub.';
    if (status === 422) return 'GitHub rechazó los parámetros del workflow (HTTP 422). Revisa la rama main.';
    return fallback || 'Error de GitHub API (HTTP ' + status + ').';
  }

  function pollWorkflowRun(token, dispatchStartedMs, attempt) {
    stopRefreshPoll();
    const elapsedSec = Math.round((Date.now() - dispatchStartedMs) / 1000);
    if (elapsedSec > 12 * 60) {
      setRefreshBusy(false, 'Actualizar ahora');
      setRefreshStatus('warning', 'El workflow sigue corriendo', 'Han pasado más de 12 minutos. Revisa el estado directamente en GitHub Actions.');
      return;
    }

    ghRequest('/actions/workflows/' + GH_WORKFLOW + '/runs?event=workflow_dispatch&per_page=5', token)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const runs = (data && Array.isArray(data.workflow_runs)) ? data.workflow_runs : [];
        const run = runs.find((r) => new Date(r.created_at).getTime() >= dispatchStartedMs - 15000);
        if (!run) {
          setRefreshStatus('working', 'Esperando inicio del workflow…', 'Tiempo transcurrido: ' + elapsedSec + ' s.');
          refreshPollTimer = window.setTimeout(() => pollWorkflowRun(token, dispatchStartedMs, attempt + 1), REFRESH_POLL_MS);
          return;
        }
        const runLink = '<p class="refresh-status-links"><a href="' + esc(run.html_url) + '" target="_blank" rel="noopener noreferrer">Ver log en GitHub Actions</a></p>';
        if (run.status !== 'completed') {
          const phase = run.status === 'queued' ? 'En cola en GitHub Actions…' : 'Descargando ofertas de Apify y reconstruyendo…';
          setRefreshStatus('working', phase, 'Ejecución #' + run.run_number + ' · ' + elapsedSec + ' s transcurridos.', runLink);
          refreshPollTimer = window.setTimeout(() => pollWorkflowRun(token, dispatchStartedMs, attempt + 1), REFRESH_POLL_MS);
          return;
        }
        setRefreshBusy(false, 'Actualizar ahora');
        if (run.conclusion === 'success') {
          const reloadUrl = window.location.pathname + '?v=' + Date.now() + (window.location.hash || '#/vacantes');
          setRefreshStatus(
            'success',
            '¡Ofertas actualizadas!',
            'El workflow terminó correctamente en ' + elapsedSec + ' s. GitHub Pages tarda ~30–60 s en servir la nueva versión.',
            runLink + '<div class="refresh-reload-row"><a class="btn btn-primary btn-sm" href="' + esc(reloadUrl) + '">Recargar con datos nuevos</a></div>'
          );
          announce('La actualización en GitHub Actions terminó correctamente.');
        } else {
          setRefreshStatus(
            'error',
            'La actualización falló (' + (run.conclusion || 'error') + ')',
            'Revisa el log (por ejemplo, que el secret APIFY_TOKEN esté configurado y tenga crédito en Apify).',
            runLink
          );
        }
      })
      .catch(() => {
        setRefreshStatus('working', 'Reconectando con GitHub…', 'Tiempo transcurrido: ' + elapsedSec + ' s.');
        refreshPollTimer = window.setTimeout(() => pollWorkflowRun(token, dispatchStartedMs, attempt + 1), REFRESH_POLL_MS + 2000);
      });
  }

  async function submitRefresh(event) {
    event.preventDefault();
    if (refreshBusy) return;
    const token = refreshTokenEl ? refreshTokenEl.value.trim() : '';
    const scope = currentRefreshScope();
    const days = String(refreshDaysEl ? refreshDaysEl.value : '14');
    const limit = String(refreshLimitEl ? refreshLimitEl.value : '50');

    if (!token) {
      setRefreshStatus(
        'warning',
        'Falta el token de GitHub para disparar desde aquí',
        'Pega un fine-grained PAT con permiso Actions: Read and write, o pulsa «Abrir en GitHub Actions» para ejecutarlo manualmente sin token.'
      );
      if (refreshTokenEl) refreshTokenEl.focus();
      return;
    }

    if (refreshRememberEl && refreshRememberEl.checked) saveStoredGhToken(token);
    else saveStoredGhToken('');
    syncTokenClearBtn();

    setRefreshBusy(true, 'Enviando…');
    setRefreshStatus('working', 'Enviando solicitud a GitHub Actions…', 'Alcance: ' + scope + ' · ventana: ' + days + ' días · máx.: ' + limit + ' por consulta.');
    const dispatchStartedMs = Date.now();

    try {
      const res = await ghRequest('/actions/workflows/' + GH_WORKFLOW + '/dispatches', token, {
        method: 'POST',
        body: { ref: 'main', inputs: { scope, days, limit } }
      });
      if (res.status !== 204 && !res.ok) {
        const msg = explainGhError(res.status);
        setRefreshBusy(false, 'Actualizar ahora');
        setRefreshStatus('error', 'No se pudo iniciar el workflow', msg);
        return;
      }
      setRefreshBusy(true, 'Actualizando…');
      setRefreshStatus('working', 'Workflow iniciado en GitHub Actions', 'Esperando confirmación de ejecución…');
      refreshPollTimer = window.setTimeout(() => pollWorkflowRun(token, dispatchStartedMs, 1), 3500);
    } catch (err) {
      setRefreshBusy(false, 'Actualizar ahora');
      setRefreshStatus('error', 'Error de red', 'No se pudo contactar a la API de GitHub. Revisa tu conexión e inténtalo de nuevo.');
    }
  }

  if (refreshModal) {
    if (refreshCloseBtn) refreshCloseBtn.addEventListener('click', closeRefreshModal);
    refreshModal.addEventListener('click', (event) => {
      if (event.target === refreshModal) closeRefreshModal();
    });
    refreshModal.addEventListener('close', () => {
      // No cancelamos el polling si el usuario cierra para seguir leyendo mientras corre.
    });
    if (refreshForm) {
      refreshForm.addEventListener('submit', submitRefresh);
      refreshForm.addEventListener('change', (event) => {
        if (event.target.name === 'refresh-scope' || event.target === refreshDaysEl || event.target === refreshLimitEl) {
          updateRefreshEstimate();
        }
      });
    }
    if (refreshTokenEl) refreshTokenEl.addEventListener('input', syncTokenClearBtn);
    if (refreshClearTokenBtn) {
      refreshClearTokenBtn.addEventListener('click', () => {
        saveStoredGhToken('');
        if (refreshTokenEl) refreshTokenEl.value = '';
        if (refreshRememberEl) refreshRememberEl.checked = false;
        syncTokenClearBtn();
        announce('Token de GitHub borrado de este navegador.');
      });
    }
    updateRefreshEstimate();
  }
