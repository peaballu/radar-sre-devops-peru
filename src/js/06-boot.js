
  /* ---------- rutas, búsqueda, menú móvil y arranque ---------- */
  function routeNameFromHash() {
    const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\/+$/, '');
    return ROUTES.includes(raw) ? raw : 'vacantes';
  }

  function renderRoute(route) {
    if (route === 'pulso') renderPulso();
    else if (route === 'stack') renderStack();
    else if (route === 'metodologia') renderMetodologia();
    else renderVacantes();
  }

  function updateNav(route) {
    for (const item of navItems) {
      if (item.dataset.route === route) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
    document.title = ROUTE_TITLES[route] + ' · Radar de guardia';
  }

  function canonicalHash(route) {
    if (window.location.hash === '#/' + route) return;
    try { window.history.replaceState(null, '', '#/' + route); } catch (error) { /* file:// sin historial */ }
  }

  function focusTitle() {
    const heading = view.querySelector('h1');
    if (heading) heading.focus({ preventScroll: true });
  }

  function searchFocused() {
    const active = document.activeElement;
    return active === searchInput || active === mobileSearchInput;
  }

  function handleRouteChange() {
    const route = routeNameFromHash();
    canonicalHash(route);
    const changed = state.rendered && route !== state.route;
    state.route = route;
    renderRoute(route);
    updateNav(route);
    if (!state.rendered) {
      state.rendered = true;
      return;
    }
    if (changed) {
      window.scrollTo(0, 0);
      if (!searchFocused()) focusTitle();
    }
  }

  function syncSearchControls() {
    if (searchInput.value !== state.query) searchInput.value = state.query;
    if (mobileSearchInput.value !== state.query) mobileSearchInput.value = state.query;
    const hasQuery = state.query.length > 0;
    searchClear.hidden = !hasQuery;
    mobileSearchClear.hidden = !hasQuery;
    globalSearch.classList.toggle('has-query', hasQuery);
  }

  function setQuery(value) {
    state.query = value;
    syncSearchControls();
    if (state.route !== 'vacantes' && value.trim()) {
      window.location.hash = '#/vacantes';
      return;
    }
    if (state.route === 'vacantes') updateVacantes();
  }

  function isEditable(target) {
    if (!target || !(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    return target.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }

  // ---------- panel lateral móvil ----------
  let navOpen = false;
  let lastNavTrigger = null;

  function syncNavState() {
    const mobile = isMobile();
    const open = mobile && navOpen;
    document.body.classList.toggle('nav-open', open);
    scrim.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    sidebar.inert = mobile && !navOpen;
    if (mobile) sidebar.setAttribute('aria-hidden', navOpen ? 'false' : 'true');
    else sidebar.removeAttribute('aria-hidden');
    if (topbar) topbar.inert = open;
    if (sheet) sheet.inert = open;
  }

  function openNav(options) {
    if (!isMobile()) return;
    const focusSearch = Boolean(options && options.focusSearch);
    if (!navOpen) {
      const active = document.activeElement;
      lastNavTrigger = active && active !== document.body ? active : menuBtn;
      navOpen = true;
      syncNavState();
    }
    window.requestAnimationFrame(() => {
      const target = focusSearch ? mobileSearchInput : navClose;
      target.focus({ preventScroll: true });
      if (focusSearch && mobileSearchInput.value) {
        const end = mobileSearchInput.value.length;
        try { mobileSearchInput.setSelectionRange(end, end); } catch (error) { /* type=search sin selección */ }
      }
    });
  }

  function closeNav(options) {
    const restoreFocus = !options || options.restoreFocus !== false;
    if (!navOpen) {
      syncNavState();
      return;
    }
    navOpen = false;
    syncNavState();
    if (restoreFocus) {
      const trigger = lastNavTrigger && document.contains(lastNavTrigger) ? lastNavTrigger : menuBtn;
      trigger.focus({ preventScroll: true });
    }
  }

  function trapFocus(event) {
    const focusable = Array.from(sidebar.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter((el) => !el.hidden && el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const inside = sidebar.contains(document.activeElement);
    if (!inside) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function revealMobileResults() {
    closeNav({ restoreFocus: false });
    if (state.route !== 'vacantes') window.location.hash = '#/vacantes';
    window.setTimeout(() => {
      if (state.route !== 'vacantes') return;
      window.scrollTo(0, 0);
      const target = view.querySelector('.job-title-btn') || view.querySelector('#empty-reset') || view.querySelector('h1');
      if (target) target.focus({ preventScroll: true });
    }, 45);
  }

  // ---------- eventos ----------
  searchInput.addEventListener('input', () => setQuery(searchInput.value));
  mobileSearchInput.addEventListener('input', () => setQuery(mobileSearchInput.value));

  globalSearch.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.route !== 'vacantes') {
      window.location.hash = '#/vacantes';
      return;
    }
    const count = document.getElementById('result-count');
    if (count) announce(count.textContent + '.');
  });

  searchClear.addEventListener('click', () => {
    setQuery('');
    searchInput.focus({ preventScroll: true });
  });
  mobileSearchClear.addEventListener('click', () => {
    setQuery('');
    mobileSearchInput.focus({ preventScroll: true });
  });

  mobileSearchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      revealMobileResults();
    }
  });

  menuBtn.addEventListener('click', () => {
    if (navOpen) closeNav(); else openNav();
  });
  mobileSearchBtn.addEventListener('click', () => openNav({ focusSearch: true }));
  navClose.addEventListener('click', () => closeNav());
  scrim.addEventListener('click', () => closeNav());
  csvAllSide.addEventListener('click', downloadFullCsv);

  mobileQuery.addEventListener('change', () => {
    if (!isMobile() && navOpen) navOpen = false;
    syncNavState();
  });

  view.addEventListener('click', (event) => {
    const actionEl = event.target.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.dataset.action;
      if (action === 'toggle') { toggleDetail(actionEl.dataset.id); return; }
      if (action === 'filter-tech') { applyTechFromRow(actionEl.dataset.tag); return; }
      if (action === 'stack-tag') { openTechFromStack(actionEl.dataset.tag); return; }
      if (action === 'open-refresh') { openRefreshModal(actionEl); return; }
    }
    if (event.target.closest('#export-csv')) { exportFiltered(); return; }
    if (event.target.closest('#clear-filters') || event.target.closest('#empty-reset')) { resetFilters(); return; }
    const scopeBtn = event.target.closest('#scope-switch .scope-btn');
    if (scopeBtn) {
      state.scope = scopeBtn.dataset.scope;
      updateVacantes();
      return;
    }
    const tab = event.target.closest('#category-tabs .tab');
    if (tab && !tab.disabled) {
      state.category = tab.dataset.category;
      updateVacantes();
    }
  });

  view.addEventListener('change', (event) => {
    const target = event.target;
    if (target.id === 'filter-modality') { state.modality = target.value; updateVacantes(); }
    else if (target.id === 'filter-tech') { state.tech = target.value; updateVacantes(); }
    else if (target.id === 'sort-by') { state.sort = target.value; updateVacantes(); }
  });

  view.addEventListener('keydown', (event) => {
    const tab = event.target.closest('.tab');
    if (!tab) return;
    const tabs = Array.from(view.querySelectorAll('#category-tabs .tab:not(:disabled)'));
    const index = tabs.indexOf(tab);
    if (index < 0) return;
    let nextIndex = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = tabs[nextIndex];
    nextTab.focus({ preventScroll: true });
    nextTab.click();
  });

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#/"]');
    if (!link || !isMobile() || !navOpen || !sidebar.contains(link)) return;
    const wasSame = link.getAttribute('href') === (window.location.hash || '#/vacantes');
    closeNav({ restoreFocus: false });
    if (wasSame) window.setTimeout(focusTitle, 0);
  });

  document.addEventListener('keydown', (event) => {
    if (isMobile() && navOpen) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeNav();
        return;
      }
      if (event.key === 'Tab') {
        trapFocus(event);
        return;
      }
      if (event.key === '/' && !isEditable(event.target) && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        mobileSearchInput.focus({ preventScroll: true });
        return;
      }
    }

    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !isEditable(event.target)) {
      event.preventDefault();
      if (isMobile()) {
        if (navOpen) mobileSearchInput.focus({ preventScroll: true });
        else openNav({ focusSearch: true });
      } else {
        searchInput.focus();
        searchInput.select();
      }
      return;
    }

    if (event.key === 'Escape' && (event.target === searchInput || event.target === mobileSearchInput)) {
      if (state.query) {
        event.preventDefault();
        setQuery('');
      } else {
        event.target.blur();
      }
    }
  });

  window.addEventListener('hashchange', handleRouteChange);

  // Los gráficos leen variables CSS al dibujarse: se redibujan al cambiar de tema.
  document.addEventListener('radar:themechange', () => {
    if (state.route === 'pulso' || state.route === 'stack') renderRoute(state.route);
  });

  function hydrateStaticBindings() {
    const windowDays = (meta.live && meta.live.windowDays) || meta.windowDays || 7;
    const windowLabel = meta.live
      ? 'Del ' + meta.live.fromLabel + ' al ' + meta.live.toLabel
      : 'Últimos ' + windowDays + ' días';
    const values = {
      roles: String(total),
      companies: String(companyTotal),
      salary: String(salaryPublishedTotal),
      latamRoles: String(latamJobs.length),
      localShort: meta.snapshot.localShort,
      windowShort: windowLabel
    };
    document.querySelectorAll('[data-bind]').forEach((el) => {
      const key = el.dataset.bind;
      if (Object.prototype.hasOwnProperty.call(values, key)) {
        el.textContent = values[key];
      }
    });
  }

  // ---------- arranque ----------
  scrim.setAttribute('aria-hidden', 'true');
  hydrateStaticBindings();
  const initialRoute = routeNameFromHash();
  state.route = initialRoute;
  canonicalHash(initialRoute);
  renderRoute(initialRoute);
  updateNav(initialRoute);
  syncSearchControls();
  syncNavState();
  state.rendered = true;
})();
