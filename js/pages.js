// Moving between the home page, a figure and a world. As in "Amber: parallel page transitions" by isma, the page that leaves and the
// page that arrives are both on screen and share one timeline, with the turntable turning underneath. Here it's plain GSAP and the address's #hash.
(function () {
  gsap.registerPlugin(CustomEase);
  CustomEase.create('im-quint-inout', '.76, 0, .2, 1');
  CustomEase.create('im-quart-inout', '0.65, 0.01, 0.05, 0.99');
  const IN = 'im-quart-inout', OUT = 'im-quint-inout', all = (el, s) => [...el.querySelectorAll(s)];

  // Cuts text into letters that can slide, each word behind its own mask. Arabic letters join, so Arabic moves word by word.
  function split(el) {
    const text = el.textContent, box = document.createElement('span'); box.setAttribute('aria-hidden', 'true'); box.dir = 'auto';
    for (const part of text.split(/(\s+)/)) {
      if (!part.trim()) { if (part) box.append(' '); continue; }
      const w = document.createElement('span'); w.className = 'wd';
      for (const c of /\p{Script=Arabic}/u.test(part) ? [part] : part) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.append(s); }
      box.append(w);
    }
    const read = document.createElement('span'); read.className = 'vh'; read.textContent = text;
    el.replaceChildren(read, box);
  }
  const splitAll = el => all(el, '[data-split]').forEach(split);

  // How each kind of element waits, arrives and leaves.
  const MOVES = {
    block: {
      set: el => { gsap.set(el.firstElementChild, { scaleX: 0 }); gsap.set(all(el, '.ch'), { yPercent: 105 }); },
      in: (tl, el, at, i) => { const s = at.title + i * .1; tl.to(el.firstElementChild, { scaleX: 1, duration: .85, ease: IN }, s).to(all(el, '.ch'), { yPercent: 0, duration: .85, ease: IN, stagger: { amount: .22 } }, s + .3); },
      out: (tl, el, at, i, n) => { const s = (n - 1 - i) * .06; tl.to(all(el, '.ch'), { yPercent: 105, duration: .5, ease: OUT, stagger: { amount: .13, from: 'end' } }, s).to(el.firstElementChild, { scaleX: 0, duration: .5, ease: OUT }, s + .3); return s + .8; },
    },
    rise: {
      set: el => gsap.set(all(el, '.ch'), { yPercent: 140 }),
      in: (tl, el, at, i) => tl.to(all(el, '.ch'), { yPercent: 0, duration: .55, ease: IN, stagger: { amount: .16 } }, at.name + i * .08),
      out: (tl, el, at, i) => { tl.to(all(el, '.ch'), { yPercent: -160, duration: .3, ease: OUT, stagger: { amount: .1 } }, i * .05); },
    },
    type: {
      set: el => gsap.set(all(el, '.ch'), { autoAlpha: 0 }),
      in: (tl, el, at) => tl.to(all(el, '.ch'), { autoAlpha: 1, duration: 0, stagger: .012 }, at.name),
      out: (tl, el) => { tl.to(all(el, '.ch'), { autoAlpha: 0, duration: 0, stagger: { each: .004, from: 'end' } }, 0); },
    },
    line: {
      set: el => gsap.set(el, { scaleX: 0 }),
      in: (tl, el, at, i) => tl.to(el, { scaleX: 1, duration: .65, ease: IN }, at.start + i * .07),
      out: (tl, el, at, i, n) => { tl.to(el, { scaleX: 0, duration: .3, ease: OUT }, (n - 1 - i) * .03); },
    },
    code: {
      set: el => gsap.set(el, { clipPath: 'inset(0 0 100% 0)' }),
      in: (tl, el, at) => tl.to(el, { clipPath: 'inset(0 0 0% 0)', duration: .65, ease: IN }, at.name),
      out: (tl, el) => { tl.to(el, { clipPath: 'inset(0 0 100% 0)', duration: .35, ease: OUT }, 0); },
    },
    // The scale, like Amber's gene bases: tiles that run through other values before they settle.
    tiles: {
      set: el => gsap.set(el, { clipPath: 'inset(100% 0 0)' }),
      in: (tl, el, at) => {
        const s = at.title + .08; tl.to(el, { clipPath: 'inset(0% 0 0)', duration: .5, ease: IN }, s);
        [...el.children].forEach((t, i) => { const real = t.textContent; for (let k = 0; k < 4; k++) tl.call(() => { t.textContent = '1234678/'[(i * 3 + k * 5) % 8]; }, [], s + .12 + i * .06 + k * .11); tl.call(() => { t.textContent = real; }, [], s + .56 + i * .06); });
      },
      out: (tl, el) => { tl.to(el, { clipPath: 'inset(100% 0 0)', duration: .3, ease: OUT }, 0); },
    },
    fade: {
      set: el => gsap.set(el, { autoAlpha: 0 }),
      in: (tl, el, at, i) => tl.to(el, { autoAlpha: 1, duration: .7, ease: IN, clearProps: 'opacity,visibility' }, at.start + i * .07),
      out: (tl, el, at, i) => { tl.to(el, { autoAlpha: 0, duration: .35, ease: OUT }, i * .03); },
    },
  };
  const each = (page, fn) => Object.entries(MOVES).forEach(([k, m]) => { const els = all(page, `[data-m=${k}]`); els.forEach((el, i) => fn(m, el, i, els.length)); });

  window.Pages = function ({ home, lab, build, front, open, moved }) {
    const holder = lab.querySelector('#stage'), room = lab.querySelector('#labPages'), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
    let stage, now = { kind: 'home' }, page = null, running = null, homeY = 0, from = null, view = null;
    history.scrollRestoration = 'manual';
    const headTall = () => document.querySelector('.top').offsetHeight;      // the pages start under the top bar
    const jump = y => scrollTo({ top: y, behavior: 'instant' });
    const route = () => { const m = location.hash.match(/^#\/(figure|world)\/(.+)$/); try { return m ? { kind: m[1], id: decodeURIComponent(m[2]) } : { kind: 'home' }; } catch { return { kind: 'home' }; } };
    const theStage = () => stage ||= Stage(holder, { onFront: i => { if (now.kind === 'world' && view && i !== view.index) { view.index = i; front(now.id, i, page); } }, onOpen: f => open(f) });

    function make(v) {
      const el = document.createElement('div'); el.className = `page ${v.kind}`; el.tabIndex = -1; el.innerHTML = v.html; splitAll(el);
      if (!theStage().ok) el.insertAdjacentHTML('afterbegin', v.still); Sculpt.fill(el); return el;
    }
    // What can be seen of the home page right now, in reading order.
    const homeBits = () => all(home, '.w-title, .w-quote, .w-count, .w-cards, .w-hint, .sec-head, .list-note, .mi-row > li, .mi-slider nav, .box, .foot-figures, .foot-in').filter(e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width; });

    function arrive(v) {
      document.title = v ? `${v.title} · Mogassamaty` : 'Mogassamaty · مجسماتي';
      document.body.classList.toggle('in-lab', !!v); lab.removeAttribute('aria-busy');
    }
    function go() {
      const next = route();
      if (next.kind === now.kind && next.id === now.id) return;
      if (running) { running.progress(1); running = null; }
      const v = next.kind === 'home' ? null : build(next.kind, next.id);
      if (next.kind !== 'home' && !v) { location.replace('#home'); if (now.kind !== 'home') go(); return; }
      const was = now, old = page, quick = calm.matches || document.hidden, tl = gsap.timeline({ paused: true }), at = { start: .25, title: .25, name: .45 }, y = scrollY;
      now = next; view = v; lab.setAttribute('aria-busy', 'true'); if (v) lab.dataset.mode = v.kind;
      const rect = from; from = null;
      let done;

      if (old) {
        // Everything on the page that leaves goes at once; new titles wait until the old ones are out of their place.
        each(old, (m, el, i, n) => { const end = m.out(tl, el, at, i, n); if (end) at.title = Math.max(at.title, end - .25); });
        if (old.querySelector('.figure-more')) tl.to(old.querySelector('.figure-more'), { autoAlpha: 0, duration: .35, ease: OUT }, 0);
        at.name = Math.max(at.start + .1, .4);
      }
      if (v) {
        page = make(v); page.classList.add('incoming'); each(page, (m, el) => m.set(el));
        if (was.kind === 'home') {
          homeY = y; lab.hidden = false; lab.classList.add('over');
          const bits = homeBits(); tl.to(bits, { autoAlpha: 0, duration: .35, stagger: { amount: .2 }, ease: OUT }, 0);
          // The new page opens out of the picture that was clicked.
          const r = rect?.width ? rect : new DOMRect(innerWidth * .4, innerHeight * .3, innerWidth * .2, innerHeight * .4), px = n => Math.max(0, n).toFixed(0) + 'px';
          tl.fromTo(lab, { clipPath: `inset(${px(r.top - headTall())} ${px(innerWidth - r.right)} ${px(innerHeight - r.bottom)} ${px(r.left)} round 3px)` }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: .95, ease: IN }, 0);
          Object.assign(at, { start: .55, title: .75, name: .85 }); room.append(page);
          tl.add(theStage().show(v.list, v.index, v.mode, { rise: true, instant: quick }), .2);
          done = () => { gsap.set(bits, { clearProps: 'opacity,visibility' }); lab.classList.remove('over'); gsap.set(lab, { clearProps: 'clipPath' }); home.hidden = true; jump(0); };
        } else {
          room.append(page);
          if (y) { Object.assign(holder.style, { position: 'fixed', top: headTall() + 'px' }); tl.fromTo(holder, { y: -y }, { y: 0, duration: .8, ease: IN }, 0); }
          tl.add(theStage().show(v.list, v.index, v.mode, { instant: quick }), 0);
          done = () => { old.remove(); gsap.set(holder, { clearProps: 'all' }); jump(0); };
        }
        each(page, (m, el, i, n) => m.in(tl, el, at, i, n));
        if (page.querySelector('.figure-more')) tl.from(page.querySelector('.figure-more'), { autoAlpha: 0, duration: .5 }, at.start + .4);
      } else {
        page = null; home.hidden = false; lab.classList.add('over'); old.style.marginTop = -y + 'px'; gsap.set(holder, { y: -y });
        const to = location.hash.length > 1 && location.hash !== '#home' && document.getElementById(location.hash.slice(1)); jump(to ? to.getBoundingClientRect().top + scrollY - headTall() : homeY);
        const bits = homeBits();
        tl.add(stage.leave(), .05).fromTo(lab, { clipPath: 'inset(0px 0px 0% 0px)' }, { clipPath: 'inset(0px 0px 100% 0px)', duration: .8, ease: IN }, .3)
          .fromTo(bits, { autoAlpha: 0 }, { autoAlpha: 1, duration: .7, stagger: { amount: .35 }, ease: IN }, .55);
        done = () => { old.remove(); gsap.set(bits, { clearProps: 'opacity,visibility' }); gsap.set([holder, lab], { clearProps: 'all' }); lab.classList.remove('over'); lab.hidden = true; stage.sleep(); };
      }
      document.body.classList.toggle('in-lab', !!v); moved?.();
      tl.eventCallback('onComplete', () => {
        running = null; done(); page?.classList.remove('incoming'); arrive(v);
        if (page) page.focus({ preventScroll: true }); else home.querySelector(`a[href="#/${was.kind}/${encodeURIComponent(was.id)}"]:not([tabindex="-1"])`)?.focus({ preventScroll: true, focusVisible: false });
      });
      running = tl; if (quick) tl.progress(1); else tl.play();
    }
    addEventListener('hashchange', go);
    // A hidden tab stops animating: finish the change instead of leaving it half way.
    document.addEventListener('visibilitychange', () => { if (document.hidden && running) running.progress(1); });

    return {
      go, now: () => now, page: () => page, stage: () => stage,
      from(r) { from = r; },
      // After an edit the open page is rewritten in place, without moving.
      refresh() {
        if (now.kind === 'home') return;
        if (running) running.progress(1);
        const v = build(now.kind, now.id, view?.index);
        if (!v) { location.hash = '#home'; return; }
        const f = document.activeElement?.dataset || {}, box = document.createElement('div'); box.innerHTML = v.html; splitAll(box); page.replaceChildren(...box.childNodes);
        if (!stage.ok) page.insertAdjacentHTML('afterbegin', v.still); Sculpt.fill(page); view = v;
        if (!stage.refresh(v.list)) stage.show(v.list, v.index, v.mode, { instant: true });
        if (f.act) page.querySelector(`[data-act="${f.act}"]${f.k ? `[data-k="${f.k}"]` : ''}${f.v ? `[data-v="${f.v}"]` : ''}`)?.focus({ preventScroll: true });
      },
      // New words in a title block or a line, sliding out and in.
      swap(el, text, write) {
        const chars = all(el, '.ch'); gsap.killTweensOf(chars);
        const put = () => { const t = el.matches('[data-split]') ? el : el.querySelector('[data-split]'); t.textContent = text; write?.(); split(t); };
        if (calm.matches) return put();
        gsap.to(chars, { yPercent: -110, duration: .22, ease: OUT, stagger: { amount: .06 }, onComplete: () => { put(); gsap.from(all(el, '.ch'), { yPercent: 110, duration: .5, ease: 'power3.out', stagger: { amount: .12 } }); } });
        if (!chars.length) put();
      },
    };
  };
})();
