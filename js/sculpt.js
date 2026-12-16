// Stand-in figures, modelled in code with three.js: what a figure looks like until it gets a real picture.
// Each pose is a general type (swordsman, robot, wizard…), painted in the three colours saved with the figure.
(function () {
  const T = window.THREE;
  const POSES = [['swordsman', 'Swordsman'], ['ninja', 'Ninja'], ['pirate', 'Pirate'], ['wizard', 'Wizard'], ['hero', 'Caped hero'], ['knight', 'Dark knight'],
    ['trooper', 'Trooper'], ['samurai', 'Samurai'], ['idol', 'Twin tails'], ['robot', 'Giant robot'], ['kaiju', 'Kaiju'], ['creature', 'Creature']];
  // Main, clothes, accent.
  const PAINTS = [['#2c2f3a', '#b3262e', '#e8c15a'], ['#f0b64a', '#e06a2b', '#2f4d8f'], ['#23262e', '#c23b34', '#f1d9a0'], ['#8c93a5', '#3b4a7a', '#d9a441'], ['#31343d', '#2257a8', '#c8322f'],
    ['#26272c', '#3a3d47', '#9e1b32'], ['#e9e7e1', '#3d4148', '#d4622e'], ['#8e1f2b', '#2b2c33', '#d9ab3f'], ['#4bb3b0', '#3c4150', '#e2557f'], ['#e6e4de', '#2f56a5', '#d63b33'], ['#4a5a4c', '#3c463f', '#7fc4d8'], ['#7d8894', '#e5dfcf', '#c98f5a']];
  function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; }
  // Nobody is turned into a robot or a monster by chance: those have to be chosen.
  const PEOPLE = POSES.map(p => p[0]).filter(k => !['trooper', 'idol', 'robot', 'kaiju', 'creature'].includes(k));
  const pose = f => f.pose || PEOPLE[hash(f.name + '|' + f.from) % PEOPLE.length];
  const paint = f => f.paint?.length === 3 ? f.paint : PAINTS[f.pose ? POSES.findIndex(p => p[0] === f.pose) : hash(f.from + f.name) % PAINTS.length];
  const SKIN = '#f0c6a4', GREY = '#b5afa3';
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const mix = (a, b, t) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString();

  function kit(group) {
    const mats = new Map();
    // One material per colour and finish. `paint` and `grey` let the stage paint a figure as it comes to the front.
    const M = (color, finish = 'matte') => {
      const k = color + finish;
      if (!mats.has(k)) {
        const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: { matte: .52, gloss: .18, metal: .3, eye: .12 }[finish], metalness: finish === 'metal' ? .75 : 0, envMapIntensity: { matte: .42, gloss: .6, metal: 1.15, eye: .8 }[finish] });
        m.color.set(color).convertSRGBToLinear();
        m.userData.paint = m.color.clone(); m.userData.grey = new T.Color(GREY).convertSRGBToLinear().multiplyScalar(.55 + .6 * new T.Color(color).getHSL({}).l);
        mats.set(k, m);
      }
      return mats.get(k);
    };
    const add = (geo, m, at, to = group) => { const x = new T.Mesh(geo, m); if (at) x.position.copy(at); x.castShadow = x.receiveShadow = true; to.add(x); return x; };
    const ball = (m, at, rx, ry = rx, rz = rx, to) => { const b = add(new T.SphereGeometry(1, 36, 26), m, at, to); b.scale.set(rx, ry, rz); return b; };
    const along = (mesh, a, b) => { mesh.position.copy(a); mesh.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return mesh; };
    // A rounded limb from a to b.
    const limb = (m, a, b, r1, r2 = r1, to) => {
      const len = a.distanceTo(b), p = [];
      for (let i = 0; i <= 8; i++) { const t = -Math.PI / 2 + i / 8 * Math.PI / 2; p.push(new T.Vector2(Math.cos(t) * r1, Math.sin(t) * r1)); }
      for (let i = 0; i <= 8; i++) { const t = i / 8 * Math.PI / 2; p.push(new T.Vector2(Math.max(0, Math.cos(t) * r2), len + Math.sin(t) * r2)); }
      return along(add(new T.LatheGeometry(p, 24), m, null, to), a, b);
    };
    // A lock of hair, a horn or a claw: wide at a, pointed at b, bent through the middle.
    const spike = (m, a, b, r, bend, to, flat = 1) => {
      const c = a.clone().lerp(b, .5); if (bend) c.add(bend);
      const curve = new T.QuadraticBezierCurve3(a, c, b), n = 12, k = 10, pos = [], idx = [];
      const side = new T.Vector3().crossVectors(b.clone().sub(a), V(.13, .31, .94)).normalize();
      for (let i = 0; i <= n; i++) {
        const t = i / n, p = curve.getPoint(t), tan = curve.getTangent(t), u = side.clone().addScaledVector(tan, -side.dot(tan)).normalize(), w = new T.Vector3().crossVectors(tan, u), rr = r * Math.pow(1 - t, .72);
        for (let j = 0; j < k; j++) { const q = j / k * Math.PI * 2, v = p.clone().addScaledVector(u, Math.cos(q) * rr).addScaledVector(w, Math.sin(q) * rr * flat); pos.push(v.x, v.y, v.z); }
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a0 = i * k + j, a1 = i * k + (j + 1) % k; idx.push(a0, a1, a0 + k, a1, a1 + k, a0 + k); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      return add(g, m, null, to);
    };
    // Cloth hung round the body: a cape, a coat, a skirt or long hair. Angles: 0 is the front, 180 the back.
    const drape = (m, o, to) => {
      const { y0, y1, r0, r1, from = 60, upto = 300, folds = 7, amp = .05, squash = .82, curve = 1, sweep = 0, hem = 0 } = o, nu = 72, nv = 18, pos = [], idx = [];
      for (let s = 0; s < 2; s++) for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) {
        const t = v / nv, a = (from + (upto - from) * u / nu) * Math.PI / 180, r = r0 + (r1 - r0) * Math.pow(t, curve) + Math.sin(a * folds) * amp * t - s * .02;
        pos.push(Math.sin(a) * r + sweep * t * t, y0 + (y1 - y0) * t + Math.cos(a * folds + 1) * hem * t, Math.cos(a) * r * squash);
      }
      const row = nu + 1, off = row * (nv + 1);
      for (let s = 0; s < 2; s++) for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const i = s * off + v * row + u; if (s) idx.push(i, i + 1, i + row, i + 1, i + row + 1, i + row); else idx.push(i, i + row, i + 1, i + 1, i + row, i + row + 1); }
      const rim = (a, b) => idx.push(a, b, a + off, b, b + off, a + off);
      for (let u = 0; u < nu; u++) rim(nv * row + u, nv * row + u + 1);
      if (upto - from < 360) for (let v = 0; v < nv; v++) { rim(v * row, (v + 1) * row); rim(v * row + nu, (v + 1) * row + nu); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      return add(g, m, null, to);
    };
    const lathe = (m, pts, at, to) => add(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 48), m, at, to);
    const plate = (m, pts, depth, to, bevel = .015) => {
      const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))), g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
      g.translate(0, 0, -depth / 2); return add(g, m, null, to);
    };
    const box = (m, at, w, h, d, r = .03, to) => { const x = w / 2 - r, y = h / 2 - r, q = plate(m, [[-x, -y], [x, -y], [x, y], [-x, y]], d - r * 2, to, r); q.position.copy(at); return q; };
    const ring = (m, at, r, tube, squash = 1, to) => { const x = add(new T.TorusGeometry(r, tube, 14, 48), m, at, to); x.rotation.x = Math.PI / 2; x.scale.y = squash; return x; };
    const dome = (m, at, r, open, tilt = 0, to) => { const x = add(new T.SphereGeometry(r, 40, 24, 0, Math.PI * 2, 0, open), m, at, to); x.rotation.x = tilt; return x; };
    return { M, add, ball, limb, spike, drape, lathe, plate, box, ring, dome };
  }

  // The body most figures share. Arms: shoulder to elbow to hand, right arm of the picture last.
  function body(k, o) {
    const { M, ball, limb, lathe, ring } = k, skin = M(o.skin || SKIN), top = M(o.top), low = M(o.low), boot = M(o.boot), hands = M(o.hands || o.skin || SKIN), st = o.stance || .17;
    for (const s of [-1, 1]) {
      const hip = V(s * .12, .74, 0), knee = V(s * st, .42, .03), foot = V(s * (st + .03), .1, 0);
      limb(low, hip, knee, .135, .115); limb(low, knee, foot, .115, .1);
      if (o.boots !== false) limb(boot, V(s * (st + .012), .31, .018), foot, .122, .108);
      ball(boot, V(s * (st + .05), .075, .07), .105, .078, .185);
      const [e, h] = o.arms[s < 0 ? 0 : 1], sh = V(s * .265, 1.08, 0);
      ball(top, sh, .115); limb(top, sh, e, .1, .085); limb(o.bare ? skin : M(o.fore || o.top), e, h, .083, .066); ball(hands, h, .085);
    }
    lathe(low, [[0, .6], [.14, .61], [.215, .68], [.225, .77], [.2, .82]]).scale.z = .82;
    lathe(top, [[.2, .78], [.195, .86], [.22, .95], [.262, 1.05], [.255, 1.13], [.17, 1.19], [.085, 1.215], [0, 1.22]]).scale.z = .8;
    if (o.belt) ring(M(o.belt), V(0, .8, 0), .212, .03, .84);
    if (!o.noHead) head(k, o);
  }
  const HY = 1.53;
  function head(k, o) {
    const { M, ball, limb } = k, skin = M(o.skin || SKIN), eye = M('#1b1a1d', 'eye');
    limb(skin, V(0, 1.16, 0), V(0, 1.28, 0), .075);
    ball(skin, V(0, HY, 0), .345, .33, .325); ball(skin, V(0, HY - .12, .05), .245, .2, .23);
    for (const s of [-1, 1]) {
      ball(skin, V(s * .34, HY - .04, -.01), .05, .075, .04);
      ball(eye, V(s * .125, HY - .045, .302), .04, .066, .022).rotation.y = s * .38;
      ball(M('#ffffff', 'eye'), V(s * .125 + .016, HY - .018, .325), .012, .016, .008);
      ball(M(o.brow || '#2b2523'), V(s * .13, HY + .07, .302), .062, .012, .016).rotation.set(0, s * .38, s * (o.cross ?? .22));
    }
    ball(M('#a8614f'), V(0, HY - .17, .288), .032, .008, .01);
  }
  // Hair: a cap over the skull, then locks as [angle round the head, height, length, width, lift], then a fringe.
  function hair(k, m, { cap = 1.62, tilt = -.5, locks = [], fringe = [] }) {
    k.dome(m, V(0, HY + .005, -.012), .368, cap, tilt);
    for (const [a, up, len, r, lift = .1] of locks) {
      const t = a * Math.PI / 180, e = up * Math.PI / 180, d = V(Math.sin(t) * Math.cos(e), Math.sin(e), Math.cos(t) * Math.cos(e));
      k.spike(m, V(0, HY, -.01).addScaledVector(d, .27), V(0, HY, -.01).addScaledVector(d, .34 + len).add(V(0, lift * len, 0)), r, V(0, lift, 0));
    }
    for (const [x, len, r, tip = x * 1.25] of fringe) k.spike(m, V(x * .8, HY + .27, .2), V(tip, HY + .2 - len, .335 - Math.abs(tip) * .28), r, V(0, .06, .1), undefined, .55);
  }
  function katana(k, grip, dir, o = {}) {
    const { M, limb, plate } = k, g = new T.Group(), len = o.len || .95;
    limb(M(o.wrap || '#22232a'), V(0, -.14, 0), V(0, .14, 0), .024, .024, g);
    k.ring(M('#caa24a', 'metal'), V(0, .16, 0), .045, .018, .75, g);
    if (o.sheath) limb(M(o.sheath), V(0, .18, 0), V(0, len, 0), .034, .028, g);
    else plate(M('#dfe4ea', 'metal'), [[-.022, .17], [.022, .17], [.034, len * .6], [.05, len], [.0, len - .07], [-.012, len * .6]], .006, g, .006);
    g.position.copy(grip); g.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
    return g;
  }

  const BUILD = {
    swordsman(k, g, [a, b, c]) {
      const { M, drape } = k;
      body(k, { top: mix(b, '#15161a', .72), low: '#25262c', boot: '#191a1e', fore: b, belt: c, stance: .22, arms: [[V(-.43, .86, .05), V(-.36, .64, .24)], [V(.46, .88, .02), V(.5, .68, .26)]] });
      drape(M(b), { y0: 1.17, y1: .24, r0: .2, r1: .43, from: 32, upto: 328, folds: 6, amp: .035, curve: .9, hem: .025, sweep: -.06 });
      drape(M(mix(b, '#000000', .22)), { y0: 1.27, y1: 1.11, r0: .16, r1: .25, from: 28, upto: 332, folds: 0, amp: 0, squash: .85 });
      hair(k, M(a), { tilt: -.62, locks: [[0, 72, .22, .14], [70, 50, .26, .14], [-70, 52, .26, .14], [125, 30, .28, .15], [-125, 34, .28, .15], [180, 18, .3, .16], [180, 60, .26, .15], [150, -12, .18, .13], [-150, -10, .18, .13], [30, 68, .24, .12], [-34, 66, .22, .12]],
        fringe: [[-.22, .2, .085, -.27], [-.08, .24, .08, -.13], [.06, .17, .075, .02], [.17, .23, .08, .2], [.27, .24, .07, .31]] });
      g.add(katana(k, V(.5, .68, .28), V(.42, 1, .1), { len: 1.15, wrap: c }), katana(k, V(-.2, .84, .1), V(-.35, -.42, -.8), { sheath: '#1b1c21', len: .9, wrap: c }));
    },
    ninja(k, g, [a, b, c]) {
      const { M, drape, spike, ring, box } = k, cloth = M(c);
      body(k, { top: b, low: mix(b, '#15161a', .45), boot: '#22252d', fore: mix(b, '#15161a', .35), hands: '#22252d', belt: '#22252d', stance: .24, cross: .3, arms: [[V(-.44, .9, .12), V(-.16, .92, .34)], [V(.44, .86, .1), V(.12, .84, .36)]] });
      hair(k, M(a), { tilt: -.55, locks: [[0, 78, .3, .13], [60, 58, .32, .13], [-60, 58, .32, .13], [110, 40, .34, .14], [-110, 40, .34, .14], [180, 40, .36, .15], [155, 8, .26, .13], [-155, 8, .26, .13], [180, 74, .34, .14], [32, 72, .3, .11], [-30, 72, .3, .11]], fringe: [[-.2, .05, .07, -.3], [.2, .05, .07, .3]] });
      ring(cloth, V(0, HY + .12, -.005), .343, .042, .97).rotation.x = Math.PI / 2 - .12;
      box(M('#cfd5dc', 'metal'), V(0, HY + .155, .335), .23, .085, .03, .012).rotation.x = -.2;
      spike(cloth, V(.05, HY + .08, -.33), V(.42, HY - .22, -.62), .05, V(.1, .16, -.1), undefined, .35); spike(cloth, V(-.02, HY + .08, -.33), V(.22, HY - .4, -.66), .05, V(.1, .1, -.14), undefined, .35);
      drape(cloth, { y0: 1.33, y1: 1.12, r0: .18, r1: .24, from: 0, upto: 360, folds: 5, amp: .015, squash: .9 });
      spike(cloth, V(-.1, 1.22, -.18), V(-.62, .86, -.5), .08, V(-.08, .2, -.16), undefined, .35); spike(cloth, V(-.06, 1.2, -.18), V(-.42, .66, -.46), .075, V(-.08, .2, -.14), undefined, .35);
      spike(M('#cfd5dc', 'metal'), V(-.12, .94, .4), V(-.02, 1.28, .5), .035, null, undefined, .4);
    },
    pirate(k, g, [a, b, c]) {
      const { M, lathe, ring, ball, limb } = k, straw = M(c);
      body(k, { top: b, low: '#34557f', boot: '#8a6440', boots: false, bare: true, belt: '#e3b64a', stance: .23, cross: -.12, arms: [[V(-.45, .86, -.02), V(-.24, .74, .14)], [V(.46, 1.16, .04), V(.5, 1.46, .14)]] });
      limb(M(SKIN), V(0, .9, .13), V(0, 1.14, .13), .07, .06);
      for (const s of [-1, 1]) limb(M(SKIN), V(s * .245, .28, .02), V(s * .262, .15, .01), .112, .1);
      hair(k, M(a), { tilt: -.45, locks: [[120, -8, .12, .13], [-120, -8, .12, .13], [160, -14, .14, .14], [-160, -14, .14, .14], [92, 2, .1, .11], [-92, 2, .1, .11]], fringe: [[-.24, .15, .08, -.29], [-.1, .16, .08, -.12], [.05, .13, .08, .06], [.18, .16, .08, .22]] });
      const hat = new T.Group(); hat.position.set(0, HY + .2, -.03); hat.rotation.x = -.2; g.add(hat);
      lathe(straw, [[0, .25], [.12, .245], [.22, .21], [.275, .14], [.3, .03], [.36, .0], [.5, -.02], [.585, -.015], [.6, -.035], [.58, -.05], [.36, -.035], [.29, -.03]], null, hat);
      ring(M(mix(b, '#000000', .08)), V(0, .045, 0), .3, .038, 1, hat).scale.z = 1.3;
      for (let i = 0; i < 4; i++) ring(M(mix(c, '#7a5520', .25)), V(0, -.005, 0), .38 + i * .058, .006, 1, hat);
    },
    wizard(k, g, [a, b, c]) {
      const { M, drape, limb, lathe, spike, ball, ring } = k, robe = M(b);
      body(k, { top: b, low: mix(b, '#000000', .3), boot: '#4a3728', belt: c, brow: a, cross: -.05, arms: [[V(-.42, .88, .1), V(-.3, .76, .3)], [V(.44, .92, .1), V(.5, .92, .34)]] });
      drape(robe, { y0: 1.18, y1: .05, r0: .2, r1: .44, from: 0, upto: 360, folds: 8, amp: .035, squash: .9, curve: 1.1 });
      drape(M(mix(b, '#000000', .25)), { y0: 1.24, y1: .2, r0: .2, r1: .5, from: 75, upto: 285, folds: 6, amp: .04, squash: .95 });
      for (const [e, h] of [[V(-.4, .9, .1), V(-.3, .77, .28)], [V(.42, .94, .1), V(.49, .92, .3)]]) { const w = k.add(new T.CylinderGeometry(.07, .15, .2, 28, 1, true), robe); w.position.copy(e.clone().lerp(h, .62)); w.quaternion.setFromUnitVectors(V(0, -1, 0), h.clone().sub(e).normalize()); }
      hair(k, M(a), { tilt: -.5, locks: [[120, -30, .3, .14, -.6], [-120, -30, .3, .14, -.6], [165, -34, .34, .16, -.6], [-165, -34, .34, .16, -.6], [80, -24, .24, .11, -.7], [-80, -24, .24, .11, -.7]] });
      const beard = M(a); spike(beard, V(0, HY - .16, .25), V(0, .86, .34), .17, V(0, 0, .12), undefined, .55);
      for (const s of [-1, 1]) { spike(beard, V(s * .12, HY - .14, .24), V(s * .13, .99, .3), .12, V(s * .03, 0, .1), undefined, .55); spike(beard, V(0, HY - .12, .33), V(s * .22, HY - .2, .27), .05, V(s * .04, .03, .04), undefined, .6); }
      ball(M(mix(SKIN, '#c9796a', .3)), V(0, HY - .09, .335), .045, .05, .05);
      const hat = new T.Group(); hat.position.set(0, HY + .2, -.02); hat.rotation.x = -.14; g.add(hat);
      const felt = M(mix(b, '#10131f', .3)); lathe(felt, [[0, .05], [.3, .05], [.35, .02], [.46, -.01], [.6, .0], [.61, -.02], [.46, -.045], [.3, -.03]], null, hat); spike(felt, V(0, 0, 0), V(.14, .78, -.16), .325, V(-.05, .12, 0), hat); ring(M(c), V(0, .06, 0), .308, .03, 1, hat);
      const wood = M('#6b4a30'); limb(wood, V(.54, .04, .4), V(.5, 1.5, .34), .026, .034); ball(M(c, 'gloss'), V(.498, 1.62, .338), .085);
      for (const q of [0, 2.1, 4.2]) spike(wood, V(.5 + Math.cos(q) * .04, 1.47, .34 + Math.sin(q) * .04), V(.5 + Math.cos(q) * .03, 1.74, .34 + Math.sin(q) * .03), .03, V(Math.cos(q) * .16, 0, Math.sin(q) * .16));
    },
    hero(k, g, [a, b, c]) {
      const { M, drape, plate } = k;
      body(k, { top: b, low: b, boot: c, fore: b, belt: '#e0b23d', stance: .21, arms: [[V(-.5, .9, -.03), V(-.28, .8, .12)], [V(.5, .9, -.03), V(.28, .8, .12)]] });
      for (const s of [-1, 1]) k.ball(M(b), V(s * .105, 1.08, .145), .125, .09, .07);
      k.lathe(M(c), [[0, .59], [.14, .6], [.222, .68], [.232, .78], [.205, .8]]).scale.z = .84;
      const e = plate(M('#f2d064'), [[0, -.1], [.085, 0], [.06, .065], [-.06, .065], [-.085, 0]], .02); e.position.set(0, 1.07, .205); e.rotation.x = -.06;
      const f = plate(M(c), [[0, -.06], [.05, .005], [.033, .04], [-.033, .04], [-.05, .005]], .02); f.position.set(0, 1.07, .225); f.rotation.x = -.06;
      drape(M(c), { y0: 1.2, y1: .12, r0: .19, r1: .62, from: 108, upto: 252, folds: 7, amp: .05, squash: 1, curve: 1.2, sweep: .12, hem: .02 });
      drape(M(c), { y0: 1.25, y1: 1.13, r0: .13, r1: .23, from: 30, upto: 330, folds: 0, amp: 0, squash: .85 });
      hair(k, M(a), { tilt: -.48, cap: 1.5, locks: [[25, 62, .09, .15], [-35, 62, .07, .15], [150, 12, .03, .15], [-150, 12, .03, .15]], fringe: [[-.2, .06, .09, -.26], [.0, .02, .1, .14], [.14, .05, .1, .26]] });
      k.spike(M(a), V(.02, HY + .29, .22), V(-.04, HY + .12, .36), .05, V(.1, -.02, .09), undefined, .7);
    },
    knight(k, g, [a, b, c]) {
      const { M, drape, ball, limb, dome, spike, box, lathe, plate } = k, steel = M(a, 'metal'), dark = M(b, 'metal'), slit = M('#0e0e11');
      body(k, { top: b, low: b, boot: a, hands: a, fore: a, belt: c, noHead: true, stance: .22, arms: [[V(-.48, .86, .04), V(-.38, .66, .22)], [V(.44, .86, .1), V(.12, .8, .36)]] });
      lathe(steel, [[.2, .82], [.215, .9], [.27, 1.0], [.282, 1.08], [.25, 1.17], [.12, 1.22]]).scale.z = .84;
      for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) dome(steel, V(s * (.29 + i * .045), 1.13 - i * .075, 0), .165 - i * .014, 1.35).rotation.z = -s * (.5 + i * .18); limb(steel, V(s * .2, .5, .05), V(s * .205, .36, .06), .12, .12); }
      limb(M('#1b1b20'), V(0, 1.18, 0), V(0, 1.32, 0), .1);
      ball(steel, V(0, HY, -.01), .34, .36, .335); lathe(steel, [[.31, 0], [.35, -.08], [.36, -.16], [.3, -.26], [.22, -.28]], V(0, HY, 0));
      box(slit, V(0, HY + .02, .315), .4, .05, .06, .015); box(steel, V(0, HY - .03, .35), .05, .42, .05, .015).rotation.x = -.05;
      for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) box(slit, V(s * .085, HY - .12 - i * .05, .345), .075, .016, .03, .006).rotation.y = s * .25; ball(M(c, 'gloss'), V(s * .1, HY + .022, .338), .03, .018, .02); spike(dark, V(s * .28, HY + .16, -.02), V(s * .5, HY + .62, -.1), .085, V(s * .22, -.04, 0)); }
      drape(M(c), { y0: 1.2, y1: .06, r0: .22, r1: .58, from: 98, upto: 262, folds: 8, amp: .05, squash: 1, curve: 1.15, sweep: -.08, hem: .03 });
      drape(M(c), { y0: .8, y1: .34, r0: .22, r1: .3, from: -24, upto: 24, folds: 0, amp: 0, squash: .95 });
      const s = new T.Group(); limb(M('#2a1d1b'), V(0, -.15, 0), V(0, .12, 0), .028, .028, s); box(dark, V(0, .15, 0), .36, .05, .06, .015, s); plate(M('#c9d0d8', 'metal'), [[-.06, .18], [.06, .18], [.05, 1.18], [0, 1.32], [-.05, 1.18]], .012, s, .012); s.position.set(.1, .8, .4); s.rotation.set(Math.PI, .25, 0); s.scale.setScalar(.58); g.add(s);
    },
    trooper(k, g, [a, b, c]) {
      const { M, ball, limb, box, lathe, ring, dome } = k, shell = M(a, 'gloss'), suit = b, black = M('#121317', 'gloss'), iron = M('#1d1e23');
      body(k, { top: suit, low: suit, boot: a, hands: suit, belt: a, noHead: true, stance: .21, arms: [[V(-.42, .86, .12), V(-.1, .8, .34)], [V(.42, .88, .12), V(.2, .92, .4)]] });
      lathe(shell, [[.2, .93], [.265, .98], [.284, 1.07], [.262, 1.15], [.14, 1.215], [.1, 1.22]]).scale.z = .86; lathe(shell, [[.205, .8], [.222, .84], [.212, .9]]).scale.z = .86;
      for (const s of [-1, 1]) { ball(shell, V(s * .29, 1.1, 0), .135, .12, .135); limb(shell, V(s * .15, .66, .02), V(s * .18, .5, .03), .145, .13); limb(shell, V(s * .2, .36, .03), V(s * .21, .2, .02), .13, .118); limb(shell, V(s * .34, 1.0, .05), V(s * .38, .92, .09), .1, .098); }
      limb(shell, V(-.33, .84, .19), V(-.2, .82, .28), .094, .086); limb(shell, V(.35, .9, .2), V(.27, .91, .31), .094, .086);
      limb(M(suit), V(0, 1.18, 0), V(0, 1.3, 0), .1);
      ball(shell, V(0, HY + .02, 0), .345, .345, .34); lathe(shell, [[.335, 0], [.355, -.1], [.345, -.2], [.27, -.27], [.2, -.28]], V(0, HY, 0));
      k.add(new T.SphereGeometry(.352, 36, 12, Math.PI / 2 - .98, 1.96, 1.42, .34), black, V(0, HY + .02, .012));
      box(black, V(0, HY - .13, .345), .05, .17, .03, .012); for (const s of [-1, 1]) { box(M(suit), V(s * .13, HY - .18, .315), .12, .03, .04, .01).rotation.y = s * .4; ring(M(c), V(s * .345, HY, 0), .07, .022).rotation.set(0, Math.PI / 2, 0); }
      const st = dome(M(c), V(0, HY + .024, 0), .349, 1.2); st.scale.x = .22; st.rotation.x = -.1;
      box(M(c), V(-.12, 1.07, .235), .09, .035, .03, .008);
      const gun = new T.Group(); box(iron, V(0, 0, 0), .09, .12, .5, .02, gun); limb(M('#2b2d34', 'metal'), V(0, .02, .2), V(0, .02, .52), .028, .028, gun); box(iron, V(0, -.12, -.08), .06, .16, .08, .015, gun); box(iron, V(0, .09, -.02), .04, .05, .2, .01, gun); gun.position.set(.06, .88, .42); gun.rotation.set(-.1, -1.05, 0); g.add(gun);
      box(M(b), V(0, 1.03, -.28), .34, .34, .14, .04);
    },
    samurai(k, g, [a, b, c]) {
      const { M, ball, box, lathe, ring, dome, spike, drape } = k, lac = M(a, 'gloss'), lac2 = M(mix(a, '#000000', .22), 'gloss'), gold = M(c, 'metal');
      body(k, { top: b, low: b, boot: '#26242a', fore: a, hands: '#26242a', belt: c, stance: .25, cross: .34, arms: [[V(-.46, .86, .04), V(-.3, .68, .24)], [V(.5, .96, .04), V(.5, .82, .3)]] });
      lathe(lac, [[.205, .82], [.225, .9], [.272, 1.0], [.28, 1.09], [.22, 1.18], [.12, 1.22]]).scale.z = .84;
      for (let i = 0; i < 4; i++) ring(gold, V(0, .87 + i * .07, 0), .222 + i * .019, .008, .84);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) box(i % 2 ? lac2 : lac, V(s * (.385 + i * .022), 1.13 - i * .088, 0), .05, .1, .31, .018).rotation.z = s * .22;
      for (let i = 0; i < 6; i++) { const q = (i + .5) / 6 * Math.PI * 2, p = new T.Group(); for (let j = 0; j < 3; j++) box(j % 2 ? lac2 : lac, V(0, -.085 * j, .012 * j), .2, .09, .035, .014, p); p.position.set(Math.sin(q) * .25, .73, Math.cos(q) * .22); p.rotation.set(-.26, q, 0, 'YXZ'); g.add(p); }
      dome(lac, V(0, HY + .04, 0), .385, 1.45); for (let i = 0; i < 12; i++) k.add(new T.TorusGeometry(.387, .007, 6, 40, Math.PI), gold, V(0, HY + .04, 0)).rotation.y = i / 12 * Math.PI; ball(gold, V(0, HY + .43, 0), .035);
      for (let i = 0; i < 3; i++) drape(i % 2 ? lac2 : lac, { y0: HY + .06 - i * .085, y1: HY - .04 - i * .085, r0: .39 + i * .035, r1: .455 + i * .04, from: 62, upto: 298, folds: 0, amp: 0, squash: 1 });
      const peak = lathe(lac, [[.37, 0], [.47, -.02], [.475, -.035], [.37, -.02]], V(0, HY + .1, 0)); peak.scale.x = .9; peak.rotation.x = .12;
      for (const s of [-1, 1]) { spike(gold, V(s * .03, HY + .22, .4), V(s * .4, HY + .72, .3), .05, V(s * .16, -.08, .04), undefined, .3); spike(M('#efe7d6'), V(s * .12, HY - .16, .32), V(s * .13, HY - .08, .37), .02); }
      ball(gold, V(0, HY + .23, .4), .055, .055, .025);
      k.add(new T.SphereGeometry(.349, 30, 12, Math.PI / 2 - .8, 1.6, 1.78, .72), M('#26242a', 'gloss'), V(0, HY, .012));
      g.add(katana(k, V(.5, .8, .33), V(.1, 1, .5), { len: 1.2, wrap: c }), katana(k, V(-.24, .82, .12), V(-.4, -.3, -.8), { sheath: '#1b1c21', len: .9, wrap: c }));
    },
    idol(k, g, [a, b, c]) {
      const { M, drape, limb, ring, spike, ball } = k, h = M(a), black = M('#1b1a1d', 'gloss');
      body(k, { top: '#eceae6', low: SKIN, boot: b, fore: b, belt: b, stance: .14, cross: -.14, arms: [[V(-.42, .92, .06), V(-.5, .72, .2)], [V(.4, 1.0, .16), V(.2, 1.2, .36)]] });
      for (const s of [-1, 1]) { limb(M(b), V(s * .142, .47, .02), V(s * .165, .16, .01), .125, .105); ring(M(c), V(s * .142, .52, .022), .122, .014); }
      drape(M(b), { y0: .84, y1: .56, r0: .2, r1: .4, from: 0, upto: 360, folds: 14, amp: .028, squash: .92, curve: .8 }); drape(M(c), { y0: .58, y1: .545, r0: .39, r1: .405, from: 0, upto: 360, folds: 14, amp: .028, squash: .92 });
      drape(M(b), { y0: 1.24, y1: 1.12, r0: .12, r1: .23, from: 18, upto: 342, folds: 0, amp: 0, squash: .86 }); spike(M(c), V(0, 1.16, .19), V(0, .9, .24), .045, null, undefined, .4);
      hair(k, h, { tilt: -.42, cap: 1.58, locks: [[100, -20, .1, .13, -.5], [-100, -20, .1, .13, -.5]], fringe: [[-.26, .3, .075, -.315], [-.16, .22, .085, -.19], [-.04, .2, .085, -.06], [.08, .2, .085, .08], [.18, .22, .085, .2], [.27, .3, .075, .32]] });
      for (const s of [-1, 1]) { const root = V(s * .34, HY + .2, -.1); ring(M(c), root, .085, .035).rotation.set(0, s * .9, 0); spike(h, root, V(s * .74, .5, -.16), .15, V(s * .42, .32, -.04), undefined, .8); spike(h, root, V(s * .6, .38, -.02), .12, V(s * .36, .22, .06), undefined, .8); spike(h, root, V(s * .82, .72, -.24), .11, V(s * .36, .28, -.1), undefined, .8); ball(black, V(s * .362, HY - .01, .01), .05, .085, .085); }
      k.add(new T.TorusGeometry(.385, .02, 10, 40, Math.PI), black, V(0, HY, .01));
      limb(black, V(.17, 1.12, .4), V(.15, 1.32, .4), .026, .022); ball(M('#8f959d', 'metal'), V(.146, 1.36, .4), .048);
    },
    robot(k, g, [a, b, c]) {
      const { M, box, limb, ball, plate } = k, w = M(a, 'gloss'), bl = M(b, 'gloss'), r = M(c, 'gloss'), j = M('#4b5059', 'metal'), grey = M('#4b5059'), y = M('#e8bd3e', 'gloss');
      for (const s of [-1, 1]) {
        box(r, V(s * .25, .07, .06), .22, .14, .42, .03).rotation.y = s * .12; box(w, V(s * .24, .34, 0), .22, .42, .26, .035).rotation.z = s * .05; box(bl, V(s * .24, .5, .13), .15, .13, .08, .025); ball(j, V(s * .2, .56, 0), .095); box(w, V(s * .17, .7, 0), .2, .26, .24, .03).rotation.z = s * .12;
        ball(j, V(s * .36, 1.2, 0), .11); box(w, V(s * .47, 1.23, 0), .24, .26, .3, .04).rotation.z = -s * .12; box(r, V(s * .5, 1.36, 0), .22, .05, .26, .02).rotation.z = -s * .12; limb(j, V(s * .47, 1.1, 0), V(s * .5, .98, .02), .07);
        const fa = s < 0 ? V(-.52, .83, .06) : V(.53, .86, .14); box(w, fa, .19, .34, .21, .03).rotation.x = s < 0 ? -.15 : -.6; box(j, V(fa.x, s < 0 ? .63 : .69, s < 0 ? .09 : .27), .13, .12, .14, .03);
        box(y, V(s * .12, 1.2, .215), .13, .1, .05, .012); for (let i = 0; i < 3; i++) box(grey, V(s * .12, 1.17 + i * .03, .243), .11, .012, .01, .003);
        const wing = plate(bl, [[0, 0], [.16, .1], [.44, .6], [.36, .62], [.04, .3]], .03); wing.position.set(s * .12, 1.18, -.22); const w2 = plate(w, [[0, 0], [.2, -.05], [.5, .2], [.44, .26], [.06, .14]], .03); w2.position.set(s * .12, 1.12, -.2); if (s < 0) wing.rotation.y = w2.rotation.y = Math.PI;
        box(w, V(s * .17, .78, .13), .12, .16, .05, .02).rotation.x = -.25;
        box(M('#8ef0c8', 'eye'), V(s * .055, 1.507, .155), .065, .026, .01, .004).rotation.z = s * .15; box(w, V(s * .14, 1.48, .0), .05, .15, .16, .02); const v = plate(y, [[0, 0], [.04, .05], [.27, .3], [.24, .33]], .014); v.position.set(0, 1.6, .15); if (s < 0) v.rotation.y = Math.PI;
      }
      box(bl, V(0, 1.16, 0), .5, .32, .36, .05); box(r, V(0, .98, .02), .26, .14, .28, .03); box(w, V(0, .85, 0), .3, .14, .26, .03); box(r, V(0, .76, .12), .1, .16, .1, .02); box(r, V(0, 1.12, .19), .1, .1, .06, .02); box(M(b), V(0, 1.12, -.22), .32, .34, .12, .03);
      limb(j, V(0, 1.3, 0), V(0, 1.4, 0), .06); box(w, V(0, 1.5, 0), .26, .26, .28, .06); box(M('#17181c'), V(0, 1.505, .135), .2, .055, .03, .01);
      box(r, V(0, 1.6, .155), .05, .07, .03, .01); box(r, V(0, 1.4, .13), .07, .06, .05, .015); box(w, V(0, 1.66, 0), .06, .1, .22, .02);
      const sh = plate(r, [[0, -.42], [.17, -.12], [.17, .3], [.08, .38], [-.08, .38], [-.17, .3], [-.17, -.12]], .04); sh.position.set(-.68, .86, .12); sh.rotation.set(0, -.75, .06); const s2 = plate(y, [[0, -.22], [.04, 0], [0, .22], [-.04, 0]], .02); s2.position.set(-.705, .87, .145); s2.rotation.copy(sh.rotation);
      limb(j, V(.53, .68, .16), V(.53, .72, 1.0), .03); box(grey, V(.53, .72, .4), .1, .14, .42, .02);
    },
    kaiju(k, g, [a, b, c]) {
      const { M, ball, limb, lathe, spike, plate } = k, s = M(a), d = M(b), fin = M(c, 'gloss'), claw = M('#e6ddc8');
      lathe(s, [[0, .22], [.2, .24], [.38, .36], [.43, .55], [.4, .78], [.3, 1.02], [.22, 1.2], [.18, 1.36], [0, 1.42]]).scale.z = .95; lathe(M(mix(a, '#d9cfae', .4)), [[0, .3], [.2, .34], [.31, .5], [.31, .72], [.22, .98], [.14, 1.2], [0, 1.24]], V(0, 0, .12)).scale.z = .95;
      for (const x of [-1, 1]) {
        ball(s, V(x * .27, .4, .02), .22, .29, .25); limb(s, V(x * .31, .3, .06), V(x * .33, .12, .08), .16, .14); ball(s, V(x * .34, .08, .16), .16, .085, .23);
        limb(s, V(x * .27, 1.06, .06), V(x * .42, .88, .2), .11, .085); limb(s, V(x * .42, .88, .2), V(x * .34, .86, .42), .082, .07);
        for (const i of [-1, 0, 1]) { spike(claw, V(x * .34 + i * .085, .07, .33), V(x * .35 + i * .1, .02, .46), .035, V(0, .02, 0)); spike(claw, V(x * .34 + i * .04, .86, .45), V(x * .33 + i * .06, .79, .57), .022, V(0, .03, .02)); }
        ball(M('#f4c44a', 'eye'), V(x * .115, 1.645, .27), .036, .032, .03); ball(M('#141414', 'eye'), V(x * .118, 1.645, .298), .012, .022, .01); ball(d, V(x * .11, 1.69, .255), .07, .028, .06).rotation.z = x * .4; ball(d, V(x * .045, 1.6, .47), .015);
        for (let i = 0; i < 4; i++) spike(claw, V(x * (.1 - i * .022), 1.505, .34 + i * .042), V(x * (.1 - i * .022), 1.455, .345 + i * .043), .014);
      }
      limb(s, V(0, 1.2, .0), V(0, 1.5, .1), .2, .17); ball(s, V(0, 1.58, .1), .215, .19, .23); ball(s, V(0, 1.55, .3), .145, .1, .19); ball(s, V(0, 1.43, .25), .125, .06, .2).rotation.x = .2; ball(M('#7c2a2c'), V(0, 1.49, .28), .115, .05, .17);
      const tail = []; for (let i = 0; i <= 10; i++) { const t = i / 10; tail.push(V(.1 * t + Math.sin(t * 2.6) * .5, .38 - .3 * Math.min(1, t * 1.6), -.25 - t * .55 + t * t * .35)); } for (let i = 0; i < 10; i++) limb(s, tail[i], tail[i + 1], .27 * (1 - i / 10.5) + .015, .27 * (1 - (i + 1) / 10.5) + .015);
      const leaf = (at, size, tilt) => { const h = new T.Group(); plate(fin, [[-.12, 0], [.12, 0], [.2, .16], [.1, .2], [.12, .36], [0, .5], [-.1, .34], [-.09, .22], [-.2, .18]].map(q => [q[0] * size, q[1] * size]), .02, h, .012).rotation.y = Math.PI / 2; h.position.copy(at); h.rotation.x = -tilt; g.add(h); };
      [[1.58, -.06, .42, .9], [1.4, -.13, .62, 1], [1.17, -.2, .9, 1], [.9, -.3, 1.12, 1.05], [.62, -.36, .92, 1.15]].forEach(([y, z, n, t]) => leaf(V(0, y, z), n, t)); [2, 4, 6, 8].forEach(i => leaf(tail[i].clone().add(V(0, .14 * (1 - i / 11), 0)), .5 - i * .035, .2));
    },
    creature(k, g, [a, b, c]) {
      const { M, ball, limb, lathe, spike, drape } = k, f = M(a), dark = M('#3a3f46'), leaf = M(c);
      lathe(f, [[0, .02], [.34, .03], [.5, .16], [.56, .42], [.52, .74], [.42, 1.04], [.33, 1.26], [.22, 1.42], [0, 1.48]]).scale.z = .9;
      ball(M(b), V(0, .55, .16), .43, .48, .4); for (const [x, y] of [[-.17, .76], [0, .8], [.17, .76]]) k.add(new T.TorusGeometry(.05, .014, 8, 20, Math.PI), f, V(x, y, .505 - Math.abs(x) * .25)).rotation.x = -.35;
      for (const s of [-1, 1]) {
        spike(f, V(s * .17, 1.36, 0), V(s * .2, 1.86, -.02), .085, V(s * .07, .04, 0), undefined, .7);
        ball(M('#ffffff', 'eye'), V(s * .19, 1.22, .24), .072, .072, .05); ball(M('#17171a', 'eye'), V(s * .18, 1.22, .282), .036, .04, .02); ball(M('#ffffff'), V(s * .18 + .013, 1.237, .299), .01);
        limb(f, V(s * .42, .92, .06), V(s * .5, .55, .2), .1, .11); ball(f, V(s * .26, .06, .3), .16, .07, .2);
        for (const i of [-1, 0, 1]) { spike(dark, V(s * .5 + i * .04, .47, .26), V(s * .49 + i * .045, .4, .33), .018); spike(dark, V(s * .26 + i * .075, .05, .47), V(s * .27 + i * .085, .02, .55), .022); limb(dark, V(s * .28, 1.12 + i * .035, .26), V(s * .56, 1.14 + i * .075, .24), .006, .004); }
      }
      ball(M('#3a3f46', 'gloss'), V(0, 1.19, .315), .055, .032, .03);
      spike(leaf, V(0, 1.46, .02), V(.02, 1.62, .04), .018); ball(leaf, V(.1, 1.63, .05), .15, .02, .085).rotation.set(.2, .3, .25); ball(leaf, V(-.07, 1.6, .05), .11, .018, .065).rotation.set(.2, -.4, -.35);
      drape(leaf, { y0: 1.12, y1: .98, r0: .41, r1: .45, from: 0, upto: 360, folds: 6, amp: .012, squash: .9 }); spike(leaf, V(.24, 1.03, .34), V(.36, .66, .5), .07, V(.02, .04, .1), undefined, .4);
    },
  };

  // A figure as a three.js group, feet at 0, about two units tall.
  function build(f) {
    const g = new T.Group(), k = kit(g);
    (BUILD[pose(f)] || BUILD.hero)(k, g, paint(f));
    g.userData.mats = new Set(); g.traverse(o => { if (o.material) g.userData.mats.add(o.material); });
    return g;
  }
  // 0 is bare resin, 1 fully painted.
  const tone = (g, t) => g.userData.mats?.forEach(m => m.userData.paint && m.color.copy(m.userData.grey).lerp(m.userData.paint, t));
  const free = g => g.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } });

  function lights(scene, shadow) {
    scene.add(new T.HemisphereLight(0xffffff, 0xb9b4ac, .3));
    const key = new T.DirectionalLight(0xfff6ea, 1.12); key.position.set(-3, 5, 5);
    if (shadow) { key.castShadow = true; key.shadow.mapSize.set(1024, 1024); const c = key.shadow.camera; c.left = c.bottom = -shadow; c.right = c.top = shadow; c.near = 1; c.far = 20; key.shadow.bias = -.0012; key.shadow.normalBias = .02; key.shadow.radius = 5; }
    const fill = new T.DirectionalLight(0xdfe9ff, .22); fill.position.set(5, 2, 3);
    const rim = new T.DirectionalLight(0xffffff, .7); rim.position.set(2, 4, -5);
    scene.add(key, fill, rim); return key;
  }
  // Soft studio reflections for metal and gloss.
  function studio(renderer) {
    const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(10, 24, 12), new T.MeshBasicMaterial({ color: '#6d7178', side: T.BackSide })));
    for (const [x, y, z, w, h, c] of [[-6, 5, 4, 5, 6, '#fff'], [7, 2, 2, 2, 8, '#e8f0ff'], [0, 9, 0, 8, 8, '#fff'], [0, -8, 0, 14, 14, '#57534d'], [2, 3, -8, 6, 3, '#fff']]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
    const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, .035).texture; p.dispose(); return t;
  }
  // A soft dark patch under whatever stands on the ground.
  function shade(w, h, strength = .55) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, `rgba(20,18,16,${strength})`); gr.addColorStop(.5, `rgba(20,18,16,${strength * .4})`); gr.addColorStop(1, 'rgba(20,18,16,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m;
  }

  // ---------- Pictures of the stand-ins, made once each and kept for the visit ----------
  let R, scene, cam;
  const shots = new Map(), W = 480, H = 600;
  function ready() {
    if (R !== undefined) return R;
    try { R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { return R = null; }
    R.setSize(W, H, false); R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene(); scene.environment = studio(R); lights(scene, 1.6); cam = new T.PerspectiveCamera(20, W / H, .1, 50);
    const s = shade(1.5, 1.1, .5); s.position.y = -.005; scene.add(s);
    return R;
  }
  const key = f => pose(f) + paint(f).join('');
  function shot(f) {
    const k = key(f);
    if (shots.has(k)) return shots.get(k);
    if (!ready()) return '';
    const g = build(f); g.rotation.y = -.34; scene.add(g);
    const b = new T.Box3().setFromObject(g), mid = b.getCenter(V(0, 0, 0)), size = b.getSize(V(0, 0, 0)), tan = Math.tan(10 * Math.PI / 180), dist = Math.max((size.y + .16) / 2 / tan, (size.x + .12) / 2 / tan / (W / H)) + size.z / 2;
    cam.position.set(mid.x, mid.y + dist * .13, mid.z + dist); cam.lookAt(mid.x, mid.y - .03, mid.z); R.render(scene, cam);
    const url = R.domElement.toDataURL('image/webp', .86); scene.remove(g); free(g); shots.set(k, url); return url;
  }
  // <img data-sculpt> tags ask for their picture and get it a few at a time, so the page never waits.
  const queue = []; let going = 0;
  function step() { const t = performance.now(); while (queue.length && performance.now() - t < 14) { const i = queue.shift(); if (i.dataset.sculpt) { i.src = shot(JSON.parse(i.dataset.sculpt)); delete i.dataset.sculpt; } } going = queue.length ? setTimeout(step, 4) : 0; }
  function fill(root = document) { root.querySelectorAll('img[data-sculpt]').forEach(i => { if (!queue.includes(i)) queue.push(i); }); if (queue.length && !going) going = setTimeout(step, 0); }
  const known = f => shots.get(key(f));

  window.Sculpt = { POSES, pose, paint, build, tone, free, lights, studio, shade, shot, known, fill, hash };
})();
