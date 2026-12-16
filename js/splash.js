// The opening logo: its pieces slide in, stay a moment and slide out. A click skips it.
(function () {
  const s = document.getElementById('splash'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, at = [], after = (ms, fn) => at.push(setTimeout(fn, ms));
  const end = () => { at.forEach(clearTimeout); s.classList.add('done'); setTimeout(() => s.classList.add('gone'), calm ? 0 : 350); };
  s.onclick = end;
  if (calm) { s.classList.add('still'); after(700, end); return; }
  after(40, () => s.classList.add('playing')); after(1900, () => s.classList.replace('playing', 'leaving')); after(2420, end);
})();
