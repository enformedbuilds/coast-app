/* Coast app shell (app.enformedbuilds.com)
 * Shows the Google Apps Script web app full screen and offers "Add to home screen".
 * Crew data never passes through this page: the frame talks to Google directly.
 */
(function () {
  'use strict';
  var DEPLOY = 'AKfycbzYsGOBtFd-04gK1KiapQRNpIoPKLnGYCk5Xl52OCjJXux4RfqD4SzFIFa4nOGUTS3SQw';
  var URLS = {
    crew: 'https://script.google.com/macros/s/' + DEPLOY + '/exec',
    // enFORMED's own devices are signed into the enformedbuilds.com Google account; the plain link fails there.
    team: 'https://script.google.com/a/macros/enformedbuilds.com/s/' + DEPLOY + '/exec'
  };
  var mode = document.body.getAttribute('data-mode') === 'team' ? 'team' : 'crew';
  var frame = document.getElementById('app');
  frame.src = URLS[mode] + '?shell=' + mode;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }

  /* ---------- install prompt ---------- */
  var T = {
    en: {
      title: 'Add Coast to your home screen', sub: 'One tap to open it every day.', go: 'Add', later: 'Not now',
      andTitle: 'Install the Coast app', iosTitle: 'Add Coast to your home screen',
      iosIntro: 'Takes 10 seconds. You only do this once.',
      ios1: 'Tap the Share button {share} at the bottom of Safari (on iPad: top right).',
      ios2: 'Scroll down and tap “Add to Home Screen” {plus}.',
      ios3: 'Tap “Add”. Open Coast from your home screen from now on.',
      and1: 'Tap the menu {dots} at the top right of Chrome.',
      and2: 'Tap “Add to Home screen” or “Install app”.',
      and3: 'Tap “Install” or “Add”. Open Coast from your home screen from now on.',
      inapp: 'This link opened inside another app. Open it in {browser} first: tap the {dots} or Share menu and choose “Open in {browser}”.',
      ok: 'Got it'
    },
    es: {
      title: 'Agregue Coast a su pantalla de inicio', sub: 'Ábrala con un toque cada día.', go: 'Agregar', later: 'Ahora no',
      andTitle: 'Instale la app Coast', iosTitle: 'Agregue Coast a su pantalla de inicio',
      iosIntro: 'Toma 10 segundos. Solo se hace una vez.',
      ios1: 'Toque el botón Compartir {share} abajo en Safari (en iPad: arriba a la derecha).',
      ios2: 'Baje y toque “Agregar a pantalla de inicio” {plus}.',
      ios3: 'Toque “Agregar”. Desde ahora abra Coast desde su pantalla de inicio.',
      and1: 'Toque el menú {dots} arriba a la derecha en Chrome.',
      and2: 'Toque “Agregar a la pantalla principal” o “Instalar app”.',
      and3: 'Toque “Instalar” o “Agregar”. Desde ahora abra Coast desde su pantalla de inicio.',
      inapp: 'Este enlace se abrió dentro de otra app. Primero ábralo en {browser}: toque el menú {dots} o Compartir y elija “Abrir en {browser}”.',
      ok: 'Entendido'
    },
    pl: {
      title: 'Dodaj Coast do ekranu głównego', sub: 'Otwieraj ją codziennie jednym dotknięciem.', go: 'Dodaj', later: 'Nie teraz',
      andTitle: 'Zainstaluj aplikację Coast', iosTitle: 'Dodaj Coast do ekranu głównego',
      iosIntro: 'Zajmuje 10 sekund. Robisz to tylko raz.',
      ios1: 'Dotknij przycisku Udostępnij {share} na dole Safari (na iPadzie: u góry po prawej).',
      ios2: 'Przewiń w dół i dotknij „Do ekranu początkowego” {plus}.',
      ios3: 'Dotknij „Dodaj”. Od teraz otwieraj Coast z ekranu głównego.',
      and1: 'Dotknij menu {dots} w prawym górnym rogu Chrome.',
      and2: 'Dotknij „Dodaj do ekranu głównego” lub „Zainstaluj aplikację”.',
      and3: 'Dotknij „Zainstaluj” lub „Dodaj”. Od teraz otwieraj Coast z ekranu głównego.',
      inapp: 'Link otworzył się w innej aplikacji. Najpierw otwórz go w {browser}: dotknij menu {dots} lub Udostępnij i wybierz „Otwórz w {browser}”.',
      ok: 'Rozumiem'
    }
  };
  var ICON = {
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Share"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 8v8M8 12h8"/></svg>',
    dots: '<svg viewBox="0 0 24 24" fill="currentColor" aria-label="Menu"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>'
  };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var lang = store('coast_shell_lang') || ((navigator.language || 'en').slice(0, 2).toLowerCase());
  if (!T[lang]) lang = 'en';
  function t(k, vars) {
    var s = T[lang][k] || T.en[k] || k;
    s = s.replace(/\{(share|plus|dots)\}/g, function (_, n) { return ICON[n]; });
    for (var v in (vars || {})) s = s.split('{' + v + '}').join(vars[v]);
    return s;
  }

  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/.test(ua);
  var inApp = /FBAN|FBAV|Instagram|Line\/|GSA\/|Gmail|Outlook|WhatsApp|Snapchat|LinkedInApp|\bwv\)/.test(ua);
  var standalone = window.navigator.standalone === true ||
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  var deferred = null;

  var bar = document.getElementById('install');
  function snoozed() { var s = +(store('coast_install_later') || 0); return s && Date.now() - s < 3 * 864e5; }

  function renderBar() {
    if (standalone || snoozed() || !(isIOS || isAndroid || deferred)) { bar.hidden = true; return; }
    bar.innerHTML =
      '<div class="ib-row"><img src="/icons/icon-192.png" alt="">' +
      '<div class="ib-txt"><b>' + t('title') + '</b><span>' + t('sub') + '</span></div>' +
      '<button type="button" class="ib-go" id="ib-go">' + t('go') + '</button>' +
      '<button type="button" class="ib-x" id="ib-x" aria-label="' + t('later') + '">×</button></div>';
    bar.hidden = false;
    document.getElementById('ib-go').onclick = install;
    document.getElementById('ib-x').onclick = function () { store('coast_install_later', String(Date.now())); bar.hidden = true; };
  }

  function install() {
    if (deferred) {
      var p = deferred; deferred = null;
      p.prompt();
      (p.userChoice || Promise.resolve({})).then(function (c) { if (c && c.outcome === 'accepted') bar.hidden = true; else renderBar(); });
      return;
    }
    showSteps();
  }

  function showSteps() {
    var browser = isIOS ? 'Safari' : 'Chrome';
    var steps = isIOS ? ['ios1', 'ios2', 'ios3'] : ['and1', 'and2', 'and3'];
    var sheet = document.createElement('div');
    sheet.className = 'sheet';
    sheet.innerHTML =
      '<div class="sheet-in" role="dialog" aria-modal="true" aria-labelledby="sh-t">' +
      '<div class="ib-lang" role="group" aria-label="Language">' +
      ['en', 'es', 'pl'].map(function (l) { return '<button type="button" data-l="' + l + '" aria-pressed="' + (l === lang) + '">' + l.toUpperCase() + '</button>'; }).join('') +
      '</div>' +
      '<h2 id="sh-t">' + t(isIOS ? 'iosTitle' : 'andTitle') + '</h2>' +
      '<p>' + t('iosIntro') + '</p>' +
      (inApp ? '<p class="note">' + t('inapp', { browser: browser }) + '</p>' : '') +
      '<ol>' + steps.map(function (k, i) { return '<li><i>' + (i + 1) + '</i><span>' + t(k) + '</span></li>'; }).join('') + '</ol>' +
      '<button type="button" class="ib-go" id="sh-ok">' + t('ok') + '</button></div>';
    document.body.appendChild(sheet);
    function close() { sheet.remove(); }
    sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
    document.getElementById('sh-ok').onclick = close;
    Array.prototype.forEach.call(sheet.querySelectorAll('[data-l]'), function (b) {
      b.onclick = function () { lang = b.getAttribute('data-l'); store('coast_shell_lang', lang); close(); renderBar(); showSteps(); };
    });
  }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; renderBar(); });
  window.addEventListener('appinstalled', function () { deferred = null; bar.hidden = true; });
  renderBar();
})();
