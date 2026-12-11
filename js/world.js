/* The world: a layered pop-up diorama (sky that moves from dawn to starry night as letters are found,
   drifting clouds, three hill layers, a garden of 26 flower spots) plus the shared particle canvas. */
(function () {
  'use strict';
  const LP = window.LP;
  const ABC = 'abcdefghijklmnopqrstuvwxyz'.split('');

  // time of day keyed by how many letters are in the garden
  const SKIES = [
    { at: 0, top: '#ffd2bd', bot: '#fff3e2', sun: '#ffb46b', hill: ['#b7e8a0', '#8ad88a', '#5fc47a'] },
    { at: 6, top: '#9fd8ff', bot: '#eaf7ff', sun: '#ffe066', hill: ['#b3e8a8', '#86d690', '#5fc47a'] },
    { at: 14, top: '#8cc8ff', bot: '#fdf6dc', sun: '#ffd23f', hill: ['#a8e090', '#7fcf80', '#58b86c'] },
    { at: 21, top: '#ff9e7a', bot: '#ffe0b0', sun: '#ff7a3d', hill: ['#a4cf86', '#7cbf76', '#5aa864'] },
    { at: 26, top: '#1f2a5c', bot: '#4b4f8f', sun: '#fff6cf', hill: ['#3f6e6a', '#335d5f', '#284c52'] },
  ];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const css = a => `rgb(${a.join(',')})`;
  function skyAt(n) {
    let i = 0; while (i < SKIES.length - 1 && n >= SKIES[i + 1].at) i++;
    const A = SKIES[i], B = SKIES[Math.min(i + 1, SKIES.length - 1)];
    const t = B === A ? 0 : Math.min(1, (n - A.at) / (B.at - A.at));
    return { top: css(mix(hex(A.top), hex(B.top), t)), bot: css(mix(hex(A.bot), hex(B.bot), t)), sun: css(mix(hex(A.sun), hex(B.sun), t)), hill: A.hill.map((h, k) => css(mix(hex(h), hex(B.hill[k]), t))), night: n >= 24 };
  }

  const W = 1600, H = 900;
  function hillPath(base, amp, waves, phase) {
    let d = `M0 ${H} L0 ${base}`;
    for (let x = 0; x <= W; x += 40) d += ` L${x} ${(base + Math.sin((x / W) * Math.PI * waves + phase) * amp).toFixed(1)}`;
    return d + ` L${W} ${H} Z`;
  }
  LP.buildWorld = function (host) {
    const stars = Array.from({ length: 40 }, () => `<circle cx="${(Math.random() * W) | 0}" cy="${(Math.random() * H * 0.5) | 0}" r="${(1 + Math.random() * 2).toFixed(1)}" fill="#fff"/>`).join('');
    const clouds = [0, 1, 2, 3, 4].map(i => `<g class="cloud" style="--d:${70 + i * 18}s;--o:${-i * 23}s;--x:${150 + i * 300}px;--y:${60 + (i % 3) * 70}px;--s:${0.7 + (i % 2) * 0.5}"><circle cx="0" cy="0" r="34"/><circle cx="36" cy="-16" r="42"/><circle cx="74" cy="0" r="32"/><circle cx="34" cy="12" r="34"/></g>`).join('');
    const tufts = Array.from({ length: 22 }, (_, i) => { const x = (i / 21) * W + (Math.random() * 30 - 15); return `<path class="tuft" style="--dl:${(Math.random() * 2).toFixed(2)}s" d="M${x} ${H} q4 -26 10 -34 q-2 18 4 34 q6 -22 14 -28 q-4 16 0 28z"/>`; }).join('');
    host.innerHTML = `
      <svg class="world-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <linearGradient id="w_sky" x1="0" y1="0" x2="0" y2="1"><stop class="w-top" offset="0"/><stop class="w-bot" offset=".8"/></linearGradient>
          <radialGradient id="w_sunglow"><stop offset="0" stop-color="rgba(255,240,170,.8)"/><stop offset="1" stop-color="rgba(255,240,170,0)"/></radialGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#w_sky)"/>
        <g class="w-stars">${stars}</g>
        <g class="w-sun"><circle cx="1360" cy="150" r="190" fill="url(#w_sunglow)"/><circle class="w-sundisc" cx="1360" cy="150" r="64"/><circle class="w-moonbite" cx="1385" cy="135" r="56"/></g>
        <g class="w-clouds">${clouds}</g>
        <path class="w-h0" d="${hillPath(560, 40, 2.2, 0.4)}"/>
        <path class="w-h1" d="${hillPath(640, 34, 3.1, 2.1)}"/>
        <path class="w-h2" d="${hillPath(730, 26, 2.6, 4.2)}"/>
        <g class="w-garden"></g>
        <g class="w-tufts">${tufts}</g>
      </svg>`;
    LP.world = { svg: host.querySelector('svg'), garden: host.querySelector('.w-garden') };
    LP.updateWorld(false);
  };
  // flower spots along the front hill, inside the part of the sliced viewBox that is actually visible
  // (on a narrow portrait screen only the middle of the 1600-wide scene shows, so use two rows of 13)
  function spot(i) {
    const s = Math.max(innerWidth / W, innerHeight / H), vw = Math.min(W, innerWidth / s), x0 = (W - vw) / 2;
    const cols = vw < 900 ? 13 : 26, col = i % cols, row = Math.floor(i / cols);
    const x = x0 + 40 + (col / (cols - 1)) * (vw - 80);
    return { x, y: 742 + row * 62 + Math.sin((x / W) * Math.PI * 2.6 + 4.2) * 20 + (col % 2) * 12, scale: Math.min(1.1, (vw / W) * 2.4) };
  }
  function placeFlower(f, i) { const p = spot(i); f.setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y - 46).toFixed(1)}) scale(${p.scale.toFixed(2)})`); }
  addEventListener('resize', () => { const w = LP.world; if (w) w.garden.querySelectorAll('.flower').forEach(f => placeFlower(f, ABC.indexOf(f.dataset.l))); });
  LP.flowerSVG = function (l, col, deep) {
    const petals = [0, 1, 2, 3, 4, 5].map(k => `<ellipse rx="13" ry="20" transform="rotate(${k * 60}) translate(0 -18)" fill="${col}" stroke="${deep}" stroke-width="2"/>`).join('');
    return `<path d="M0 6 Q-4 40 0 70" stroke="#4f9e46" stroke-width="5" fill="none"/><ellipse cx="-12" cy="48" rx="12" ry="5" fill="#64b85a" transform="rotate(-30 -12 48)"/>${petals}<circle r="15" fill="#fff8ec" stroke="${deep}" stroke-width="2"/><text y="7" text-anchor="middle" font-family="Andika, sans-serif" font-weight="700" font-size="20" fill="${deep}">${LP.disp ? LP.disp(l) : l}</text>`;
  };
  LP.updateWorld = function (animateNew, redraw) {
    const w = LP.world; if (!w) return;
    if (redraw) w.garden.innerHTML = '';
    const n = LP.S.found.length, sky = skyAt(n);
    w.svg.querySelector('.w-top').setAttribute('stop-color', sky.top);
    w.svg.querySelector('.w-bot').setAttribute('stop-color', sky.bot);
    w.svg.querySelector('.w-sundisc').setAttribute('fill', sky.sun);
    const bite = w.svg.querySelector('.w-moonbite');
    bite.setAttribute('fill', sky.night ? sky.top : 'none');
    w.svg.querySelector('.w-stars').style.opacity = sky.night ? 1 : n >= 21 ? 0.3 : 0;
    ['.w-h0', '.w-h1', '.w-h2'].forEach((s, k) => w.svg.querySelector(s).setAttribute('fill', sky.hill[k]));
    w.svg.querySelector('.w-tufts').setAttribute('fill', sky.hill[2]);
    document.body.classList.toggle('night', sky.night);
    // garden flowers
    ABC.forEach((l, i) => {
      let f = w.garden.querySelector(`[data-l="${l}"]`);
      const has = LP.S.found.includes(l);
      if (has && !f) {
        // the first letter of her name grows a golden flower
        const gold = LP.nameLetter && LP.nameLetter() === l;
        const c = gold ? { hue: '#ffd23f', deep: '#b07800' } : LP.colorOf(l);
        f = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        f.dataset.l = l; f.setAttribute('class', 'flower' + (gold ? ' gold' : '') + (animateNew === l ? ' sprout' : ''));
        placeFlower(f, i);
        f.innerHTML = `<g class="sway" style="--dl:${(i % 5) * 0.3}s">${LP.flowerSVG(l, c.hue, c.deep)}</g>`;
        w.garden.appendChild(f);
      } else if (!has && f) f.remove();
    });
  };
  // page coordinates of a flower spot (for flying letters home)
  LP.flowerPoint = function (l) {
    const svg = LP.world && LP.world.svg; if (!svg) return { x: innerWidth / 2, y: innerHeight };
    const sp = spot(ABC.indexOf(l)), p = svg.createSVGPoint(); p.x = sp.x; p.y = sp.y - 60;
    const m = svg.getScreenCTM(); const q = p.matrixTransform(m); return { x: q.x, y: q.y };
  };

  /* ---------------- particles ---------------- */
  let cv, cx, parts = [], rings = [], dpr = 1, raf = 0, lastT = 0;
  const frameHooks = (LP.frameHooks = []);
  LP.setupFx = function (canvas) {
    cv = canvas; cx = cv.getContext('2d');
    const resize = () => { dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; };
    resize(); addEventListener('resize', resize);
    const loop = t => {
      const dt = lastT ? Math.min(50, t - lastT) : 16; lastT = t;
      frameHooks.forEach(fn => { try { fn(t, dt); } catch (e) { console.error(e); } });
      drawFx(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  };
  LP.clearFx = () => { parts = []; rings = []; };
  const PALETTE = ['#ff4d6d', '#ff9f1c', '#ffd23f', '#2ec4b6', '#3a86ff', '#8338ec', '#ff5fae', '#5fd068'];
  function star(c, r) { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.45 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); }
  LP.burst = function (x, y, opts) {
    const o = Object.assign({ n: 36, spread: 1, colors: PALETTE, letter: null, gravity: 0.3 }, opts || {});
    const n = LP.reduced ? Math.min(8, o.n) : o.n;
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, sp = (3 + Math.random() * 9) * o.spread;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3.5, g: o.gravity, r: 5 + Math.random() * 9, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
        life: 1, decay: 0.011 + Math.random() * 0.012, col: LP.rand(o.colors), kind: o.letter && k % 6 === 0 ? 'letter' : k % 3 === 0 ? 'dot' : k % 3 === 1 ? 'star' : 'rect', l: o.letter });
    }
    if (parts.length > 260) parts.splice(0, parts.length - 260);
  };
  LP.dust = function (x, y, w) {
    for (let k = 0; k < (LP.reduced ? 4 : 14); k++) {
      const dir = k % 2 ? 1 : -1;
      parts.push({ x: x + dir * Math.random() * w * 0.4, y, vx: dir * (1 + Math.random() * 3), vy: -Math.random() * 1.5, g: -0.01, r: 6 + Math.random() * 10, rot: 0, vr: 0, life: 0.8, decay: 0.025, col: 'rgba(255,255,255,.85)', kind: 'puff' });
    }
    rings.push({ x, y, r: 10, life: 1, w });
  };
  LP.firework = function (x, y) {
    const c1 = LP.rand(PALETTE), c2 = LP.rand(PALETTE);
    for (let k = 0; k < (LP.reduced ? 12 : 54); k++) { const a = (k / 54) * Math.PI * 2, sp = 2.5 + Math.random() * 4.5; parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.05, r: 3 + Math.random() * 3, rot: 0, vr: 0, life: 1, decay: 0.012 + Math.random() * 0.01, col: k % 2 ? c1 : c2, kind: 'dot' }); }
    LP.SFX.bang();
  };
  LP.fireworks = function (sc, n) { for (let k = 0; k < (n || 5); k++) sc.after(k * 380, () => LP.firework(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.12 + Math.random() * 0.3))); };
  LP.confettiRain = function () {
    for (let k = 0; k < (LP.reduced ? 30 : 140); k++) parts.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3, g: 0.02, r: 7 + Math.random() * 8, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.2, life: 1, decay: 0.0025, col: LP.rand(PALETTE), kind: k % 3 ? 'rect' : 'star' });
  };
  function drawFx(dt) {
    if (!cx) return;
    const k = dt / 16.67;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
    if (!parts.length && !rings.length) return;
    for (const r of rings) { r.r += 7 * k; r.life -= 0.05 * k; cx.globalAlpha = Math.max(0, r.life); cx.strokeStyle = '#fff'; cx.lineWidth = 4; cx.beginPath(); cx.ellipse(r.x, r.y, r.r * (r.w / 120), r.r * 0.28, 0, 0, Math.PI * 2); cx.stroke(); }
    rings = rings.filter(r => r.life > 0);
    parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 60);
    for (const p of parts) {
      p.x += p.vx * k; p.y += p.vy * k; p.vy += p.g * k; p.vx *= Math.pow(0.99, k); p.rot += p.vr * k; p.life -= p.decay * k;
      cx.save(); cx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6)); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.col;
      if (p.kind === 'star') star(cx, p.r);
      else if (p.kind === 'dot') { cx.beginPath(); cx.arc(0, 0, p.r * 0.55, 0, Math.PI * 2); cx.fill(); }
      else if (p.kind === 'puff') { cx.beginPath(); cx.arc(0, 0, p.r * (1.6 - p.life), 0, Math.PI * 2); cx.fill(); }
      else if (p.kind === 'rect') cx.fillRect(-p.r * 0.5, -p.r * 0.3, p.r, p.r * 0.6);
      else { cx.font = `700 ${p.r * 2.6}px Andika, sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(p.l, 0, 0); }
      cx.restore();
    }
    cx.globalAlpha = 1;
  }
})();
