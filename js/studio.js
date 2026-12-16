// The light, reflections and shadows shared by the film reel (js/wheel.js) and the turntable (js/stage.js).
(function () {
  const T = window.THREE;
  // How far a picture on the turntable is lit: 0 is grey, 1 in full colour.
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

  window.Studio = { tone, free, lights, studio, shade };
})();
