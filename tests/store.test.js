// node --test
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const S = require('../js/store.js'), root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');

test('a figure from a backup file is made safe', () => {
  const f = S.clean({ id: 'x', name: 'Zoro', own: 'stolen', level: 'now', buy: true, links: [{ url: 'javascript:alert(1)' }, { url: 'https://shop.example/zoro', name: 'Shop' }], picture: 'https://example.com/a.jpg', paint: ['red', '#12', 'url(x)'], tint: '"><b>' });
  assert.equal(f.own, 'no'); assert.equal(f.level, 'now'); assert.equal(f.buy, true);
  assert.deepEqual(f.links.map(l => l.url), ['https://shop.example/zoro']);
  assert.equal(f.picture, ''); assert.deepEqual(f.paint, []); assert.equal(f.tint, '');
});
test('a figure survives being saved and read back', () => { const f = S.clean({ name: 'Rei', from: 'Evangelion', price: '3,200', release: '2027-03' }); assert.deepEqual(S.clean(JSON.parse(JSON.stringify(f))), f); });

// A file missing from this list would make the installed app break offline.
test('the offline copy holds every file the page uses', () => {
  const listed = [...read('sw.js').match(/FILES = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  listed.forEach(f => assert.ok(fs.existsSync(path.join(root, f)), f));
  const html = [...read('index.html').matchAll(/(?:src|href)="((?:js|css|assets)\/[^"]+|manifest[^"]+)"/g)].map(m => m[1]);
  const used = html.flatMap(f => [f, ...(f.endsWith('.css') ? [...read(f).replace(/url\("data:[^"]*"\)/g, '').matchAll(/url\(["']?([^"')]+)["']?\)/g)].map(m => m[1]).filter(u => !/^(data:|#|https?:)/.test(u)).map(u => path.posix.join(path.posix.dirname(f), u)) : [])]);
  used.forEach(f => assert.ok(listed.includes(f), 'not in sw.js: ' + f));
});
