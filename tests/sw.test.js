// The offline copy must hold every file and its version must match them, or visitors keep an old or broken page. Fix both with: node tests/sw.test.js --stamp
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '..');
const file = path.join(root, 'sw.js'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), text = read('sw.js').replace(/\r\n/g, '\n');
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap(x => x.isDirectory() ? walk(d + '/' + x.name) : d + '/' + x.name);
// The catalogue's pictures are saved apart, so a new version doesn't download them again.
const all = walk('assets/figures').filter(f => f.endsWith('.webp')), art = JSON.stringify(all, null, 1) + '\n';
if (process.argv.includes('--stamp')) fs.writeFileSync(path.join(root, 'assets/offline.json'), art);
const files = ['index.html', 'manifest.webmanifest', 'assets/offline.json', ...['css', 'js', 'assets'].flatMap(walk).filter(f => /\.(css|js|woff2|webp|png|jpg|svg)$/.test(f) && !/^assets\/(screenshots|figures)\//.test(f))];
const full = text.replace(/FILES = \[[^\]]*\]/, `FILES = [\n${files.map(f => `  '${f}',\n`).join('')}]`), h = crypto.createHash('sha256');
// Line endings differ between computers, so they don't count.
for (const f of files) h.update(/\.(woff2|webp|png|jpg)$/.test(f) ? fs.readFileSync(path.join(root, f)) : read(f).replace(/\r\n/g, '\n'));
h.update(full.replace(/VERSION = '\w*'/, ''));
const want = h.digest('hex').slice(0, 10);
if (process.argv.includes('--stamp')) { fs.writeFileSync(file, full.replace(/VERSION = '\w*'/, `VERSION = '${want}'`)); console.log('stamped', want, files.length, 'files'); }
else {
  const test = require('node:test'), assert = require('node:assert');
  test('the offline copy holds every file', () => assert.equal(text, full));
  test('assets/offline.json lists every picture of the catalogue', () => assert.equal(read('assets/offline.json').replace(/\r\n/g, '\n'), art));
  test('sw.js version matches its files', () => assert.equal(text.match(/VERSION = '(\w*)'/)[1], want));
  test('the manifest points at real files', () => {
    const m = JSON.parse(read('manifest.webmanifest'));
    for (const x of [...m.icons, ...m.screenshots, ...m.shortcuts.flatMap(s => s.icons)]) assert.ok(fs.existsSync(path.join(root, x.src)), x.src);
  });
  test('every file the page loads exists', () => {
    for (const m of read('index.html').matchAll(/(?:src|href)="((?:js|css|assets)\/[^"]+)"/g)) assert.ok(files.includes(m[1]), m[1]);
  });
  test('nothing is loaded from another site', () => {
    for (const f of files.filter(f => /^(index\.html|css\/)/.test(f))) for (const m of read(f).matchAll(/(?:src="|rel="stylesheet" href="|url\(["']?)(https?:)?\/\//g)) assert.fail(f + ' ' + m[0]);
  });
}
