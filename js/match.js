// Name matching: forgiving search, and "is this the same figure?" for spotting duplicates.
// Works for English and Arabic. No DOM here, so tests/match.test.js can run it in node.
(function (root) {
  const STOP = new Set(['the', 'a', 'an', 'of', 'and', 'in', 'to']);

  function norm(s) {
    return String(s || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
      .replace(/ـ/g, '').replace(/[ٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      .replace(/['’`]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  // Thousands of names are compared at every key press, so their words are kept.
  const kept = new Map();
  function tokens(s) {
    if (!kept.has(s)) { if (kept.size > 20000) kept.clear(); kept.set(s, cutUp(s)); }
    return kept.get(s);
  }
  function cutUp(s) {
    const all = norm(s).split(' ').filter(Boolean).map(t => (t.length > 4 && t.startsWith('ال') ? t.slice(2) : t));
    const words = all.filter(t => !STOP.has(t));
    return words.length ? words : all;
  }

  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = row;
    }
    return prev[b.length];
  }

  const isNum = t => /^\d+$/.test(t);

  // How well one typed word fits one stored word, 0 to 1. Numbers must be exact or a prefix.
  function wordScore(q, t) {
    if (q === t) return 1;
    if (q.length >= 2 && t.startsWith(q)) return 0.9;
    if (isNum(q) || isNum(t)) return 0;
    if (q.length >= 4 && t.length >= 4 && distance(q, t, 1) <= 1) return 0.75;
    if (q.length >= 7 && distance(q, t, 2) <= 2) return 0.65;
    if (q.length >= 4 && t.includes(q)) return 0.6;
    return 0;
  }

  const code = s => { const d = String(s || '').replace(/[\s-]/g, ''); return /^\d{8,14}$/.test(d) ? d.replace(/^0+(?=\d{8})/, '') : ''; };

  function score(f, query) {
    const bar = code(query);
    if (bar) return code(f.barcode) === bar ? 3 : 0;
    const qs = tokens(query);
    if (!qs.length) return 0;
    const name = STOP.has(qs[0]) ? norm(f.name).split(' ') : tokens(f.name);
    const other = tokens([f.from, f.maker, f.line, f.version, f.scale, f.kind].filter(Boolean).join(' '));
    let sum = 0, found = 0, inName = false;
    for (const q of qs) {
      const t1 = Math.max(0, ...name.map(t => wordScore(q, t)));
      const best = Math.max(t1, ...other.map(t => wordScore(q, t) * 0.8));
      if (best) found++;
      if (t1) inName = true;
      sum += best;
    }
    // Some words missing: a near match, scored under 0.5, so the page never says a flat "no".
    if (found < qs.length) return inName && found / qs.length >= 0.6 ? sum / qs.length / 2 : 0;
    const nn = norm(f.name), nq = norm(query);
    return sum / qs.length + (nn === nq ? 1 : nn.startsWith(nq) ? 0.3 : 0);
  }

  // Arabic names are written as one word or two: سبايدرمان, سبايدر مان.
  const joined = s => s.includes(' ') ? `${s} ${s.replace(/ /g, '')}` : s;

  const NEAR = 0.5;
  function search(figures, query) {
    return figures.map(figure => ({ figure, score: score(figure, query) })).filter((r, i, all) => r.score > 0 && (r.score >= NEAR || !all.some(x => x.score >= NEAR)))
      .sort((a, b) => b.score - a.score || a.figure.name.localeCompare(b.figure.name));
  }

  const covers = (a, b) => a.every(x => b.some(y => x === y || (x.length >= 4 && y.length >= 4 && !isNum(x) && !isNum(y) && distance(x, y, 1) <= 1)));
  const sameWords = (a, b) => a.length > 0 && b.length > 0 && covers(a, b) && covers(b, a);
  const agree = (a, b) => !norm(a) || !norm(b) || sameWords(tokens(a), tokens(b));

  // The same character: one name, from one series. "Luffy" is also "Monkey D. Luffy" when both are from One Piece.
  function character(a, b) {
    const na = tokens(a.name), nb = tokens(b.name), fa = tokens(a.from), fb = tokens(b.from);
    const from = !fa.length || !fb.length ? null : covers(fa, fb) || covers(fb, fa);
    if (from === false) return false;
    return sameWords(na, nb) || (from === true && na.length > 0 && nb.length > 0 && (covers(na, nb) || covers(nb, na)));
  }
  // The same product. A Nendoroid and a figma of one character are two figures.
  function same(a, b) {
    const ca = code(a.barcode), cb = code(b.barcode);
    if (ca && cb) return ca === cb;
    return character(a, b) && ['maker', 'line', 'version', 'scale'].every(k => agree(a[k], b[k]));
  }

  // "3. Levi - Attack on Titan - figma" -> name, series and line. Also takes | and tabs (from Excel).
  function parseLine(text) {
    const s = String(text).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().replace(/^(?:[-*•]\s+|[\d٠-٩]{1,3}\s*[.)]\s*(?=\D))/, '').trim();
    const [name = '', from = '', line = ''] = s.split(/\s+[-–—|]\s+|\s*\t+\s*/).map(x => x.trim());
    return { name, from, line };
  }

  const api = { parseLine, norm, joined, tokens, code, NEAR, score, search, same, character };
  if (typeof module !== 'undefined') module.exports = api; else root.Match = api;
})(this);
