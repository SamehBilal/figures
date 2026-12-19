// node tools/screenshots.js — retakes the pictures shown when the app is installed (assets/screenshots), with some of the catalogue marked.
// Needs Microsoft Edge or Chrome on this computer, and nothing else. It opens the page in an empty profile, so your own figures are never in them.
// node tools/screenshots.js one <address> <file.png> <width> <height> [code to run first] takes a single picture of anything.
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const root = path.join(__dirname, '..'), out = path.join(root, 'assets/screenshots'), wait = ms => new Promise(r => setTimeout(r, ms));
const EXE = [process.env.BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => f && fs.existsSync(f));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

// name, label, width, height, sharpness, page, what to do there
const look = (hash, code = '') => [hash, code], PHONE = [360, 640, 3], WIDE = [1280, 800, 1.5];
const SHOTS = [
  ['phone-wanted', ...PHONE, ...look('')],
  ['phone-lists', ...PHONE, ...look('', `document.querySelector('[data-k=shelf]').click()`)],
  ['phone-figure', ...PHONE, ...look('#/figure/poke-0006')],
  ['phone-search', ...PHONE, ...look('', `const q = document.getElementById('q'); q.value = 'spider'; q.focus()`)],
  ['phone-world', ...PHONE, ...look('#/world/pokemon')],
  ['wide-wanted', ...WIDE, ...look('')],
  ['wide-lists', ...WIDE, ...look('', `document.querySelector('[data-k=buy]').click()`)],
  ['wide-figure', ...WIDE, ...look('#/figure/poke-0006')],
  ['wide-worlds', ...WIDE, ...look('', `document.querySelector('[data-k=worlds]').click()`)],
];

// What stands where in the pictures: how much it is wanted, the line and the price are made up.
const MARKED = `const now = Date.now(), set = (own, more, names) => names.split(',').map((n, i) => { const x = Catalog.list.find(x => x.name === n); return Store.clean({ ...x, own, added: now - i * 9e8, currency: 'EGP', ...more(i) }); }), L = ['now', 'must', 'soon', 'maybe'], P = ['3200', '5400', '1850', '7600', '2400'];
  await Store.put([...set('no', i => ({ buy: true, top: true, level: L[i % 3], price: P[i % 5], line: ['S.H.Figuarts', 'Nendoroid', 'Marvel Legends'][i % 3] }), 'Charizard,Spider-Man,Gengar,Iron Man,Lucario,Venom,Rayquaza,Wolverine,Greninja,Doctor Doom'),
    ...set('no', i => ({ buy: true, level: L[(i + 1) % 4], price: P[(i + 2) % 5] }), 'Umbreon,Deadpool,Dragonite,Magneto,Lugia,Storm,Garchomp,Loki'), ...set('yes', i => ({ state: ['display', 'boxed', 'sealed'][i % 3], price: P[i % 5], maker: ['Bandai', 'Hasbro', 'Good Smile'][i % 3] }), 'Pikachu,Captain America,Eevee,Groot,Snorlax,Thor,Mew,Black Panther,Bulbasaur,Hulk,Squirtle,Charmander,Jigglypuff,Miles Morales'),
    ...set('ordered', i => ({ price: P[i], paid: '1000', release: new Date(now + (i + 1) * 4e9).toISOString().slice(0, 7), maker: 'Hasbro' }), 'Mewtwo,Thanos,Daredevil')]); location.reload();`;

(async () => {
  if (!EXE) throw new Error('No Edge or Chrome found. Set BROWSER to its path.');
  const one = process.argv[2] === 'one' && process.argv.slice(3), home = fs.mkdtempSync(path.join(os.tmpdir(), 'shots-'));
  const site = http.createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader('Content-Type', TYPES[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => site.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${site.address().port}/index.html`;
  const app = spawn(EXE, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${home}`, '--no-first-run', '--disable-component-update', '--disable-background-networking', '--disable-sync', '--disable-extensions', '--disk-cache-size=1', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  try {
    const note = path.join(home, 'DevToolsActivePort'); let port;
    for (let i = 0; i < 100 && !port; i++) { await wait(200); try { port = fs.readFileSync(note, 'utf8').split('\n')[0]; } catch { /* not started yet */ } }
    if (!port) throw new Error('The browser did not start');
    const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json(), link = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
    await new Promise(r => { link.onopen = r; });
    let n = 0; const asked = new Map();
    link.onmessage = e => {
      const m = JSON.parse(e.data);
      if (m.id) { asked.get(m.id)(m); asked.delete(m.id); }
      else if (m.method === 'Runtime.exceptionThrown') console.log('  error:', m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
      else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) console.log('  ' + m.params.type + ':', m.params.args.map(a => a.value || a.description).join(' '));
    };
    const send = (method, params = {}) => new Promise((ok, no) => { asked.set(++n, m => m.error ? no(new Error(method + ': ' + m.error.message)) : ok(m.result)); link.send(JSON.stringify({ id: n, method, params })); });
    const run = async code => { const r = await send('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) console.log('  error:', r.exceptionDetails.exception?.description); return r.result.value; };
    await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setFocusEmulationEnabled', { enabled: true });
    // No animations: every page is finished as soon as it opens.
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    const open = async url => { await send('Page.navigate', { url: 'about:blank' }); await send('Page.navigate', { url }); await wait(5000); };
    async function shot(file, w, h, sharp, url, code) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: sharp, mobile: w < 700 });
      await open(url);
      if (code) { const v = await run(code); if (v !== undefined) console.log('  ', JSON.stringify(v)); await wait(2500); }
      const { data } = await send('Page.captureScreenshot', file.endsWith('.png') ? { format: 'png' } : { format: 'jpeg', quality: 84 });
      fs.writeFileSync(file, Buffer.from(data, 'base64')); console.log(path.basename(file), w * sharp + 'x' + h * sharp, Math.round(fs.statSync(file).size / 1024) + ' KB');
    }
    // UI=ar or UI=en: the site's language for the pictures.
    if (process.env.UI) { await open(base); await run(`localStorage.setItem('ui-lang', '${process.env.UI}')`); }
    if (!one || process.env.MARKED) { await open(base); await run(MARKED); await wait(3000); }
    if (one) { const [url, file, w, h, code] = one; await shot(path.resolve(file), +w, +h, 1, /^\w+:/.test(url) ? url : base + url, code); }
    else { fs.mkdirSync(out, { recursive: true }); for (const [name, w, h, sharp, hash, code] of SHOTS) await shot(path.join(out, name + '.jpg'), w, h, sharp, base + '?look' + hash, code); }
    await send('Browser.close').catch(() => {}); link.close();
  } finally { app.kill(); site.close(); for (let i = 0; i < 20 && fs.existsSync(home); i++) { await wait(400); try { fs.rmSync(home, { recursive: true, force: true }); } catch { /* the browser hasn't let go of it yet */ } } }
})().then(() => process.exit(), e => { console.error(e.message); process.exit(1); });
