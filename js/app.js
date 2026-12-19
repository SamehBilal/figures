(function () {
  const $ = id => document.getElementById(id), esc = Pic.esc;
  let figures = [], listNow = 'buy', trail = [];
  const worldAt = {};                                       // which figure was in front in each world
  const byId = id => figures.find(f => f.id === id);

  // ---------- What each figure is ----------
  const have = f => f.own === 'yes', needs = f => [f.original && 'the original', f.broken && 'a whole one'].filter(Boolean);
  const is = { wanted: f => f.top, buy: f => !have(f) && f.buy, ordered: f => f.own === 'ordered', shelf: have, fix: f => needs(f).length > 0, go: f => f.letgo };
  const LISTS = [['buy', 'Want to buy', 'أريد شراءها'], ['ordered', 'Ordered', 'في الطريق'], ['shelf', 'On my shelf', 'على الرف'], ['fix', 'To replace', 'تحتاج بديلًا'], ['go', 'Letting go', 'سأستغني عنها']];
  // The section menu: its name, its Arabic name, and the part of the page it opens.
  const TABS = [['wanted', 'Most wanted', 'الأهم', 'top'], ['buy', 'To buy', 'للشراء', 'lists'], ['ordered', 'Ordered', 'في الطريق', 'lists'], ['shelf', 'I have', 'عندي', 'lists'], ['fix', 'To replace', 'بديل', 'lists'], ['go', 'Let go', 'أستغني', 'lists'], ['worlds', 'Worlds', 'عوالم', 'worlds']];
  const KINDS = [['anime', 'Anime'], ['movie', 'Movies'], ['series', 'Series'], ['game', 'Games'], ['comic', 'Comics'], ['', 'Other']];
  const KIND = { anime: 'Anime', movie: 'Movie', series: 'Series', game: 'Game', comic: 'Comics', '': '' };
  // How much a figure is wanted, most urgent first. Not set comes before "maybe".
  const LEVELS = [['now', 'Now now', 'حالًا'], ['must', 'Must have', 'لازم'], ['soon', 'Soon', 'قريبًا'], ['', 'Not set', ''], ['maybe', 'Maybe', 'ربما']];
  const levelName = f => f.level ? LEVELS.find(l => l[0] === f.level)[1] : '', rank = f => LEVELS.findIndex(l => l[0] === f.level);
  const STATE = { display: 'on display', boxed: 'back in its box', sealed: 'never opened', '': '' };
  const unmarked = f => f.own === 'ask';
  const count = (n, one = 'figure', many = one + 's') => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;
  const newest = (a, b) => b.added - a.added, wanting = (a, b) => rank(a) - rank(b) || b.top - a.top || newest(a, b);
  const make = f => [f.line || f.maker, f.version, f.scale].filter(Boolean).join(' · ');
  const status = f => [
    have(f) ? 'You have it' + (needs(f).length ? `, but need ${needs(f).join(' and ')}` : '') : is.ordered(f) ? 'It’s ordered' : f.own === 'gone' ? 'You had it and let it go' : unmarked(f) ? 'Not marked yet' : 'You don’t have it',
    is.buy(f) && (f.top ? 'on your most wanted' : 'on your buy list'), (is.buy(f) || needs(f).length) && levelName(f).toLowerCase(), have(f) && STATE[f.state], f.letgo && 'letting it go',
  ].filter(Boolean).join(' · ');

  // ---------- The catalogue: every Pokémon and the Marvel roster (js/catalog.js) ----------
  const CAT = new Map(Catalog.list.map((x, i) => [x.id, { ...x, i }])), FAV = new Map(Catalog.favourites.map((x, i) => [x.id, i]));
  const nameKey = (name, from) => Match.norm(name) + '|' + Match.norm(from), BY_NAME = new Map();
  for (const x of CAT.values()) { BY_NAME.set(nameKey(x.name, x.from), x); if (x.ar) BY_NAME.set(nameKey(x.ar, x.fromAr), x); }
  const catOf = f => CAT.get(f.id) || BY_NAME.get(nameKey(f.name, f.from));
  const blank = id => Store.clean({ ...CAT.get(id), added: 1e6 - CAT.get(id).i, updated: 1 });      // as it came, older than anything you add
  const seat = f => FAV.get(f.id) ?? 100 + (CAT.get(f.id)?.i ?? 1e6);
  // Catalogue names are exact: "Thor" isn't "Thor Girl". Your own can be short: "Luffy" is "Monkey D. Luffy".
  const alike = (a, b) => (CAT.has(a.id) || CAT.has(b.id) ? Match.norm(a.name) === Match.norm(b.name) : true) && Match.character(a, b), twin = (a, b) => alike(a, b) && Match.same(a, b);
  // A new figure whose character is listed but not marked yet takes that place, with its picture, instead of standing next to it.
  function settle(f) {
    const x = f.name && f.from && BY_NAME.get(nameKey(f.name, f.from)), here = x && byId(x.id); if (!here || !unmarked(here)) return f;
    return { ...here, ...Object.fromEntries(Object.entries(f).filter(([, v]) => v !== '' && !(Array.isArray(v) && !v.length))), id: here.id };
  }
  const OUT = 'figures-catalog-removed', removedOnes = () => { try { return JSON.parse(localStorage.getItem(OUT)) || []; } catch { return []; } };

  // ---------- Money and dates ----------
  const amount = s => parseFloat(String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[,٬\s]/g, '')) || 0;
  const cash = (n, c) => `${c} ${n.toLocaleString('en', { maximumFractionDigits: 2 })}`;
  const price = f => amount(f.price) ? cash(amount(f.price), f.currency) : f.price;
  const rest = f => Math.max(0, amount(f.price) - amount(f.paid));
  function total(list, of = f => amount(f.price)) {
    const sums = {}; list.forEach(f => { const n = of(f); if (n) sums[f.currency] = (sums[f.currency] || 0) + n; });
    return Object.entries(sums).map(([c, n]) => cash(n, c)).join(' + ');
  }
  function due(f) {
    if (!f.release) return null;
    const d = new Date(), here = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, month = f.release.length > 4, cmp = month ? here : here.slice(0, 4);
    const word = month ? new Date(f.release + '-02').toLocaleDateString('en', { month: 'short', year: 'numeric' }) : f.release;
    return f.release > cmp ? { text: `Out ${word}` } : f.release === cmp ? { text: month ? 'Out this month' : 'Out this year' } : { text: is.ordered(f) ? `Was due ${word}` : `Released ${word}`, late: is.ordered(f) };
  }
  const site = url => new URL(url).hostname.replace(/^www\./, '');

  // ---------- Small parts ----------
  const btn = (act, f, text, cls = '') => `<button class="btn ${cls}" data-act="${act}" data-id="${f.id}">${text}</button>`;
  const links = f => f.links.map(l => `<a class="btn shop" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><bdi>${esc(l.name || site(l.url))}</bdi> ↗</a>`).join('');
  const level = f => `<select class="level ${f.level}" data-level data-id="${f.id}" aria-label="How much you want ${esc(f.name)}">${LEVELS.map(([v, l, ar]) => `<option value="${v}"${v === f.level ? ' selected' : ''}>${v ? `${l} / ${ar}` : 'How much?'}</option>`).join('')}</select>`;
  const rowLink = f => `<a class="row-btn" href="#/figure/${f.id}" data-look="${f.id}"><span class="mini">${Pic.html(f)}</span><span><b dir="auto">${esc(f.name)}</b><span dir="auto">${esc([f.from, make(f)].filter(Boolean).join(' · '))}</span><em>${esc(status(f))}</em></span></a>`;

  // ---------- Saving ----------
  async function save(changed, message, removed = []) {
    const ids = new Set([...changed, ...removed].map(f => f.id)), before = figures.filter(f => ids.has(f.id)), fresh = changed.map(f => Store.clean({ ...f, updated: Date.now() }));
    try {
      if (fresh.length) await Store.put(fresh);
      if (removed.length) await Store.remove(removed.map(f => f.id));
    } catch (e) {
      toast('That wasn’t saved: this browser refused to store it. Save a backup file and free up some space.');
      throw e;
    }
    figures = figures.filter(f => !ids.has(f.id)).concat(fresh);
    const out = removed.filter(f => CAT.has(f.id)).map(f => f.id); if (out.length) localStorage.setItem(OUT, JSON.stringify([...new Set([...removedOnes(), ...out])]));      // a deleted one stays deleted
    redraw();
    if (message) toast(message, async () => {
      const made = fresh.filter(f => !before.some(o => o.id === f.id)).map(f => f.id);
      if (before.length) await Store.put(before);
      if (made.length) await Store.remove(made);
      await load();
    });
    return fresh;
  }
  const change = (f, patch, message) => save([{ ...f, ...patch }], message);
  async function load() { figures = (await Store.all()).map(Store.clean); redraw(); }
  // While the marking window is open only its rows change; the page behind is redrawn when it closes.
  function redraw() { if ($('marker').open) { stale = true; markRows(); } else render(); }

  let toastTimer;
  const topLayer = () => [...document.querySelectorAll('dialog[open]')].pop() || document.body;      // a modal blocks clicks outside itself
  function toast(text, undo, label = 'Undo') {
    const t = $('toast');
    if (t.matches(':popover-open')) t.hidePopover();
    topLayer().append(t); t.textContent = text;
    if (undo) { const u = document.createElement('button'); u.textContent = label; u.onclick = () => { t.hidePopover(); undo(); }; t.append(u); }
    t.showPopover();
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.matches(':popover-open') && t.hidePopover(), 7000);
  }
  document.querySelectorAll('dialog').forEach(d => {
    d.addEventListener('close', () => { const t = $('toast'); if (!d.contains(t)) return; const open = t.matches(':popover-open'); topLayer().append(t); if (open) t.showPopover(); });
    d.addEventListener('click', e => { if (e.target.closest('[data-close]') || (e.target === d && (d.id === 'appBox' || d.id === 'shopping'))) d.close(); });
  });

  // ---------- Home ----------
  const SAY = { now: 'Now. Not next month, now.', must: 'The shelf isn’t finished without it.', soon: 'Soon, if the price is right.', maybe: 'Maybe. Ask me again tomorrow.', '': 'I keep coming back to this one.' };
  const says = f => { if (unmarked(f)) return '“Do I have this one?”'; if (have(f) && !f.notes) return '“On the shelf, where it belongs.”'; const note = f.notes.split(/(?<=[.!?؟])\s|\n/)[0]; return `“${note && note.length < 80 ? note : SAY[f.level]}”`; };
  const wheel = Wheel($('top'), { says, onOpen: (f, rect, list) => look(f, rect, list) });
  let wheelKey = '';
  function drawHero() {
    let list = figures.filter(is.wanted).sort((a, b) => a.added < b.added ? 1 : -1);
    const wanted = list.length, mine = figures.some(f => !unmarked(f));
    if (!wanted) list = (figures.some(have) ? figures.filter(have) : [...figures]).sort((a, b) => unmarked(a) - unmarked(b) || (unmarked(a) ? seat(a) - seat(b) : newest(a, b))).slice(0, 24);      // nothing starred yet: show what there is
    $('h-hero').innerHTML = wanted || !figures.length ? 'Most <br>wanted' : mine ? 'My <br>figures' : 'All the <br>figures'; $('heroAr').textContent = wanted || !figures.length ? 'الأهم' : mine ? 'مجسماتي' : 'كل المجسمات';
    if (I18N.mode === 'ar') { $('h-hero').textContent = $('heroAr').textContent; $('heroAr').hidden = true; } else if (I18N.mode === 'en') $('heroAr').hidden = true;      // one language: one title
    $('heroSub').textContent = wanted ? `“${total(list) ? `${total(list)} between us.` : 'One day, all of them.'}”` : figures.length ? mine ? '“Mark a figure as most wanted and it rides here.”' : '“Which ones do you have?”' : '';
    $('top').classList.toggle('is-empty', !list.length); $('heroEmpty').hidden = !!list.length;
    if (!list.length) $('heroEmpty').innerHTML = '<p>The reel is empty. Which figure do you want most?</p><div class="acts"><button class="btn solid" data-act="quick" data-as="top">Add a figure</button><button class="btn" data-act="bulk">Paste a list</button></div>';
    const key = list.map(f => f.id + f.updated).join(); if (key !== wheelKey) { wheelKey = key; wheel.set(list); }
  }

  function card(f) {
    const d = due(f), owe = rest(f), buying = is.buy(f) || needs(f).length > 0, fact = listNow === 'ordered' ? [d?.text, amount(f.price) && (owe ? `${cash(owe, f.currency)} to pay` : 'Paid')] : listNow === 'shelf' ? [f.place, STATE[f.state]] : listNow === 'go' ? [f.notes] : listNow === 'fix' ? [`Need ${needs(f).join(' and ')}`, price(f)] : [price(f), !have(f) && d && !d.text.startsWith('Released') && d.text];
    const act = listNow === 'buy' ? btn('order', f, 'I ordered it') + btn('got', f, 'I got it') : listNow === 'ordered' ? btn('got', f, 'It arrived', 'solid') : listNow === 'fix' ? btn('replaced', f, 'Replaced it') : listNow === 'go' ? btn('gone', f, 'It’s gone') + btn('keep', f, 'Keep it') : '';
    return `<a class="mi-pic" href="#/figure/${f.id}" data-look="${f.id}" tabindex="-1" aria-hidden="true">${Pic.html(f)}</a>
      <h3 dir="auto"><a href="#/figure/${f.id}" data-look="${f.id}">${esc(f.name)}</a></h3><p class="mi-from" dir="auto">${esc([f.from, make(f)].filter(Boolean).join(' · '))}</p>
      <p class="mi-fact${listNow === 'ordered' && d?.late ? ' late' : ''}" dir="auto">${esc(fact.filter(Boolean).join(' · '))}</p>
      <div class="acts">${buying && listNow !== 'shelf' ? level(f) + links(f) : ''}${act}</div>`;
  }
  const NONE = {
    buy: ['Nothing to buy. Enjoy it while it lasts.', 'data-act="quick" data-as="buy"', 'Add a figure'], ordered: ['No orders on the way.', 'data-act="quick" data-as="ordered"', 'Add an order'],
    shelf: ['The figures you own will stand here.', 'data-act="quick" data-as="own"', 'Add one you have'], fix: ['Copies and broken figures go here until you replace them.'], go: ['Nothing to let go of. Open a figure and choose “Let it go” to put it here.'],
  };
  const slider = Slider($('slider'), { card, empty: () => { const [t, act, label] = figures.some(unmarked) && ['buy', 'shelf'].includes(listNow) ? [listNow === 'buy' ? 'Nobody here yet. Say which ones you want, and they line up here.' : 'The figures you own will stand here. Which ones are yours?', 'data-act="sort"', 'Go through the figures'] : NONE[listNow]; return `<p>${t}</p>${act ? `<div class="acts"><button class="btn solid" ${act}>${label}</button></div>` : ''}`; } });
  const ORDER = { buy: wanting, ordered: (a, b) => (a.release || '9').localeCompare(b.release || '9') || newest(a, b), shelf: newest, fix: wanting, go: newest };
  const inList = k => figures.filter(is[k]).sort(ORDER[k]);
  function drawLists(way) {
    const [, name, arabic] = LISTS.find(l => l[0] === listNow); $('h-lists').textContent = name; $('listAr').textContent = arabic;
    const list = inList(listNow), sum = listNow === 'ordered' ? total(list, rest) && `${total(list, rest)} still to pay` : listNow === 'buy' || listNow === 'fix' ? total(list) && `${total(list)} for the lot` : '';
    $('listNote').textContent = [list.length && count(list.length), sum].filter(Boolean).join(' · ');
    const left = figures.filter(unmarked).length; $('sortNote').hidden = $('sortMenu').hidden = !left;
    $('sortNote').innerHTML = `<b>${count(left)} not marked yet</b> <span>Which ones do you have? / <span lang="ar" class="ar">أيها عندك؟</span></span>`; $('sortMenu').textContent = `Mark which figures I have (${left.toLocaleString('en')})`;
    const groups = KINDS.map(([key, name]) => ({ key: key || 'other', name, items: list.filter(f => f.kind === key) })).filter(g => g.items.length);
    slider.set([{ key: 'all', name: 'All', items: list }, ...(groups.length > 1 ? groups : [])].map(g => ({ ...g, label: `${g.name}<sup>${g.items.length}</sup>` })), way);
  }

  // Worlds: one column for each anime, movie or game, with its best figure.
  const keys = new Map(), keyOf = f => { if (!keys.has(f.from)) keys.set(f.from, Match.norm(f.from)); return keys.get(f.from); };
  function worlds() {
    const all = new Map();
    for (const f of figures) { const k = keyOf(f); if (!k) continue; if (!all.has(k)) all.set(k, { key: k, name: f.from, list: [] }); all.get(k).list.push(f); }
    all.forEach(w => w.list.sort((a, b) => b.top - a.top || have(b) - have(a) || unmarked(a) - unmarked(b) || seat(a) - seat(b) || newest(a, b)));
    return [...all.values()].sort((a, b) => b.list.length - a.list.length || newest(a.list[0], b.list[0]));
  }
  function drawWorlds() {
    const list = worlds(), rows = []; for (let i = 0; i < list.length; i += 5) rows.push(list.slice(i, i + 5));
    if (rows.length > 1 && rows.at(-1).length === 1) rows.at(-1).unshift(rows.at(-2).pop());      // no column left on its own
    $('worldCols').innerHTML = rows.map(r => `<div class="cols" style="--cols:repeat(${r.length},1fr)">${r.map(w => {
      const f = w.list[0], n = t => w.list.filter(t).length, mine = n(have), want = n(is.buy), left = n(unmarked), say = [mine && `${mine} of ${w.list.length} on my shelf`, want && `${want} wanted`].filter(Boolean).join(' · ') || (left ? `${left.toLocaleString('en')} to mark` : count(w.list.length));
      return `<a class="box${Pic.cut(f) ? '' : ' own'}" href="#/world/${encodeURIComponent(w.key)}" style="--tone:${Pic.tone(f)}">${Pic.img(f)}<span class="cap"><bdi>${esc(w.name)}</bdi><small>${say}</small></span></a>`;
    }).join('')}</div>`).join('') || '<p class="empty-note">Write where a figure comes from, and its anime, movie or game gets a place here.</p>';
  }
  // The column under the pointer widens to three times the others.
  const widen = e => { const b = e.target.closest?.('.box'), c = b?.parentElement; if (c) c.style.gridTemplateColumns = [...c.children].map(x => x === b ? '3fr' : '1fr').join(' '); };
  const narrow = e => { const c = e.target.closest?.('.cols'); if (c && !c.contains(e.relatedTarget)) c.style.gridTemplateColumns = ''; };
  $('worldCols').addEventListener('pointerover', widen); $('worldCols').addEventListener('focusin', widen); $('worldCols').addEventListener('pointerout', narrow); $('worldCols').addEventListener('focusout', narrow);

  // ---------- The section menu ----------
  const tabs = $('tabs'), home = $('home'), headTall = () => document.querySelector('.top').offsetHeight;
  tabs.innerHTML = '<span class="tab-ind"></span>' + TABS.map(([k, l, ar, at]) => `<a class="lbl" href="#${at}" data-k="${k}"><span>${l}<span class="wide-only"> / <span lang="ar" class="ar">${ar}</span></span></span><i></i></a>`).join('');
  $('footLists').innerHTML = TABS.map(([k, l, ar, at]) => `<a class="lbl" href="#${at}" data-k="${k}">${l}</a>`).join('');
  function spy() {
    const under = id => $(id).getBoundingClientRect().top < innerHeight * .45, k = pages.now().kind !== 'home' ? '' : under('worlds') ? 'worlds' : under('lists') ? listNow : 'wanted';
    const was = tabs.querySelector('[aria-current]'), a = k && tabs.querySelector(`[data-k=${k}]`); if (a === was) return;
    was?.removeAttribute('aria-current'); if (!a) return;
    a.setAttribute('aria-current', 'true'); slideTab(); if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: a.offsetLeft - tabs.clientWidth / 2 + a.offsetWidth / 2 });
  }
  function slideTab() { const a = tabs.querySelector('[aria-current]'), i = tabs.firstElementChild; if (a) { i.style.width = a.offsetWidth + 'px'; i.style.transform = `translateX(${a.offsetLeft}px)`; } }
  new ResizeObserver(slideTab).observe(tabs); document.fonts.ready.then(slideTab);
  addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy);
  document.addEventListener('click', e => {
    const a = e.target.closest('#tabs a, #footLists a, a[href="#top"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const k = a.dataset.k || 'wanted', i = x => TABS.findIndex(t => t[0] === x), el = $(TABS[i(k)][3]), far = i(k) - i(tabs.querySelector('[aria-current]')?.dataset.k), list = LISTS.some(l => l[0] === k);
    const turned = list && k !== listNow; if (turned) { const way = i(k) > i(listNow) ? 1 : -1; listNow = k; drawLists(way); }
    $('answer').hidden = true;
    if (pages.now().kind !== 'home') return;                  // from a figure's page, the address takes us home
    e.preventDefault(); history.replaceState(null, '', el.id === 'top' ? location.pathname + location.search : '#' + el.id);
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - headTall(), behavior: 'instant' });
    if (far && !turned && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([{ opacity: .4, transform: `translateX(${Math.sign(far) * 18}px)` }, {}], { duration: 210, easing: 'cubic-bezier(.22,1,.36,1)' });
    spy();
  });
  function drawMenu() {
    const n = { worlds: worlds().length };
    TABS.forEach(([k, l]) => { const a = tabs.querySelector(`[data-k=${k}]`), c = n[k] ?? figures.filter(is[k]).length; a.lastElementChild.textContent = c; a.setAttribute('aria-label', `${l}, ${c}`); });
    slideTab();
  }
  function drawFoot() {
    const mine = figures.filter(have).sort(newest), n = (x, word) => `<span><b>${x}</b> ${word}</span>`, key = mine.map(f => f.id + f.updated).join();
    if (drawFoot.key !== key) { drawFoot.key = key; $('footFigures').innerHTML = mine.slice(0, 26).map(f => `<i>${Pic.html(f)}</i>`).join(''); }
    $('footFigures').hidden = !mine.length;
    $('footCount').innerHTML = figures.length ? n(mine.length, 'on the shelf') + n(figures.filter(is.ordered).length, 'on the way') + n(figures.filter(is.buy).length, 'to buy') : '';
  }

  function render() {
    const f = document.activeElement?.closest?.('#home [data-act][data-id], #home [data-level]'), sel = f && (f.dataset.act ? `[data-act="${f.dataset.act}"]` : '[data-level]') + `[data-id="${f.dataset.id}"]`;
    drawHero(); drawLists(); drawWorlds(); drawMenu(); drawFoot();
    if (sel) $('home').querySelector(sel)?.focus({ preventScroll: true });
    const at = localStorage.getItem('figures-backup'); $('backupNote').textContent = at ? `Last backup: ${new Date(+at).toLocaleDateString('en-GB')}` : 'Your figures are stored in this browser only. Save a backup file now and then.';
    if (!$('answer').hidden) answer();
    if ($('shopping').open) drawShopping();
    pages.refresh(); dispatchEvent(new Event('changed'));
  }

  // ---------- "Do I already have it?" ----------
  // What the search says about a query: every match (strongest first), and one line on whether you have it.
  function judge(q) {
    let hits = Match.search(figures, q);
    // Not here under that spelling: the built-in list knows both the Arabic and the English name.
    if (!Match.code(q) && !(hits[0]?.score >= Match.NEAR)) { const known = Known.find(q, 12).map(x => x.known), also = figures.filter(f => known.some(x => x.id ? catOf(f)?.id === x.id : alike(f, x) || (x.ar && Match.character(f, { name: x.ar, from: x.fromAr })))); if (also.length) hits = also.map(figure => ({ figure, score: 1 })); }
    const near = hits.length && hits[0].score < Match.NEAR, strong = hits.map(h => h.figure).sort((a, b) => unmarked(a) - unmarked(b)), listed = strong.filter(unmarked).length, own = strong.filter(have), way = strong.filter(is.ordered), buy = strong.filter(is.buy);
    const [kind, head] = !hits.length ? ['none', 'You don’t have it'] : near ? ['', 'No exact match. Is it one of these?'] : own.length ? ['own', hits.length === 1 ? (needs(own[0]).length ? `You have it, but need ${needs(own[0]).join(' and ')}` : 'You already have it') : own.length === 1 ? `You have one of these: ${esc(own[0].name)}` : `You have ${own.length} of these ${hits.length}`]
      : way.length ? ['own', hits.length === 1 ? 'It’s ordered already' : `${esc(way[0].name)} is ordered already`] : buy.length ? ['want', buy.length === 1 ? hits.length === 1 ? 'Not yet. It’s on your buy list' : `Not yet. ${esc(buy[0].name)} is on your buy list` : `Not yet. ${buy.length} are on your buy list`] : strong.some(f => f.own === 'gone') ? ['want', 'You had it and let it go'] : listed ? ['want', listed === 1 ? 'It’s listed, but you haven’t marked if you have it' : `${count(listed)} like this, not marked yet`] : ['none', 'You don’t have it'];
    return { hits, strong, kind, head };
  }
  function answer() {
    const q = $('q').value.trim(), box = $('answer');
    if (!q) { box.hidden = true; return; }
    const { strong, kind, head } = judge(q);
    box.innerHTML = `<p class="verdict ${kind}">${head}</p><ul>${strong.slice(0, 30).map(f => `<li>${rowLink(f)}${unmarked(f) ? marks(f) : ''}</li>`).join('')}</ul>
      <div class="acts"><button class="btn" data-act="add" data-as="buy" data-q>Add to buy list</button><button class="btn" data-act="add" data-as="own" data-q>Add as one I have</button></div>
      ${strong.length ? `<button class="sr-all" data-act="results">All results, by category<span class="wide-only"> / <span lang="ar" class="ar">كل النتائج حسب الفئة</span></span> <span>(${strong.length})</span> →</button>` : ''}`;
    box.hidden = false;
  }
  $('q').oninput = $('q').onfocus = answer;
  $('find').addEventListener('keydown', e => {
    if (e.key === 'Escape') { $('q').focus(); $('answer').hidden = true; }
    // Enter opens the full page of results.
    if (e.key === 'Enter' && e.target === $('q') && $('q').value.trim()) { e.preventDefault(); ACT.results(); }
  });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#find, dialog, #toast')) $('answer').hidden = true; });

  // ---------- Figure and world pages ----------
  const ARROW = '<svg viewBox="0 0 11 13" aria-hidden="true"><path d="M0 0l11 6.5L0 13z"/></svg>', BACK = `<a class="lab-link" href="#home" data-m="fade"><i class="back-flip">${ARROW}</i>All figures</a>`;
  const block = (text, tag = 'p', fit = '') => `<${tag} class="tb" data-m="block"${fit}><i></i><span data-split>${esc(text)}</span></${tag}>`;
  const rise = (text, cls, tag = 'p') => text ? `<${tag} class="ln ${cls}" data-m="rise" data-split>${esc(text)}</${tag}>` : '';
  const fits = (text, room, top) => ` style="--fs:${Math.min(top, room / Math.max(...text.split(/\s+/).map(w => w.length)) / .57).toFixed(2)}vw"`;
  // "Monkey D. Luffy" -> LUFFY.002, its place in the collection.
  const codeOf = f => { const c = CAT.get(f.id), n = c ? c.number : figures.filter(x => !CAT.has(x.id)).sort((a, b) => a.added - b.added).indexOf(f) + 1, w = f.name.normalize('NFKD').replace(/[^A-Za-z0-9 -]/g, '').trim().split(/[\s-]+/).filter(Boolean); return `${(w.findLast(x => x.length > 3) || w[0] || 'FIG').slice(0, 10).toUpperCase()}.${String(n).padStart(3, '0')}`; };
  const bars = s => `<div class="code-bars" data-m="code" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<i style="height:${2 + s.charCodeAt(i % s.length) * (i + 3) % 4 * 1.2}px"></i>`).join('')}</div>`;
  const fact = (k, v) => v ? `<div><dt>${k}</dt><dd dir="auto">${esc(v)}</dd><i data-m="line"></i></div>` : '';
  const tog = (f, k, text) => `<button class="tog" data-act="tog" data-k="${k}" data-id="${f.id}" aria-pressed="${f[k]}">${text}</button>`;
  const opts = (f, act, now, list) => `<div class="togs row">${list.map(([v, l]) => `<button class="tog" data-act="${act}" data-v="${v}" data-id="${f.id}" aria-pressed="${now === v}">${l}</button>`).join('')}</div>`;

  function siblings(f) {
    const ids = trail.map(byId).filter(Boolean); if (ids.includes(f)) return ids;
    const k = LISTS.map(l => l[0]).find(x => is[x](f)); return k ? inList(k) : [f];
  }
  function figurePage(f) {
    const list = siblings(f), i = list.indexOf(f), n = list.length, at = d => list[(i + d + n) % n], d = due(f), buying = is.buy(f) || needs(f).length > 0, i0 = CAT.get(f.id)?.i ?? 0, near = x => Math.abs((CAT.get(x.id)?.i ?? 0) - i0), kin = figures.filter(x => x !== f && keyOf(f) && keyOf(x) === keyOf(f)).sort((a, b) => unmarked(a) - unmarked(b) || near(a) - near(b)), twins = figures.filter(x => x !== f && alike(x, f));
    const main = is.ordered(f) ? btn('got', f, 'It arrived', 'solid') : is.buy(f) ? btn('order', f, 'I ordered it', 'solid') + btn('got', f, 'I got it') : needs(f).length ? btn('replaced', f, 'Replaced it', 'solid') : f.letgo ? btn('gone', f, 'It’s gone', 'solid') : have(f) ? '' : unmarked(f) ? btn('got', f, 'I have it', 'solid') + btn('want', f, 'I want it') + btn('lack', f, 'I don’t have it') : btn('want', f, 'Want to buy', 'solid');
    const scale = f.scale || (f.size ? `${f.size}cm` : ''), q = encodeURIComponent([f.name, f.from, f.line || 'figure'].filter(Boolean).join(' '));
    const html = `<div class="figure-top"><div class="figure-side">
        <div class="f-row">${BACK}</div>
        <div class="f-row"><div>${rise(codeOf(f), 'px f-code')}<p class="f-sub" data-m="type" data-split>${esc(I18N.t(status(f) + '.'))}</p>
          ${n > 1 ? `<nav class="pager" data-m="fade" aria-label="Figures in this list"><a href="#/figure/${at(-1).id}" data-step aria-label="Previous: ${esc(at(-1).name)}"><span class="back-flip">${ARROW}</span></a><span>${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</span><a href="#/figure/${at(1).id}" data-step aria-label="Next: ${esc(at(1).name)}">${ARROW}</a></nav>` : ''}</div>${bars(f.barcode || codeOf(f))}</div>
        <dl class="facts">${fact('Made by', [f.maker, f.line].filter(Boolean).join(', '))}${fact('Version', f.version)}${fact('Looking for', f.wantEdition)}${fact('Price', f.price && price(f))}${is.ordered(f) && amount(f.price) ? fact('To pay', rest(f) ? cash(rest(f), f.currency) : 'Nothing, it’s paid') : ''}${fact('Release', d?.text)}${fact('Shop', f.shop)}${fact('Kept in', f.place)}</dl>
        <div class="acts" data-m="fade">${main}${buying ? level(f) + links(f) : ''}${btn('edit', f, 'Edit')}</div>
        <div class="f-titles">${rise(I18N.t([KIND[f.kind], 'figure'].filter(Boolean).join(' ')), 'px')}${block(f.name, 'h1', fits(f.name, 43, 4.6))}${f.from ? block(f.from) : ''}</div>
      </div>${scale ? `<div class="tiles" data-m="tiles" role="img" aria-label="${f.scale ? 'Scale' : 'Height'} ${esc(scale)}">${[...scale].slice(0, 6).map(c => `<span aria-hidden="true">${esc(c)}</span>`).join('')}</div>` : ''}</div>
      <div class="figure-more">
        <section><h2>The figure</h2><div class="togs">${have(f) ? tog(f, 'original', 'It’s a copy, need the original') + tog(f, 'broken', 'Broken or missing parts') + tog(f, 'letgo', 'Let it go') : is.ordered(f) ? '' : tog(f, 'buy', 'Want to buy')}${is.buy(f) || needs(f).length || f.own === 'no' || unmarked(f) ? tog(f, 'top', 'Most wanted') : ''}</div>
          ${have(f) ? `<h2>Where it stands</h2>${opts(f, 'state', f.state, [['display', 'On display'], ['boxed', 'In its box'], ['sealed', 'Never opened']])}` : ''}
          ${is.ordered(f) ? `<div class="togs"><button class="tog" data-act="cancel" data-id="${f.id}" aria-pressed="false">Order cancelled</button></div>` : ''}</section>
        <section><h2>Notes</h2><p class="f-notes" dir="auto">${esc(f.notes) || 'No notes yet. Use Edit to write some.'}</p><h2>Look it up</h2><div class="acts"><a class="btn" href="https://myfigurecollection.net/?_tb=item&amp;keywords=${encodeURIComponent(f.name)}" target="_blank" rel="noopener noreferrer">MyFigureCollection ↗</a><a class="btn" href="https://www.google.com/search?tbm=isch&amp;q=${q}" target="_blank" rel="noopener noreferrer">Pictures ↗</a></div></section>
        ${twins.length ? `<section><h2>The same character</h2><ul class="kin">${twins.map(kinLink).join('')}</ul></section>` : ''}
        ${kin.length ? `<section class="kin-wide"><h2>From the same world</h2><ul class="kin">${kin.slice(0, 24).map(kinLink).join('')}</ul><div class="acts" style="margin-top:22px"><a class="btn" href="#/world/${encodeURIComponent(keyOf(f))}">See them together</a></div></section>` : ''}
      </div>`;
    return { kind: 'figure', mode: 'one', title: f.name, list, index: i, html, still: `<div class="no3d">${Pic.html(f)}</div>` };
  }
  const kinLink = f => `<li><a href="#/figure/${f.id}" data-look="${f.id}" data-kin>${Pic.html(f)}<bdi>${esc(f.name)}</bdi><small>${have(f) ? 'On my shelf' : is.ordered(f) ? 'Ordered' : is.buy(f) ? 'Want to buy' : unmarked(f) ? 'Not marked yet' : 'Not here'}</small></a></li>`;

  function worldPage(key, keep) {
    const w = worlds().find(x => x.key === key); if (!w) return null;
    const i = Math.min(keep ?? worldAt[key] ?? 0, w.list.length - 1), f = w.list[i], n = w.list.length;
    const html = `<div class="world-head">${BACK}<div><h1 class="ln" data-m="rise" data-split>${esc(w.name)}</h1><p data-m="type" data-split>${w.list.filter(have).length} of ${n} on my shelf</p></div></div>
      <div class="world-foot">${block(f.name, 'h2', fits(f.name, 80, 5))}${rise(make(f) || I18N.t(KIND[f.kind] || 'Figure'), 'px w-make')}<p class="w-status" data-m="fade">${esc(I18N.t(status(f)))}</p>
        <div class="world-nav" data-m="fade">${n > 1 ? `<button data-spin="-1" aria-label="Previous figure"><span class="back-flip">${ARROW}</span></button>` : ''}<a class="btn solid" data-open href="#/figure/${f.id}">Open</a>${n > 1 ? `<button data-spin="1" aria-label="Next figure">${ARROW}</button>` : ''}</div>
        ${n > 1 && n < 25 ? `<div class="pips" data-m="fade" aria-hidden="true">${w.list.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>` : ''}</div>`;
    return { kind: 'world', mode: 'ring', title: w.name, list: w.list, index: i, html, still: `<div class="no3d">${Pic.html(f)}</div>` };
  }
  const pages = Pages({
    home, lab: $('lab'), moved: spy,
    build: (kind, id, keep) => kind === 'figure' ? byId(id) && figurePage(byId(id)) : worldPage(id, keep),
    open: f => { trail = worlds().find(w => w.key === keyOf(f))?.list.map(x => x.id) || []; location.hash = `#/figure/${f.id}`; },
    front(key, i, page) {
      worldAt[key] = i; const f = worlds().find(w => w.key === key)?.list[i]; if (!f) return;
      const name = page.querySelector('.world-foot .tb'); pages.swap(name, f.name, () => { name.style.cssText = fits(f.name, 80, 5).slice(8, -1); });
      pages.swap(page.querySelector('.w-make'), make(f) || I18N.t(KIND[f.kind] || 'Figure')); page.querySelector('.w-status').textContent = I18N.t(status(f)); const flat = page.querySelector('.no3d'); if (flat) flat.innerHTML = Pic.html(f); page.querySelector('[data-open]').href = `#/figure/${f.id}`;
      page.querySelectorAll('.pips i').forEach((p, j) => p.classList.toggle('on', j === i));
    },
  });
  function look(f, rect, list) { trail = (list || []).map(x => x.id); pages.from(rect); $('answer').hidden = true; location.hash = `#/figure/${f.id}`; }
  // Links to a figure remember which list they came from, so previous and next stay in it.
  document.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = e.target.closest('a[data-look], a.box, [data-open]'), spin = e.target.closest('[data-spin]');
    if (spin) pages.stage()?.step(+spin.dataset.spin);
    if (!a) return;
    if (a.matches('.box')) { pages.from(a.getBoundingClientRect()); return; }
    if (a.matches('[data-open]')) { trail = worlds().find(w => w.key === pages.now().id)?.list.map(f => f.id) || []; return; }
    const f = byId(a.dataset.look); trail = a.closest('#slider') ? slider.items().map(x => x.id) : 'kin' in a.dataset ? worlds().find(w => w.key === keyOf(f))?.list.map(x => x.id) || [] : [];
    pages.from((a.closest('li')?.querySelector('.fig') || a).getBoundingClientRect()); $('answer').hidden = true;
  });
  document.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select, dialog, .hero')) return;
    if (e.key === '/') { e.preventDefault(); $('q').focus(); $('q').select(); return; }
    const now = pages.now(), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (now.kind === 'home') return;
    if (e.key === 'Escape') location.hash = '#home';
    else if (d && now.kind === 'world') pages.stage()?.step(d);
    else if (d) pages.page()?.querySelectorAll('[data-step]')[d < 0 ? 0 : 1]?.click();
    else if (e.key === 'Enter' && now.kind === 'world' && !e.target.closest('a, button')) pages.page()?.querySelector('[data-open]')?.click();
  });

  // ---------- Marking the catalogue: have it, want it, or neither ----------
  let sorting = [], stale = false, upto = 60;
  const MARKS = [['yes', 'Have it', have], ['buy', 'Want it', is.buy], ['no', 'No', f => f.own === 'no' && !f.buy]], AS_MARK = { yes: { own: 'yes', buy: false, top: false }, buy: { own: 'no', buy: true }, no: { own: 'no', buy: false, top: false } };
  const marks = f => `<span class="sort-acts">${MARKS.map(([v, text, on]) => `<button type="button" class="tog" data-act="mark" data-v="${v}" data-id="${f.id}" aria-pressed="${on(f)}" aria-label="${text}: ${esc(f.name)}">${text}</button>`).join('')}</span>`;
  function openSort() {
    sorting = figures.filter(unmarked).sort((a, b) => (CAT.get(a.id)?.i ?? 1e6) - (CAT.get(b.id)?.i ?? 1e6)).map(f => f.id);
    $('sortPick').innerHTML = [['', 'All of them', 'الكل'], ...Catalog.GROUPS, ['other', 'Others', 'أخرى']].map(([k, en, ar]) => [k, en, ar, sorting.filter(id => !k || groupOf(id) === k).length]).filter(x => x[3]).map(([k, en, ar, n]) => `<option value="${k}">${en} / ${ar} (${n.toLocaleString('en')})</option>`).join('');
    $('sortFind').value = ''; $('sortPick').value = ''; $('marker').showModal(); drawSort();
  }
  const groupOf = id => CAT.get(id)?.group || 'other';
  const shown = () => { const k = $('sortPick').value, q = Match.norm($('sortFind').value); return sorting.filter(id => byId(id) && (!k || groupOf(id) === k) && (!q || Match.norm(byId(id).name).includes(q) || Match.norm(Match.joined(CAT.get(id)?.ar || '')).includes(q))); };
  function drawSort() {
    const list = shown(); upto = 60;
    $('sortList').innerHTML = list.length ? '' : '<li class="sort-none">Nobody by that name is waiting to be marked.</li>'; $('sortList').parentElement.scrollTop = 0; addRows(list, 0); markRows();
  }
  // A thousand names are written sixty at a time, as you scroll.
  function addRows(list, from) {
    $('sortList').insertAdjacentHTML('beforeend', list.slice(from, upto).map(byId).map(f => { const c = CAT.get(f.id); return `<li data-id="${f.id}"><span class="sort-who"><span class="mini">${Pic.html(f)}</span><span><b dir="auto">${esc(f.name)}</b><span>${[esc(c?.ar || ''), c?.from === 'Pokémon' ? 'No. ' + String(c.number).padStart(4, '0') : esc(f.from)].filter(Boolean).join(' · ')}</span></span></span>${marks(f)}</li>`; }).join(''));
  }
  $('sortList').parentElement.addEventListener('scroll', e => { const el = e.currentTarget; if (el.scrollTop + el.clientHeight * 2 < el.scrollHeight) return; const list = shown(), from = upto; if (from >= list.length) return; upto += 60; addRows(list, from); }, { passive: true });
  function markRows() {
    $('sortList').querySelectorAll('li[data-id]').forEach(li => { const f = byId(li.dataset.id); li.hidden = !f; if (f) MARKS.forEach(([v, , on]) => li.querySelector(`[data-v=${v}]`).setAttribute('aria-pressed', on(f))); });
    const left = sorting.filter(id => byId(id) && unmarked(byId(id))).length, here = shown().filter(id => unmarked(byId(id))).length, some = here > 0 && !!($('sortPick').value || $('sortFind').value.trim());
    $('sortAll').hidden = $('sortNo').hidden = !some; $('sortAll').textContent = here === 1 ? 'I have it' : `I have all ${here}`; $('sortNo').textContent = here === 1 ? 'No to it' : `No to all ${here}`;
    $('sortLeft').textContent = left ? `${left.toLocaleString('en')} left to mark` : 'All marked';
  }
  // Pressing the same answer again takes it back.
  function mark(f, el) {
    const v = el.dataset.v, on = MARKS.find(m => m[0] === v)[2](f);
    return change(f, on ? { own: 'ask', buy: false, top: false, level: '', added: CAT.has(f.id) ? blank(f.id).added : f.added } : { ...AS_MARK[v], added: unmarked(f) ? Date.now() : f.added }, $('marker').open ? '' : `${f.name}: ${{ yes: 'on your shelf', buy: 'on your buy list', no: 'marked as not yours' }[v]}`);
  }
  const markAll = v => { const now = Date.now(), all = shown().map(byId).filter(unmarked); save(all.map((f, i) => ({ ...f, ...AS_MARK[v], added: now - i })), `${count(all.length)} marked as ${v === 'yes' ? 'yours' : 'not yours'}`); };
  $('sortPick').onchange = $('sortFind').oninput = drawSort; $('sortAll').onclick = () => markAll('yes'); $('sortNo').onclick = () => markAll('no');
  $('marker').addEventListener('close', () => { if (stale) { stale = false; render(); } });

  // ---------- Add and edit ----------
  const form = $('form'), F = form.elements;
  let editing = null, later = false, pic = { picture: '', tint: '' }, asked = 0, results = [];
  const AS = { own: { own: 'yes' }, buy: { own: 'no', buy: true }, top: { own: 'no', buy: true, top: true }, ordered: { own: 'ordered' } };
  const FIELDS = ['name', 'from', 'kind', 'maker', 'line', 'version', 'scale', 'size', 'release', 'barcode', 'place', 'shop', 'price', 'currency', 'paid', 'wantEdition', 'notes', 'own', 'level', 'state'], CHECKS = ['buy', 'top', 'original', 'broken', 'letgo'];
  const choices = (id, k) => { $(id).innerHTML = [...new Set(figures.map(f => f[k]).filter(Boolean))].sort().map(v => `<option value="${esc(v)}">`).join(''); };

  function openForm(f, isNew) {
    editing = isNew ? null : f;
    f = Store.clean({ currency: localStorage.getItem('figures-currency') || 'EGP', ...f, id: editing?.id });
    form.reset();
    FIELDS.forEach(k => { F[k].value = k === 'release' && f[k].length === 4 ? f[k] + '-01' : f[k]; });
    ['level', 'kind', 'state'].forEach(k => F[k].forEach(r => { r.checked = r.value === f[k]; }));      // RadioNodeList can't select an empty value
    CHECKS.forEach(k => { F[k].checked = f[k]; });
    $('linkRows').textContent = ''; f.links.forEach(linkRow); if (!f.links.length) linkRow();
    pic = { picture: f.picture, tint: f.tint }; later = false; asked++;      // drop answers still on their way for another figure
    $('edit-h').textContent = isNew ? 'Add a figure' : 'Edit figure'; $('del').hidden = isNew; $('found').innerHTML = '';
    $('moreFields').open = !isNew && ['version', 'barcode', 'wantEdition', 'place'].some(k => f[k]);
    for (const [id, k] of [['froms', 'from'], ['makers', 'maker'], ['lines', 'line'], ['shops', 'shop'], ['places', 'place']]) choices(id, k);
    sync(); $('edit').showModal(); if (isNew && !f.name) F.name.focus();
  }
  // One row per store: a name if you want one, and the link. There is always an empty row to paste into.
  function linkRow(l = {}) {
    $('linkRows').insertAdjacentHTML('beforeend', `<div class="link-row"><input class="l-name" dir="auto" autocomplete="off" placeholder="Store name" aria-label="Store name" value="${esc(l.name)}">
      <input class="l-url" type="url" dir="ltr" autocomplete="off" placeholder="https://…" aria-label="Link to the figure in that store" value="${esc(l.url)}"><button type="button" class="x" aria-label="Remove this link"></button></div>`);
  }
  const linkRows = () => [...$('linkRows').children].map(el => ({ el: el.querySelector('.l-url'), name: el.querySelector('.l-name').value, url: el.querySelector('.l-url').value }));
  $('linkAdd').onclick = () => { linkRow(); $('linkRows').lastElementChild.querySelector('.l-url').focus(); };
  $('linkRows').onclick = e => { const x = e.target.closest('.x'); if (!x) return; x.parentElement.remove(); if (!$('linkRows').children.length) linkRow(); $('linkAdd').focus(); };
  const draft = () => ({ links: linkRows().map(Store.link).filter(Boolean), ...Object.fromEntries(FIELDS.map(k => [k, F[k].value])), ...Object.fromEntries(CHECKS.map(k => [k, F[k].checked])), ...pic });
  let drawTimer;
  function sync() {
    const d = draft();
    form.querySelectorAll('[data-when]').forEach(el => { el.hidden = !el.dataset.when.split(' ').includes(d.own); });
    const wants = have(d) ? d.original || d.broken : d.own !== 'ordered' && (d.buy || d.top);
    $('topRow').hidden = d.own === 'ordered' || (have(d) && !wants); $('levelRow').hidden = !wants; $('linksRow').hidden = have(d) && !wants;
    $('noPic').hidden = !pic.picture;
    clearTimeout(drawTimer); drawTimer = setTimeout(() => { $('pic').innerHTML = Pic.html(editing ? draft() : settle(draft())); }, 120);
    const twins = d.name.trim() || d.barcode.trim() ? figures.filter(f => f.id !== editing?.id && !unmarked(f) && (alike(f, d) || (d.barcode.trim() && Match.same(f, d)))) : [], exact = twins.filter(f => Match.same(f, d));
    $('dupe').hidden = !twins.length; $('dupe').classList.toggle('own', exact.some(have));
    $('dupe').innerHTML = twins.slice(0, 3).map(f => `<p><b dir="auto">${esc(f.name)}</b>${make(f) ? ` (${esc(make(f))})` : ''}: ${esc(status(f))}</p>`).join('');
    $('save').textContent = editing ? 'Save changes' : exact.length ? 'Add it anyway' : 'Add figure';
  }
  form.addEventListener('input', e => { F.name.setCustomValidity(''); if (e.target.matches('.l-url')) e.target.setCustomValidity(''); sync(); });
  // "Want to buy" off means it can't be most wanted either.
  F.buy.addEventListener('change', () => { if (!F.buy.checked) F.top.checked = false; sync(); });
  F.top.addEventListener('change', () => { if (F.top.checked && F.own.value !== 'yes') F.buy.checked = true; sync(); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!F.name.value.trim()) { F.name.setCustomValidity('Write which character or figure it is first.'); F.name.reportValidity(); return; }
    const bad = $('linksRow').hidden ? null : linkRows().find(l => l.url.trim() && !Store.link(l));
    if (bad) { bad.el.setCustomValidity('That isn’t a web address. Copy it from the store’s page, like https://store.com/figure'); bad.el.reportValidity(); return; }
    localStorage.setItem('figures-currency', F.currency.value);
    const [made] = await save([editing ? { ...editing, ...draft() } : settle({ added: Date.now(), ...draft() })], editing ? 'Changes saved' : 'Figure added');
    if (later && !made.picture) owe([made.id]);
    $('edit').close(); $('q').value = ''; $('answer').hidden = true;
  });
  $('del').onclick = async () => { const f = editing; $('edit').close(); await save([], 'Figure deleted', [f]); };

  // Pictures: chosen, dropped or pasted.
  async function setPic(get, fail) {
    const turn = asked; let p;
    try { p = await get(); } catch { if (turn === asked) fail(); }
    if (turn !== asked) return;
    if (p) pic = p; sync();
  }
  const usePhoto = file => setPic(() => Lookup.shrink(file), () => toast('That picture couldn’t be opened. Try a JPG or PNG.'));
  $('photo').onchange = e => { const f = e.target.files[0]; if (f) usePhoto(f); e.target.value = ''; };
  $('noPic').onclick = () => { pic = { picture: '', tint: '' }; sync(); };
  $('edit').addEventListener('paste', e => { const f = [...e.clipboardData.files].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); usePhoto(f); } });
  for (const t of ['dragenter', 'dragover', 'dragleave', 'drop']) $('edit').addEventListener(t, e => { e.preventDefault(); $('drop').classList.toggle('over', t === 'dragenter' || t === 'dragover'); if (t === 'drop') { const f = [...e.dataTransfer.files].find(x => x.type.startsWith('image/')); if (f) usePhoto(f); else toast('That page only gave its address, not the picture. Copy the picture and paste it here instead.'); } });

  const inside = x => !!x.picture?.startsWith('assets/');      // a picture that came with the app
  // The character, from AniList and Wikipedia, and from the built-in list (js/known.js), which needs no internet.
  const thumb = x => x.picture ? `<img src="${esc(x.picture)}" alt="" loading="lazy" onerror="this.className='nopic';this.removeAttribute('src')">` : x.known ? `<span class="mini">${Pic.html(Store.clean({ ...x, id: 'known' }))}</span>` : '<span class="nopic"></span>';
  // Online answers add their picture to the suggestions already showing; new ones go underneath, so nothing moves under the pointer.
  const join = (shown, more) => [...shown.map(x => ({ ...x, picture: x.picture || more.find(y => y.picture && Match.character(x, y))?.picture || '' })), ...more.filter(y => !shown.some(x => Match.character(x, y)))];
  const about = x => esc([x.from || x.about, KIND[x.kind]].filter(Boolean).join(' · '));
  $('lookup').onclick = async () => {
    const d = draft(), turn = ++asked;
    if (!d.name.trim()) { $('found').innerHTML = '<p class="hint" style="padding:10px">Type the character’s name first.</p>'; return; }
    const known = Known.find(`${d.name} ${d.from}`.trim()).concat(d.from.trim() ? Known.find(d.name) : []).filter((x, i, all) => all.findIndex(y => y.known === x.known) === i).slice(0, 6); let html;
    const rows = list => { results = list; return list.map((x, i) => `<button type="button" data-n="${i}">${thumb(x)}<span><b dir="auto">${esc(x.name)}</b><span dir="auto">${about(x)}</span></span></button>`).join(''); };
    const put = html => { $('found').innerHTML = `<div class="found">${html}</div>`; };
    put(rows(known) + '<p class="hint" style="padding:10px">Looking for more…</p>');
    try {
      let list = await Lookup.find(`${d.name} ${d.from}`.trim()); if (!list.length && d.from.trim()) list = await Lookup.find(d.name);
      if (turn !== asked) return;
      html = rows(join(known, list)) || '<p class="hint" style="padding:10px">Nothing found. Fill it in yourself and add a picture.</p>';
    } catch { html = known.length ? rows(known) + '<p class="hint" style="padding:10px">You’re offline, so these come from the built-in list. The picture is fetched when you’re back online.</p>' : '<p class="hint" style="padding:10px">Couldn’t reach the catalogues, and the built-in list doesn’t have this one. Fill it in yourself.</p>'; }
    if (turn === asked) put(html);
  };
  $('found').onclick = async e => {
    const x = results[e.target.closest('[data-n]')?.dataset.n]; if (!x) return;
    if (!Lookup.arabic(F.name.value) || Lookup.arabic(x.name)) F.name.value = x.name;      // never swap an Arabic name for its Latin spelling
    F.from.value = F.from.value || x.from; if (x.kind && !F.kind.value) F.kind.value = x.kind;
    later = !x.picture; $('found').innerHTML = ''; sync();
    if (inside(x)) { pic = { picture: x.picture, tint: x.tint }; sync(); } else if (x.picture) await setPic(() => Lookup.picture(x.picture), () => toast('That picture couldn’t be downloaded. You can add one yourself.'));
  };

  // ---------- Missing pictures in the background, one a second, only when the match is certain ----------
  let working = false;
  // Pictures asked for without internet wait in this list until there is some.
  const OWED = 'figures-pictures-owed', owed = () => { try { return JSON.parse(localStorage.getItem(OWED)) || []; } catch { return []; } };
  const owe = ids => { localStorage.setItem(OWED, JSON.stringify([...new Set([...owed(), ...ids])].filter(byId))); pay(); };
  const paid = id => localStorage.setItem(OWED, JSON.stringify(owed().filter(x => x !== id)));
  // Arabic names are looked up by their English spelling.
  // A full name on the built-in list is sure enough by itself, since catalogues may call the series something else (Detective Conan, Case Closed).
  async function pictureOf(f) {
    const k = Known.look(f); let g = await Lookup.pictureFor(k ? { ...f, name: k.name, from: k.series } : f);
    if (!g && k?.name.includes(' ')) g = await Lookup.pictureFor({ ...f, name: k.name, from: '' });
    return g && { ...g, from: f.from || (k ? k.from : g.from), kind: f.kind || k?.kind || g.kind };
  }
  async function fetchPictures(ids) {
    working = true; let found = 0, failed = 0, left = ids.length;
    for (const id of ids) {
      $('pictures').textContent = `Finding pictures, ${left--} to go`;
      const f = byId(id); if (!f || f.picture) { paid(id); continue; }
      try { const got = await pictureOf(f); failed = 0; paid(id); if (got?.picture && byId(id) && !byId(id).picture) { await save([{ ...byId(id), ...got }]); if (added.includes(id)) drawAdded(); found++; } } catch { if (++failed === 3 || !navigator.onLine) { failed = 3; break; } }
      await new Promise(r => setTimeout(r, 1000));
    }
    working = false; $('pictures').textContent = 'Find missing pictures';
    return { found, failed: failed === 3 };
  }
  async function pay() { const ids = owed(); if (working || !ids.length || !navigator.onLine) return; const { failed } = await fetchPictures(ids); if (!failed && owed().some(id => !ids.includes(id))) pay(); }
  addEventListener('online', () => setTimeout(pay, 1500));
  async function findPictures() {
    if (working) return;
    const bare = figures.filter(f => !f.picture && !unmarked(f)).map(f => f.id); if (!bare.length) return toast('Every figure has a picture');
    if (!navigator.onLine) { owe(bare); return toast(`You’re offline. ${count(bare.length, 'picture')} will be looked for when you’re back online.`); }
    toast(`Looking for ${count(bare.length, 'picture')} of the characters. You can keep using the page.`);
    const { found, failed } = await fetchPictures(bare);
    toast(failed ? 'Couldn’t reach the catalogues. Try again when you’re online.' : found ? `${count(found, 'picture')} found` : 'No sure matches found. You can add your own pictures.');
  }

  // ---------- Quick add: type, Enter, next ----------
  const Q = $('quickForm').elements;
  let picks = [], sel = -1, added = [], webTimer, webTurn = 0, sure = '';
  const say = (html, own) => { $('qMsg').innerHTML = html; $('qMsg').hidden = !html; $('qMsg').classList.toggle('own', !!own); };
  const levelRow = () => { $('qLevelRow').hidden = Q.as.value !== 'buy' && Q.as.value !== 'top'; };
  $('quickForm').addEventListener('change', levelRow);
  function openQuick(as) {
    if (as) Q.as.value = as;
    added = []; picks = []; sel = -1; sure = ''; $('qName').value = ''; say(''); drawPicks(); drawAdded(); levelRow(); $('quick').showModal(); $('qName').focus();
  }
  function drawPicks() {
    $('qList').innerHTML = picks.map((p, i) => { const mine = figures.find(f => !unmarked(f) && alike(f, p)); return `<li role="option" id="qo${i}" data-n="${i}" aria-selected="${i === sel}">${thumb(p)}<span><b dir="auto">${esc(p.name)}</b><span dir="auto">${about(p)}</span></span>${mine ? `<em>${have(mine) ? 'You have one' : 'Already listed'}</em>` : ''}</li>`; }).join('');
    $('qName').setAttribute('aria-expanded', picks.length > 0);
    if (sel >= 0) $('qName').setAttribute('aria-activedescendant', 'qo' + sel); else $('qName').removeAttribute('aria-activedescendant');
    $('qo' + sel)?.scrollIntoView({ block: 'nearest' });
  }
  function drawAdded() {
    $('qAdded').innerHTML = added.length ? `<h3>${count(added.length)} added</h3><ul class="added">${added.map(byId).filter(Boolean).map(f => `<li><span class="mini">${Pic.html(f)}</span><span><b dir="auto">${esc(f.name)}</b><span dir="auto">${esc([f.from, make(f)].filter(Boolean).join(' · '))}</span></span><button type="button" class="link" data-undo="${f.id}" aria-label="Remove ${esc(f.name)}">Remove</button></li>`).join('')}</ul>` : '';
   
  }
  $('qName').oninput = () => {
    const text = $('qName').value.trim(), turn = ++webTurn; sel = -1; sure = ''; say(''); clearTimeout(webTimer);
    const p = Match.parseLine(text), q = `${p.name} ${p.from}`.trim(); picks = text.length < 2 ? [] : Known.find(q, 6); drawPicks();
    if (text.length < 3) return;
    webTimer = setTimeout(async () => {
      let list; try { list = await Lookup.find(q); } catch { return; }      // offline: the built-in list is already showing
      if (turn === webTurn) { picks = join(picks, list).slice(0, 10); drawPicks(); }
    }, 450);
  };
  $('qName').onkeydown = e => {
    if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || !picks.length) return;
    e.preventDefault(); sel = e.key === 'ArrowDown' ? Math.min(picks.length - 1, sel + 1) : Math.max(-1, sel - 1); drawPicks();
  };
  const asNow = () => ({ ...AS[Q.as.value], level: $('qLevelRow').hidden ? '' : Q.level.value, currency: localStorage.getItem('figures-currency') || 'EGP' });
  async function quickAdd(p, anyway) {
    const line = Match.parseLine($('qName').value).line, k = p.known ? p : Known.look(p), f = { name: p.name, from: p.from || k?.from || '', kind: p.kind || k?.kind || figures.find(x => keyOf(x) && keyOf(x) === Match.norm(p.from))?.kind || '', line: p.line || line, ...(inside(p) ? { picture: p.picture, tint: p.tint } : {}) }, old = figures.find(x => !unmarked(x) && twin(x, f));
    if (old && !anyway) { say(`<b dir="auto">${esc(old.name)}</b>${make(old) ? ` (${esc(make(old))})` : ''}: ${esc(status(old))}. Press Enter again to add it anyway.`, have(old)); return false; }
    const [made] = await save([settle({ ...f, ...asNow(), added: Date.now() })]);
    added.unshift(made.id); say(''); drawAdded();
    if (made.picture) return true;
    if (p.picture) Lookup.picture(p.picture).then(async got => { if (byId(made.id)) { await save([{ ...byId(made.id), ...got }]); drawAdded(); } }, () => owe([made.id]));
    else if (k || !navigator.onLine) owe([made.id]);
    return true;
  }
  async function quickTry(p) { const key = p.name + '|' + p.from; if (await quickAdd(p, sure === key)) { $('qName').value = ''; picks = []; sel = -1; sure = ''; drawPicks(); } else sure = key; $('qName').focus(); }
  $('quickForm').onsubmit = e => { e.preventDefault(); if (!$('qName').value.trim()) return; webTurn++; clearTimeout(webTimer); quickTry(sel >= 0 ? picks[sel] : Match.parseLine($('qName').value)); };
  $('qList').onclick = e => { const p = picks[e.target.closest('[data-n]')?.dataset.n]; if (p) { webTurn++; quickTry(p); } };
  $('qAdded').onclick = async e => { const id = e.target.dataset.undo; if (!id) return; added = added.filter(x => x !== id); if (byId(id)) await (CAT.has(id) ? save([blank(id)]) : save([], '', [byId(id)])); drawAdded(); drawPicks(); $('qName').focus(); };
  $('qFull').onclick = () => { const f = { ...Match.parseLine($('qName').value), ...asNow() }; $('quick').close(); openForm(f, true); };

  // ---------- Add a list ----------
  const bulk = $('bulkForm').elements;
  function bulkParse() {
    const add = [], skip = [];
    for (const line of bulk.list.value.split('\n')) { const f = Match.parseLine(line); if (!f.name) continue; const k = f.from ? null : Known.look(f); if (k) f.from = k.from; (figures.some(x => !unmarked(x) && twin(x, f)) || add.some(x => twin(x, f)) ? skip : add).push(f); }
    return { add, skip };
  }
  $('bulkForm').oninput = () => {
    const { add, skip } = bulkParse(); $('bulkGo').disabled = !add.length; $('bulkGo').textContent = add.length ? `Add ${count(add.length)}` : 'Add figures';
    $('bulkNote').innerHTML = skip.length ? `<div class="dupe own"><p>Already saved here or repeated in the list, so skipped:</p><ul>${skip.map(f => `<li dir="auto">${esc(f.name)}</li>`).join('')}</ul></div>` : '';
  };
  $('bulkForm').onsubmit = async e => { e.preventDefault(); const now = Date.now(), { add } = bulkParse(); if (!add.length) return; $('bulk').close(); await save(add.map((f, i) => settle({ ...f, kind: figures.find(x => keyOf(x) && keyOf(x) === Match.norm(f.from))?.kind || '', ...AS[bulk.as.value], added: now - i })), `${count(add.length)} added`); };

  // ---------- Backup ----------
  function backup() {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'my-figures', version: 1, saved: new Date().toISOString(), figures: figures.filter(f => !unmarked(f) || !CAT.has(f.id)) }, null, 1)], { type: 'application/json' }));
    a.download = `mogassamaty-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); localStorage.setItem('figures-backup', Date.now()); render();
  }
  $('restoreFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; const text = await f.text(); e.target.value = ''; openFile(text); };
  async function openFile(text) {
    let data; try { data = JSON.parse(text); } catch { /* answered just below */ }
    if (data?.app !== 'my-figures' || !Array.isArray(data.figures)) { toast('That isn’t a Mogassamaty backup file.'); return; }
    // Merge: the newer version of each figure wins, and nothing here is removed.
    const incoming = data.figures.filter(x => x && x.name).map(Store.clean).filter(x => { const mine = byId(x.id); return !mine || x.updated > mine.updated; });
    if (incoming.length) await Store.put(incoming); await load(); toast(incoming.length ? `${count(incoming.length)} restored` : 'Everything in that backup is already here');
  }

  // ---------- Shopping list: what's still owed on orders, then shop by shop ----------
  function drawShopping() {
    const buy = figures.filter(f => is.buy(f) || needs(f).length), owed = figures.filter(f => is.ordered(f) && rest(f)), shops = new Map();
    buy.forEach(f => { if (!shops.has(f.shop)) shops.set(f.shop, []); shops.get(f.shop).push(f); });
    const row = (f, n, tick, small) => `<li>${tick}<span class="mini">${Pic.html(f)}</span><span class="sl-t"><b dir="auto"><button class="plain" data-act="edit" data-id="${f.id}">${esc(f.name)}</button></b><span dir="auto">${esc([f.from, make(f), levelName(f), needs(f).length && `replaces yours: need ${needs(f).join(' and ')}`].filter(Boolean).join(' · '))}</span></span>${n ? `<span class="sl-p">${cash(n, f.currency)}${small ? `<small>${small}</small>` : ''}</span>` : ''}</li>`;
    const group = (title, list, of, body) => `<section class="sl"><h3><bdi>${title}</bdi><span class="hint">${[count(list.length), total(list, of)].filter(Boolean).join(' · ')}</span></h3><ul>${list.map(body).join('')}</ul></section>`;
    const tick = f => `<button class="tick" data-act="${have(f) ? 'replaced' : 'got'}" data-id="${f.id}" aria-label="Bought: ${esc(f.name)}"></button>`;
    $('shoppingList').innerHTML = (owed.length ? group('Still to pay on orders', owed, rest, f => row(f, rest(f), '', due(f)?.text)) : '') + [...shops].sort(([a], [b]) => (!a) - (!b) || a.localeCompare(b)).map(([s, list]) => group(esc(s) || 'No shop set yet', list.sort(wanting), undefined, f => row(f, amount(f.price), tick(f)))).join('') || '<p>Nothing to buy. Figures you want, and ones that need replacing, show up here.</p>';
    const bare = buy.filter(f => !amount(f.price)).length, sums = {}; for (const [l, of] of [[buy, f => amount(f.price)], [owed, rest]]) l.forEach(f => { sums[f.currency] = (sums[f.currency] || 0) + of(f); });
    const t = Object.entries(sums).filter(x => x[1]).map(([c, n]) => cash(n, c)).join(' + '); $('shoppingSum').textContent = t ? `${t}${bare ? `, ${bare} without a price` : ''}` : ''; $('print').hidden = !buy.length && !owed.length;
  }
  $('print').onclick = () => print();

  // ---------- Clicks ----------
  const ACT = {
    add: (f, el) => { const q = $('q').value.trim(); $('answer').hidden = true; openForm({ ...AS[el.dataset.as], ...('q' in el.dataset ? Match.code(q) ? { barcode: q } : Match.parseLine(q) : {}) }, true); },
    quick: (f, el) => openQuick(el.dataset.as), edit: f => openForm(f), pictures: findPictures, backup, restore: () => $('restoreFile').click(),
    shopping: () => { drawShopping(); $('shopping').showModal(); },
    bulk: () => { $('bulkForm').reset(); $('bulkForm').oninput(); $('bulk').showModal(); },
    order: f => change(f, { own: 'ordered', top: false }, 'Ordered. It’s on its way.'),
    got: f => change(f, { own: 'yes', buy: false, top: false, level: '', version: f.version || f.wantEdition, wantEdition: '', state: f.state || 'display', paid: '', added: unmarked(f) ? Date.now() : f.added }, `${f.name} is on your shelf`),
    cancel: f => change(f, { own: 'no', buy: true, paid: '' }, 'Back on the buy list'),
    replaced: f => change(f, { original: false, broken: false, top: false, level: '', wantEdition: '' }, 'Marked as replaced'),
    gone: f => change(f, { own: 'gone', letgo: false, top: false, buy: false }, 'Marked as gone. Search will still remember it.'), keep: f => change(f, { letgo: false }, 'Keeping it'),
    want: f => change(f, { own: unmarked(f) ? 'no' : f.own, buy: true, added: unmarked(f) ? Date.now() : f.added }, 'On your buy list'), lack: f => change(f, { own: 'no' }, 'Marked as not yours. Search will still remember it.'),
    sort: openSort, mark, reports: () => Reports.open(), results: () => { $('answer').hidden = true; Results.open($('q').value.trim()); },
    tog: (f, el) => change(f, { [el.dataset.k]: !f[el.dataset.k], ...(el.dataset.k === 'buy' && f.buy ? { top: false } : {}) }), state: (f, el) => change(f, { state: f.state === el.dataset.v ? '' : el.dataset.v }),
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el) return; const f = el.dataset.id && byId(el.dataset.id); if (el.dataset.id && !f) return; if (el.closest('#menu')) $('menu').hidePopover(); ACT[el.dataset.act](f, el); });
  document.addEventListener('change', e => { if (e.target.matches('[data-level]')) change(byId(e.target.dataset.id), { level: e.target.value }); });

  // ---------- Start ----------
  // Once in each browser: the dummy figures of the first version go, and everyone in the catalogue comes in as "not marked yet".
  async function stock() {
    if (+localStorage.getItem('figures-catalog') >= Catalog.VERSION) return;
    const touched = f => !f.sample || f.updated - f.added > 12e4, dummy = figures.filter(f => !touched(f)), gone = new Set(removedOnes()), mine = figures.filter(touched), taken = new Set(mine.map(f => catOf(f)?.id).filter(Boolean));
    // A dummy figure you changed is yours and stays. Yours get their picture from the catalogue if they have none.
    const keep = mine.filter(f => f.sample || (!f.picture && catOf(f)?.picture)).map(f => ({ ...f, sample: false, ...(!f.picture && catOf(f) ? { picture: catOf(f).picture, tint: catOf(f).tint } : {}) }));
    // Catalogue figures that got a real figure's photo: the untouched ones come again as listed now; yours swap the drawing for the photo.
    const DRAWN = /^assets\/figures\/(pokemon|marvel)\//, fresh = figures.filter(f => CAT.has(f.id) && CAT.get(f.id).picture !== f.picture && (unmarked(f) && f.updated <= 1 || DRAWN.test(f.picture || '')))
      .map(f => unmarked(f) && f.updated <= 1 ? blank(f.id) : { ...f, picture: CAT.get(f.id).picture, tint: CAT.get(f.id).tint, line: f.line || CAT.get(f.id).line || '', maker: f.maker || CAT.get(f.id).maker || '', links: f.links.length ? f.links : CAT.get(f.id).links || [] });
    await Store.put([...keep, ...fresh, ...Catalog.list.filter(x => !byId(x.id) && !taken.has(x.id) && !gone.has(x.id)).map(x => blank(x.id))]);
    if (dummy.length) await Store.remove(dummy.map(f => f.id));
    localStorage.setItem('figures-catalog', Catalog.VERSION); localStorage.removeItem('figures-samples'); await load();
  }
  Store.onChange(load); navigator.storage?.persist?.();
  window.App = { judge, status, make, rowLink, marks, KIND, LISTS, toast, openForm, openFile, act: what => ACT[what](null, document.body), figures: () => figures, have, is, needs, unmarked, catOf, LEVELS, amount, cash, rest };      // for js/pwa.js and js/reports.js
  (async () => {
    await load();
    await stock();
    pages.go(); spy(); dispatchEvent(new Event('drawn')); pay();
  })().catch(e => { console.error(e); $('top').classList.add('is-empty'); $('heroEmpty').hidden = false; $('heroEmpty').innerHTML = '<p>This browser isn’t letting the page store anything, so figures can’t be saved. Leave private browsing, or open it in another browser.</p>'; });
})();
