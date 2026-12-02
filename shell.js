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
  /* v55 (12/1/26): the team page is "Coast TEST". Every open asks: existing features (the version crews have) or
     new features (the beta deployment). Either way the app runs with test=1, so entries never reach the real logs. */
  var BETA = 'AKfycbxdtwREhJ7egoghP71jLewtmxwm9K0MhaGjqvvd4F-jGIAiNvBZlp9lB2lcleMa5CJa3w';
  // v59: a tapped checkout reminder opens the app with ?remind=<kind>; the frame then shows the close-out guide.
  var pendingRemind = null;
  try { pendingRemind = new URLSearchParams(location.search).get('remind'); if (pendingRemind) history.replaceState(null, '', location.pathname); } catch (e) {}
  // Existing = a TEST copy pinned to the same features crews have (kept in step with the crew deployment on each publish).
  var TEST_EXISTING = 'AKfycbzITD4b0G6eivP2po77DeCn7xCWBCjW-nV7MX3PDOnTXrryiCqiOE01kLfhiihiWU4oiQ';
  if (mode === 'crew') frame.src = URLS[mode] + '?shell=' + mode;

  if ('serviceWorker' in navigator) {
    // v60: check for a newer service worker on every open, and start receiving its messages right away
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').then(function (r) { try { r.update(); } catch (x) {} }).catch(function () {}); });
    try { navigator.serviceWorker.startMessages(); } catch (x) {}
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
      '<div class="ib-row"><img src="/icons/icon-192' + (mode === 'team' ? '-test' : '') + '.png" alt="">' +
      '<div class="ib-txt"><b>' + (mode === 'team' ? t('title').replace('Coast', 'Coast TEST') : t('title')) + '</b><span>' + t('sub') + '</span></div>' +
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

  function showSteps(note) {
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
      (typeof note === 'string' && note ? '<p class="note" style="margin:0 0 10px;font-size:15px;color:var(--ink)">' + note + '</p>' : '') +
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
  /* ---------- v52 (12/1/26): checkout reminders (phone notifications) ----------
     The app in the frame says hello with the public key and the name on this phone. This page asks the phone for
     permission (only a tap on this page can), subscribes, and hands the subscription back to the frame, which saves it.
     Who is offered reminders is set in the app's Settings tab (push_mode: off / beta = team page only / on). */
  var PT = {
    en: { offT: 'Checkout reminders', offS: 'Get a reminder on this phone if you forget to check out.', on: 'Turn on',
          iosS: 'To get checkout reminders, add Coast to your home screen first.', how: 'How',
          okT: 'Reminders are on', okS: 'This phone will get a reminder if you forget to check out.', test: 'Send test',
          sent: 'Test sent. It should show up in a few seconds.', bad: 'The test did not go through. Tell Jon.',
          name: 'Type your name and check in once. Reminders turn on after that.', err: 'Could not turn on reminders. Try again later.',
          askT: 'Turn on checkout reminders', askS: 'Get a reminder on this phone if you forget to check out at the end of the day. Tap Turn on, then Allow.', later: 'Not now',
          iosT: 'Get checkout reminders', iosB: 'iPhone only sends reminders to the Coast app on your home screen. Add it once, then open Coast from the icon.', showHow: 'Show me how',
          blkT: 'Reminders are turned off on this phone', blkIos: 'Open Settings, tap Notifications, tap {app} and turn on Allow Notifications.',
          blkAnd: 'Tap the icon to the left of the web address (or long-press the Coast icon and tap App info), open Notifications and allow them.', ok: 'OK' },
    es: { offT: 'Recordatorios de salida', offS: 'Reciba un aviso en este teléfono si olvida registrar su salida.', on: 'Activar',
          iosS: 'Para recibir recordatorios, primero agregue Coast a su pantalla de inicio.', how: 'Cómo',
          okT: 'Recordatorios activados', okS: 'Este teléfono recibirá un aviso si olvida registrar su salida.', test: 'Probar',
          sent: 'Prueba enviada. Debe aparecer en unos segundos.', bad: 'La prueba no llegó. Avise a Jon.',
          name: 'Escriba su nombre y regístrese una vez. Después se activan los recordatorios.', err: 'No se pudieron activar. Intente más tarde.',
          askT: 'Active los recordatorios de salida', askS: 'Reciba un aviso en este teléfono si olvida registrar su salida al final del día. Toque Activar y luego Permitir.', later: 'Ahora no',
          iosT: 'Reciba recordatorios de salida', iosB: 'El iPhone solo envía recordatorios a la app Coast de su pantalla de inicio. Agréguela una vez y abra Coast desde el ícono.', showHow: 'Cómo hacerlo',
          blkT: 'Los recordatorios están desactivados en este teléfono', blkIos: 'Abra Ajustes, toque Notificaciones, toque {app} y active Permitir notificaciones.',
          blkAnd: 'Toque el ícono a la izquierda de la dirección web (o mantenga presionado el ícono de Coast y toque Información de la app), abra Notificaciones y permítalas.', ok: 'Entendido' },
    pl: { offT: 'Przypomnienia o wymeldowaniu', offS: 'Otrzymaj przypomnienie na ten telefon, jeśli zapomnisz się wymeldować.', on: 'Włącz',
          iosS: 'Aby dostawać przypomnienia, najpierw dodaj Coast do ekranu głównego.', how: 'Jak',
          okT: 'Przypomnienia włączone', okS: 'Ten telefon dostanie przypomnienie, jeśli zapomnisz się wymeldować.', test: 'Test',
          sent: 'Test wysłany. Powinien pojawić się za kilka sekund.', bad: 'Test nie dotarł. Powiedz Jonowi.',
          name: 'Wpisz imię i zamelduj się raz. Potem przypomnienia się włączą.', err: 'Nie udało się włączyć. Spróbuj później.',
          askT: 'Włącz przypomnienia o wymeldowaniu', askS: 'Otrzymaj przypomnienie na ten telefon, jeśli zapomnisz się wymeldować pod koniec dnia. Dotknij Włącz, potem Zezwól.', later: 'Nie teraz',
          iosT: 'Otrzymuj przypomnienia o wymeldowaniu', iosB: 'iPhone wysyła przypomnienia tylko do aplikacji Coast na ekranie głównym. Dodaj ją raz i otwieraj Coast z ikony.', showHow: 'Pokaż jak',
          blkT: 'Przypomnienia są wyłączone na tym telefonie', blkIos: 'Otwórz Ustawienia, dotknij Powiadomienia, dotknij {app} i włącz Pozwalaj na powiadomienia.',
          blkAnd: 'Dotknij ikony po lewej stronie adresu (albo przytrzymaj ikonę Coast i dotknij Informacje o aplikacji), otwórz Powiadomienia i zezwól na nie.', ok: 'Rozumiem' }
  };
  function pt(k) { var L = (hello && PT[hello.lang]) ? hello.lang : lang; return (PT[L] || PT.en)[k] || PT.en[k]; }
  var BELL = '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
  var canPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  var hello = null, appWin = null, appOrigin = '', current = null, sentFor = null, pushMsg = '';
  var pbar = document.createElement('div'); pbar.className = 'install'; pbar.hidden = true;
  document.body.insertBefore(pbar, frame);
  /* Jon 12/1: not required, but asked every time the app is opened until reminders are on (no snooze). */
  var askedThisOpen = false, hiddenAt = 0, wantLoud = false; // wantLoud: show 'Reminders are on' once the name is typed
  function askSheet(kind) {
    if (askedThisOpen || document.getElementById('push-sheet')) return;
    askedThisOpen = true;
    var body = kind === 'ask' || kind === 'ios' ? pt('askS') : (isIOS ? pt('blkIos').replace('{app}', mode === 'team' ? 'Coast Team' : 'Coast') : pt('blkAnd'));
    var main = kind === 'ask' || kind === 'ios' ? pt('on') : pt('ok');
    var sh = document.createElement('div'); sh.className = 'sheet'; sh.id = 'push-sheet';
    sh.innerHTML = '<div class="sheet-in" role="dialog" aria-modal="true" aria-labelledby="ps-t">' +
      '<div style="margin-bottom:10px">' + BELL + '</div>' +
      '<h2 id="ps-t">' + (kind === 'blocked' ? pt('blkT') : pt('askT')) + '</h2>' +
      '<p>' + body + '</p>' +
      '<button type="button" class="ib-go" id="ps-go" style="display:block;width:100%;box-sizing:border-box;text-align:center;padding:16px">' + main + '</button>' +
      (kind !== 'blocked' ? '<button type="button" class="ib-x" id="ps-later" style="display:block;margin:12px auto 0;font-size:15px">' + pt('later') + '</button>' : '') +
      '</div>';
    document.body.appendChild(sh);
    function close() { sh.remove(); }
    document.getElementById('ps-go').onclick = function () { close(); if (kind === 'ask') turnOn(); else if (kind === 'ios') { bar.hidden = true; showSteps(pt('iosB')); } };
    var l = document.getElementById('ps-later'); if (l) l.onclick = close;
  }
  function evaluatePush() {
    if (!pushWanted()) { pushBar(null); return; }
    if (!canPush) { if (isIOS && !standalone) askSheet('ios'); return; }
    var p = Notification.permission;
    if (p === 'granted') { if (sentFor !== hello.name) subscribe(!wantLoud).catch(function () {}); return; }
    askSheet(p === 'denied' ? 'blocked' : 'ask');
  }
  // Coming back to the app after a while counts as opening it again.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt > 30 * 60 * 1000) { askedThisOpen = false; if (hello) evaluatePush(); }
  });
  function pushWanted() { return !!(hello && hello.key && (hello.push === 'on' || (hello.push === 'beta' && mode === 'team' && hello.feat === 'new'))); }
  function keyBytes(b64) {
    var s = String(b64).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var raw = atob(s), out = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i); return out;
  }
  function sameKey(sub, key) {
    try { var a = new Uint8Array(sub.options.applicationServerKey), b = keyBytes(key); if (a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; } catch (e) { return true; }
  }
  function device() { return (isIOS ? 'iPhone' : isAndroid ? 'Android' : 'Computer') + (standalone ? ' (home screen)' : ' (browser)'); }
  function toApp(m) { if (appWin && appOrigin) appWin.postMessage(m, appOrigin); }
  function flushRemind() {
    if (pendingRemind && appWin && appOrigin) { toApp({ type: 'coast-remind', kind: pendingRemind }); pendingRemind = null; remindNote('Opening checkout…'); }
    else if (pendingRemind) remindNote('Reminder received, waiting for the app to load…');
  }
  // Coast TEST only: a short status line, so a test shows how far a tapped reminder got
  function remindNote(txt) {
    if (mode !== 'team') return;
    var n = document.getElementById('rm-note');
    if (!n) { n = document.createElement('div'); n.id = 'rm-note'; n.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:99;background:#0b2d6b;color:#fff;font:600 14px/1.3 system-ui,sans-serif;padding:10px 12px;text-align:center'; document.body.appendChild(n); }
    n.textContent = txt; clearTimeout(n._t); n._t = setTimeout(function () { n.remove(); }, 4000);
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (e) {
    if (e.data && e.data.type === 'coast-pong') { remindNote('Coast TEST ready · shell 60e · ' + e.data.v); return; }
    if (e.data && e.data.type === 'coast-remind') { pendingRemind = String(e.data.kind || ''); remindOpen(); }
  });
  function pushBar(kind) {
    if (!kind) { pbar.hidden = true; return; }
    var title = kind === 'on' ? pt('okT') : pt('offT');
    var sub = kind === 'offer' ? pt('offS') : kind === 'ios' ? pt('iosS') : kind === 'on' ? (pushMsg || pt('okS')) : pt(kind);
    var btn = kind === 'offer' ? pt('on') : kind === 'ios' ? pt('how') : kind === 'on' ? pt('test') : '';
    pbar.innerHTML = '<div class="ib-row">' + BELL + '<div class="ib-txt"><b>' + title + '</b><span>' + sub + '</span></div>' +
      (btn ? '<button type="button" class="ib-go" id="pb-go">' + btn + '</button>' : '') +
      '<button type="button" class="ib-x" id="pb-x" aria-label="' + t('later') + '">×</button></div>';
    pbar.hidden = false;
    document.getElementById('pb-x').onclick = function () { pbar.hidden = true; };
    var go = document.getElementById('pb-go');
    if (go) go.onclick = kind === 'offer' ? turnOn : kind === 'ios' ? showSteps : function () { pushMsg = '…'; pushBar('on'); toApp({ type: 'coast-push-test', endpoint: current && current.endpoint }); };
  }
  function subscribe(quiet) {
    return navigator.serviceWorker.register('/sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) {
        return (s && !sameKey(s, hello.key)) ? s.unsubscribe().then(function () { return null; }) : s;
      }).then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(hello.key) }); });
    }).then(function (s) {
      var j = s.toJSON(); current = { endpoint: j.endpoint };
      sentFor = hello.name;
      toApp({ type: 'coast-push-sub', sub: { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, device: device(), quiet: quiet });
    });
  }
  function turnOn() {
    Notification.requestPermission().then(function (p) {
      if (p !== 'granted') { pushBar(null); return; }
      return subscribe(false);
    }).catch(function () { pushBar('err'); });
  }
  window.addEventListener('message', function (e) {
    if (!/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(e.origin) || !e.data || typeof e.data !== 'object') return;
    var d = e.data;
    if (d.type === 'coast-switch') { if (mode === 'team') showChooser(); return; }
    // v60: the app found a newer build and nobody is mid-entry: reload just the app frame, in place (no close and reopen).
    if (d.type === 'coast-reload') {
      var u = String(frame.src || '').replace(/([?&])r=\d+/g, '').replace(/[?&]$/, '');
      if (u) { hello = null; frame.src = u + (u.indexOf('?') >= 0 ? '&' : '?') + 'r=' + Date.now(); }
      return;
    }
    if (d.type === 'coast-hello') {
      hello = d; appWin = e.source; appOrigin = e.origin;
      flushRemind();
      evaluatePush();
    } else if (d.type === 'coast-push-saved') {
      if (d.ok) { if (!d.quiet) { wantLoud = false; pushMsg = ''; pushBar('on'); } }
      else if (d.need === 'name') { sentFor = null; if (!d.quiet) { wantLoud = true; pushBar('name'); } }
      else if (!d.quiet) pushBar('err');
    } else if (d.type === 'coast-push-tested') {
      pushMsg = d.ok ? pt('sent') : pt('bad'); pushBar('on');
    }
  });
  /* ---------- v55: Coast TEST chooser ---------- */
  var CT = {
    en: { t: 'Coast TEST', p: 'What do you want to try? Nothing you do here reaches the real logs.', ex: 'Existing features', exS: 'Same as the crew app today', nw: 'New features (beta)', nwS: 'Not released to crews yet' },
    es: { t: 'Coast TEST', p: '¿Qué quiere probar? Nada de lo que haga aquí llega a los registros reales.', ex: 'Funciones actuales', exS: 'Igual que la app de las cuadrillas hoy', nw: 'Funciones nuevas (beta)', nwS: 'Aún no publicadas para las cuadrillas' },
    pl: { t: 'Coast TEST', p: 'Co chcesz wypróbować? Nic, co tu zrobisz, nie trafia do prawdziwych dzienników.', ex: 'Obecne funkcje', exS: 'Tak jak w aplikacji ekip dziś', nw: 'Nowe funkcje (beta)', nwS: 'Jeszcze nie udostępnione ekipom' }
  };
  function teamUrl(id) { return (standalone ? 'https://script.google.com/macros/s/' : 'https://script.google.com/a/macros/enformedbuilds.com/s/') + id + '/exec'; }
  /* v60 (Jon 12/1): a tapped reminder in Coast TEST skips the chooser and opens New features (where the close-out page is),
     then hands the reminder to that app once it has loaded. */
  var curFeat = null, lastRemind = 0;
  // v60: pick up a reminder the service worker noted when it was tapped (works even when its message got lost)
  function checkRemindNote() {
    if (!window.caches) return;
    caches.open('coast-remind').then(function (c) {
      return c.match('/__remind').then(function (r) {
        if (!r) return;
        return r.json().then(function (d) {
          c.delete('/__remind');
          if (d && d.kind && Date.now() - (d.t || 0) < 120000) { pendingRemind = String(d.kind); remindOpen(); }
        });
      });
    }).catch(function () {});
  }
  checkRemindNote();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkRemindNote(); });
  window.addEventListener('focus', checkRemindNote);
  // v60: when the app is already on screen as the reminder is tapped, no focus event fires, so also look every 1.5 s
  setInterval(function () { if (!document.hidden) checkRemindNote(); }, 1500);
  function remindOpen() {
    if (mode === 'team') {
      lastRemind = Date.now();
      var sh = document.getElementById('ct-sheet'); if (sh) sh.remove();
      if (curFeat !== 'new') { openApp('new'); return; }
    }
    flushRemind();
  }
  function openApp(feat) {
    curFeat = feat; appWin = null; appOrigin = '';
    hello = null; sentFor = null; askedThisOpen = false; pbar.hidden = true;
    frame.src = teamUrl(feat === 'new' ? BETA : TEST_EXISTING) + '?shell=team&test=1&feat=' + feat + '&t=' + Date.now();
  }
  function showChooser() {
    var old = document.getElementById('ct-sheet'); if (old) return;
    var L = CT[lang] || CT.en;
    var sh = document.createElement('div'); sh.className = 'sheet'; sh.id = 'ct-sheet';
    sh.innerHTML = '<div class="sheet-in" role="dialog" aria-modal="true" aria-labelledby="ct-t">' +
      '<div class="ib-lang" role="group" aria-label="Language">' + ['en', 'es', 'pl'].map(function (l) { return '<button type="button" data-l="' + l + '" aria-pressed="' + (l === lang) + '">' + l.toUpperCase() + '</button>'; }).join('') + '</div>' +
      '<h2 id="ct-t">' + L.t + '</h2><p>' + L.p + '</p>' +
      '<button type="button" class="ct-opt" data-f="existing"><b>' + L.ex + '</b><span>' + L.exS + '</span></button>' +
      '<button type="button" class="ct-opt ct-new" data-f="new"><b>' + L.nw + '</b><span>' + L.nwS + '</span></button></div>';
    document.body.appendChild(sh);
    Array.prototype.forEach.call(sh.querySelectorAll('.ct-opt'), function (b) { b.onclick = function () { sh.remove(); openApp(b.getAttribute('data-f')); }; });
    Array.prototype.forEach.call(sh.querySelectorAll('[data-l]'), function (b) { b.onclick = function () { lang = b.getAttribute('data-l'); store('coast_shell_lang', lang); sh.remove(); showChooser(); }; });
  }
  if (mode === 'team' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then(function (r) {
      var c = navigator.serviceWorker.controller || r.active;
      if (c) c.postMessage({ type: 'coast-ping' }); else remindNote('Coast TEST · shell 60e · no service worker yet');
    }).catch(function () {});
  }
  if (mode === 'team') {
    if (pendingRemind) remindOpen(); else showChooser();
    var ctHidden = 0;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { ctHidden = Date.now(); return; }
      // a reminder tap also wakes the app: give it a moment, and skip the chooser when one just arrived
      if (ctHidden && Date.now() - ctHidden > 30 * 60 * 1000) setTimeout(function () { if (!pendingRemind && Date.now() - lastRemind > 5000) showChooser(); }, 900);
    });
  }
})();
