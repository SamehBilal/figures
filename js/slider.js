// The lists: a row of figures at a time, flying in and out one after another, with the categories underneath.
// Timing and movement from "Simple Multi-Item Slider with CSS Animations and jQuery" (Codrops), here without the jQuery.
// A category with more than one row of figures gets pages.
(function () {
  window.Slider = function (root, { card, empty }) {
    const stage = root.querySelector('.mi-stage'), nav = root.querySelector('nav'), [prev, next] = root.querySelectorAll('.mi-arrow'), calm = matchMedia('(prefers-reduced-motion: reduce)');
    let groups = [], pages = [], at = 0, busy = 0, waiting = null;
    const per = () => innerWidth < 620 ? 2 : innerWidth < 1000 ? 3 : 4;
    const row = p => {
      const u = document.createElement('ul'); u.className = 'mi-row';
      u.innerHTML = p.items.length ? p.items.map((f, i) => `<li style="--i:${i};--j:${p.items.length - 1 - i}">${card(f)}</li>`).join('') : `<li class="mi-none">${empty()}</li>`;
      return u;
    };
    function cut() {
      const n = per(); pages = [];
      groups.forEach(g => { for (let i = 0; i === 0 || i < g.items.length; i += n) pages.push({ key: g.key, n: i / n, items: g.items.slice(i, i + n) }); });
    }
    function mark() {
      const p = pages[at], of = pages.filter(x => x.key === p.key).length;
      nav.innerHTML = groups.map(g => `<button class="${g.key === p.key ? 'mi-selected' : ''}" data-g="${g.key}" aria-pressed="${g.key === p.key}">${g.label}</button>`).join('');
      nav.hidden = !groups.some(g => g.items.length); nav.classList.toggle('many', groups.length > 8);
      root.querySelector('.mi-page').textContent = of > 1 ? `${p.n + 1} / ${of}` : '';
      prev.disabled = at === 0; next.disabled = at === pages.length - 1; prev.hidden = next.hidden = pages.length < 2;
    }
    function move(i, way) {
      const dir = way || (i > at ? 1 : -1), old = [...stage.children], fresh = row(pages[i]), count = fresh.children.length;
      at = i; mark();
      if (calm.matches || document.hidden || !old.length) { stage.replaceChildren(fresh); busy = 0; return; }
      const turn = busy = Date.now() + Math.random(), gone = Math.max(...old.map(o => o.children.length)) * 90;
      old.forEach(o => { o.className = 'mi-row ' + (dir > 0 ? 'mi-moveToLeft' : 'mi-moveToRight'); o.inert = true; });
      fresh.style.setProperty('--wait', gone + 'ms'); fresh.classList.add(dir > 0 ? 'mi-moveFromRight' : 'mi-moveFromLeft');
      stage.append(fresh);
      setTimeout(() => {
        if (turn !== busy) return;
        fresh.className = 'mi-row'; stage.replaceChildren(fresh); busy = 0;
        const w = waiting; waiting = null; w?.();
      }, gone + count * 90 + 380);
    }
    const go = i => { if (i < 0 || i >= pages.length || i === at) return; if (busy) waiting = () => go(i); else move(i); };
    nav.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { go(pages.findIndex(p => p.key === b.dataset.g)); nav.querySelector('.mi-selected')?.focus({ preventScroll: true }); } });
    prev.onclick = () => go(at - 1); next.onclick = () => go(at + 1);
    let x0 = 0;
    stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) go(at + (d < 0 ? 1 : -1)); }, { passive: true });
    let wide = per();
    addEventListener('resize', () => { if (per() !== wide && pages.length) { wide = per(); api.set(groups); } });
    const api = {
      // `way` slides the new list in from that side; without it the row is only redrawn in place.
      set(list, way) {
        const was = pages[at]; groups = list; cut();
        if (way) { waiting = null; move(0, way); return; }
        let i = was ? pages.findIndex(p => p.key === was.key && p.n === was.n) : 0;
        if (i < 0) i = pages.map(p => p.key).lastIndexOf(was.key);
        at = Math.max(0, i); busy = 0; waiting = null; stage.replaceChildren(row(pages[at])); mark();
        if (!was) stage.firstElementChild.classList.add('mi-first');
      },
      items: () => groups.find(g => g.key === pages[at]?.key)?.items || [],
    };
    return api;
  };
})();
