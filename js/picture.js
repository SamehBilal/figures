// How a figure looks in a list: its picture on a backdrop in its colour, or a plain silhouette until it has one.
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const TONES = ['#7c8a99', '#a5806a', '#7f9478', '#9a7f9c', '#a3926a', '#6f93a0'];
  const tone = f => f.tint || TONES[[...f.name + f.from].reduce((n, c) => n + c.codePointAt(0), 0) % TONES.length];
  const initials = f => f.name.split(/\s+/).map(w => [...w].find(c => /[\p{L}\p{N}]/u.test(c)) || '').filter(Boolean).slice(0, 2).join('').toUpperCase();
  const blank = f => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500"><g fill="${tone(f)}"><circle cx="200" cy="118" r="78"/><path d="M70 452c0-150 46-232 130-232s130 82 130 232z"/><rect x="40" y="462" width="320" height="22" rx="11" opacity=".55"/></g><text x="200" y="372" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="92" fill="#fffdf8">${esc(initials(f))}</text></svg>`);
  const src = f => f.picture || blank(f);
  // Cut out of its background, so it stands free instead of filling a frame.
  const cut = f => !f.picture || f.picture.startsWith('assets/figures/pokemon/'), look = f => cut(f) ? 'cut' : 'own';
  const img = f => `<img src="${esc(src(f))}" alt="" loading="lazy" draggable="false">`;
  const html = f => `<span class="fig ${look(f)}" style="--tone:${tone(f)}">${img(f)}</span>`;
  window.Pic = { esc, tone, img, html, src, cut, look };
})();
