// node --test
const test = require('node:test'), assert = require('node:assert');
const S = require('../js/store.js');

test('a figure from a backup file is made safe', () => {
  const f = S.clean({ id: 'x', name: 'Zoro', own: 'stolen', level: 'now', buy: true, links: [{ url: 'javascript:alert(1)' }, { url: 'https://shop.example/zoro', name: 'Shop' }], picture: 'https://example.com/a.jpg', paint: ['red', '#12', 'url(x)'], tint: '"><b>' });
  assert.equal(f.own, 'no'); assert.equal(f.level, 'now'); assert.equal(f.buy, true);
  assert.deepEqual(f.links.map(l => l.url), ['https://shop.example/zoro']);
  assert.equal(f.picture, ''); assert.deepEqual(f.paint, []); assert.equal(f.tint, '');
});
test('a figure survives being saved and read back', () => { const f = S.clean({ name: 'Rei', from: 'Evangelion', price: '3,200', release: '2027-03' }); assert.deepEqual(S.clean(JSON.parse(JSON.stringify(f))), f); });
