// The turntable behind the figure and world pages, after the specimen platform in "Amber: parallel page transitions" by isma:
// figures stand round a white disc as grey acrylic stands, and the one at the front gets its colours as it arrives.
(function () {
  const T = window.THREE, R = 3.1, MAX = 8, RD = 4.35;
  const lin = c => new T.Color(c).convertSRGBToLinear(), mod = (n, m) => ((n % m) + m) % m;

  // A white disc with a bevelled edge and a drawn grid.
  function platform() {
    const g = new T.Group(), c = document.createElement('canvas'); c.width = c.height = 1024;
    const x = c.getContext('2d'); x.fillStyle = '#f8f6f1'; x.fillRect(0, 0, 1024, 1024); x.strokeStyle = '#d9d5cb'; x.lineWidth = 1.6; x.translate(512, 512);
    for (let i = 0; i < 24; i++) { x.rotate(Math.PI / 12); x.beginPath(); x.moveTo(120, 0); x.lineTo(505, 0); x.stroke(); }
    for (const r of [120, 250, 380, 500]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
    x.fillStyle = '#aaa498'; for (let i = 0; i < 120; i++) { x.rotate(Math.PI / 60); x.fillRect(486, -1, i % 5 ? 7 : 14, 2); }
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
    const edge = [[RD - .03, 0], [RD + .02, -.03], [RD + .035, -.08], [RD + .035, -.42], [RD, -.48], [0, -.48]].map(p => new T.Vector2(...p));
    const side = new T.Mesh(new T.LatheGeometry(edge, 160), new T.MeshStandardMaterial({ color: lin('#e6e2d9'), roughness: .5, envMapIntensity: .7, side: T.DoubleSide }));
    const lid = new T.Mesh(new T.CircleGeometry(RD - .02, 160).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: tex, roughness: .62, envMapIntensity: .55 }));
    lid.receiveShadow = side.receiveShadow = true; g.add(side, lid); return g;
  }

  // A picture stands up as an acrylic stand.
  function standee(f, g, done) {
    const im = new Image();
    im.onload = () => {
      if (!g.parent) return;
      const t = new T.Texture(im); t.encoding = T.sRGBEncoding; t.needsUpdate = true; t.anisotropy = 8; t.minFilter = T.LinearFilter; t.generateMipmaps = false;
      let h = 2.05, w = h * im.width / im.height; if (w > 1.9) { h *= 1.9 / w; w = 1.9; }
      const s = new T.Shape(), a = w / 2 + .05, b = h + .1, r = .08;
      s.moveTo(-a + r, 0); s.lineTo(a - r, 0); s.quadraticCurveTo(a, 0, a, r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, r); s.quadraticCurveTo(-a, 0, -a + r, 0);
      const clear = o => new T.MeshStandardMaterial({ color: lin('#f6fafc'), roughness: .08, transparent: true, opacity: o });
      const slab = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .035, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }), clear(.62)); slab.position.set(0, .07, -.02);
      const m = new T.MeshStandardMaterial({ map: t, roughness: .35, envMapIntensity: .3, transparent: true, alphaTest: .04 }); m.userData.paint = new T.Color(1, 1, 1); m.userData.grey = lin('#a09a8e');
      const face = new T.Mesh(new T.PlaneGeometry(w, h), m), back = new T.Mesh(new T.PlaneGeometry(w, h), m); face.position.set(0, .12 + h / 2, .032); back.position.set(0, .12 + h / 2, -.034); back.rotation.y = Math.PI;
      const base = new T.Mesh(new T.CylinderGeometry(.55, .57, .07, 60), clear(.75)); base.scale.z = .62; base.position.y = .035; slab.castShadow = base.castShadow = true;
      g.add(slab, face, back, base); g.userData.mats = new Set([m]); g.userData.t = -1; done();
    };
    im.src = Pic.src(f);
  }

  window.Stage = function (holder, { onFront, onOpen }) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), none = () => gsap.timeline();
    let renderer;
    // Without 3D (or opened straight from the disk, where a browser keeps picture files out of 3D) the page shows the flat picture, and the arrows still work.
    try { if (location.protocol === 'file:') throw 0; renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch {
      let n = 1, i = 0; const to = k => { i = mod(k, n); onFront(i); };
      return { ok: false, show(list, k) { n = list.length; i = k; return none(); }, leave: none, refresh: () => true, step: d => to(i + d), to, sleep() {}, wake() {} };
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputEncoding = T.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    holder.append(renderer.domElement);
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100), rig = new T.Group(), disc = new T.Group(); scene.add(rig); rig.add(disc); disc.add(platform());
    scene.fog = new T.Fog(new T.Color('#EDEBE6'), 10, 22); scene.environment = Studio.studio(renderer);
    const key = Studio.lights(scene, 5.2); key.position.set(-4, 8, 8); key.shadow.mapSize.set(2048, 2048);
    const soft = Studio.shade(13, 13, .28); soft.position.y = -.5; rig.add(soft);

    // list: the figures. Place q on the endless ring holds list[q mod length] and stands in slot q mod S.
    let list = [], slots = [], S = 1, p = 0, mode = 'ring', awake = false, raf = 0, front = NaN, drag = null, moved = 0, lean = 0, spin = 0, spinTo = 0, vel = 0, snap, todo = [];
    const v = { turn: 0, cy: 3.6, cz: 13, ly: .7, lz: 0, ox: 0, oy: 0, near: 10, far: 24, y: 0, dim: 0 };
    const stepA = () => Math.PI * 2 / S, at = () => Math.round(-v.turn / stepA());
    function views(m) {
      const w = holder.clientWidth, h = holder.clientHeight, narrow = w < 900, tan = Math.tan(15 * Math.PI / 180), asp = w / h;
      if (m === 'one') { const z = Math.max(6.3, 1.15 / tan / asp / (narrow ? 1 : .42) + .4); return { cy: 1.75, cz: R + z, ly: narrow ? .8 : .9, lz: R, ox: narrow ? 0 : w * .235, oy: narrow ? -h * .04 : 0, near: z + .2, far: z + 3.9, y: 0, dim: .84 }; }
      const z = Math.max(12.6, (narrow ? 2.5 : 4.9) / tan / asp);
      return { cy: z * .3, cz: z, ly: .35, lz: 0, ox: 0, oy: h * (narrow ? h < 620 ? .175 : .06 : h < 760 ? .13 : .075), near: z - 1.6, far: z + 8, y: 0, dim: 0 };
    }
    const id = f => f.id + f.updated;
    function place(q) {
      const s = mod(q, S), f = list[mod(q, list.length)], had = slots[s];
      if (!f || had?.userData.key === id(f)) return;
      if (had) { disc.remove(had); Studio.free(had); }
      const g = new T.Group(), a = s * stepA();
      Object.assign(g.userData, { key: id(f), s, t: -1, face: a }); g.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); g.rotation.y = a;
      slots[s] = g; disc.add(g); standee(f, g, wake);
    }
    // The front figure is made at once, the rest one per frame.
    function stock(c) { place(c); todo = []; for (let i = 1; i <= Math.floor(S / 2); i++) { todo.push(c + i); if (i * 2 !== S) todo.push(c - i); } wake(); }
    const clear = () => { slots.forEach(g => { if (g) { disc.remove(g); Studio.free(g); } }); slots = []; };
    function size() { const w = holder.clientWidth, h = holder.clientHeight; if (!w || !h) return; renderer.setSize(w, h); cam.aspect = w / h; if (!gsap.isTweening(v)) Object.assign(v, views(mode)); wake(); }
    function frame() {
      raf = 0;
      if (!awake) return;
      if (todo.length) place(todo.shift());
      let on = todo.length > 0 || gsap.isTweening(v) || !!drag;
      const now = at(), F = mod(now, S);
      spin += (spinTo - spin) * (calm.matches ? 1 : .12); if (Math.abs(spinTo - spin) > .001) on = true;
      slots.forEach(g => {
        if (!g) return;
        const u = g.userData, want = u.s === F ? 1 : 0; let t = u.t < 0 ? want : u.t + (want - u.t) * (calm.matches ? 1 : .09);
        if (Math.abs(want - t) < .004) t = want; else on = true;
        if (t !== u.t || v.dim !== u.dim) {
          // On a figure's own page the others are only ghosts, so they don't get in the way of the words.
          const o = 1 - v.dim * (1 - t); u.t = t; u.dim = v.dim; Studio.tone(g, t);
          g.traverse(m => { if (!m.material) return; const k = m.material; k.userData.full ??= k.opacity; k.userData.glass ??= k.transparent; k.opacity = k.userData.full * o; k.transparent = k.userData.glass || o < .999; m.castShadow = o > .5 && (m.userData.cast ??= m.castShadow); });
        }
        g.rotation.y = u.face + (u.s === F ? spin * t : 0);
      });
      if (mode === 'ring' && now !== front) { front = p = now; if (list.length > MAX) stock(now); onFront(mod(now, list.length)); }
      disc.rotation.y = v.turn + lean; rig.position.y = v.y; scene.fog.near = v.near; scene.fog.far = v.far;
      cam.position.set(0, v.cy, v.cz); cam.lookAt(0, v.ly, v.lz); const w = holder.clientWidth, h = holder.clientHeight; if (w && h) cam.setViewOffset(w, h, v.ox, v.oy, w, h);
      renderer.render(scene, cam);
      if (on) wake();
    }
    function wake() { if (!raf && awake) raf = requestAnimationFrame(frame); }
    const same = (a, b) => a.length === b.length && a.every((f, i) => f.id === b[i].id);
    const glide = q => { snap?.kill(); p = q; stock(q); snap = gsap.to(v, { turn: -q * stepA(), duration: calm.matches ? 0 : .9, ease: 'power3.out', onUpdate: wake, onComplete: wake }); };

    // Dragging turns the ring on a world page, and the figure itself on its own page.
    holder.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, turn: v.turn, spin: spinTo, id: e.pointerId }; moved = vel = 0; holder.setPointerCapture(e.pointerId); if (mode === 'ring') snap?.kill(); });
    holder.addEventListener('pointermove', e => {
      const b = holder.getBoundingClientRect(), x = (e.clientX - b.left) / b.width;
      if (drag?.id === e.pointerId) {
        const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx));
        if (mode === 'ring') { const t = drag.turn + dx / b.width * 2.4; vel = t - v.turn; v.turn = t; } else spinTo = drag.spin + dx * .011;
      } else if (e.pointerType !== 'mouse' || calm.matches) return;
      else if (mode === 'one') spinTo = Math.round(spinTo / Math.PI / 2) * Math.PI * 2 + (x - .3) * .7;
      else lean = -(x - .5) * .1;
      wake();
    });
    const drop = e => { if (!drag) return; drag = null; if (mode !== 'ring') return; if (moved < 6 && e.type === 'pointerup') tap(e); else glide(Math.round(-(v.turn + vel * 6) / stepA())); };
    holder.addEventListener('pointerup', drop); holder.addEventListener('pointercancel', drop);
    function tap(e) {
      const b = holder.getBoundingClientRect(), ray = new T.Raycaster(), now = at();
      ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam);
      let g = ray.intersectObjects(slots.filter(Boolean), true)[0]?.object; while (g && !slots.includes(g)) g = g.parent;
      if (!g) return glide(now);
      let d = mod(g.userData.s - now, S); if (d > S / 2) d -= S;
      if (d) glide(now + d); else onOpen(list[mod(now, list.length)]);
    }
    new ResizeObserver(size).observe(holder);

    return {
      ok: true,
      // Puts figure `i` of a list at the front. Returns a timeline to place in the page transition.
      show(next, i, m, { rise = false, instant = false } = {}) {
        awake = true; snap?.kill(); gsap.killTweensOf(v);
        const was = mode, tl = gsap.timeline({ onUpdate: wake, onComplete: wake }), before = list[mod(p, list.length || 1)], fresh = !same(list, next), L = next.length;
        list = next; mode = m; lean = 0; spinTo = Math.round(spin / Math.PI / 2) * Math.PI * 2;
        if (fresh) {
          // Start from the figure that was in front, when the new list has it too.
          const j = before && !rise ? list.findIndex(f => f.id === before.id) : -1;
          clear(); S = Math.min(MAX, L); p = j >= 0 ? j : i; v.turn = -p * stepA();
        }
        let d = mod(i - p, L); if (d > L / 2) d -= L;
        if (Math.abs(d) > S / 2) { p = i - Math.sign(d); d = Math.sign(d); v.turn = -p * stepA(); }      // far along a long list: turn one place only
        if (d) place(p);
        p += d; front = NaN; stock(p); size();
        const to = { ...views(m), turn: -p * stepA() };
        if (rise) { Object.assign(v, views(m), { y: -4.2, turn: to.turn + .9 }); if (m === 'one') v.cz += 2.5; }
        if (instant || calm.matches) { Object.assign(v, to); wake(); return tl; }
        return tl.to(v, { ...to, duration: rise ? 1.35 : was !== m ? 1.25 : 1.1, ease: 'im-quart-inout' }, 0);
      },
      leave() { gsap.killTweensOf(v); return gsap.timeline({ onUpdate: wake }).to(v, { y: -4.2, duration: calm.matches ? 0 : .7, ease: 'im-quint-inout' }); },
      // After an edit only what changed is rebuilt. False when the list itself is different now.
      refresh(next) { if (!same(list, next)) return false; list = next; stock(p); return true; },
      step: n => glide(at() + n),
      to(i) { const c = at(); let d = mod(i - c, list.length); if (d > list.length / 2) d -= list.length; glide(c + d); },
      sleep() { awake = false; clear(); list = []; }, wake() { awake = true; wake(); },
    };
  };
})();
