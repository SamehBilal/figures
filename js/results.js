// Search results: every match for what was typed, on a full page like Reports. The matches are counted by
// category (which list, world, kind, maker, line, scale, how close the match is), each with its share of the whole.
// Pressing a bar keeps only those figures in the list below.
(function () {
  const $ = id => document.getElementById(id), esc = Pic.esc;
  const num = n => Math.round(n).toLocaleString('en'), figs = n => `${num(n)} ${n === 1 ? 'figure' : 'figures'}`;
  const pct = (n, all) => all ? Math.round(n / all * 100) : 0;
  const ar = t => `<span lang="ar" class="ar">${t}</span>`;
  const bi = (en, a) => a ? `${en} / ${ar(a)}` : en;
  let q = '', only = null, all = false;

  // The one list a figure is counted under, in this order.
  const have = f => App.have(f);
  const LISTS = [
    ['fix', 'To replace', 'بديل', f => have(f) && App.needs(f).length > 0],
    ['go', 'Let go', 'أستغني', f => have(f) && f.letgo],
    ['have', 'I have', 'عندي', have],
    ['ordered', 'Ordered', 'في الطريق', f => f.own === 'ordered'],
    ['buy', 'To buy', 'للشراء', f => f.buy],
    ['ask', 'Not marked yet', 'لم تُحدَّد', f => f.own === 'ask'],
    ['gone', 'Had it', 'كان عندي', f => f.own === 'gone'],
    ['not', 'Not mine', 'ليس عندي', () => true],
  ];
  const listOf = f => LISTS.find(l => l[3](f));
  // How close a match is, from Match's score: the whole name or the barcode, every word, or only some.
  const STRENGTH = [['exact', 'Exact match', s => s >= 1.5], ['good', 'All the words', s => s >= Match.NEAR], ['near', 'Some of the words', () => true]];
  const strength = h => STRENGTH.find(x => x[2](h.score));

  // Each category: a name, and the value a figure has in it.
  const DIMS = [
    { k: 'list', en: 'Where they are', ar: 'أين هي', of: h => listOf(h.figure)[1], order: LISTS.map(l => l[1]) },
    { k: 'match', en: 'How close the match is', ar: 'مدى التطابق', of: h => strength(h)[1], order: STRENGTH.map(s => s[1]) },
    { k: 'from', en: 'Worlds', ar: 'العوالم', of: h => h.figure.from },
    { k: 'kind', en: 'Kinds', ar: 'الأنواع', of: h => App.KIND[h.figure.kind] },
    { k: 'maker', en: 'Makers', ar: 'الصانعون', of: h => h.figure.maker },
    { k: 'line', en: 'Lines', ar: 'الخطوط', of: h => h.figure.line },
    { k: 'scale', en: 'Scales', ar: 'المقاسات', of: h => h.figure.scale },
  ];
  // The values of one category, biggest first (or in their own order), the long tail folded into one row.
  function groups(d, hits) {
    const m = new Map();
    for (const h of hits) {
      const label = d.of(h);
      if (!label) continue;
      const k = Match.norm(label) || label;
      if (!m.has(k)) m.set(k, { key: k, label, hits: [] });
      m.get(k).hits.push(h);
    }
    const rows = [...m.values()].sort(d.order ? (a, b) => d.order.indexOf(a.label) - d.order.indexOf(b.label) : (a, b) => b.hits.length - a.hits.length);
    if (d.order || rows.length <= 8) return rows;
    const tail = rows.slice(7);
    return [...rows.slice(0, 7), { key: '\u0000rest', label: `${num(tail.length)} others`, hits: tail.flatMap(r => r.hits), rest: tail.map(r => r.key) }];
  }
  const inRow = (d, r) => h => { const v = d.of(h), k = v && (Match.norm(v) || v); return r.rest ? r.rest.includes(k) : k === r.key; };
  const label = (d, l) => d.k === 'list' ? bi(l, LISTS.find(x => x[1] === l)?.[2]) : `<bdi>${esc(l)}</bdi>`;

  function card(d, hits) {
    const rows = groups(d, hits), missing = hits.length - rows.reduce((s, r) => s + r.hits.length, 0);
    if (!rows.length || (rows.length === 1 && !missing && !d.order)) return '';
    return `<section class="rp-card"><h3>${d.en} ${ar(d.ar)}</h3>${missing ? `<p class="rp-note">${figs(missing)} with none written.</p>` : ''}
      <div class="rp-bars">${rows.map(r => {
        const n = r.hits.length, p = pct(n, hits.length), on = only && only.d === d.k && only.key === r.key;
        return `<button type="button" class="rp-row" data-dim="${d.k}" data-key="${esc(r.key)}" aria-pressed="${!!on}" aria-label="${esc(`${r.label}: ${figs(n)}, ${p}%`)}">
          <span class="rp-l">${label(d, r.label)}</span><b>${num(n)} <small>${p}%</small></b>
          <span class="rp-t"><i class="rk1" style="width:${(n / hits.length * 100).toFixed(2)}%"></i></span></button>`;
      }).join('')}</div></section>`;
  }

  function draw() {
    const out = $('srOut');
    if (!q) { out.innerHTML = '<p class="rp-none">Type a character, a series, a maker or a barcode.</p>'; return; }
    const { hits, kind, head } = App.judge(q);
    if (!hits.length) {
      out.innerHTML = `<p class="verdict none sr-verdict">${head}</p><p class="rp-none">Nothing on any of your lists matches <span dir="auto">“${esc(q)}”</span></p>
        <div class="acts sr-add"><button class="btn" data-act="add" data-as="buy" data-q>Add to buy list</button><button class="btn" data-act="add" data-as="own" data-q>Add as one I have</button></div>`;
      return;
    }
    const d = only && DIMS.find(x => x.k === only.d), row = d && groups(d, hits).find(r => r.key === only.key);
    if (only && !row) only = null;
    const shown = row ? hits.filter(inRow(d, row)) : hits;
    const n = k => hits.filter(h => listOf(h.figure)[0] === k).length, owned = hits.filter(h => have(h.figure)).length, buy = n('buy'), way = n('ordered'), ask = n('ask');
    const worlds = new Set(hits.map(h => h.figure.from).filter(Boolean)).size, makers = new Set(hits.map(h => h.figure.maker).filter(Boolean)).size;
    const exact = hits.filter(h => strength(h)[0] === 'exact').length;
    const tile = (v, en, a, more = '') => `<div class="rp-tile"><b>${v}</b><span>${en} ${ar(a)}</span>${more ? `<small>${more}</small>` : ''}</div>`;
    // The share of each list, as one bar cut in parts.
    const parts = groups(DIMS[0], hits), cls = ['rk1', 'rk2', 'rk3', 'rk4'];
    const whole = `<div class="rp-whole">${parts.map((r, i) => `<button type="button" class="${cls[Math.min(i, 3)]}" style="flex-grow:${r.hits.length}" data-dim="list" data-key="${esc(r.key)}" aria-label="${esc(`${r.label}: ${figs(r.hits.length)}, ${pct(r.hits.length, hits.length)}%`)}"></button>`).join('')}</div>
      <p class="rp-key">${parts.map((r, i) => `<span><i class="${cls[Math.min(i, 3)]}"></i>${label(DIMS[0], r.label)} <b>${num(r.hits.length)}</b> ${pct(r.hits.length, hits.length)}%</span>`).join('')}</p>`;

    // The figures themselves, under the list they are on.
    const lim = all ? Infinity : 60;
    let left = lim;
    const lists = LISTS.map(([k, en, a]) => ({ k, en, a, hits: shown.filter(h => listOf(h.figure)[0] === k) })).filter(g => g.hits.length);
    const item = h => {
      const f = h.figure, p = pct(Math.min(h.score, 1), 1);
      return `<li><div class="sr-row">${App.rowLink(f)}<span class="sr-m" aria-label="${p}% match"><b>${p}%</b><i><i style="width:${p}%"></i></i></span></div>${f.own === 'ask' ? App.marks(f) : ''}</li>`;
    };
    const list = lists.map(g => {
      const take = g.hits.slice(0, Math.max(0, left));
      left -= take.length;
      return take.length ? `<section class="sr-group"><h3>${bi(g.en, g.a)} <span>${num(g.hits.length)} · ${pct(g.hits.length, shown.length)}%</span></h3><ul>${take.map(item).join('')}</ul></section>` : '';
    }).join('');

    out.innerHTML = `<p class="verdict ${kind} sr-verdict">${head}</p>
      <div class="rp-top">
        <div class="rp-hero"><b>${num(hits.length)}</b><p>${hits.length === 1 ? 'match' : 'matches'} ${ar('نتيجة')}<span class="sr-q" dir="auto">${esc(q)}</span></p>
          <div class="rp-meter" role="img" aria-label="${owned} of ${hits.length} you have"><i style="width:${(owned / hits.length * 100).toFixed(2)}%"></i></div><small>You have ${num(owned)} of ${num(hits.length)}, ${pct(owned, hits.length)}%</small></div>
        <div class="rp-tiles">
          ${tile(`${pct(owned, hits.length)}%`, 'you have', 'عندك', figs(owned))}
          ${tile(`${pct(buy, hits.length)}%`, 'on your buy list', 'للشراء', figs(buy))}
          ${tile(`${pct(way, hits.length)}%`, 'on the way', 'في الطريق', figs(way))}
          ${tile(`${pct(ask, hits.length)}%`, 'not marked yet', 'لم تُحدَّد', figs(ask))}
          ${tile(num(worlds), worlds === 1 ? 'world' : 'worlds', 'عوالم')}
          ${exact ? tile(`${pct(exact, hits.length)}%`, exact === 1 ? 'exact match' : 'exact matches', 'تطابق تام', figs(exact)) : tile(num(makers), makers === 1 ? 'maker' : 'makers', 'صانعون')}
        </div></div>
      <section class="rp-card wide"><h3>Share of each list ${ar('نصيب كل قائمة')}</h3>${whole}</section>
      <div class="rp-grid">${DIMS.slice(1).map(x => card(x, hits)).join('')}</div>
      <div class="sr-books" id="srBooks">
        <div class="sr-head"><h3>${row ? label(d, row.label) : 'Every match'} <span>${figs(shown.length)}${row ? `, ${pct(shown.length, hits.length)}% of ${num(hits.length)}` : ''}</span></h3>
          ${row ? `<button type="button" class="btn small" data-clear>Show every match / ${ar('اعرض الكل')}</button>` : ''}</div>
        ${list}
        ${shown.length > lim ? `<div class="acts"><button type="button" class="btn" data-more>Show all / ${ar('اعرض الكل')} <span>(${shown.length})</span></button></div>` : ''}
      </div>`;
  }

  $('srOut').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.dim) {
      only = only && only.d === b.dataset.dim && only.key === b.dataset.key ? null : { d: b.dataset.dim, key: b.dataset.key };
      all = false; draw();
      $('srBooks').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    } else if ('clear' in b.dataset) { only = null; draw(); }
    else if ('more' in b.dataset) { all = true; draw(); }
  });
  // The add buttons take the words typed here; opening a figure closes the page.
  $('srOut').addEventListener('click', e => {
    if (e.target.closest('[data-q]')) { $('q').value = q; $('results').close(); }
    if (e.target.closest('[data-look]')) $('results').close();
  }, true);
  let wait;
  $('srQ').addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => { q = $('srQ').value.trim(); only = null; all = false; $('q').value = q; draw(); }, 150); });
  addEventListener('changed', () => { if ($('results').open) { const at = $('srBody').scrollTop; draw(); $('srBody').scrollTop = at; } });

  window.Results = {
    open(text) {
      q = text; only = null; all = false;
      $('srQ').value = q;
      draw();
      if (!$('results').open) $('results').showModal();
      $('srBody').scrollTop = 0;
      if (!q) $('srQ').focus();
    },
  };
})();
