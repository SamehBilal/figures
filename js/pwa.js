// The installed app: the offline copy, the install window, and opening files, links and shortcuts sent to it.
(function () {
  const $ = id => document.getElementById(id), { toast, openForm, openFile, act } = window.App;
  const installed = () => matchMedia('(display-mode: standalone), (display-mode: minimal-ui)').matches || navigator.standalone === true;
  const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  // Off on localhost so edits show at once; ?sw turns it on there.
  const able = 'serviceWorker' in navigator && (location.protocol === 'https:' || new URLSearchParams(location.search).has('sw'));
  let state = able ? 'wait' : 'none', offer = null;

  function show() {
    const here = installed();
    $('appMenu').textContent = here ? 'App and offline' : 'Install the app';
    document.querySelectorAll('[data-install]').forEach(b => { b.hidden = here; });
    if (!$('appBox').open) return;
    $('app-h').textContent = here ? 'Mogassamaty app' : 'Install Mogassamaty';
    $('appShots').hidden = here; $('appGo').hidden = here || !offer; $('appHow').hidden = here || !!offer; $('appSave').hidden = state !== 'part';
    $('appState').textContent = { none: 'Offline saving works on the published site.', wait: 'Saving the app for offline…', part: 'The app couldn’t be saved for offline yet. Check your connection.', ready: 'Saved on this device. Everything opens without internet.' }[state];
  }

  // ---------- Install ----------
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; show(); });
  addEventListener('appinstalled', () => { offer = null; $('appBox').close(); toast('Mogassamaty is installed. Open it from your home screen or apps.'); });
  function open() {
    $('appHow').innerHTML = apple
      ? '<li>Tap <b>Share</b> in the browser.</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>The app on iPhone and iPad keeps its own list. If you changed anything here, save a backup first and restore it in the app.</li>'
      : '<li>Open the browser’s menu.</li><li>Choose <b>Install app</b> or <b>Add to Home screen</b>.</li>';
    if (!$('appShots').childElementCount && !installed()) $('appShots').innerHTML = [['wanted', 'Most wanted'], ['lists', 'Your lists'], ['figure', 'A figure'], ['search', 'Do I have it?'], ['world', 'A world']]
      .map(([f, t]) => `<figure><img src="assets/screenshots/phone-${f}.jpg" width="1080" height="1920" alt=""><figcaption>${t}</figcaption></figure>`).join('');
    $('appBox').showModal(); show();
  }
  // Without internet the screenshots aren't there, and the window does without them.
  $('appShots').addEventListener('error', e => { e.target.closest('figure').remove(); }, true);
  $('appMenu').onclick = () => { $('menu').hidePopover(); open(); };
  document.querySelectorAll('[data-install]').forEach(b => { b.onclick = open; });
  $('appGo').onclick = async () => { const o = offer; offer = null; await o.prompt(); await o.userChoice; show(); };   // an offer works once
  show();

  // ---------- Opened from a shortcut, a shared link or a backup file ----------
  function go(href) {
    const p = new URL(href).searchParams, words = [p.get('title'), p.get('text')].filter(Boolean).join(' '), url = p.get('url') || words.match(/https?:\/\/\S+/)?.[0];
    const shared = ['title', 'text', 'url'].some(k => p.get(k));
    if (p.has('do') || shared) history.replaceState(null, '', location.pathname + (p.has('sw') ? '?sw' : '') + location.hash);
    if (document.querySelector('dialog[open]')) return;                 // don't cover a form that is being filled in
    if (shared) {
      const name = (p.get('title') || p.get('text') || '').replace(/https?:\/\/\S+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
      return openForm({ name, own: 'no', buy: true, links: url ? [{ name: '', url }] : [] }, true);
    }
    const what = p.get('do');
    if (what === 'search') $('q').focus(); else if (what === 'quick' || what === 'shopping') act(what);
  }
  const first = location.href;
  let fresh = true;
  addEventListener('drawn', () => {
    go(first);
    window.launchQueue?.setConsumer(async l => {
      if (l.files?.length) return openFile(await (await l.files[0].getFile()).text());
      if (l.targetURL && !(fresh && l.targetURL === first)) go(l.targetURL);
      fresh = false;
    });
  }, { once: true });

  // ---------- The saved copy of the page ----------
  if (able) {
    const sw = navigator.serviceWorker, had = !!sw.controller;
    // A saved copy opens at once; when a newer one has arrived, say so.
    sw.addEventListener('controllerchange', () => { if (had) toast('A newer version of this page is ready.', () => location.reload(), 'Refresh'); });
    if (had) state = 'ready';
    const save = () => { if (state !== 'ready') state = 'wait'; show(); return sw.register('sw.js').then(reg => {
      // If saving the files fails, the new worker is thrown away.
      const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'redundant' && !reg.active) { state = 'part'; show(); } });
      sw.ready.then(() => { state = 'ready'; show(); });
      return reg;
    }, () => { if (state !== 'ready') state = 'part'; show(); }); };
    const start = () => setTimeout(async () => {
      const reg = await save(); let asked = Date.now();
      // An installed app can stay open for days, so it looks for a newer version when it is shown again.
      document.addEventListener('visibilitychange', () => { if (reg && !document.hidden && Date.now() - asked > 36e5) { asked = Date.now(); reg.update().catch(() => {}); } });
    }, 1500);
    if (document.readyState === 'complete') start(); else addEventListener('load', start);
    $('appSave').onclick = save; addEventListener('online', () => { if (state === 'part') save(); });
  }
  let told = false;
  addEventListener('offline', () => { if (!told) toast('You’re offline. Your figures, search and changes all still work.'); told = true; });
})();
