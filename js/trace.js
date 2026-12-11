/* Trace It: write a letter by following its strokes in the right order and direction.
   Each letter is a list of centre-line strokes in a 100 x 120 box (baseline y=88, capitals from y=12,
   small letters from y=44, descenders to y=112), in UK print stroke order. */
(function () {
  'use strict';
  const LP = window.LP, $ = LP.$;
  const UP = {
    a: ['M50 12 L22 88', 'M50 12 L78 88', 'M33 60 L67 60'],
    b: ['M28 12 L28 88', 'M28 12 H52 C72 12 72 48 52 48 H28', 'M28 48 H56 C78 48 78 88 56 88 H28'],
    c: ['M74 24 C62 8 30 10 26 40 C22 70 40 90 56 88 C66 87 72 82 76 76'],
    d: ['M28 12 L28 88', 'M28 12 H46 C84 12 84 88 46 88 H28'],
    e: ['M30 12 L30 88', 'M30 12 L72 12', 'M30 50 L64 50', 'M30 88 L72 88'],
    f: ['M30 12 L30 88', 'M30 12 L72 12', 'M30 50 L64 50'],
    g: ['M74 26 C64 8 30 10 26 42 C22 72 40 90 56 88 C70 87 76 78 76 56 L56 56'],
    h: ['M26 12 L26 88', 'M74 12 L74 88', 'M26 50 L74 50'],
    i: ['M50 12 L50 88', 'M34 12 L66 12', 'M34 88 L66 88'],
    j: ['M64 12 L64 68 C64 92 30 92 28 72'],
    k: ['M28 12 L28 88', 'M72 12 L30 56', 'M42 46 L74 88'],
    l: ['M30 12 L30 88 L72 88'],
    m: ['M22 88 L22 12 L50 60 L78 12 L78 88'],
    n: ['M26 88 L26 12 L74 88 L74 12'],
    o: ['M50 12 C20 12 20 88 50 88 C80 88 80 12 50 12'],
    p: ['M28 12 L28 88', 'M28 12 H54 C76 12 76 52 54 52 H28'],
    q: ['M50 12 C20 12 20 88 50 88 C80 88 80 12 50 12', 'M56 66 L78 92'],
    r: ['M28 12 L28 88', 'M28 12 H54 C76 12 76 52 54 52 H28', 'M50 52 L74 88'],
    s: ['M72 22 C64 8 30 8 30 30 C30 50 70 46 70 68 C70 92 34 92 26 78'],
    t: ['M50 12 L50 88', 'M22 12 L78 12'],
    u: ['M26 12 L26 62 C26 92 74 92 74 62 L74 12'],
    v: ['M22 12 L50 88 L78 12'],
    w: ['M14 12 L32 88 L50 30 L68 88 L86 12'],
    x: ['M24 12 L76 88', 'M76 12 L24 88'],
    y: ['M24 12 L50 50', 'M76 12 L50 50 L50 88'],
    z: ['M26 12 L74 12 L26 88 L74 88'],
  };
  const LOW = {
    a: ['M70 52 C62 40 34 42 32 66 C30 90 64 92 70 70', 'M70 46 L70 88'],
    b: ['M30 12 L30 88', 'M30 64 C34 42 72 40 72 66 C72 92 36 92 30 74'],
    c: ['M70 52 C60 40 30 44 30 66 C30 90 62 92 72 80'],
    d: ['M70 52 C62 40 32 42 30 66 C28 90 64 92 70 70', 'M70 12 L70 88'],
    e: ['M32 66 L70 66 C70 44 34 40 30 62 C28 90 62 92 70 80'],
    f: ['M66 16 C58 8 42 12 42 28 L42 88', 'M28 46 L60 46'],
    g: ['M70 52 C62 40 32 42 30 64 C28 86 62 88 70 68', 'M70 46 L70 96 C70 114 40 114 34 102'],
    h: ['M30 12 L30 88', 'M30 64 C34 42 70 40 70 62 L70 88'],
    i: ['M50 46 L50 88', 'M50 26 L50 30'],
    j: ['M56 46 L56 98 C56 114 34 114 30 104', 'M56 26 L56 30'],
    k: ['M30 12 L30 88', 'M66 44 L32 70', 'M44 62 L70 88'],
    l: ['M50 12 L50 88'],
    m: ['M22 44 L22 88', 'M22 60 C24 40 50 40 50 60 L50 88', 'M50 60 C52 40 78 40 78 60 L78 88'],
    n: ['M30 44 L30 88', 'M30 62 C34 40 70 40 70 62 L70 88'],
    o: ['M50 44 C26 44 26 88 50 88 C74 88 74 44 50 44'],
    p: ['M30 44 L30 112', 'M30 64 C34 42 72 40 72 66 C72 92 36 92 30 72'],
    q: ['M70 52 C62 40 32 42 30 66 C28 90 64 92 70 70', 'M70 46 L70 112'],
    r: ['M34 44 L34 88', 'M34 64 C38 44 58 40 70 48'],
    s: ['M68 50 C62 40 34 40 34 56 C34 68 68 64 68 78 C68 94 36 92 30 82'],
    t: ['M46 20 L46 80 C46 90 60 92 68 84', 'M30 46 L64 46'],
    u: ['M30 44 L30 70 C30 92 70 92 70 70', 'M70 44 L70 88'],
    v: ['M28 44 L50 88 L72 44'],
    w: ['M18 44 L32 88 L50 54 L68 88 L82 44'],
    x: ['M30 44 L70 88', 'M70 44 L30 88'],
    y: ['M30 44 L50 86', 'M70 44 L44 108 C40 116 32 114 28 110'],
    z: ['M30 44 L70 44 L30 88 L70 88'],
  };
  LP.STROKES = { UP, LOW };
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const TOL = 13, LOOK = 26; // how far from the line still counts, and how far ahead a finger may jump

  LP.defineScene('trace', {
    root: $('#sc-trace'),
    enter(p) {
      $('#homeBtn').hidden = false; $('#counters').hidden = false; LP.showDock(true); LP.showPip(true); LP.updateCounters(); LP.clearTileMarks();
      this.visit = (this.visit || 0) + 1; this.count = 0; this.l = null; this.ready = false;
      const first = p.letter || LP.pickTarget([]);
      LP.bubble('<img class="sb-img" src="img/ui_pencil.png" alt="">', 'Trace It! Follow the star with your finger or mouse.');
      if (p.letter) this.load(first, true);
      else { const v = this.visit; LP.say(['p_g_trace']).then(() => { if (this.alive() && this.visit === v && !this.l) this.load(first, true); }); }
      if (!this.bound) this.bind();
    },
    bind() {
      this.bound = true;
      const svg = $('#traceSvg');
      const handle = e => {
        if (LP.scene !== this || !this.ready) return;
        if (e.pointerType !== 'mouse' && e.buttons === 0 && e.type === 'pointermove') return;
        const m = svg.getScreenCTM(); if (!m) return;
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const q = pt.matrixTransform(m.inverse());
        this.track(q.x, q.y);
      };
      svg.addEventListener('pointerdown', e => { e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (_) {} handle(e); });
      svg.addEventListener('pointermove', handle);
      if (!this.hooked) { this.hooked = true; LP.frameHooks.push(t => { if (LP.scene === this) this.idle(t); }); }
    },
    // build the letter: a soft road per stroke, a dashed guide, a numbered start dot and an ink copy that fills as she traces
    load(l, withDemo) {
      // every load gets its own token: demos, hints and the next-letter timer from an older load stop themselves
      const tok = this.tok = (this.tok || 0) + 1;
      this.l = l; this.ready = false; this.si = 0; this.lastMove = performance.now(); this.hinted = 0;
      const caps = LP.S.caps, paths = (caps ? UP : LOW)[l], c = LP.colorOf(l);
      const svg = $('#traceSvg'); svg.innerHTML = '';
      mk('rect', { x: 2, y: 2, width: 96, height: 116, rx: 10, class: 'tr-paper' }, svg);
      [12, 44, 88].forEach((y, i) => mk('line', { x1: 6, x2: 94, y1: y, y2: y, class: i === 2 ? 'tr-base' : 'tr-line' }, svg));
      this.strokes = paths.map((d, i) => {
        const g = mk('g', { class: 'tr-stroke' }, svg);
        const road = mk('path', { d, class: 'tr-road' }, g);
        const guide = mk('path', { d, class: 'tr-guide' }, g);
        const ink = mk('path', { d, class: 'tr-ink', stroke: c.hue }, g);
        const len = road.getTotalLength();
        ink.style.strokeDasharray = len + ' ' + len; ink.style.strokeDashoffset = len;
        const pts = []; const n = Math.max(2, Math.ceil(len / 1.2));
        for (let k = 0; k <= n; k++) { const q = road.getPointAtLength((k / n) * len); pts.push({ x: q.x, y: q.y }); }
        const s = pts[0], dot = mk('g', { class: 'tr-start' }, svg);
        mk('circle', { cx: s.x, cy: s.y, r: 5.5 }, dot);
        const num = mk('text', { x: s.x, y: s.y + 2.3, 'text-anchor': 'middle' }, dot); num.textContent = i + 1;
        return { d, g, ink, len, pts, dot, prog: 0, done: false };
      });
      this.pen = mk('g', { class: 'tr-pen' }, svg);
      this.pen.innerHTML = '<circle r="7" class="tr-pen-glow"/><path d="M0 -6 L1.8 -1.8 L6 -1.6 L2.6 1.2 L3.7 5.6 L0 3.1 L-3.7 5.6 L-2.6 1.2 L-6 -1.6 L-1.8 -1.8Z" class="tr-pen-star"/>';
      $('#traceLetter').innerHTML = LP.glyphChip(l, 'big');
      LP.clearTileMarks(); LP.markTile(l, 'now', true);
      const board = $('#traceBoard'); board.classList.remove('tr-win'); LP.flash(board, 'pop', 'cardIn');
      this.highlight();
      this.placePen(this.strokes[0].pts[0]);
      LP.pip.lookAtEl($('#traceBoard'));
      const yourTurn = () => {
        if (!this.alive() || this.tok !== tok) return;
        this.ready = true; this.lastMove = performance.now();
        LP.say(['p_trace_you']).then(() => { if (this.tok === tok) this.lastMove = performance.now(); });
      };
      if (withDemo) {
        // "your turn" waits for both the demo and Pip's intro, so neither cuts the other off
        const intro = LP.say(['s_' + l, { gap: 200 }, 's_' + l, { gap: 300 }, 'p_trace_watch']);
        this.demo(0, () => intro.then(yourTurn));
      } else {
        this.ready = true;
        LP.say(['s_' + l, { gap: 200 }, 'p_trace_you']).then(() => { if (this.tok === tok) this.lastMove = performance.now(); });
      }
    },
    highlight() { this.strokes.forEach((s, i) => { s.g.classList.toggle('active', i === this.si); s.dot.classList.toggle('active', i === this.si); s.dot.classList.toggle('done', s.done); }); },
    placePen(p) { this.pen.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); },
    // the star pencil writes each stroke once so she can see where to start and which way to go
    demo(from, done, only) {
      const v = this.visit, tok = this.tok, dt = this.demoTok = (this.demoTok || 0) + 1;
      const stale = () => !this.alive() || this.visit !== v || this.tok !== tok || this.demoTok !== dt;
      const run = i => {
        if (stale()) return;
        if (i >= this.strokes.length || (only != null && i !== only)) { this.strokes.forEach(s => { if (!s.done) s.ink.style.strokeDashoffset = s.len - s.prog; }); this.placePen(this.strokes[this.si].pts[Math.round(this.strokes[this.si].prog / this.strokes[this.si].len * (this.strokes[this.si].pts.length - 1))] || this.strokes[this.si].pts[0]); done && done(); return; }
        const s = this.strokes[i], dur = LP.reduced ? 10 : Math.max(700, s.len * 9), t0 = performance.now();
        s.ink.classList.add('ghost');
        const step = () => {
          if (stale()) return;
          const k = Math.min(1, (performance.now() - t0) / dur), idx = Math.round(k * (s.pts.length - 1));
          this.placePen(s.pts[idx]); s.ink.style.strokeDashoffset = s.len * (1 - k);
          if (k < 1) requestAnimationFrame(step);
          else { this.after(250, () => { if (stale()) return; s.ink.classList.remove('ghost'); s.ink.style.strokeDashoffset = s.len - s.prog; run(only != null ? this.strokes.length : i + 1); }); }
        };
        requestAnimationFrame(step);
      };
      run(from);
    },
    track(x, y) {
      const s = this.strokes[this.si]; if (!s || s.done) return;
      // the dots on i and j are a tap, not a line
      if (s.len < 10) {
        if (s.pts.some(p => (p.x - x) ** 2 + (p.y - y) ** 2 < TOL * TOL)) { this.lastMove = performance.now(); this.hinted = 0; this.strokeDone(); }
        return;
      }
      const n = s.pts.length, cur = Math.round((s.prog / s.len) * (n - 1));
      // the first touch must be near the start dot, so she learns where each stroke begins
      const ahead = Math.min(n - 1, cur + Math.ceil((s.prog === 0 ? 8 : LOOK) / 1.2));
      let best = -1, bd = TOL * TOL;
      for (let k = cur; k <= ahead; k++) { const dx = s.pts[k].x - x, dy = s.pts[k].y - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = k; } }
      if (best <= cur) return;
      this.lastMove = performance.now(); this.hinted = 0;
      const before = s.prog; s.prog = (best / (n - 1)) * s.len;
      s.ink.style.strokeDashoffset = s.len - s.prog;
      this.placePen(s.pts[best]);
      if (Math.floor(s.prog / 9) > Math.floor(before / 9)) LP.SFX.chime(Math.floor(s.prog / 9));
      if (best >= n - 3) this.strokeDone();
    },
    strokeDone() {
      const s = this.strokes[this.si]; s.done = true; s.prog = s.len; s.ink.style.strokeDashoffset = 0; s.g.classList.add('done');
      const r = s.dot.getBoundingClientRect(); LP.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 12, spread: 0.4 });
      LP.SFX.sparkle(); LP.pip.act('hop');
      this.si++;
      if (this.si < this.strokes.length) { this.highlight(); this.placePen(this.strokes[this.si].pts[0]); return; }
      this.finish();
    },
    finish() {
      this.ready = false; this.highlight();
      const l = this.l, board = $('#traceBoard');
      board.classList.remove('pop'); LP.flash(board, 'tr-win', 'boingAnim'); LP.SFX.fanfare(); LP.pip.act('dance'); LP.pip.express('star', 1800);
      const r = board.getBoundingClientRect(); LP.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 60, letter: l });
      LP.bump(l, 1); LP.trackTraced(l);
      const word = LP.wordsOf(l)[0].w;
      LP.reward(this, word, board);
      LP.plant(this, l, board);
      this.count++;
      const v = this.visit, tok = this.tok;
      LP.say(LP.praiseSeq().concat([{ gap: 250 }, 'p_trace_done'])).then(() => this.after(900, () => {
        if (!this.alive() || this.visit !== v || this.tok !== tok) return;
        // next letter in teaching order, or she can press any letter to choose
        const order = LP.DATA.order, nxt = order[(order.indexOf(l) + 1) % order.length];
        this.load(nxt, this.count < 3);
      }));
    },
    idle(t) {
      if (!this.ready || LP.paused) return;
      if (t - this.lastMove > 7000 && this.hinted < 2) {
        this.hinted++; this.lastMove = t;
        LP.say(['p_trace_more']); this.ready = false;
        this.demo(this.si, () => { this.ready = true; this.lastMove = performance.now(); }, this.si);
      }
    },
    onLetter(l) { if (l !== this.l) this.load(l, true); else this.onRepeat(); },
    onRepeat() { if (this.l && this.ready) { this.ready = false; this.demo(this.si, () => { this.ready = true; this.lastMove = performance.now(); }, this.si); } },
    onPip() { this.onRepeat(); },
    onOther() { LP.SFX.boop(); },
    onBack() { LP.go('hub'); },
    exit() { this.ready = false; this.l = null; },
  });
})();
