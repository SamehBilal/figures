// Dummy figures that show the full design: they load by themselves the first time the page opens with an empty collection.
// All are marked `sample` and go away together with Menu > Remove sample figures. Versions, prices, shops, dates and notes are made up.
(function () {
  const now = new Date(), month = n => { const d = new Date(now.getFullYear(), now.getMonth() + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
  window.SAMPLES = [
    // Most wanted
    { name: 'Roronoa Zoro', from: 'One Piece', kind: 'anime', own: 'no', top: true, level: 'now', line: 'S.H.Figuarts', scale: '', size: '15', price: '3200', pose: 'swordsman', paint: ['#4f9a58', '#2f5d46', '#c9a13b'], notes: 'Before it sells out again.' },
    { name: 'Monkey D. Luffy', from: 'One Piece', kind: 'anime', own: 'no', top: true, level: 'must', line: 'Nendoroid', size: '10', price: '2600', pose: 'pirate', paint: ['#23262e', '#c23b34', '#f1d9a0'], notes: 'The one that started all of this.' },
    { name: 'Darth Vader', from: 'Star Wars', kind: 'movie', own: 'no', top: true, level: 'must', line: 'Artfx', scale: '1/10', price: '5400', pose: 'knight', paint: ['#1d1e22', '#2a2c33', '#7c1520'], notes: 'It has to stand at the head of the shelf.' },
    { name: 'Hatsune Miku', from: 'Vocaloid', kind: 'game', own: 'no', top: true, level: 'soon', line: 'figma', scale: '1/8', price: '4100', pose: 'idol', paint: ['#4bb3b0', '#3c4150', '#e2557f'] },
    { name: 'RX-78-2 Gundam', from: 'Mobile Suit Gundam', kind: 'anime', own: 'no', top: true, level: 'now', line: 'Master Grade', scale: '1/100', price: '2900', pose: 'robot', paint: ['#e6e4de', '#2f56a5', '#d63b33'], notes: 'A weekend of building, at least.' },
    { name: 'Godzilla', from: 'Godzilla', kind: 'movie', own: 'no', top: true, level: 'soon', line: 'S.H.MonsterArts', size: '16', price: '6200', pose: 'kaiju', paint: ['#4a5a4c', '#39423c', '#7fc4d8'], notes: 'Needs a shelf of its own.' },
    { name: 'Gandalf the Grey', from: 'The Lord of the Rings', kind: 'movie', own: 'no', top: true, level: 'maybe', line: 'Mini Epics', size: '18', price: '2300', pose: 'wizard', paint: ['#b9bdc6', '#767b86', '#a98a55'] },
    { name: 'Naruto Uzumaki', from: 'Naruto Shippuden', kind: 'anime', own: 'yes', original: true, top: true, level: 'must', line: 'S.H.Figuarts', price: '3000', pose: 'ninja', paint: ['#f0b64a', '#e06a2b', '#2f4d8f'], notes: 'The one I have is a copy. The paint gives it away.', state: 'display', place: 'Desk' },
    // Want to buy
    { name: 'Levi Ackerman', from: 'Attack on Titan', kind: 'anime', own: 'no', buy: true, level: 'must', line: 'figma', price: '3800', pose: 'swordsman', paint: ['#23252b', '#4d6b4a', '#d8cbb0'] },
    { name: 'Tanjiro Kamado', from: 'Demon Slayer', kind: 'anime', own: 'no', buy: true, level: 'soon', line: 'Pop Up Parade', price: '2100', pose: 'swordsman', paint: ['#5a2430', '#2f7d62', '#1d1f24'] },
    { name: 'Kakashi Hatake', from: 'Naruto Shippuden', kind: 'anime', own: 'no', buy: true, level: 'now', line: 'S.H.Figuarts', price: '3100', pose: 'ninja', paint: ['#c8ccd4', '#3f5a48', '#2b3a5e'] },
    { name: 'Guts', from: 'Berserk', kind: 'anime', own: 'no', buy: true, level: 'maybe', line: 'figma', price: '7500', pose: 'knight', paint: ['#2b2c31', '#1f2025', '#3a2326'] },
    { name: 'Superman', from: 'Superman', kind: 'movie', own: 'no', buy: true, level: 'soon', line: 'Mafex', price: '4900', pose: 'hero', paint: ['#25262c', '#2257a8', '#c8322f'] },
    { name: 'Stormtrooper', from: 'Star Wars', kind: 'movie', own: 'no', buy: true, level: 'maybe', line: 'Black Series', scale: '1/12', price: '1700', pose: 'trooper', paint: ['#e9e7e1', '#26282d', '#3b3e45'] },
    { name: 'Totoro', from: 'My Neighbor Totoro', kind: 'movie', own: 'no', buy: true, level: 'must', size: '12', price: '1400', pose: 'creature', paint: ['#7d8894', '#e5dfcf', '#7ea35d'] },
    { name: 'Master Chief', from: 'Halo', kind: 'game', own: 'no', buy: true, level: 'soon', line: 'figma', price: '4300', pose: 'trooper', paint: ['#5d6b45', '#25282a', '#d4a13a'] },
    { name: 'Jin Sakai', from: 'Ghost of Tsushima', kind: 'game', own: 'no', buy: true, level: 'must', scale: '1/6', price: '9800', pose: 'samurai', paint: ['#3a3d45', '#24262b', '#b9a06a'] },
    { name: 'Moon Knight', from: 'Moon Knight', kind: 'comic', own: 'no', buy: true, level: 'maybe', line: 'Marvel Legends', price: '1600', pose: 'hero', paint: ['#e8e6e0', '#d9d7d2', '#f0efeb'] },
    { name: 'The Mandalorian', from: 'The Mandalorian', kind: 'series', own: 'no', buy: true, level: 'now', line: 'Mafex', price: '5200', pose: 'trooper', paint: ['#8d949c', '#4b3f38', '#7a4a32'] },
    // Ordered
    { name: 'Rengoku Kyojuro', from: 'Demon Slayer', kind: 'anime', own: 'ordered', line: 'ArtFX J', scale: '1/8', release: month(2), shop: 'Online pre-order', price: '8200', paid: '2000', pose: 'swordsman', paint: ['#f0a63a', '#ece7dc', '#c8382c'] },
    { name: 'EVA Unit-01', from: 'Evangelion', kind: 'anime', own: 'ordered', line: 'Real Grade', scale: '1/144', release: month(0), shop: 'Online pre-order', price: '2400', paid: '2400', pose: 'robot', paint: ['#5b3f8c', '#39295c', '#7fbf3f'] },
    { name: 'Mechagodzilla', from: 'Godzilla', kind: 'movie', own: 'ordered', line: 'S.H.MonsterArts', release: month(5), price: '7100', paid: '1500', pose: 'kaiju', paint: ['#9aa3ad', '#6d757f', '#c43a3a'] },
    { name: 'Kagamine Rin', from: 'Vocaloid', kind: 'game', own: 'ordered', line: 'Nendoroid', release: month(-1), price: '2500', paid: '2500', pose: 'idol', paint: ['#f1cf5c', '#33363f', '#e9a13b'] },
    // On the shelf
    { name: 'Portgas D. Ace', from: 'One Piece', kind: 'anime', own: 'yes', line: 'P.O.P.', state: 'display', place: 'Glass cabinet', pose: 'pirate', paint: ['#23262e', '#d4782f', '#d9783a'] },
    { name: 'Sabo', from: 'One Piece', kind: 'anime', own: 'yes', line: 'Grandline', state: 'boxed', place: 'Storage', pose: 'pirate', paint: ['#e0b548', '#2f5597', '#22252b'] },
    { name: 'Minato Namikaze', from: 'Naruto Shippuden', kind: 'anime', own: 'yes', line: 'S.H.Figuarts', state: 'display', place: 'Glass cabinet', pose: 'ninja', paint: ['#f3cf5e', '#2f7a5e', '#e8e4da'] },
    { name: 'Mikasa Ackerman', from: 'Attack on Titan', kind: 'anime', own: 'yes', line: 'Pop Up Parade', state: 'display', place: 'Desk', pose: 'swordsman', paint: ['#1f2126', '#54714f', '#a8342f'] },
    { name: 'Zeta Gundam', from: 'Mobile Suit Gundam', kind: 'anime', own: 'yes', line: 'High Grade', scale: '1/144', state: 'display', place: 'Desk', broken: true, level: 'soon', price: '1300', notes: 'The left antenna snapped.', pose: 'robot', paint: ['#e4e6ea', '#263f86', '#c23a34'] },
    { name: 'Clone Trooper', from: 'Star Wars', kind: 'movie', own: 'yes', line: 'Black Series', scale: '1/12', state: 'display', place: 'Glass cabinet', pose: 'trooper', paint: ['#e9e7e1', '#2b2d33', '#2f64ad'] },
    { name: 'Batman', from: 'The Dark Knight', kind: 'movie', own: 'yes', line: 'Mafex', state: 'display', place: 'Glass cabinet', pose: 'knight', paint: ['#26282e', '#34373f', '#1b1c20'] },
    { name: 'Optimus Prime', from: 'Transformers', kind: 'movie', own: 'yes', line: 'Masterpiece', state: 'display', place: 'Glass cabinet', pose: 'robot', paint: ['#b9bec6', '#b02a2c', '#2a4fa0'] },
    { name: 'Saruman', from: 'The Lord of the Rings', kind: 'movie', own: 'yes', line: 'Mini Epics', state: 'sealed', place: 'Storage', pose: 'wizard', paint: ['#e2e2e0', '#d8d5cc', '#8d8f96'] },
    { name: 'Musashi', from: 'Samurai Warriors', kind: 'game', own: 'yes', line: 'Meisho', scale: '1/12', state: 'display', place: 'Desk', pose: 'samurai', paint: ['#8e1f2b', '#2b2c33', '#d9ab3f'] },
    { name: 'Pikachu', from: 'Pokémon', kind: 'game', own: 'yes', state: 'display', place: 'Desk', pose: 'creature', paint: ['#f2cd45', '#f6e3a0', '#c8473a'] },
    { name: 'Thor', from: 'Marvel', kind: 'comic', own: 'yes', line: 'Marvel Legends', state: 'boxed', place: 'Storage', pose: 'hero', paint: ['#e3bb55', '#39404d', '#b02c30'] },
    // To let go
    { name: 'Naruto, prize figure', from: 'Naruto Shippuden', kind: 'anime', own: 'yes', letgo: true, state: 'boxed', place: 'Storage', notes: 'I have two of these.', pose: 'ninja', paint: ['#e9b04a', '#d3622a', '#34549a'] },
    { name: 'Superman, small', from: 'Superman', kind: 'comic', own: 'yes', letgo: true, state: 'display', notes: 'Could go to my cousin.', pose: 'hero', paint: ['#2a2b31', '#3565b5', '#c43a35'] },
  ];
})();
