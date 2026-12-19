// node --test
const test = require('node:test'), assert = require('node:assert');
const S = require('../js/store.js');

test('a figure from a backup file is made safe', () => {
  const f = S.clean({ id: 'x', name: 'Zoro', own: 'stolen', level: 'now', buy: true, links: [{ url: 'javascript:alert(1)' }, { url: 'https://shop.example/zoro', name: 'Shop' }], picture: 'https://example.com/a.jpg', tint: '"><b>' });
  assert.equal(f.own, 'no'); assert.equal(f.level, 'now'); assert.equal(f.buy, true);
  assert.deepEqual(f.links.map(l => l.url), ['https://shop.example/zoro']);
  assert.equal(f.picture, ''); assert.equal(f.tint, '');
});
test('a figure survives being saved and read back', () => { const f = S.clean({ name: 'Rei', from: 'Evangelion', price: '3,200', release: '2027-03' }); assert.deepEqual(S.clean(JSON.parse(JSON.stringify(f))), f); });
test('a catalogue figure keeps its picture, and wanting it marks it', () => {
  const f = S.clean({ id: 'poke-0025', name: 'Pikachu', own: 'ask', picture: 'assets/figures/pokemon/0025.webp' }); assert.equal(f.own, 'ask'); assert.ok(f.picture); assert.ok(S.clean({ id: 'anime-x', name: 'Levi', picture: 'assets/figures/real/anime-x.webp' }).picture); assert.equal(S.clean({ ...f, buy: true }).own, 'no'); assert.equal(S.clean({ ...f, picture: 'assets/figures/../x.webp' }).picture, '');
});
