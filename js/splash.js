// The opening logo: its pieces slide in, stay a moment and slide out. A click skips it.
(function () {
  const s = document.getElementById('splash'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, at = [], after = (ms, fn) => at.push(setTimeout(fn, ms));
  const end = () => { at.forEach(clearTimeout); s.classList.add('done'); setTimeout(() => s.classList.add('gone'), calm ? 0 : 250); };
  s.onclick = end;
  if (calm) { s.classList.add('still'); after(1000, end); return; }
  after(40, () => s.classList.add('playing')); after(1250, () => s.classList.replace('playing', 'leaving')); after(1660, end);
})();
