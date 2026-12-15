// How a figure looks in a list: its own picture, or the modelled stand-in, on a backdrop in its colour.
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const punch = c => { const v = rgb(c), m = Math.max(...v); return m ? (m - Math.min(...v)) / m * (m / 255) : 0; };
  // The strongest of the figure's colours.
  const tone = f => f.picture && f.tint ? f.tint : [...Sculpt.paint(f)].sort((a, b) => punch(b) - punch(a))[0];
  const ask = f => ({ name: f.name, from: f.from, pose: f.pose, paint: f.paint });
  function img(f) {
    if (f.picture) return `<img src="${esc(f.picture)}" alt="" loading="lazy" draggable="false">`;
    const url = Sculpt.known(f);
    return url ? `<img src="${url}" alt="" draggable="false">` : `<img alt="" draggable="false" data-sculpt="${esc(JSON.stringify(ask(f)))}">`;
  }
  const html = f => `<span class="fig${f.picture ? ' own' : ''}" style="--tone:${tone(f)}">${img(f)}</span>`;
  window.Pic = { esc, tone, img, html };
})();
