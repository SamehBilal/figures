// node --test
const test = require('node:test'), assert = require('node:assert'), M = require('../js/match.js');
const all = [
  { id: 1, name: 'Monkey D. Luffy', from: 'One Piece', line: 'Nendoroid' }, { id: 2, name: 'Monkey D. Luffy', from: 'One Piece', line: 'figma' },
  { id: 3, name: 'Levi Ackerman', from: 'Attack on Titan', barcode: '4580590123456' }, { id: 4, name: 'كابتن ماجد', from: 'الكابتن ماجد' },
];
const ids = q => M.search(all, q).map(h => h.figure.id).sort();

test('search forgives spelling, order and Arabic letter forms', () => {
  assert.deepEqual(ids('luffy'), [1, 2]);
  assert.deepEqual(ids('lufy'), [1, 2]);
  assert.deepEqual(ids('figma luffy'), [2]);
  assert.ok(ids('attack on titan').includes(3));
  assert.deepEqual(ids('4580590123456'), [3]);
  assert.deepEqual(ids('كابتن ماجد'), [4]);
  assert.deepEqual(ids('pikachu'), []);
});
test('the same character in another line is not the same figure', () => {
  assert.equal(M.same(all[0], all[1]), false); assert.equal(M.character(all[0], all[1]), true);
  assert.equal(M.same(all[0], { name: 'monkey d luffy', from: 'one piece', line: 'nendoroid' }), true);
});
test('lines of a pasted list', () => {
  assert.deepEqual(M.parseLine('3. Levi - Attack on Titan - figma'), { name: 'Levi', from: 'Attack on Titan', line: 'figma' });
  assert.deepEqual(M.parseLine('Spider-Man\tMarvel'), { name: 'Spider-Man', from: 'Marvel', line: '' });
  assert.equal(M.parseLine('').name, '');
});
