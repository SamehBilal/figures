// Reports: what is on the shelf, what is missing and what it costs. Everything is counted from the figures on the spot.
// Every bar opens the list of figures behind it.
(function () {
  const $ = id => document.getElementById(id), esc = Pic.esc, { have, is, needs, unmarked, catOf, amount, cash, rest } = App;
  const num = n => Math.round(n).toLocaleString('en'), figs = n => `${num(n)} ${n === 1 ? 'figure' : 'figures'}`;
  const ar = t => `<span lang="ar" class="ar">${t}</span>`, AR = { 'I have': 'عندي', 'On the way': 'في الطريق', 'To buy': 'للشراء', 'Not marked yet': 'غير محددة', 'Not mine': 'ليست عندي', All: 'الكل' }, bi = t => AR[t] ? `${t} / ${ar(AR[t])}` : t;
  const SCOPES = [['own', 'I have', have], ['buy', 'To buy', is.buy], ['ordered', 'On the way', is.ordered], ['ask', 'Not marked yet', unmarked], ['all', 'All', () => true]];
  const KIND = { anime: 'Anime', movie: 'Movies', series: 'Series', game: 'Games', comic: 'Comics' }, STATE = { display: 'On display', boxed: 'Back in its box', sealed: 'Never opened', '': 'Not set' };
  let scope = '', tables = false, picks = [], shown = null;
  // Each thing that opens a list keeps its figures here, by number.
  const pick = (title, list) => picks.push({ title, ids: list.map(f => f.id) }) - 1;

  // ---------- Grouping ----------
  // Figures by some value, biggest group first. Spellings that only differ in hamza and the like count as one.
  function group(list, of) {
    const m = new Map();
    for (const f of list) { const label = of(f); if (!label) continue; const k = Match.norm(label) || label; if (!m.has(k)) m.set(k, { label, figures: [] }); m.get(k).figures.push(f); }
    return [...m.values()].sort((a, b) => b.figures.length - a.figures.length);
  }
  // The longest part of a list, and one last row for all the others.
  const top = (rows, n, word) => { if (rows.length <= n + 1) return rows; const tail = rows.slice(n); return [...rows.slice(0, n), { label: `${num(tail.length)} other ${word}`, figures: tail.flatMap(r => r.figures), other: true }]; };

  // ---------- Drawing ----------
  const card = (c, body) => `<section class="rp-card ${c.wide ? 'wide' : ''}"><h3>${c.en} ${ar(c.ar)}</h3>${c.note ? `<p class="rp-note">${c.note}</p>` : ''}${body}</section>`;
  const table = (head, rows) => `<table><thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((v, i) => i ? `<td class="n">${v}</td>` : `<th scope="row"><bdi>${esc(v)}</bdi></th>`).join('')}</tr>`).join('')}</tbody></table>`;
  const N = r => r.n ?? r.figures.length;

  // Bars lying down. r.n is the length (number of figures if not given); r.done splits the bar in two.
  function bars(c) {
    const rows = c.rows.filter(r => N(r) > 0), unit = c.unit || figs, max = Math.max(...rows.map(N)), split = c.split; if (!rows.length) return '';
    if (tables) return card(c, table(split ? [c.of, ...split, 'Together'] : [c.of, c.unit ? 'Amount' : 'Figures'], rows.map(r => split ? [r.label, num(r.done), num(N(r) - r.done), num(N(r))] : [r.label, c.unit ? unit(N(r)) : num(N(r))])));
    const w = (r, v) => (v / (c.full ? N(r) : max) * 100).toFixed(2) + '%';
    return card(c, (split ? `<p class="rp-key"><span><i class="rk1"></i>${split[0]}</span><span><i class="rk3"></i>${split[1]}</span></p>` : '') + `<div class="rp-bars">${rows.map(r => {
      const tip = `${r.label}\n${split ? `${split[0]}: ${unit(r.done)}\n${split[1]}: ${unit(N(r) - r.done)}` : unit(N(r))}`;
      return `<button type="button" class="rp-row" data-pick="${pick(r.label, r.figures)}" data-rtip="${esc(tip)}" aria-label="${esc(tip.replace(/\n/g, ', '))}"><span class="rp-l"><bdi>${esc(r.label)}</bdi></span><b>${split ? `${num(r.done)} of ${num(N(r))}` : unit === figs ? num(N(r)) : unit(N(r))}</b>
        <span class="rp-t">${split ? `${r.done ? `<i class="rk1" style="width:${w(r, r.done)}"></i>` : ''}${N(r) > r.done ? `<i class="rk3" style="width:${w(r, N(r) - r.done)}"></i>` : ''}` : `<i class="${r.other ? 'rk3' : 'rk1'}" style="width:${w(r, N(r))}"></i>`}</span></button>`;
    }).join('')}</div>`);
  }
  // Columns standing up, for months.
  function cols(c) {
    if (!c.rows.some(N)) return ''; const max = Math.max(...c.rows.map(N));
    if (tables) return card(c, table(['Month', 'Figures'], c.rows.map(r => [r.label, num(N(r))])));
    return card(c, `<div class="rp-cols">${c.rows.map(r => `<button type="button" ${N(r) ? '' : 'disabled'} data-pick="${pick(r.label, r.figures)}" data-rtip="${esc(`${r.label}\n${figs(N(r))}`)}" aria-label="${esc(`${r.label}, ${figs(N(r))}`)}"><span class="rp-c"><b>${N(r) ? num(N(r)) : ''}</b><i style="height:${(N(r) / max * 150).toFixed(1)}px"></i></span><small>${esc(r.short)}</small></button>`).join('')}</div>`);
  }
  // One bar that is the whole, cut in parts.
  function whole(c) {
    const all = c.rows.reduce((s, r) => s + r.figures.length, 0), share = r => (r.figures.length / all * 100).toFixed(1) + '%'; if (!all) return '';
    if (tables) return card(c, table([c.of, 'Figures', 'Share'], c.rows.map(r => [r.label, num(r.figures.length), share(r)])));
    return card(c, `<div class="rp-whole">${c.rows.filter(r => r.figures.length).map(r => `<button type="button" class="${r.cls}" style="flex-grow:${r.figures.length}" data-pick="${pick(r.label, r.figures)}" data-rtip="${esc(`${r.label}\n${figs(r.figures.length)}, ${share(r)}`)}" aria-label="${esc(`${r.label}: ${figs(r.figures.length)}`)}"></button>`).join('')}</div>
      <p class="rp-key">${c.rows.map(r => `<span><i class="${r.cls}"></i>${bi(r.label)} <b>${num(r.figures.length)}</b></span>`).join('')}</p>`);
  }
  const tile = (n, en, arabic, more = '') => `<div class="rp-tile"><b>${n}</b><span>${en} ${ar(arabic)}</span>${more ? `<small>${more}</small>` : ''}</div>`;
  const cls = f => have(f) ? 'rk1' : is.ordered(f) ? 'rk2' : is.buy(f) ? 'rk3' : 'rk4';
  // Twelve months, the first one `from` months away from this one.
  const months = from => Array.from({ length: 12 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + from + i); return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleString('en', { month: 'long', year: 'numeric' }), short: d.toLocaleString('en', { month: 'short' }) }; });
  const monthOf = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
  // Prices in different currencies aren't added together.
  function money(list, of) { const s = {}; list.forEach(f => { const n = of(f); if (n) s[f.currency] = (s[f.currency] || 0) + n; }); return Object.entries(s).sort((a, b) => b[1] - a[1]); }

  function draw() {
    const every = App.figures(), mine = every.filter(have), list = every.filter(SCOPES.find(s => s[0] === scope)[2]), way = every.filter(is.ordered), buying = every.filter(is.buy), price = f => amount(f.price);
    picks = [];
    const worlds = group(list, f => f.from), owned = new Set(mine.map(f => catOf(f)?.id).filter(Boolean)), listed = new Map(); every.forEach(f => { const c = catOf(f); if (c && (!listed.has(c.id) || have(f))) listed.set(c.id, f); });
    const sets = k => Catalog.GROUPS.filter(g => k ? g[1].startsWith(k) : !g[1].includes(':')).map(([id, en]) => { const all = Catalog.list.filter(x => x.group === id); return { label: en.slice(k ? k.length + 2 : 0).replace(/^./, c => c.toUpperCase()), figures: all.map(x => listed.get(x.id)).filter(Boolean), n: all.length, done: all.filter(x => owned.has(x.id)).length }; });
    const inSet = Catalog.list.filter(x => owned.has(x.id)).length, most = money(buying, price)[0]?.[0], spent = money(mine, price), cost = money(buying, price), owed = money(way, rest), say = m => m.map(([c, n]) => cash(Math.round(n), c)).join(' + ');
    const marked = every.filter(f => !unmarked(f)).length, share = every.length ? mine.length / every.length * 100 : 0;
    const out = whole({ en: 'Where everything stands', ar: 'حال المجموعة', of: 'List', wide: true, rows: [['I have', 'rk1', have], ['On the way', 'rk2', is.ordered], ['To buy', 'rk3', is.buy]].map(([label, c, t]) => ({ label, cls: c, figures: every.filter(t) })).concat([{ label: 'Not mine', cls: 'rk4', figures: every.filter(f => !have(f) && !is.ordered(f) && !is.buy(f) && !unmarked(f)) }, { label: 'Not marked yet', cls: 'rk5', figures: every.filter(unmarked) }]) });
    const map = tables || !list.length ? '' : card({ en: 'Every figure, one square each', ar: 'كل مجسم مربع', note: 'Dark squares are on your shelf. Press one to open the figure.', wide: true },
      `<div class="rp-map" role="img" aria-label="${list.filter(have).length} of ${list.length} squares are dark">${[...list].sort((a, b) => (catOf(a)?.number ?? 1e5) - (catOf(b)?.number ?? 1e5) || a.name.localeCompare(b.name)).sort((a, b) => b.from.localeCompare(a.from)).map(f => `<button type="button" tabindex="-1" class="${cls(f)}" data-figure="${f.id}" data-rtip="${esc(`${f.name}\n${f.from}`)}"></button>`).join('')}</div>`);
    const added = months(-11), due = months(0);
    const cards = [
      bars({ en: 'Pokémon, region by region', ar: 'بوكيمون حسب المنطقة', of: 'Region', split: ['I have', 'Missing'], full: true, rows: sets('Pokémon') }),
      bars({ en: 'Anime, series by series', ar: 'الأنمي حسب السلسلة', of: 'Series', split: ['I have', 'Missing'], full: true, rows: sets('') }),
      bars({ en: 'Marvel', ar: 'مارفل', of: 'Side', split: ['I have', 'Missing'], full: true, rows: sets('Marvel') }),
      bars({ en: 'Worlds with the most figures', ar: 'أكثر العوالم مجسمات', of: 'World', rows: top(worlds, 10, 'worlds') }),
      bars({ en: 'Kinds', ar: 'الأنواع', of: 'Kind', rows: group(list, f => KIND[f.kind] || 'Other') }),
      bars({ en: 'Makers', ar: 'الشركات', of: 'Maker', note: list.some(f => !f.maker) ? `${num(list.filter(f => !f.maker).length)} have no maker written.` : '', rows: top(group(list, f => f.maker), 10, 'makers') }),
      bars({ en: 'Lines', ar: 'السلاسل', of: 'Line', rows: top(group(list, f => f.line), 10, 'lines') }),
      bars({ en: 'Scales', ar: 'المقاسات', of: 'Scale', rows: top(group(list, f => f.scale), 10, 'scales') }),
      bars({ en: 'To buy: how much you want it', ar: 'للشراء: درجة الرغبة', of: 'Level', rows: App.LEVELS.map(([v, label]) => ({ label, figures: buying.filter(f => f.level === v) })) }),
      most ? bars({ en: 'Most expensive to buy', ar: 'الأغلى في القائمة', of: 'Figure', unit: n => cash(n, most), note: cost.length > 1 ? `Only those priced in ${most}.` : '', rows: buying.filter(f => price(f) && f.currency === most).sort((a, b) => price(b) - price(a)).slice(0, 10).map(f => ({ label: f.name, n: price(f), figures: [f] })) }) : '',
      bars({ en: 'Where they stand', ar: 'أين تقف', of: 'Place', rows: Object.entries(STATE).map(([v, label]) => ({ label, figures: mine.filter(f => f.state === v) })) }),
      bars({ en: 'Figures that need something', ar: 'مجسمات تحتاج شيئًا', of: 'What', rows: [['Need the original', f => f.original], ['Broken or missing parts', f => f.broken], ['To let go', f => f.letgo]].map(([label, t]) => ({ label, figures: mine.filter(t) })) }),
      cols({ en: 'New on the shelf', ar: 'الجديد على الرف', note: 'By the month you added or marked them.', rows: added.map(m => ({ ...m, figures: mine.filter(f => monthOf(f.added) === m.key) })) }),
      cols({ en: 'Orders, by release month', ar: 'الطلبات حسب شهر الإصدار', rows: due.map(m => ({ ...m, figures: way.filter(f => f.release === m.key) })) }),
    ];
    $('rpBody').innerHTML = `<div class="rp-tools"><div class="rp-scopes" role="group" aria-label="Which figures">${SCOPES.map(([k, l]) => `<button type="button" class="tog" data-scope="${k}" aria-pressed="${k === scope}">${bi(l)}</button>`).join('')}</div>
        <button type="button" class="btn" id="rpTables" aria-pressed="${tables}">${tables ? 'Show charts' : 'Show numbers'} / ${ar(tables ? 'رسوم' : 'أرقام')}</button></div>
      <div class="rp-top"><div class="rp-hero"><b>${num(mine.length)}</b><p>${mine.length === 1 ? 'figure' : 'figures'} on my shelf<br>${ar('مجسمًا على الرف')}</p>
          <div class="rp-meter" role="img" aria-label="${mine.length} of ${every.length}"><i style="width:${share.toFixed(2)}%"></i></div><small>${num(mine.length)} of the ${num(every.length)} listed here, ${share.toFixed(1)}%</small></div>
        <div class="rp-tiles">
          ${tile(num(buying.length), 'to buy', 'للشراء', cost.length ? `${say(cost)} for those with a price` : '')}
          ${tile(num(way.length), 'on the way', 'في الطريق', owed.length ? `${say(owed)} still to pay` : '')}
          ${tile(num(inSet), `of ${num(Catalog.list.length)} in the catalogue`, 'من الكتالوج')}
          ${tile(num(group(mine, f => f.from).length), 'worlds on the shelf', 'عوالم على الرف')}
          ${tile(spent.length ? say(spent.slice(0, 1)) : '–', 'spent on the shelf', 'ثمن ما على الرف', spent.length > 1 ? `and ${say(spent.slice(1))}` : spent.length ? '' : 'Write prices to see it.')}
          ${tile(num(marked), 'marked so far', 'حددتها حتى الآن', every.length > marked ? `<button type="button" class="rp-more" data-sort>${num(every.length - marked)} left to mark</button>` : '')}
        </div></div>
      ${out}${list.length ? map : '<p class="rp-none">No figures on this list yet.</p>'}<div class="rp-grid">${cards.join('')}</div>`;
    if ($('rpList').open) drawList();
  }
  // Redrawn in place: same scroll, and the keyboard stays on the same control.
  function redraw() {
    const body = $('rpBody'), at = body.scrollTop, f = body.contains(document.activeElement) ? [...body.querySelectorAll('button')].indexOf(document.activeElement) : -1;
    draw(); body.scrollTop = at; if (f >= 0) body.querySelectorAll('button')[f]?.focus({ preventScroll: true });
  }

  // ---------- The figures behind a bar ----------
  function drawList() {
    const all = new Map(App.figures().map(f => [f.id, f])), list = shown.ids.map(id => all.get(id)).filter(Boolean);
    $('rpl-h').innerHTML = `<bdi>${esc(shown.title)}</bdi> <small>${figs(list.length)}</small>`;
    $('rpRows').innerHTML = list.map(f => `<li><button type="button" data-figure="${f.id}">${Pic.img(f)}<span><b><bdi>${esc(f.name)}</bdi></b><small><bdi>${esc(f.from)}</bdi></small></span><em>${have(f) ? 'I have it' : is.ordered(f) ? 'On the way' : is.buy(f) ? 'To buy' : unmarked(f) ? 'Not marked' : ''}${amount(f.price) ? `<br>${esc(cash(amount(f.price), f.currency))}` : ''}</em></button></li>`).join('');
  }
  function leave() { $('rpList').close(); $('reports').close(); }
  for (const box of [$('reports'), $('rpList')]) box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; hide();
    if (b.dataset.scope) { scope = b.dataset.scope; redraw(); }
    else if (b.id === 'rpTables') { tables = !tables; redraw(); }
    else if ('sort' in b.dataset) { leave(); App.act('sort'); }
    else if (b.dataset.figure) { leave(); location.hash = '#/figure/' + b.dataset.figure; }
    else if (b.dataset.pick) { shown = picks[b.dataset.pick]; drawList(); $('rpList').showModal(); $('rpList').querySelector('.sheet-body').scrollTop = 0; }
  });

  // ---------- The small label that follows the pointer ----------
  const tip = document.createElement('div'); tip.className = 'rp-tip'; tip.hidden = true; tip.setAttribute('aria-hidden', 'true'); $('reports').append(tip);
  const hide = () => { tip.hidden = true; };
  function label(el, x, y) {
    const [head, ...more] = el.dataset.rtip.split('\n'); tip.innerHTML = `<b><bdi>${esc(head)}</bdi></b>${more.map(r => `<span><bdi>${esc(r)}</bdi></span>`).join('')}`; tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, x + 14)) + 'px'; tip.style.top = (y + 18 + h > innerHeight ? y - h - 12 : y + 18) + 'px';
  }
  $('reports').addEventListener('pointermove', e => { const el = e.pointerType !== 'touch' && e.target.closest('[data-rtip]'); if (el) label(el, e.clientX, e.clientY); else hide(); });
  $('reports').addEventListener('pointerleave', hide);
  $('reports').addEventListener('focusin', e => { if (e.target.matches('[data-rtip]:focus-visible')) { const r = e.target.getBoundingClientRect(); label(e.target, r.left, r.bottom - 12); } else hide(); });
  $('rpBody').addEventListener('scroll', hide, { passive: true });

  addEventListener('changed', () => { if ($('reports').open) redraw(); });
  window.Reports = { open() { if ($('reports').open) return; scope = scope || (App.figures().some(have) ? 'own' : 'all'); draw(); $('reports').showModal(); $('rpBody').scrollTop = 0; } };
})();
