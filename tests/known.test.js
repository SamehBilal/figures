// node --test
const test = require('node:test'), assert = require('node:assert');
global.window = {}; global.Match = require('../js/match.js'); const K = require('../js/known.js');
test('suggestions without internet, in both languages', () => {
  assert.equal(K.find('luf')[0].name, 'Monkey D. Luffy'); assert.equal(K.find('غوكو')[0].from, 'دراغون بول'); assert.equal(K.find('zoro one piece')[0].name, 'Roronoa Zoro'); assert.deepEqual(K.find('qqqq'), []);
});
test('a short name finds its character only when it can mean one', () => {
  assert.equal(K.look({ name: 'Luffy' }).series, 'One Piece'); assert.equal(K.look({ name: 'Joker' }), null); assert.equal(K.look({ name: 'Joker', from: 'Persona 5' }).pose, 'hero'); assert.equal(K.look({ name: 'كونان' }).name, 'Conan Edogawa'); assert.equal(K.look({ name: 'Kid' , from: 'Nowhere' }), null);
});
test('every line of the list is complete', () => { for (const x of K.all) assert.ok(x.name && x.from && x.fromAr && ['anime', 'movie', 'series', 'game', 'comic'].includes(x.kind), JSON.stringify(x)); });
