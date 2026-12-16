// Characters and their pictures from two open catalogues, no keys needed.
// AniList: anime, manga and many game characters. Wikipedia: movies, series, comics and games.
// They show the character, not the product: a photo of the figure itself is added by hand (choose, drop or paste).
(function () {
  const arabic = s => /\p{Script=Arabic}/u.test(s || '');
  async function json(url, body) {
    const r = await fetch(url, { signal: AbortSignal.timeout(9000), ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }
  const ASK = 'query($q:String){Page(perPage:8){characters(search:$q,sort:SEARCH_MATCH){name{full native} image{large} media(perPage:1,sort:POPULARITY_DESC){nodes{type title{english romaji}}}}}}';
  async function anilist(q) {
    const d = await json('https://graphql.anilist.co', { query: ASK, variables: { q } });
    return (d.data?.Page?.characters || []).filter(c => c.name?.full).map(c => {
      const m = c.media?.nodes?.[0];
      return { name: c.name.full, from: m?.title?.english || m?.title?.romaji || '', kind: 'anime', picture: /default\./.test(c.image?.large || '') ? '' : c.image?.large || '' };
    });
  }
  const KINDS = [['game', /video game|game character/i], ['comic', /comic|marvel|dc\b|superhero/i], ['series', /television|tv series|sitcom/i], ['movie', /film|movie|star wars|franchise/i], ['anime', /anime|manga/i]];
  async function wikipedia(q) {
    const lang = arabic(q) ? 'ar' : 'en';
    const p = new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: q, gsrlimit: 8, prop: 'pageimages|description', piprop: 'thumbnail', pithumbsize: 600, pilicense: 'any', format: 'json', origin: '*' });
    const d = await json(`https://${lang}.wikipedia.org/w/api.php?${p}`);
    return Object.values(d.query?.pages || {}).sort((a, b) => a.index - b.index).map(x => {
      const about = x.description || '', where = about.match(/(?:character|protagonist|antagonist|villain|hero)\b.*?\b(?:from|in|of)\s+(?:the\s+)?(.+?)(?:\s+(?:franchise|series|films?|universe|comics|media franchise|video games?))*$/i);
      return { name: x.title.replace(/\s*\([^)]*\)$/, ''), from: where ? where[1] : '', kind: (KINDS.find(k => k[1].test(about)) || [''])[0], about, picture: x.thumbnail?.source || '', person: /character|fictional|شخصية|superhero|monster|robot/i.test(about) };
    });
  }
  async function find(q) {
    const got = await Promise.allSettled([anilist(q), wikipedia(q)]);
    if (got.every(r => r.status === 'rejected')) throw got[0].reason;
    const name = q.split(/\s+[-–—]\s+/)[0], [a, w] = got.map(r => r.value || []), fit = x => Match.score({ name: x.name, from: x.from }, q) + Match.score({ name: x.name, from: x.from }, name) / 2;
    return [...a.map(x => ({ ...x, fit: fit(x) })), ...w.map(x => ({ ...x, fit: fit(x) + (x.person ? .35 : -.6) }))]
      .filter(x => x.fit > 0).sort((x, y) => y.fit - x.fit).filter((x, i, all) => all.findIndex(y => Match.norm(y.name) === Match.norm(x.name) && Match.norm(y.from) === Match.norm(x.from)) === i).slice(0, 12);
  }

  // Shrink any picture to a WebP and note its average colour. Cut-outs keep their transparency.
  async function shrink(blob) {
    const img = await createImageBitmap(blob);
    if (img.width < 10) throw new Error('empty image');
    const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const one = document.createElement('canvas'); one.width = one.height = 12; const g = one.getContext('2d'); g.drawImage(c, 0, 0, 12, 12);
    const d = g.getImageData(0, 0, 12, 12).data, sum = [0, 0, 0]; let n = 0;
    // Strong colours count most, so a figure on a white background still gives its own colour.
    for (let i = 0; i < d.length; i += 4) { const m = Math.max(d[i], d[i + 1], d[i + 2]), s = (m - Math.min(d[i], d[i + 1], d[i + 2])) / (m || 1), w = (.04 + s * s) * d[i + 3] / 255; n += w; for (let j = 0; j < 3; j++) sum[j] += d[i + j] * w; }
    return { picture: c.toDataURL('image/webp', .84), tint: n ? '#' + sum.map(v => Math.round(v / n).toString(16).padStart(2, '0')).join('') : '' };
  }
  async function picture(url) { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return shrink(await r.blob()); }

  // Only a sure match gets a picture by itself: this name, and this series when one is written down.
  async function pictureFor(f) {
    const all = await find(f.from ? `${f.name} - ${f.from}`.replace(' - ', ' ') : f.name), more = all.length ? [] : await find(f.name);
    const d = [...all, ...more].find(x => x.picture && Match.character(f, x) && (f.from ? x.from : true));
    return d ? { ...await picture(d.picture).catch(e => { if (e instanceof TypeError) throw e; return null; }), from: f.from || d.from, kind: f.kind || d.kind } : null;
  }
  window.Lookup = { find, picture, shrink, pictureFor, arabic };
})();
