// node --test
const test = require('node:test'), assert = require('node:assert');
global.window = {}; global.Match = require('../js/match.js'); const K = require('../js/known.js'), C = require('../js/catalog.js'), fs = require('fs'), path = require('path');
test('suggestions without internet, in both languages', () => {
  assert.equal(K.find('luf')[0].name, 'Monkey D. Luffy'); assert.equal(K.find('غوكو')[0].from, 'دراغون بول'); assert.equal(K.find('zoro one piece')[0].name, 'Roronoa Zoro'); assert.deepEqual(K.find('qqqq'), []);
});
test('a short name finds its character only when it can mean one', () => {
  assert.equal(K.look({ name: 'Luffy' }).series, 'One Piece'); assert.equal(K.look({ name: 'Joker' }), null); assert.equal(K.look({ name: 'Joker', from: 'Persona 5' }).name, 'Joker'); assert.equal(K.look({ name: 'Spider-Man' }).series, 'Marvel'); assert.equal(K.look({ name: 'كونان' }).name, 'Conan Edogawa'); assert.equal(K.look({ name: 'Kid' , from: 'Nowhere' }), null);
});
test('every line of the list is complete', () => { for (const x of K.all) assert.ok(x.name && x.from && x.fromAr && ['anime', 'movie', 'series', 'game', 'comic'].includes(x.kind), JSON.stringify(x)); });
test('the catalogue has every Pokémon and the Marvel roster, each once', () => {
  const of = w => C.list.filter(x => x.from === w), ids = new Set(C.list.map(x => x.id)); assert.equal(ids.size, C.list.length); assert.equal(of('Pokémon').length, 1025); assert.ok(of('Marvel').length > 400); assert.equal(C.favourites.length, 28);
  assert.equal(K.find('سبايدرمان')[0].known.name, 'Spider-Man'); assert.equal(C.list.find(x => x.id === 'poke-0025').name, 'Pikachu'); assert.equal(C.list.find(x => x.id === 'poke-1025').name, 'Pecharunt');
});
test('every picture of the catalogue is there, and none is left over', () => {
  const want = C.list.map(x => x.picture).filter(Boolean).sort(), have = ['pokemon', 'marvel', 'real'].flatMap(d => fs.readdirSync(path.join(__dirname, '../assets/figures', d)).map(f => `assets/figures/${d}/${f}`)).sort(); assert.deepEqual(have, want);
});
