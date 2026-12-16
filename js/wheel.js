// The hero: figure cards riding a turning wheel. Layout, motion and card falloff from "Nederburg Stories 3D Hero" by Sohrab Zia;
// the bicycle wheel became a film reel, with the wanted figures on its frames.
(function () {
  const T = window.THREE, R = 4.2, RIM = 3.56;
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const shots = new Map();                                  // loaded card pictures, to print on the film

  function filmStrip(renderer) {
    const N = 12, W = 4096, H = 300, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), fw = W / N, tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.repeat.x = 3; tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); tex.encoding = T.sRGBEncoding;
    const round = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
    return { tex, draw(list) {
      x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.fillStyle = '#17161a'; x.fillRect(0, 0, W, H);
      for (let i = 0; i < N; i++) {
        const f = list.length ? list[i % list.length] : null, x0 = i * fw + 14, g = x.createLinearGradient(0, 62, 0, H - 62);
        g.addColorStop(0, '#f4ecdd'); g.addColorStop(1, f ? Pic.tone(f) : '#8d8a84'); x.fillStyle = g; round(x0, 60, fw - 28, H - 120, 10); x.fill();
        const im = f && shots.get(f.id);
        if (im?.naturalWidth) { x.save(); round(x0, 60, fw - 28, H - 120, 10); x.clip(); const W1 = fw - 28, H1 = H - 120, a = im.naturalHeight / im.naturalWidth, cut = Pic.cut(f), w = cut ? Math.min(W1 * .9, H1 * .94 / a) : W1, h = w * a; x.drawImage(im, x0 + (W1 - w) / 2, 60 + (cut ? (H1 - h) / 2 : Math.min(0, (H1 - h) * .2)), w, h); x.restore(); }
        x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000';
        for (let j = 0; j < 8; j++) for (const y of [16, H - 44]) { round(i * fw + (j + .5) * fw / 8 - 11, y, 22, 28, 6); x.fill(); }
        x.globalCompositeOperation = 'source-over';
      }
      tex.needsUpdate = true;
    } };
  }

  function reel(scene, renderer) {
    const g = new T.Group(), noise = document.createElement('canvas'); noise.width = noise.height = 256;
    const nx = noise.getContext('2d'); for (let y = 0; y < 256; y++) { const s = 198 + Math.floor(Math.random() * 44); nx.fillStyle = `rgb(${s},${s},${s - 3})`; nx.fillRect(0, y, 256, 1); }
    const brushed = new T.CanvasTexture(noise); brushed.wrapS = brushed.wrapT = T.RepeatWrapping;
    const mat = (color, metalness, roughness, more) => new T.MeshStandardMaterial({ color: lin(color), metalness, roughness, ...more });
    const metal = mat('#c9c8c4', .72, .38, { roughnessMap: brushed }), dark = mat('#26252a', .3, .34), gold = mat('#c59b27', .85, .3), red = mat('#A02A1E', .1, .36);
    const add = (geo, m, z = 0) => { const x = new T.Mesh(geo, m); x.position.z = z; x.castShadow = x.receiveShadow = true; g.add(x); return x; };

    // The film on the rim, face on: its frames and sprocket holes turn with the cards.
    const strip = filmStrip(renderer), ring = new T.RingGeometry(RIM, R, 220, 1), p = ring.attributes.position, uv = ring.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, -(i % 221) / 220, (Math.hypot(p.getX(i), p.getY(i)) - RIM) / (R - RIM));
    const film = { map: strip.tex, alphaTest: .5, side: T.DoubleSide };
    add(ring, new T.MeshStandardMaterial({ ...film, roughness: .3, envMapIntensity: .7 }), .08); add(ring.clone(), new T.MeshStandardMaterial({ ...film, color: 0x0c0b0e }), 0);
    // The wound film seen through the reel's openings.
    add(new T.CylinderGeometry(3.5, 3.5, .5, 120).rotateX(Math.PI / 2), mat('#1d1b20', .25, .42), -.36);
    for (let r = 1.3; r < 3.5; r += .065) add(new T.TorusGeometry(r, .012, 6, 120), dark, -.1);
    // The flange: a round plate with five openings and a hub.
    const s = new T.Shape(); s.absarc(0, 0, 3.6, 0, Math.PI * 2);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2 + Math.PI / 2, w = .44, h = new T.Path(), b = new T.Path();
      h.absarc(0, 0, 3.08, a - w, a + w, false); h.absarc(0, 0, 1.5, a + w * .86, a - w * .86, true); h.closePath();
      b.absarc(Math.cos(a + Math.PI / 5) * 2.72, Math.sin(a + Math.PI / 5) * 2.72, .13, 0, Math.PI * 2, true); s.holes.push(h, b);
    }
    const hub = new T.Path(); hub.absarc(0, 0, .42, 0, Math.PI * 2, true); s.holes.push(hub);
    const plate = new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .035, bevelThickness: .03, bevelSegments: 4, curveSegments: 90 });
    add(plate, metal, .06); add(plate.clone(), metal, -.75);
    for (const [r, t, m, z] of [[3.6, .075, metal, .12], [3.3, .018, red, .165], [1.16, .05, metal, .16], [.95, .03, red, .16], [.5, .09, dark, .16]]) add(new T.TorusGeometry(r, t, 14, 200), m, z);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = add(new T.CylinderGeometry(.055, .055, .07, 20).rotateX(Math.PI / 2), gold, .18); b.position.x = Math.cos(a) * 3.42; b.position.y = Math.sin(a) * 3.42; }
    g.rotation.x = -.055; scene.add(g);
    return { g, strip };
  }

  window.Wheel = function (root, { onOpen, says }) {
    const $ = s => root.querySelector(s), stage = $('.w-cards'), quote = $('.w-quote'), count = $('.w-count'), title = $('.w-title'), calm = matchMedia('(prefers-reduced-motion: reduce)');
    let list = [], cards = [], at = 0, to = 0, shown = -1, box = {}, live = true, drag = null, moved = 0, raf = 0, inked = 0, renderer, scene, cam, film;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputEncoding = T.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
      $('.w-canvas').append(renderer.domElement);
      scene = new T.Scene(); scene.environment = Studio.studio(renderer); cam = new T.PerspectiveCamera(32, 1, .1, 100); cam.position.z = 18;
      const key = Studio.lights(scene, 6); key.position.set(-5.5, 9.5, 8.5); key.shadow.camera.far = 40; film = reel(scene, renderer);
    } catch (e) { console.warn('No 3D here, so the hero shows only its cards.', e); renderer = null; }

    const loops = () => list.length >= 5, mod = (n, m) => ((n % m) + m) % m, limit = n => loops() ? n : Math.max(0, Math.min(list.length - 1, n));
    function size() {
      const w = root.clientWidth, h = root.clientHeight, small = innerWidth < 768, mid = w < 1024;
      if (!w || !h) return;
      const card = small ? Math.min(208, h * .28, w * .52) : Math.max(170, Math.min(250, h * .27)), cardH = card * .92 + (small ? 70 : 78);
      const rad = (small ? Math.min(w * 1.45, h * .92) : mid ? Math.min(w * 1.05, h * 1.15) : Math.min(w * .82, h * 1.32)) / 2, top = h * (small ? .7 : .62), gap = small ? 14 : 22, orbit = rad + gap + cardH / 2;
      box = { w, h, card, cx: w / 2, cy: top + rad, orbit, step: Math.max(small ? .44 : mid ? .39 : .355, (card + 18) / orbit) };
      root.style.setProperty('--card', card + 'px');
      if (renderer) { renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); const unit = h / (2 * Math.tan(16 * Math.PI / 180) * 18); film.g.scale.setScalar(rad / unit / R); film.g.position.y = (h / 2 - box.cy) / unit; }
      // The quote and the number keep to the middle card, the title stands to its right.
      const l = box.cx - card / 2, t = top - gap - cardH;
      Object.assign(quote.style, { left: l + 'px', bottom: h - t + 12 + 'px', width: card + 'px' }); Object.assign(count.style, { left: l - 30 + 'px', top: t + 12 + 'px' });
      if (small) title.style.cssText = ''; else Object.assign(title.style, { left: l + card + (mid ? 28 : 52) + 'px', top: Math.max(24, t - 6) + 'px' });
      wake();
    }
    function settle(now, n) {
      shown = now;
      quote.querySelector('p').textContent = says(list[now]); count.textContent = `${String(now + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
      cards.forEach((c, i) => { const on = i === now; c.classList.toggle('is-active', on); c.tabIndex = on ? 0 : -1; c.setAttribute('aria-hidden', !on); });
    }
    function frame() {
      raf = 0;
      if (!live || !list.length || !box.w) return;
      at += (to - at) * (calm.matches ? 1 : drag ? .22 : .095);
      const still = Math.abs(to - at) < .0004, n = list.length;
      if (still) at = to;
      if (film) film.g.rotation.z = at * box.step;
      const now = loops() ? mod(Math.round(at), n) : Math.max(0, Math.min(n - 1, Math.round(at)));
      if (now !== shown) settle(now, n);
      quote.style.opacity = Math.max(.1, 1 - Math.abs(at - Math.round(at)) * 2.1).toFixed(3);
      cards.forEach((c, i) => {
        let d = i - at;
        if (loops()) { d = mod(d, n); if (d > n / 2) d -= n; }
        const a = Math.abs(d), th = d * box.step;
        let o = a < .02 ? 1 : a <= 1.2 ? Math.max(.32, 1 - a * .62) : Math.max(0, .34 - (a - 1.2) * .16);
        if (d > 0 && innerWidth >= 768) o *= 1 - .55 * Math.max(0, 1 - Math.abs(d - 1) * 1.6);      // the title stands over this one
        if (loops()) o *= Math.min(1, Math.max(0, (n / 2 - a) / .4));      // unseen while it jumps from one end to the other
        c.style.visibility = o > .01 && Math.abs(th) < 1.7 ? 'visible' : 'hidden';
        if (o <= .01) return;
        const s = a <= 1.2 ? 1 - a * .045 : .94 - (a - 1.2) * .03;
        c.style.transform = `translate3d(${(box.cx + Math.sin(th) * box.orbit).toFixed(2)}px,${(box.cy - Math.cos(th) * box.orbit).toFixed(2)}px,0) translate(-50%,-50%) rotate(${(th * 180 / Math.PI).toFixed(2)}deg) scale(${s.toFixed(3)})`;
        c.style.opacity = o.toFixed(3); c.style.zIndex = Math.round(30 - a * 5);
      });
      renderer?.render(scene, cam);
      if (!still || drag) wake();
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const turn = n => { to = limit(Math.round(to) + n); wake(); };
    function pick(i) {
      let d = i - (loops() ? mod(to, list.length) : to);
      if (loops()) { if (d > list.length / 2) d -= list.length; if (d < -list.length / 2) d += list.length; }
      to = limit(Math.round(to + d)); wake();
    }

    root.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a:not(.w-card), button, input')) return; drag = { x: e.clientX, from: to, id: e.pointerId }; moved = 0; });
    addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx));
      if (moved > 4) root.classList.add('dragging');
      to = limit(drag.from - dx * (innerWidth < 768 ? .0055 : .0038)); wake();
    });
    const drop = () => { if (!drag) return; drag = null; root.classList.remove('dragging'); to = limit(Math.round(to)); wake(); };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('blur', drop);
    root.addEventListener('dragstart', e => e.preventDefault());
    // A sideways wheel or swipe turns the reel; up and down stays with the page.
    let rest;
    root.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); to = limit(to + e.deltaX * .003); wake();
      clearTimeout(rest); rest = setTimeout(() => { to = limit(Math.round(to)); wake(); }, 240);
    }, { passive: false });
    root.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d || e.target.closest('input')) return;
      e.preventDefault(); turn(d);
      if (e.target.closest('.w-card')) setTimeout(() => cards[shown]?.focus({ preventScroll: true }), 420);
    });
    stage.addEventListener('click', e => {
      const c = e.target.closest('.w-card');
      if (!c) return;
      e.preventDefault();
      if (moved > 6) return;
      const i = cards.indexOf(c);
      if (i === shown) onOpen(list[i], c.querySelector('.w-pic').getBoundingClientRect(), list); else pick(i);
    });
    root.querySelectorAll('[data-turn]').forEach(b => b.addEventListener('click', () => turn(+b.dataset.turn)));
    new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live) wake(); }).observe(root);
    new ResizeObserver(size).observe(root);

    return { turn, set(next) {
      const keep = list[shown]?.id; list = next; shown = -1;
      stage.innerHTML = list.map(f => `<a class="w-card" href="#/figure/${f.id}" draggable="false"><span class="w-pic">${Pic.html(f).replace(' loading="lazy"', '')}</span><span class="w-cap"><b dir="auto">${Pic.esc(f.name)}</b><em dir="auto">${Pic.esc(f.from || f.line || 'Figure')}</em></span></a>`).join('');
      cards = [...stage.children];
      const i = list.findIndex(f => f.id === keep); at = to = limit(i >= 0 ? i : list.length > 3 ? 1 : 0);
      stage.querySelectorAll('img').forEach((im, n) => {
        const note = () => { if (!im.naturalWidth) return; shots.set(list[n].id, im); clearTimeout(inked); inked = setTimeout(() => { film?.strip.draw(list); wake(); }, 120); };
        // Opened straight from the disk, a browser doesn't let picture files be printed on the film.
        if (location.protocol === 'file:' && !im.src.startsWith('data:')) return;
        im.addEventListener('load', note); if (im.complete) note();
      });
      film?.strip.draw(list); size(); wake();
    } };
  };
})();
