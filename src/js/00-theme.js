/* Radar de guardia · tema claro/oscuro */
(function () {
  'use strict';

  var KEY = 'radar-theme';
  var root = document.documentElement;
  var scheme = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function stored() {
    try {
      var v = localStorage.getItem(KEY);
      return v === 'light' || v === 'dark' ? v : null;
    } catch (e) { return null; }
  }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* almacenamiento no disponible */ } }
  function systemTheme() { return scheme && scheme.matches ? 'dark' : 'light'; }

  function apply(theme, notify) {
    var changed = root.dataset.theme !== theme;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    var cs = document.querySelector('meta[name="color-scheme"]');
    if (cs) cs.setAttribute('content', theme);
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', theme === 'dark' ? '#0e181c' : '#eef3f5');
    var buttons = document.querySelectorAll('.theme-toggle');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      buttons[i].setAttribute('aria-label', theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro');
    }
    if (notify && changed) document.dispatchEvent(new CustomEvent('radar:themechange', { detail: { theme: theme } }));
  }

  apply(root.dataset.theme === 'dark' || root.dataset.theme === 'light' ? root.dataset.theme : (stored() || systemTheme()), false);

  document.addEventListener('click', function (event) {
    var btn = event.target.closest ? event.target.closest('.theme-toggle') : null;
    if (!btn) return;
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    save(next);
    apply(next, true);
  });

  if (scheme) {
    var onSystem = function () { if (!stored()) apply(systemTheme(), true); };
    if (scheme.addEventListener) scheme.addEventListener('change', onSystem);
    else if (scheme.addListener) scheme.addListener(onSystem);
  }
})();
