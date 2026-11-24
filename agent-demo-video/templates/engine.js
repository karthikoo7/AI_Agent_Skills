/* Deterministic timeline engine. A scene registers tracks with Scene.*; the renderer calls
   window.seek(t) for every frame and screenshots the result, so the same t always gives the same frame. */
(function () {
  const tracks = [];
  const state = { duration: 5, poster: null };
  const $ = (sel) => (typeof sel === 'string' ? document.querySelector(sel) : sel);
  const $$ = (sel) => (typeof sel === 'string' ? Array.from(document.querySelectorAll(sel)) : [sel]);

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const EASE = {
    linear: (p) => p,
    inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    out: (p) => 1 - Math.pow(1 - p, 3),
    in: (p) => p * p * p,
    spring: (p) => {
      const c = 1.70158 * 1.2;
      return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2);
    },
  };
  const ease = (name) => EASE[name || 'inOut'] || EASE.inOut;
  const lerp = (a, b, p) => a + (b - a) * p;

  /* Walk keys in order: each key moves the props from wherever the previous keys left them. */
  function valuesAt(start, keys, t) {
    const cur = Object.assign({}, start);
    for (const k of keys) {
      if (t < k.at) break;
      const from = Object.assign({}, cur);
      const p = k.dur ? ease(k.ease)(clamp01((t - k.at) / k.dur)) : 1;
      for (const key of Object.keys(k.to)) {
        const a = from[key] === undefined ? defaults[key] : from[key];
        cur[key] = lerp(a, k.to[key], p);
      }
    }
    return cur;
  }
  const defaults = { opacity: 1, x: 0, y: 0, s: 1, r: 0, w: 100, blur: 0 };

  function apply(el, v) {
    if (v.opacity !== undefined) el.style.opacity = v.opacity.toFixed(4);
    if (v.x !== undefined || v.y !== undefined || v.s !== undefined || v.r !== undefined) {
      el.style.transform =
        `translate(${(v.x || 0).toFixed(3)}px, ${(v.y || 0).toFixed(3)}px)` +
        ` scale(${(v.s === undefined ? 1 : v.s).toFixed(4)}) rotate(${(v.r || 0).toFixed(3)}deg)`;
    }
    if (v.w !== undefined) el.style.width = v.w.toFixed(3) + '%';
    if (v.blur !== undefined) el.style.filter = v.blur > 0.01 ? `blur(${v.blur.toFixed(2)}px)` : '';
  }

  const Scene = {
    duration(sec) { state.duration = sec; },
    poster(sec) { state.poster = sec; },

    /* Props: opacity, x, y (px), s (scale), r (deg), w (width %), blur (px). */
    anim(sel, start, keys) {
      const els = $$(sel);
      tracks.push((t) => { const v = valuesAt(start, keys, t); els.forEach((el) => apply(el, v)); });
    },

    /* Swap content or attributes at given times. Pass every key for one element in one call. */
    set(sel, keys) {
      const el = $(sel);
      const initial = { html: el.innerHTML };
      tracks.push((t) => {
        let k = null;
        for (const key of keys) if (t >= key.at) k = key;
        const html = k && k.html !== undefined ? k.html : initial.html;
        if (el.innerHTML !== html) el.innerHTML = html;
        if (k && k.src !== undefined && el.getAttribute('src') !== k.src) el.setAttribute('src', k.src);
      });
    },

    /* Toggle a class: keys [{at, on}] (last key at or before t wins), or (at, until). */
    cls(sel, name, keys, until) {
      const els = $$(sel);
      const list = Array.isArray(keys) ? keys : [{ at: keys, on: true }].concat(until !== undefined ? [{ at: until, on: false }] : []);
      tracks.push((t) => {
        let on = false;
        for (const k of list) if (t >= k.at) on = k.on;
        els.forEach((el) => el.classList.toggle(name, on));
      });
    },

    /* Type text with a caret. clearAt empties the field again. */
    type(sel, text, opts) {
      const el = $(sel);
      const o = Object.assign({ at: 0, cps: 22, caret: true, clearAt: Infinity, caretUntil: null }, opts);
      const typedEnd = o.at + text.length / o.cps;
      const caretUntil = o.caretUntil === null ? typedEnd + 0.8 : o.caretUntil;
      tracks.push((t) => {
        const n = t < o.at || t >= o.clearAt ? 0 : Math.min(text.length, Math.floor((t - o.at) * o.cps));
        const showCaret = o.caret && t >= o.at && t < caretUntil && t < o.clearAt && Math.floor(t * 2) % 2 === 0;
        const html = escapeHtml(text.slice(0, n)) + (showCaret ? '<span class="caret"></span>' : '');
        if (el.innerHTML !== html) el.innerHTML = html;
      });
      return typedEnd;
    },

    /* Count a number up while the thing it counts happens. */
    count(sel, o) {
      const el = $(sel);
      const fmt = o.fmt || ((v) => v.toLocaleString('en-US', { minimumFractionDigits: o.dec || 0, maximumFractionDigits: o.dec || 0 }));
      tracks.push((t) => {
        const p = ease(o.ease || 'out')(clamp01((t - o.at) / (o.dur || 1)));
        const text = fmt(lerp(o.from || 0, o.to, p));
        if (el.textContent !== text) el.textContent = text;
      });
    },

    spin(sel, start, end, rps) {
      const el = $(sel);
      tracks.push((t) => {
        const on = t >= start && t < end;
        el.style.visibility = on ? 'visible' : 'hidden';
        el.style.transform = `rotate(${((t * (rps || 1.2)) % 1) * 360}deg)`;
      });
    },

    /* Draw an SVG path; give the path pathLength="1". */
    draw(sel, at, dur) {
      const els = $$(sel);
      tracks.push((t) => {
        const p = ease('inOut')(clamp01((t - at) / dur));
        els.forEach((el) => { el.style.strokeDasharray = '1'; el.style.strokeDashoffset = (1 - p).toFixed(4); });
      });
    },

    fn(f) { tracks.push(f); },

    /* Camera on #cam: x, y are the focus point in stage px, s the zoom. The view is clamped so no empty edge shows. */
    camera(keys) {
      const cam = $('#cam');
      const W = 1280, H = 720;
      tracks.push((t) => {
        const v = valuesAt({ x: W / 2, y: H / 2, s: 1 }, keys.map((k) => ({ at: k.at, dur: k.dur, ease: k.ease, to: { x: k.x, y: k.y, s: k.s } })), t);
        const s = Math.min(2.2, Math.max(1, v.s));
        let tx = W / 2 - v.x * s, ty = H / 2 - v.y * s;
        tx = Math.min(0, Math.max(W - W * s, tx));
        ty = Math.min(0, Math.max(H - H * s, ty));
        cam.style.transform = `translate(${tx.toFixed(3)}px, ${ty.toFixed(3)}px) scale(${s.toFixed(4)})`;
      });
    },

    /* Cursor inside #cam: keys [{at, dur, x, y, click}]; a click shows a ring after arrival. */
    cursor(keys) {
      const el = $('#cursor');
      const ring = el.querySelector('.ring');
      const moves = keys.map((k) => ({ at: k.at, dur: k.dur || 0, to: { x: k.x, y: k.y } }));
      const start = { x: keys[0].x, y: keys[0].y };
      tracks.push((t) => {
        const v = valuesAt(start, moves, t);
        el.style.transform = `translate(${v.x.toFixed(2)}px, ${v.y.toFixed(2)}px)`;
        let ringP = -1;
        for (const k of keys) if (k.click) { const c = k.at + (k.dur || 0); if (t >= c && t < c + 0.45) ringP = (t - c) / 0.45; }
        if (ring) { ring.style.opacity = ringP < 0 ? 0 : (1 - ringP).toFixed(3); ring.style.transform = `translate(-50%,-50%) scale(${ringP < 0 ? 0.3 : 0.3 + ringP})`; }
        el.classList.toggle('down', ringP >= 0 && ringP < 0.3);
      });
    },

    /* Play extracted video frames in an <img>: pattern like 'frames/live_%04d.jpg', numbered from 1. */
    frames(sel, o) {
      const el = $(sel);
      tracks.push((t) => {
        const local = Math.max(0, t - o.at) * (o.speed || 1) + (o.offset || 0);
        const n = Math.min(o.count, Math.max(1, Math.floor(local * o.fps) + 1));
        const src = o.pattern.replace(/%0(\d)d/, (_, w) => String(n).padStart(Number(w), '0'));
        if (el.getAttribute('src') !== src) el.setAttribute('src', src);
      });
    },
  };

  function escapeHtml(s) {
    return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  window.Scene = Scene;
  window.sceneInfo = () => ({ duration: state.duration, poster: state.poster === null ? state.duration * 0.6 : state.poster });
  window.seek = async (t) => {
    for (const f of tracks) f(t);
    const imgs = Array.from(document.images).filter((i) => !i.complete || !i.naturalWidth);
    await Promise.all(imgs.map((i) => i.decode().catch(() => {})));
    await document.fonts.ready;
  };
})();
