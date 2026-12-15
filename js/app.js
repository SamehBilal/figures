(function () {
  const $ = id => document.getElementById(id), esc = Pic.esc;
  let figures = [], listNow = 'buy', trail = [];
  const worldAt = {};                                       // which figure was in front in each world
  const byId = id => figures.find(f => f.id === id);

  // ---------- What each figure is ----------
  const have = f => f.own === 'yes', needs = f => [f.original && 'the original', f.broken && 'a whole one'].filter(Boolean);
  const is = { wanted: f => f.top, buy: f => !have(f) && f.buy, ordered: f => f.own === 'ordered', shelf: have, fix: f => needs(f).length > 0, go: f => f.letgo };
  const LISTS = [['buy', 'Want to buy', 'أريد شراءها'], ['ordered', 'Ordered', 'في الطريق'], ['shelf', 'On my shelf', 'على الرف'], ['fix', 'To replace', 'تحتاج بديلًا'], ['go', 'Letting go', 'سأستغني عنها']];
  const KINDS = [['anime', 'Anime'], ['movie', 'Movies'], ['series', 'Series'], ['game', 'Games'], ['comic', 'Comics'], ['', 'Other']];
  const KIND = { anime: 'Anime', movie: 'Movie', series: 'Series', game: 'Game', comic: 'Comics', '': '' };
  // How much a figure is wanted, most urgent first. Not set comes before "maybe".
  const LEVELS = [['now', 'Now now', 'حالًا'], ['must', 'Must have', 'لازم'], ['soon', 'Soon', 'قريبًا'], ['', 'Not set', ''], ['maybe', 'Maybe', 'ربما']];
  const levelName = f => f.level ? LEVELS.find(l => l[0] === f.level)[1] : '', rank = f => LEVELS.findIndex(l => l[0] === f.level);
  const STATE = { display: 'on display', boxed: 'back in its box', sealed: 'never opened', '': '' };
  const count = (n, one = 'figure', many = one + 's') => `${n} ${n === 1 ? one : many}`;
  const newest = (a, b) => b.added - a.added, wanting = (a, b) => rank(a) - rank(b) || b.top - a.top || newest(a, b);
  const make = f => [f.line || f.maker, f.version, f.scale].filter(Boolean).join(' · ');
  const status = f => [
    have(f) ? 'You have it' + (needs(f).length ? `, but need ${needs(f).join(' and ')}` : '') : is.ordered(f) ? 'It’s ordered' : f.own === 'gone' ? 'You had it and let it go' : 'You don’t have it',
    is.buy(f) && (f.top ? 'on your most wanted' : 'on your buy list'), (is.buy(f) || needs(f).length) && levelName(f).toLowerCase(), have(f) && STATE[f.state], f.letgo && 'letting it go',
  ].filter(Boolean).join(' · ');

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
    render();
    if (message) toast(message, async () => {
      const made = fresh.filter(f => !before.some(o => o.id === f.id)).map(f => f.id);
      if (before.length) await Store.put(before);
      if (made.length) await Store.remove(made);
      await load();
    });
    return fresh;
  }
  const change = (f, patch, message) => save([{ ...f, ...patch }], message);
  async function load() { figures = (await Store.all()).map(Store.clean); render(); }

  let toastTimer;
  const topLayer = () => [...document.querySelectorAll('dialog[open]')].pop() || document.body;      // a modal blocks clicks outside itself
  function toast(text, undo) {
    const t = $('toast');
    if (t.matches(':popover-open')) t.hidePopover();
    topLayer().append(t); t.textContent = text;
    if (undo) { const u = document.createElement('button'); u.textContent = 'Undo'; u.onclick = () => { t.hidePopover(); undo(); }; t.append(u); }
    t.showPopover();
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.matches(':popover-open') && t.hidePopover(), 7000);
  }
  document.querySelectorAll('dialog').forEach(d => {
    d.addEventListener('close', () => { const t = $('toast'); if (!d.contains(t)) return; const open = t.matches(':popover-open'); topLayer().append(t); if (open) t.showPopover(); });
    d.addEventListener('click', e => { if (e.target.closest('[data-close]') || (e.target === d && d.id === 'menu')) d.close(); });
  });

  // ---------- Home ----------
  const SAY = { now: 'Now. Not next month, now.', must: 'The shelf isn’t finished without it.', soon: 'Soon, if the price is right.', maybe: 'Maybe. Ask me again tomorrow.', '': 'I keep coming back to this one.' };
  const says = f => { const note = f.notes.split(/(?<=[.!?؟])\s|\n/)[0]; return `“${note && note.length < 80 ? note : SAY[f.level]}”`; };
  const wheel = Wheel($('top'), { says, onOpen: (f, rect, list) => look(f, rect, list) });
  let wheelKey = '';
  function drawHero() {
    let list = figures.filter(is.wanted).sort((a, b) => a.added < b.added ? 1 : -1);
    const wanted = list.length;
    if (!wanted) list = [...figures].sort((a, b) => have(a) - have(b) || newest(a, b)).slice(0, 12);      // nothing starred yet: show what there is
    $('h-hero').innerHTML = wanted || !figures.length ? 'Most<br>wanted' : 'My<br>figures';
    $('heroSub').textContent = wanted ? `“${total(list) ? `${total(list)} between us.` : 'One day, all of them.'}”` : figures.length ? '“Mark a figure as most wanted and it rides here.”' : '';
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
  const slider = Slider($('slider'), { card, empty: () => { const [t, act, label] = NONE[listNow]; return `<p>${t}</p>${act ? `<div class="acts"><button class="btn solid" ${act}>${label}</button></div>` : ''}`; } });
  const ORDER = { buy: wanting, ordered: (a, b) => (a.release || '9').localeCompare(b.release || '9') || newest(a, b), shelf: newest, fix: wanting, go: newest };
  const inList = k => figures.filter(is[k]).sort(ORDER[k]);
  function drawLists(way) {
    $('listTabs').innerHTML = LISTS.map(([k, l]) => `<button data-list="${k}" aria-pressed="${k === listNow}">${l}<sup>${figures.filter(is[k]).length}</sup></button>`).join('');
    const list = inList(listNow), sum = listNow === 'ordered' ? total(list, rest) && `${total(list, rest)} still to pay` : listNow === 'buy' || listNow === 'fix' ? total(list) && `${total(list)} for the lot` : '';
    $('listNote').innerHTML = `<span lang="ar" class="ar">${LISTS.find(l => l[0] === listNow)[2]}</span>${sum ? ` · ${sum}` : ''}`;
    const groups = KINDS.map(([key, name]) => ({ key: key || 'other', name, items: list.filter(f => f.kind === key) })).filter(g => g.items.length);
    slider.set([{ key: 'all', name: 'All', items: list }, ...(groups.length > 1 ? groups : [])].map(g => ({ ...g, label: `${g.name}<sup>${g.items.length}</sup>` })), way);
  }
  $('listTabs').onclick = e => {
    const k = e.target.closest('[data-list]')?.dataset.list; if (!k || k === listNow) return;
    const i = x => LISTS.findIndex(l => l[0] === x), way = i(k) > i(listNow) ? 1 : -1;
    listNow = k; drawLists(way); $('listTabs').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  };

  // Worlds: one column for each anime, movie or game, with its best figure.
  const keyOf = f => Match.norm(f.from);
  function worlds() {
    const all = new Map();
    for (const f of figures) { const k = keyOf(f); if (!k) continue; if (!all.has(k)) all.set(k, { key: k, name: f.from, list: [] }); all.get(k).list.push(f); }
    all.forEach(w => w.list.sort((a, b) => b.top - a.top || have(b) - have(a) || newest(a, b)));
    return [...all.values()].sort((a, b) => b.list.length - a.list.length || newest(a.list[0], b.list[0]));
  }
  function drawWorlds() {
    const list = worlds(), rows = []; for (let i = 0; i < list.length; i += 5) rows.push(list.slice(i, i + 5));
    if (rows.length > 1 && rows.at(-1).length === 1) rows.at(-1).unshift(rows.at(-2).pop());      // no column left on its own
    $('worldCols').innerHTML = rows.map(r => `<div class="cols" style="--cols:repeat(${r.length},1fr)">${r.map(w => {
      const f = w.list[0], mine = w.list.filter(have).length;
      return `<a class="box${f.picture ? ' own' : ''}" href="#/world/${encodeURIComponent(w.key)}" style="--tone:${Pic.tone(f)}">${Pic.img(f)}<span class="cap"><bdi>${esc(w.name)}</bdi><small>${mine ? `${mine} of ${w.list.length} on my shelf` : count(w.list.length, 'figure')+ ' wanted'}</small></span></a>`;
    }).join('')}</div>`).join('') || '<p class="empty-note">Write where a figure comes from, and its anime, movie or game gets a place here.</p>';
  }
  // The column under the pointer widens to three times the others.
  const widen = e => { const b = e.target.closest?.('.box'), c = b?.parentElement; if (c) c.style.gridTemplateColumns = [...c.children].map(x => x === b ? '3fr' : '1fr').join(' '); };
  const narrow = e => { const c = e.target.closest?.('.cols'); if (c && !c.contains(e.relatedTarget)) c.style.gridTemplateColumns = ''; };
  $('worldCols').addEventListener('pointerover', widen); $('worldCols').addEventListener('focusin', widen); $('worldCols').addEventListener('pointerout', narrow); $('worldCols').addEventListener('focusout', narrow);

  function drawMenu() {
    $('menuLists').innerHTML = [['wanted', 'Most wanted', 'الأهم'], ...LISTS].map(([k, l, ar]) => { const list = k === 'wanted' ? figures.filter(is.wanted).sort(newest) : inList(k); return `<li><a href="#${k === 'wanted' ? 'top' : 'lists'}" data-go="${k}"><span class="n">${String(list.length).padStart(2, '0')}</span><span class="mini">${list[0] ? Pic.html(list[0]) : ''}</span><span><b>${l}</b><em lang="ar" class="ar">${ar}</em></span></a></li>`; }).join('')
      + `<li><a href="#worlds" data-go="worlds"><span class="n">${String(worlds().length).padStart(2, '0')}</span><span class="mini">${worlds()[0] ? Pic.html(worlds()[0].list[0]) : ''}</span><span><b>Worlds I love</b><em lang="ar" class="ar">عوالم أحبها</em></span></a></li>`;
    Sculpt.fill($('menuLists')); $('clearSamples').hidden = !figures.some(f => f.sample); $('addSamples').hidden = figures.length > 0;
  }
  $('menuLists').onclick = e => {
    const a = e.target.closest('[data-go]'); if (!a) return;
    const k = a.dataset.go; $('menu').close();
    if (LISTS.some(l => l[0] === k) && k !== listNow) { listNow = k; drawLists(); }
  };

  function render() {
    const f = document.activeElement?.closest?.('#home [data-act][data-id], #home [data-level]'), sel = f && (f.dataset.act ? `[data-act="${f.dataset.act}"]` : '[data-level]') + `[data-id="${f.dataset.id}"]`;
    drawHero(); drawLists(); drawWorlds(); Sculpt.fill($('home'));
    if (sel) $('home').querySelector(sel)?.focus({ preventScroll: true });
    const mine = figures.filter(have).length; $('footCount').textContent = figures.length ? `${count(mine)} on the shelf, ${figures.filter(is.ordered).length} on the way, ${figures.filter(is.buy).length} to go.` : '';
    const at = localStorage.getItem('figures-backup'); $('backupNote').textContent = at ? `Last backup: ${new Date(+at).toLocaleDateString('en-GB')}` : 'Your figures are stored in this browser only. Save a backup file now and then, from the menu.';
    if (!$('answer').hidden) answer();
    if ($('menu').open) drawMenu();
    if ($('shopping').open) drawShopping();
    pages.refresh();
  }

  // ---------- "Do I already have it?" ----------
  function answer() {
    const q = $('q').value.trim(), box = $('answer');
    if (!q) { box.hidden = true; return; }
    const hits = Match.search(figures, q), near = hits.length && hits[0].score < Match.NEAR, strong = hits.map(h => h.figure), own = strong.filter(have), way = strong.filter(is.ordered), buy = strong.filter(is.buy);
    const [kind, head] = !hits.length ? ['none', 'You don’t have it'] : near ? ['', 'No exact match. Is it one of these?'] : own.length ? ['own', hits.length === 1 ? (needs(own[0]).length ? `You have it, but need ${needs(own[0]).join(' and ')}` : 'You already have it') : `You have ${own.length} of these ${hits.length}`]
      : way.length ? ['own', 'It’s ordered already'] : buy.length ? ['want', buy.length === 1 ? 'Not yet. It’s on your buy list' : `Not yet. ${buy.length} are on your buy list`] : ['want', 'You had it and let it go'];
    box.innerHTML = `<p class="verdict ${kind}">${head}</p><ul>${strong.slice(0, 30).map(f => `<li>${rowLink(f)}</li>`).join('')}</ul>
      <div class="acts"><button class="btn" data-act="add" data-as="buy" data-q>Add to buy list</button><button class="btn" data-act="add" data-as="own" data-q>Add as one I have</button></div>`;
    box.hidden = false; Sculpt.fill(box);
  }
  $('q').oninput = $('q').onfocus = answer;
  $('find').addEventListener('keydown', e => { if (e.key === 'Escape') { $('q').focus(); $('answer').hidden = true; } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#find, dialog, #toast')) $('answer').hidden = true; });

  // ---------- Figure and world pages ----------
  const ARROW = '<svg viewBox="0 0 11 13" aria-hidden="true"><path d="M0 0l11 6.5L0 13z"/></svg>', BACK = `<a class="lab-link" href="#home" data-m="fade"><i class="back-flip">${ARROW}</i>All figures</a>`;
  const block = (text, tag = 'p', fit = '') => `<${tag} class="tb" data-m="block"${fit}><i></i><span data-split>${esc(text)}</span></${tag}>`;
  const rise = (text, cls, tag = 'p') => text ? `<${tag} class="ln ${cls}" data-m="rise" data-split>${esc(text)}</${tag}>` : '';
  const fits = (text, room, top) => ` style="--fs:${Math.min(top, room / Math.max(...text.split(/\s+/).map(w => w.length)) / .8).toFixed(2)}vw"`;
  // "Monkey D. Luffy" -> LUFFY.002, its place in the collection.
  const codeOf = f => { const n = [...figures].sort((a, b) => a.added - b.added).indexOf(f) + 1, w = f.name.normalize('NFKD').replace(/[^A-Za-z0-9 -]/g, '').trim().split(/[\s-]+/).filter(Boolean); return `${(w.findLast(x => x.length > 3) || w[0] || 'FIG').slice(0, 10).toUpperCase()}.${String(n).padStart(3, '0')}`; };
  const bars = s => `<div class="code-bars" data-m="code" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<i style="height:${2 + s.charCodeAt(i % s.length) * (i + 3) % 4 * 1.2}px"></i>`).join('')}</div>`;
  const fact = (k, v) => v ? `<div><dt>${k}</dt><dd dir="auto">${esc(v)}</dd><i data-m="line"></i></div>` : '';
  const tog = (f, k, text) => `<button class="tog" data-act="tog" data-k="${k}" data-id="${f.id}" aria-pressed="${f[k]}">${text}</button>`;
  const opts = (f, act, now, list) => `<div class="togs row">${list.map(([v, l]) => `<button class="tog" data-act="${act}" data-v="${v}" data-id="${f.id}" aria-pressed="${now === v}">${l}</button>`).join('')}</div>`;

  function siblings(f) {
    const ids = trail.map(byId).filter(Boolean); if (ids.includes(f)) return ids;
    const k = LISTS.map(l => l[0]).find(x => is[x](f)); return k ? inList(k) : [f];
  }
  function figurePage(f) {
    const list = siblings(f), i = list.indexOf(f), n = list.length, at = d => list[(i + d + n) % n], d = due(f), buying = is.buy(f) || needs(f).length > 0, kin = figures.filter(x => x !== f && keyOf(f) && keyOf(x) === keyOf(f)), twins = figures.filter(x => x !== f && Match.character(x, f));
    const main = is.ordered(f) ? btn('got', f, 'It arrived', 'solid') : is.buy(f) ? btn('order', f, 'I ordered it', 'solid') + btn('got', f, 'I got it') : needs(f).length ? btn('replaced', f, 'Replaced it', 'solid') : f.letgo ? btn('gone', f, 'It’s gone', 'solid') : have(f) ? '' : btn('want', f, 'Want to buy', 'solid');
    const scale = f.scale || (f.size ? `${f.size}cm` : ''), q = encodeURIComponent([f.name, f.from, f.line || 'figure'].filter(Boolean).join(' '));
    const html = `<div class="figure-top"><div class="figure-side">
        <div class="f-row">${BACK}</div>
        <div class="f-row"><div>${rise(codeOf(f), 'px f-code')}<p class="f-sub" data-m="type" data-split>${esc(status(f))}.</p>
          ${n > 1 ? `<nav class="pager" data-m="fade" aria-label="Figures in this list"><a href="#/figure/${at(-1).id}" data-step aria-label="Previous: ${esc(at(-1).name)}"><span class="back-flip">${ARROW}</span></a><span>${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</span><a href="#/figure/${at(1).id}" data-step aria-label="Next: ${esc(at(1).name)}">${ARROW}</a></nav>` : ''}</div>${bars(f.barcode || codeOf(f))}</div>
        <dl class="facts">${fact('Made by', [f.maker, f.line].filter(Boolean).join(', '))}${fact('Version', f.version)}${fact('Looking for', f.wantEdition)}${fact('Price', f.price && price(f))}${is.ordered(f) && amount(f.price) ? fact('To pay', rest(f) ? cash(rest(f), f.currency) : 'Nothing, it’s paid') : ''}${fact('Release', d?.text)}${fact('Shop', f.shop)}${fact('Kept in', f.place)}</dl>
        <div class="acts" data-m="fade">${main}${buying ? level(f) + links(f) : ''}${btn('edit', f, 'Edit')}</div>
        <div class="f-titles">${rise([KIND[f.kind], 'figure'].filter(Boolean).join(' '), 'px')}${block(f.name, 'h1', fits(f.name, 43, 4.6))}${f.from ? block(f.from) : ''}</div>
      </div>${scale ? `<div class="tiles" data-m="tiles" role="img" aria-label="${f.scale ? 'Scale' : 'Height'} ${esc(scale)}">${[...scale].slice(0, 6).map(c => `<span aria-hidden="true">${esc(c)}</span>`).join('')}</div>` : ''}</div>
      <div class="figure-more">
        <section><h2>The figure</h2><div class="togs">${have(f) ? tog(f, 'original', 'It’s a copy, need the original') + tog(f, 'broken', 'Broken or missing parts') + tog(f, 'letgo', 'Let it go') : is.ordered(f) ? '' : tog(f, 'buy', 'Want to buy')}${is.buy(f) || needs(f).length || f.own === 'no' ? tog(f, 'top', 'Most wanted') : ''}</div>
          ${have(f) ? `<h2>Where it stands</h2>${opts(f, 'state', f.state, [['display', 'On display'], ['boxed', 'In its box'], ['sealed', 'Never opened']])}` : ''}
          ${is.ordered(f) ? `<div class="togs"><button class="tog" data-act="cancel" data-id="${f.id}" aria-pressed="false">Order cancelled</button></div>` : ''}</section>
        <section><h2>Notes</h2><p class="f-notes" dir="auto">${esc(f.notes) || 'No notes yet. Use Edit to write some.'}</p><h2>Look it up</h2><div class="acts"><a class="btn" href="https://myfigurecollection.net/?_tb=item&amp;keywords=${encodeURIComponent(f.name)}" target="_blank" rel="noopener noreferrer">MyFigureCollection ↗</a><a class="btn" href="https://www.google.com/search?tbm=isch&amp;q=${q}" target="_blank" rel="noopener noreferrer">Pictures ↗</a></div></section>
        ${twins.length ? `<section><h2>The same character</h2><ul class="kin">${twins.map(kinLink).join('')}</ul></section>` : ''}
        ${kin.length ? `<section class="kin-wide"><h2>From the same world</h2><ul class="kin">${kin.slice(0, 24).map(kinLink).join('')}</ul><div class="acts" style="margin-top:22px"><a class="btn" href="#/world/${encodeURIComponent(keyOf(f))}">See them together</a></div></section>` : ''}
      </div>`;
    return { kind: 'figure', mode: 'one', title: f.name, list, index: i, html, still: `<div class="no3d">${Pic.html(f)}</div>` };
  }
  const kinLink = f => `<li><a href="#/figure/${f.id}" data-look="${f.id}" data-kin>${Pic.html(f)}<bdi>${esc(f.name)}</bdi><small>${have(f) ? 'On my shelf' : is.ordered(f) ? 'Ordered' : is.buy(f) ? 'Want to buy' : 'Not here'}</small></a></li>`;

  function worldPage(key, keep) {
    const w = worlds().find(x => x.key === key); if (!w) return null;
    const i = Math.min(keep ?? worldAt[key] ?? 0, w.list.length - 1), f = w.list[i], n = w.list.length;
    const html = `<div class="world-head">${BACK}<div><h1 class="ln" data-m="rise" data-split>${esc(w.name)}</h1><p data-m="type" data-split>${w.list.filter(have).length} of ${n} on my shelf</p></div></div>
      <div class="world-foot">${block(f.name, 'h2', fits(f.name, 80, 5))}${rise(make(f) || KIND[f.kind] || 'Figure', 'px w-make')}<p class="w-status" data-m="fade">${esc(status(f))}</p>
        <div class="world-nav" data-m="fade">${n > 1 ? `<button data-spin="-1" aria-label="Previous figure"><span class="back-flip">${ARROW}</span></button>` : ''}<a class="btn solid" data-open href="#/figure/${f.id}">Open</a>${n > 1 ? `<button data-spin="1" aria-label="Next figure">${ARROW}</button>` : ''}</div>
        ${n > 1 && n < 25 ? `<div class="pips" data-m="fade" aria-hidden="true">${w.list.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>` : ''}</div>`;
    return { kind: 'world', mode: 'ring', title: w.name, list: w.list, index: i, html, still: `<div class="no3d">${Pic.html(f)}</div>` };
  }
  const pages = Pages({
    home: $('home'), lab: $('lab'),
    build: (kind, id, keep) => kind === 'figure' ? byId(id) && figurePage(byId(id)) : worldPage(id, keep),
    open: f => { trail = worlds().find(w => w.key === keyOf(f))?.list.map(x => x.id) || []; location.hash = `#/figure/${f.id}`; },
    front(key, i, page) {
      worldAt[key] = i; const f = worlds().find(w => w.key === key)?.list[i]; if (!f) return;
      const name = page.querySelector('.world-foot .tb'); pages.swap(name, f.name, () => { name.style.cssText = fits(f.name, 80, 5).slice(8, -1); });
      pages.swap(page.querySelector('.w-make'), make(f) || KIND[f.kind] || 'Figure'); page.querySelector('.w-status').textContent = status(f); page.querySelector('[data-open]').href = `#/figure/${f.id}`;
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
  addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > 40), { passive: true });

  // ---------- Add and edit ----------
  const form = $('form'), F = form.elements;
  let editing = null, pic = { picture: '', tint: '' }, asked = 0, painted = false, results = [];
  const AS = { own: { own: 'yes' }, buy: { own: 'no', buy: true }, top: { own: 'no', buy: true, top: true }, ordered: { own: 'ordered' } };
  const FIELDS = ['name', 'from', 'kind', 'maker', 'line', 'version', 'scale', 'size', 'release', 'barcode', 'place', 'shop', 'price', 'currency', 'paid', 'wantEdition', 'notes', 'own', 'level', 'state', 'pose'], CHECKS = ['buy', 'top', 'original', 'broken', 'letgo'];
  F.pose.innerHTML = '<option value="">Pick for me</option>' + Sculpt.POSES.map(([k, l]) => `<option value="${k}">${l}</option>`).join('');
  const choices = (id, k) => { $(id).innerHTML = [...new Set(figures.map(f => f[k]).filter(Boolean))].sort().map(v => `<option value="${esc(v)}">`).join(''); };

  function openForm(f, isNew) {
    editing = isNew ? null : f;
    f = Store.clean({ currency: localStorage.getItem('figures-currency') || 'EGP', ...f, id: editing?.id });
    form.reset();
    FIELDS.forEach(k => { F[k].value = k === 'release' && f[k].length === 4 ? f[k] + '-01' : f[k]; });
    ['level', 'kind', 'state'].forEach(k => F[k].forEach(r => { r.checked = r.value === f[k]; }));      // RadioNodeList can't select an empty value
    CHECKS.forEach(k => { F[k].checked = f[k]; });
    painted = f.paint.length === 3; colours(f);
    $('linkRows').textContent = ''; f.links.forEach(linkRow); if (!f.links.length) linkRow();
    pic = { picture: f.picture, tint: f.tint }; asked++;      // drop answers still on their way for another figure
    $('edit-h').textContent = isNew ? 'Add a figure' : 'Edit figure'; $('del').hidden = isNew; $('found').innerHTML = '';
    $('moreFields').open = !isNew && ['version', 'barcode', 'wantEdition', 'place'].some(k => f[k]); $('standIn').open = false;
    for (const [id, k] of [['froms', 'from'], ['makers', 'maker'], ['lines', 'line'], ['shops', 'shop'], ['places', 'place']]) choices(id, k);
    sync(); $('edit').showModal(); if (isNew && !f.name) F.name.focus();
  }
  const colours = f => Sculpt.paint(f).forEach((c, i) => { F['c' + i].value = c; });
  // One row per store: a name if you want one, and the link. There is always an empty row to paste into.
  function linkRow(l = {}) {
    $('linkRows').insertAdjacentHTML('beforeend', `<div class="link-row"><input class="l-name" dir="auto" autocomplete="off" placeholder="Store name" aria-label="Store name" value="${esc(l.name)}">
      <input class="l-url" type="url" dir="ltr" autocomplete="off" placeholder="https://…" aria-label="Link to the figure in that store" value="${esc(l.url)}"><button type="button" class="x" aria-label="Remove this link"></button></div>`);
  }
  const linkRows = () => [...$('linkRows').children].map(el => ({ el: el.querySelector('.l-url'), name: el.querySelector('.l-name').value, url: el.querySelector('.l-url').value }));
  $('linkAdd').onclick = () => { linkRow(); $('linkRows').lastElementChild.querySelector('.l-url').focus(); };
  $('linkRows').onclick = e => { const x = e.target.closest('.x'); if (!x) return; x.parentElement.remove(); if (!$('linkRows').children.length) linkRow(); $('linkAdd').focus(); };
  const draft = () => ({ links: linkRows().map(Store.link).filter(Boolean), ...Object.fromEntries(FIELDS.map(k => [k, F[k].value])), ...Object.fromEntries(CHECKS.map(k => [k, F[k].checked])), paint: painted ? [0, 1, 2].map(i => F['c' + i].value) : [], ...pic });
  let drawTimer;
  function sync() {
    const d = draft();
    form.querySelectorAll('[data-when]').forEach(el => { el.hidden = !el.dataset.when.split(' ').includes(d.own); });
    const wants = have(d) ? d.original || d.broken : d.own !== 'ordered' && (d.buy || d.top);
    $('topRow').hidden = d.own === 'ordered' || (have(d) && !wants); $('levelRow').hidden = !wants; $('linksRow').hidden = have(d) && !wants;
    $('noPic').hidden = !pic.picture; $('standIn').hidden = !!pic.picture;
    if (!painted) colours(d);
    clearTimeout(drawTimer); drawTimer = setTimeout(() => { $('pic').innerHTML = Pic.html(draft()); Sculpt.fill($('pic')); }, 120);
    const twin = d.name.trim() || d.barcode.trim() ? figures.filter(f => f.id !== editing?.id && (Match.same(f, d) || Match.character(f, d))) : [], exact = twin.filter(f => Match.same(f, d));
    $('dupe').hidden = !twin.length; $('dupe').classList.toggle('own', exact.some(have));
    $('dupe').innerHTML = twin.slice(0, 3).map(f => `<p><b dir="auto">${esc(f.name)}</b>${make(f) ? ` (${esc(make(f))})` : ''}: ${esc(status(f))}</p>`).join('');
    $('save').textContent = editing ? 'Save changes' : exact.length ? 'Add it anyway' : 'Add figure';
  }
  form.addEventListener('input', e => { F.name.setCustomValidity(''); if (e.target.matches('.l-url')) e.target.setCustomValidity(''); if (e.target.type === 'color') painted = true; if (e.target === F.pose) painted = false; sync(); });
  // "Want to buy" off means it can't be most wanted either.
  F.buy.addEventListener('change', () => { if (!F.buy.checked) F.top.checked = false; sync(); });
  F.top.addEventListener('change', () => { if (F.top.checked && F.own.value !== 'yes') F.buy.checked = true; sync(); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!F.name.value.trim()) { F.name.setCustomValidity('Write which character or figure it is first.'); F.name.reportValidity(); return; }
    const bad = $('linksRow').hidden ? null : linkRows().find(l => l.url.trim() && !Store.link(l));
    if (bad) { bad.el.setCustomValidity('That isn’t a web address. Copy it from the store’s page, like https://store.com/figure'); bad.el.reportValidity(); return; }
    localStorage.setItem('figures-currency', F.currency.value);
    await save([{ ...(editing || { added: Date.now() }), ...draft() }], editing ? 'Changes saved' : 'Figure added');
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

  // The character, from AniList and Wikipedia.
  const thumb = x => x.picture ? `<img src="${esc(x.picture)}" alt="" loading="lazy" onerror="this.className='nopic';this.removeAttribute('src')">` : '<span class="nopic"></span>';
  const about = x => esc([x.from || x.about, KIND[x.kind]].filter(Boolean).join(' · '));
  $('lookup').onclick = async () => {
    const d = draft(), turn = ++asked;
    if (!d.name.trim()) { $('found').innerHTML = '<p class="hint" style="padding:10px">Type the character’s name first.</p>'; return; }
    $('found').innerHTML = '<p class="hint" style="padding:10px">Looking…</p>'; let html;
    try {
      let list = await Lookup.find(`${d.name} ${d.from}`.trim()); if (!list.length && d.from.trim()) list = await Lookup.find(d.name);
      if (turn !== asked) return;
      results = list; html = list.length ? list.map((x, i) => `<button type="button" data-n="${i}">${thumb(x)}<span><b dir="auto">${esc(x.name)}</b><span dir="auto">${about(x)}</span></span></button>`).join('') : '<p class="hint" style="padding:10px">Nothing found. Fill it in yourself and add a picture.</p>';
    } catch { html = '<p class="hint" style="padding:10px">Couldn’t reach the catalogues. Check your connection and try again.</p>'; }
    if (turn === asked) $('found').innerHTML = `<div class="found">${html}</div>`;
  };
  $('found').onclick = async e => {
    const x = results[e.target.closest('[data-n]')?.dataset.n]; if (!x) return;
    if (!Lookup.arabic(F.name.value) || Lookup.arabic(x.name)) F.name.value = x.name;      // never swap an Arabic name for its Latin spelling
    F.from.value = F.from.value || x.from; if (x.kind && !F.kind.value) F.kind.value = x.kind;
    $('found').innerHTML = ''; sync();
    if (x.picture) await setPic(() => Lookup.picture(x.picture), () => toast('That picture couldn’t be downloaded. You can add one yourself.'));
  };

  // ---------- Missing pictures in the background, one a second, only when the match is certain ----------
  let working = false;
  async function findPictures() {
    if (working) return;
    const bare = figures.filter(f => !f.picture).map(f => f.id); if (!bare.length) return toast('Every figure has a picture');
    working = true; let found = 0, failed = 0, left = bare.length; toast(`Looking for ${count(left, 'picture')} of the characters. You can keep using the page.`);
    for (const id of bare) {
      $('pictures').textContent = `Finding pictures, ${left--} to go`;
      const f = byId(id); if (!f || f.picture) continue;
      try { const got = await Lookup.pictureFor(f); failed = 0; if (got?.picture && byId(id) && !byId(id).picture) { await save([{ ...byId(id), ...got }]); found++; } } catch { if (++failed === 3) break; }
      await new Promise(r => setTimeout(r, 1000));
    }
    working = false; $('pictures').textContent = 'Find missing pictures';
    toast(failed === 3 ? 'Couldn’t reach the catalogues. Try again when you’re online.' : found ? `${count(found, 'picture')} found` : 'No sure matches found. You can add your own pictures.');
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
    $('qList').innerHTML = picks.map((p, i) => { const mine = figures.find(f => Match.character(f, p)); return `<li role="option" id="qo${i}" data-n="${i}" aria-selected="${i === sel}">${thumb(p)}<span><b dir="auto">${esc(p.name)}</b><span dir="auto">${about(p)}</span></span>${mine ? `<em>${have(mine) ? 'You have one' : 'Already listed'}</em>` : ''}</li>`; }).join('');
    $('qName').setAttribute('aria-expanded', picks.length > 0);
    if (sel >= 0) $('qName').setAttribute('aria-activedescendant', 'qo' + sel); else $('qName').removeAttribute('aria-activedescendant');
    $('qo' + sel)?.scrollIntoView({ block: 'nearest' });
  }
  function drawAdded() {
    $('qAdded').innerHTML = added.length ? `<h3>${count(added.length)} added</h3><ul class="added">${added.map(byId).filter(Boolean).map(f => `<li><span class="mini">${Pic.html(f)}</span><span><b dir="auto">${esc(f.name)}</b><span dir="auto">${esc([f.from, make(f)].filter(Boolean).join(' · '))}</span></span><button type="button" class="link" data-undo="${f.id}" aria-label="Remove ${esc(f.name)}">Remove</button></li>`).join('')}</ul>` : '';
    Sculpt.fill($('qAdded'));
  }
  $('qName').oninput = () => {
    const text = $('qName').value.trim(), turn = ++webTurn; sel = -1; sure = ''; say(''); clearTimeout(webTimer);
    if (text.length < 3) { picks = []; drawPicks(); return; }
    webTimer = setTimeout(async () => {
      const p = Match.parseLine(text); let list;
      try { list = await Lookup.find(`${p.name} ${p.from}`.trim()); } catch { return; }      // offline: typing still works
      if (turn === webTurn) { picks = list.slice(0, 8); drawPicks(); }
    }, 450);
  };
  $('qName').onkeydown = e => {
    if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || !picks.length) return;
    e.preventDefault(); sel = e.key === 'ArrowDown' ? Math.min(picks.length - 1, sel + 1) : Math.max(-1, sel - 1); drawPicks();
  };
  const asNow = () => ({ ...AS[Q.as.value], level: $('qLevelRow').hidden ? '' : Q.level.value, currency: localStorage.getItem('figures-currency') || 'EGP' });
  async function quickAdd(p, anyway) {
    const line = Match.parseLine($('qName').value).line, f = { name: p.name, from: p.from || '', kind: p.kind || figures.find(x => keyOf(x) && keyOf(x) === Match.norm(p.from))?.kind || '', line: p.line || line }, twin = figures.find(x => Match.same(x, f));
    if (twin && !anyway) { say(`<b dir="auto">${esc(twin.name)}</b>${make(twin) ? ` (${esc(make(twin))})` : ''}: ${esc(status(twin))}. Press Enter again to add it anyway.`, have(twin)); return false; }
    const [made] = await save([{ ...f, ...asNow(), added: Date.now() }]);
    added.unshift(made.id); say(''); drawAdded();
    if (p.picture) Lookup.picture(p.picture).then(async got => { if (byId(made.id)) { await save([{ ...byId(made.id), ...got }]); drawAdded(); } }, () => {});
    return true;
  }
  async function quickTry(p) { const key = p.name + '|' + p.from; if (await quickAdd(p, sure === key)) { $('qName').value = ''; picks = []; sel = -1; sure = ''; drawPicks(); } else sure = key; $('qName').focus(); }
  $('quickForm').onsubmit = e => { e.preventDefault(); if (!$('qName').value.trim()) return; webTurn++; clearTimeout(webTimer); quickTry(sel >= 0 ? picks[sel] : Match.parseLine($('qName').value)); };
  $('qList').onclick = e => { const p = picks[e.target.closest('[data-n]')?.dataset.n]; if (p) { webTurn++; quickTry(p); } };
  $('qAdded').onclick = async e => { const id = e.target.dataset.undo; if (!id) return; added = added.filter(x => x !== id); if (byId(id)) await save([], '', [byId(id)]); drawAdded(); drawPicks(); $('qName').focus(); };
  $('qFull').onclick = () => { const f = { ...Match.parseLine($('qName').value), ...asNow() }; $('quick').close(); openForm(f, true); };

  // ---------- Add a list ----------
  const bulk = $('bulkForm').elements;
  function bulkParse() {
    const add = [], skip = [];
    for (const line of bulk.list.value.split('\n')) { const f = Match.parseLine(line); if (f.name) (figures.concat(add).some(x => Match.same(x, f)) ? skip : add).push(f); }
    return { add, skip };
  }
  $('bulkForm').oninput = () => {
    const { add, skip } = bulkParse(); $('bulkGo').disabled = !add.length; $('bulkGo').textContent = add.length ? `Add ${count(add.length)}` : 'Add figures';
    $('bulkNote').innerHTML = skip.length ? `<div class="dupe own"><p>Already saved here or repeated in the list, so skipped:</p><ul>${skip.map(f => `<li dir="auto">${esc(f.name)}</li>`).join('')}</ul></div>` : '';
  };
  $('bulkForm').onsubmit = async e => { e.preventDefault(); const now = Date.now(), { add } = bulkParse(); if (!add.length) return; $('bulk').close(); await save(add.map((f, i) => ({ ...f, kind: figures.find(x => keyOf(x) && keyOf(x) === Match.norm(f.from))?.kind || '', ...AS[bulk.as.value], added: now - i })), `${count(add.length)} added`); };

  // ---------- Backup ----------
  function backup() {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'my-figures', version: 1, saved: new Date().toISOString(), figures }, null, 1)], { type: 'application/json' }));
    a.download = `mogassamaty-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); localStorage.setItem('figures-backup', Date.now()); render();
  }
  $('restoreFile').onchange = async e => {
    const f = e.target.files[0]; if (!f) return; let data;
    try { data = JSON.parse(await f.text()); } catch { /* answered just below */ } e.target.value = '';
    if (data?.app !== 'my-figures' || !Array.isArray(data.figures)) { toast('That isn’t a Mogassamaty backup file.'); return; }
    // Merge: the newer version of each figure wins, and nothing here is removed.
    const incoming = data.figures.filter(x => x && x.name).map(Store.clean).filter(x => { const mine = byId(x.id); return !mine || x.updated > mine.updated; });
    if (incoming.length) await Store.put(incoming); await load(); toast(incoming.length ? `${count(incoming.length)} restored` : 'Everything in that backup is already here');
  };

  // ---------- Shopping list: what's still owed on orders, then shop by shop ----------
  function drawShopping() {
    const buy = figures.filter(f => is.buy(f) || needs(f).length), owed = figures.filter(f => is.ordered(f) && rest(f)), shops = new Map();
    buy.forEach(f => { if (!shops.has(f.shop)) shops.set(f.shop, []); shops.get(f.shop).push(f); });
    const row = (f, n, tick, small) => `<li>${tick}<span class="mini">${Pic.html(f)}</span><span class="sl-t"><b dir="auto"><button class="plain" data-act="edit" data-id="${f.id}">${esc(f.name)}</button></b><span dir="auto">${esc([f.from, make(f), levelName(f), needs(f).length && `replaces yours: need ${needs(f).join(' and ')}`].filter(Boolean).join(' · '))}</span></span>${n ? `<span class="sl-p">${cash(n, f.currency)}${small ? `<small>${small}</small>` : ''}</span>` : ''}</li>`;
    const group = (title, list, of, body) => `<section class="sl"><h3><bdi>${title}</bdi><span class="hint">${[count(list.length), total(list, of)].filter(Boolean).join(' · ')}</span></h3><ul>${list.map(body).join('')}</ul></section>`;
    const tick = f => `<button class="tick" data-act="${have(f) ? 'replaced' : 'got'}" data-id="${f.id}" aria-label="Bought: ${esc(f.name)}"></button>`;
    $('shoppingList').innerHTML = (owed.length ? group('Still to pay on orders', owed, rest, f => row(f, rest(f), '', due(f)?.text)) : '') + [...shops].sort(([a], [b]) => (!a) - (!b) || a.localeCompare(b)).map(([s, list]) => group(esc(s) || 'No shop set yet', list.sort(wanting), undefined, f => row(f, amount(f.price), tick(f)))).join('') || '<p>Nothing to buy. Figures you want, and ones that need replacing, show up here.</p>';
    const bare = buy.filter(f => !amount(f.price)).length, sums = {}; for (const [l, of] of [[buy, f => amount(f.price)], [owed, rest]]) l.forEach(f => { sums[f.currency] = (sums[f.currency] || 0) + of(f); });
    const t = Object.entries(sums).filter(x => x[1]).map(([c, n]) => cash(n, c)).join(' + '); $('shoppingSum').textContent = t ? `${t}${bare ? `, ${bare} without a price` : ''}` : ''; $('print').hidden = !buy.length && !owed.length; Sculpt.fill($('shoppingList'));
  }
  $('print').onclick = () => print();

  // ---------- Clicks ----------
  const ACT = {
    add: (f, el) => { const q = $('q').value.trim(); $('answer').hidden = true; openForm({ ...AS[el.dataset.as], ...('q' in el.dataset ? Match.code(q) ? { barcode: q } : Match.parseLine(q) : {}) }, true); },
    quick: (f, el) => openQuick(el.dataset.as), edit: f => openForm(f), pictures: findPictures, backup, restore: () => $('restoreFile').click(),
    menu: () => { drawMenu(); $('menu').showModal(); }, shopping: () => { drawShopping(); $('shopping').showModal(); },
    bulk: () => { $('bulkForm').reset(); $('bulkForm').oninput(); $('bulk').showModal(); },
    order: f => change(f, { own: 'ordered', top: false }, 'Ordered. It’s on its way.'),
    got: f => change(f, { own: 'yes', buy: false, top: false, level: '', version: f.version || f.wantEdition, wantEdition: '', state: f.state || 'display', paid: '' }, `${f.name} is on your shelf`),
    cancel: f => change(f, { own: 'no', buy: true, paid: '' }, 'Back on the buy list'),
    replaced: f => change(f, { original: false, broken: false, top: false, level: '', wantEdition: '' }, 'Marked as replaced'),
    gone: f => change(f, { own: 'gone', letgo: false, top: false, buy: false }, 'Marked as gone. Search will still remember it.'), keep: f => change(f, { letgo: false }, 'Keeping it'),
    want: f => change(f, { buy: true }, 'On your buy list'),
    tog: (f, el) => change(f, { [el.dataset.k]: !f[el.dataset.k], ...(el.dataset.k === 'buy' && f.buy ? { top: false } : {}) }), state: (f, el) => change(f, { state: f.state === el.dataset.v ? '' : el.dataset.v }),
    samples: () => { $('menu').close(); return addSamples(); }, 'clear-samples': () => { $('menu').close(); return save([], 'Sample figures removed', figures.filter(f => f.sample)); },
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el) return; const f = el.dataset.id && byId(el.dataset.id); if (el.dataset.id && !f) return; if (el.closest('#menu') && !['pictures', 'backup'].includes(el.dataset.act)) $('menu').close(); ACT[el.dataset.act](f, el); });
  document.addEventListener('change', e => { if (e.target.matches('[data-level]')) change(byId(e.target.dataset.id), { level: e.target.value }); });

  // ---------- Start ----------
  const addSamples = () => Store.put(SAMPLES.map((f, i) => Store.clean({ ...f, id: 'sample-' + i, sample: true, added: Date.now() - i * 1000 }))).then(load);      // fixed ids: two tabs can't add them twice
  Store.onChange(load); navigator.storage?.persist?.();
  // Offline copy, for the published site. Off on localhost so edits show at once; ?sw turns it on there.
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.search === '?sw')) navigator.serviceWorker.register('sw.js').catch(() => {});
  (async () => {
    await load();
    // Dummy figures fill an empty collection once. Removed ones stay removed.
    if (!figures.length && !localStorage.getItem('figures-samples')) { await addSamples(); localStorage.setItem('figures-samples', '1'); }
    pages.go();
  })().catch(e => { console.error(e); $('top').classList.add('is-empty'); $('heroEmpty').hidden = false; $('heroEmpty').innerHTML = '<p>This browser isn’t letting the page store anything, so figures can’t be saved. Leave private browsing, or open it in another browser.</p>'; });
})();
