/* Pip 2.0: a soft marshmallow character with a spring rig, eye/brow/mouth expressions,
   audio-driven mouth shapes, idle life, and a hat slot. One Pip instance per <svg>. */
(function () {
  'use strict';
  const LP = window.LP;
  const SVG = `
  <defs>
    <radialGradient id="P_body" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#d9c9ff"/><stop offset=".55" stop-color="#a98bff"/><stop offset="1" stop-color="#7c5ae6"/></radialGradient>
    <radialGradient id="P_belly" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f1e6ff"/></radialGradient>
    <radialGradient id="P_bulb" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#fff7b8"/><stop offset=".6" stop-color="#ffd23f"/><stop offset="1" stop-color="#f0a800"/></radialGradient>
    <radialGradient id="P_glow"><stop offset="0" stop-color="rgba(255,226,90,.75)"/><stop offset="1" stop-color="rgba(255,226,90,0)"/></radialGradient>
    <clipPath id="P_eyeL"><ellipse cx="84" cy="118" rx="23" ry="27"/></clipPath>
    <clipPath id="P_eyeR"><ellipse cx="140" cy="118" rx="23" ry="27"/></clipPath>
  </defs>
  <ellipse class="p-shadow" cx="112" cy="243" rx="66" ry="9" fill="rgba(42,35,66,.22)"/>
  <g class="p-rig">
    <g class="p-body">
      <ellipse cx="82" cy="232" rx="22" ry="11" fill="#6a48d6"/><ellipse cx="142" cy="232" rx="22" ry="11" fill="#6a48d6"/>
      <g class="p-armL"><path d="M44 150 C22 152 14 176 24 190 C32 200 46 194 50 182 Z" fill="#9475f5"/><circle cx="26" cy="188" r="12" fill="#9b7dff"/></g>
      <g class="p-armR"><path d="M180 150 C202 152 210 176 200 190 C192 200 178 194 174 182 Z" fill="#9475f5"/><circle cx="198" cy="188" r="12" fill="#9b7dff"/></g>
      <g class="p-sprout">
        <path d="M112 42 C108 22 116 10 128 6" stroke="#6fbf5a" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M112 36 C100 26 88 30 86 38 C96 42 106 42 112 36Z" fill="#7fd06a"/>
        <circle class="p-glow" cx="130" cy="6" r="22" fill="url(#P_glow)"/>
        <circle cx="130" cy="6" r="11" fill="url(#P_bulb)" stroke="#e09a00" stroke-width="2.5"/>
      </g>
      <path d="M112 34 C166 34 196 86 198 146 C200 204 164 238 112 238 C60 238 24 204 26 146 C28 86 58 34 112 34Z" fill="url(#P_body)"/>
      <path d="M60 70 C72 52 92 44 110 44" stroke="rgba(255,255,255,.55)" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="112" cy="182" rx="50" ry="44" fill="url(#P_belly)"/>
      <g class="p-face">
        <ellipse cx="66" cy="152" rx="13" ry="8" fill="#ff8fb8" opacity=".65"/><ellipse cx="158" cy="152" rx="13" ry="8" fill="#ff8fb8" opacity=".65"/>
        <g class="p-eyes-open">
          <g clip-path="url(#P_eyeL)"><ellipse cx="84" cy="118" rx="23" ry="27" fill="#fff"/><g class="p-pupil"><circle cx="84" cy="121" r="12" fill="#2a2342"/><circle cx="88" cy="115" r="4.5" fill="#fff"/><circle cx="80" cy="126" r="2" fill="#fff"/></g><rect class="p-lid" x="56" y="86" width="56" height="64" fill="#a98bff" transform="translate(0,-64)"/></g>
          <g clip-path="url(#P_eyeR)"><ellipse cx="140" cy="118" rx="23" ry="27" fill="#fff"/><g class="p-pupil"><circle cx="140" cy="121" r="12" fill="#2a2342"/><circle cx="144" cy="115" r="4.5" fill="#fff"/><circle cx="136" cy="126" r="2" fill="#fff"/></g><rect class="p-lid" x="112" y="86" width="56" height="64" fill="#a98bff" transform="translate(0,-64)"/></g>
        </g>
        <g class="p-eyes-happy" style="display:none" stroke="#2a2342" stroke-width="6" fill="none" stroke-linecap="round"><path d="M66 124 Q84 102 102 124"/><path d="M122 124 Q140 102 158 124"/></g>
        <g class="p-eyes-squeeze" style="display:none" stroke="#2a2342" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M70 108 L96 120 L70 132"/><path d="M154 108 L128 120 L154 132"/></g>
        <g class="p-eyes-star" style="display:none" fill="#ffc93c" stroke="#e09a00" stroke-width="2"><path d="M84 96 L90 112 L107 112 L93 122 L98 139 L84 129 L70 139 L75 122 L61 112 L78 112Z"/><path d="M140 96 L146 112 L163 112 L149 122 L154 139 L140 129 L126 139 L131 122 L117 112 L134 112Z"/></g>
        <g class="p-brows" stroke="#5b3cc4" stroke-width="5" stroke-linecap="round" fill="none"><path class="p-browL" d="M68 84 Q84 76 100 82"/><path class="p-browR" d="M124 82 Q140 76 156 84"/></g>
        <g class="p-mouth" transform="translate(112 166)">
          <path class="m m-smile" d="M-18 -2 Q0 12 18 -2" stroke="#3a1f6e" stroke-width="5" fill="none" stroke-linecap="round"/>
          <path class="m m-big" d="M-22 -4 Q0 -2 22 -4 Q18 22 0 24 Q-18 22 -22 -4Z" fill="#3a1f6e" style="display:none"/>
          <path class="m m-small" d="M-10 -2 Q0 0 10 -2 Q8 8 0 9 Q-8 8 -10 -2Z" fill="#3a1f6e" style="display:none"/>
          <path class="m m-open" d="M-16 -4 Q0 -2 16 -4 Q14 18 0 20 Q-14 18 -16 -4Z" fill="#3a1f6e" style="display:none"/>
          <ellipse class="m m-round" cx="0" cy="6" rx="9" ry="12" fill="#3a1f6e" style="display:none"/>
          <path class="m m-ee" d="M-20 -2 Q0 4 20 -2 Q16 10 0 11 Q-16 10 -20 -2Z" fill="#3a1f6e" style="display:none"/>
          <path class="m m-wobble" d="M-16 4 Q-8 -2 0 4 Q8 10 16 4" stroke="#3a1f6e" stroke-width="5" fill="none" stroke-linecap="round" style="display:none"/>
          <path class="m m-flat" d="M-12 2 L12 2" stroke="#3a1f6e" stroke-width="5" stroke-linecap="round" style="display:none"/>
          <ellipse class="m-tongue" cx="0" cy="14" rx="8" ry="4" fill="#ff7aa8" style="display:none"/>
        </g>
      </g>
      <g class="p-hat"></g>
    </g>
  </g>`;

  const HATS = {
    tophat: { img: 'img/hat_tophat.png', x: 66, y: -42, w: 92 },
    crown: { img: 'img/hat_crown.png', x: 70, y: -22, w: 84 },
    cap: { img: 'img/hat_cap.png', x: 62, y: -20, w: 100 },
    bow: { img: 'img/hat_bow.png', x: 120, y: 20, w: 64 },
    sunglasses: { img: 'img/hat_sunglasses.png', x: 58, y: 70, w: 108 },
    flower: { img: 'img/hat_flower.png', x: 128, y: 24, w: 58 },
    grad: { img: 'img/hat_grad.png', x: 64, y: -30, w: 96 },
    sunhat: { img: 'img/hat_sunhat.png', x: 54, y: -30, w: 116 },
  };
  LP.HATS = HATS;

  /* Sound-action moves. Each takes seconds since the move began and returns arm angles (negative = raised),
     a body tilt, a hop (dy, negative = up) and a squash (sq > 1 = taller). Beats land about every 0.9s,
     in time with the sound being said three times. */
  const B = 2 * Math.PI * 1.1, abs = Math.abs, sin = Math.sin, cos = Math.cos;
  const MOVES = {
    chomp: t => ({ armR: -70 + sin(t * B) * 12, armL: -20, sq: 1 + abs(sin(t * B)) * 0.07, expr: 'happy' }),
    bounce: t => ({ armR: -35 + abs(sin(t * B)) * 30, dy: -abs(sin(t * B)) * 14 }),
    snap: t => ({ armR: -95 + (sin(t * B) > 0.8 ? -25 : 0), armL: -95 + (sin(t * B + 1.5) > 0.8 ? -25 : 0), expr: 'happy' }),
    drum: t => ({ armL: -30 + sin(t * B * 2) * 35, armR: -30 - sin(t * B * 2) * 35, dy: -abs(sin(t * B)) * 4 }),
    tap: t => ({ armR: -55 + abs(sin(t * B)) * 35, rot: sin(t * B) * 3 }),
    blow: t => ({ sq: 1 + sin(t * B) * 0.05, rot: 4, expr: 'surprised' }),
    gulp: t => ({ sq: 1 + sin(t * B) * 0.08, expr: 'surprised' }),
    pant: t => ({ dy: -abs(sin(t * B * 2.2)) * 5, armL: 10, armR: 10, expr: 'happy' }),
    fingers: t => ({ armL: -45 + sin(t * 13) * 16, armR: -45 - sin(t * 13) * 16, expr: 'happy' }),
    jiggle: t => ({ sq: 1 + sin(t * 15) * 0.07, rot: sin(t * 7) * 3, expr: 'happy' }),
    kick: t => ({ rot: -sin(t * B) * 9, dy: -Math.max(0, sin(t * B)) * 10, armL: -30, armR: 20 }),
    lick: t => ({ armR: -85 + sin(t * B) * 8, sq: 1 + abs(sin(t * B)) * 0.04, expr: 'happy' }),
    rub: t => ({ armL: 20 + sin(t * 6) * 16, armR: 20 + cos(t * 6) * 16, expr: 'happy' }),
    plane: t => ({ armL: -85, armR: -85, rot: sin(t * B * 0.5) * 12 }),
    surprise: t => ({ armL: -115, armR: -115, dy: -abs(sin(t * B)) * 6, expr: 'surprised' }),
    poke: t => ({ armR: -50 + (sin(t * B) > 0.6 ? -40 : 0), armL: -10 }),
    flap: t => ({ armL: -20 - abs(sin(t * B * 2)) * 45, armR: -20 - abs(sin(t * B * 2)) * 45, dy: -abs(sin(t * B)) * 6, expr: 'happy' }),
    claws: t => ({ armL: -120 + sin(t * B) * 12, armR: -120 - sin(t * B) * 12, rot: sin(t * B) * 4, expr: 'surprised' }),
    snake: t => ({ rot: sin(t * B) * 11, armR: -40 + sin(t * B * 2) * 30, armL: 10 }),
    tick: t => ({ rot: (sin(t * B) > 0 ? 1 : -1) * 13, armL: -10, armR: -10 }),
    umbrella: t => ({ armR: -135, armL: 10, rot: sin(t * B) * 4, expr: 'happy' }),
    zoom: t => ({ rot: 10, armL: -60 + sin(t * 9) * 18, armR: -60 - sin(t * 9) * 18, dy: -abs(sin(t * 14)) * 2 }),
    wind: t => ({ rot: sin(t * B * 0.5) * 16, armL: -60 + sin(t * B * 0.5) * 30, armR: -60 + sin(t * B * 0.5) * 30 }),
    cross: t => ({ armL: 70, armR: 70, rot: sin(t * B) * 5, sq: 1 + abs(sin(t * B)) * 0.03 }),
    yawn: t => ({ armL: -130 * abs(sin(t * 1.3)), armR: -130 * abs(sin(t * 1.3)), sq: 1 + abs(sin(t * 1.3)) * 0.06, expr: 'sleepy' }),
    buzz: t => ({ armL: -30 + sin(t * 32) * 20, armR: -30 + sin(t * 32) * 20, dy: sin(t * 3) * -8, rot: sin(t * 2.2) * 6, expr: 'happy' }),
  };
  LP.MOVES = MOVES;

  class Pip {
    constructor(svg, opts) {
      this.svg = svg; svg.setAttribute('viewBox', '0 -70 224 320'); svg.innerHTML = SVG;
      // each instance needs its own gradient ids
      const uid = 'p' + Math.random().toString(36).slice(2, 7);
      svg.innerHTML = svg.innerHTML.replace(/P_/g, uid + '_');
      const q = s => svg.querySelector(s), qa = s => Array.from(svg.querySelectorAll(s));
      this.rig = q('.p-rig'); this.body = q('.p-body'); this.armL = q('.p-armL'); this.armR = q('.p-armR');
      this.sprout = q('.p-sprout'); this.face = q('.p-face'); this.pupils = qa('.p-pupil'); this.lids = qa('.p-lid');
      this.eyes = { open: q('.p-eyes-open'), happy: q('.p-eyes-happy'), squeeze: q('.p-eyes-squeeze'), star: q('.p-eyes-star') };
      this.browL = q('.p-browL'); this.browR = q('.p-browR'); this.mouths = {};
      qa('.m').forEach(m => { const k = m.getAttribute('class').split(' ')[1].slice(2); this.mouths[k] = m; });
      this.tongue = q('.m-tongue'); this.hat = q('.p-hat'); this.shadow = q('.p-shadow');
      this.look = { x: 0, y: 0 }; this.lookCur = { x: 0, y: 0 };
      this.expr = 'neutral'; this.exprUntil = 0; this.lidBase = 0; this.blinkT = 0; this.nextBlink = 1500;
      this.anim = null; this.mouthState = 'smile'; this.visT = 0; this.vis = 'open';
      this.spr = { y: 0, vy: 0, sx: 1, vsx: 0, rot: 0, vrot: 0, armL: 0, armR: 0, sprout: 0, vsprout: 0 };
      this.nextIdle = performance.now() + 3000; this.idle = !opts || opts.idle !== false;
      this.setHat(LP.S.hat);
    }
    setHat(key) {
      this.hat.innerHTML = '';
      const h = HATS[key]; if (!h) return;
      const im = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      im.setAttribute('href', h.img); im.setAttribute('x', h.x); im.setAttribute('y', h.y); im.setAttribute('width', h.w); im.setAttribute('height', h.w);
      this.hat.appendChild(im);
    }
    lookAtEl(el) { if (!el) return; const r = el.getBoundingClientRect(); this.lookAt(r.left + r.width / 2, r.top + r.height / 2); }
    lookAt(x, y) {
      const r = this.svg.getBoundingClientRect(); if (!r.width) return;
      const dx = x - (r.left + r.width * 0.5), dy = y - (r.top + r.height * 0.42), d = Math.hypot(dx, dy) || 1;
      this.look = { x: (dx / d) * 7, y: (dy / d) * 6 };
    }
    express(name, ms) { this.expr = name; this.exprUntil = ms ? performance.now() + ms : 0; }
    // physical actions add impulses to the spring rig
    act(name) {
      const s = this.spr;
      if (LP.reduced && name !== 'point') return;
      if (name === 'jump') { s.vy -= 9; s.vsx -= 0.06; }
      else if (name === 'hop') { s.vy -= 5; }
      else if (name === 'land') { s.vsx += 0.12; }
      else if (name === 'shake') { this.anim = { t: 0, dur: 600, kind: 'shake' }; }
      else if (name === 'dance') { this.anim = { t: 0, dur: 1700, kind: 'dance' }; s.vy -= 7; }
      else if (name === 'wave') { this.anim = { t: 0, dur: 1400, kind: 'wave' }; }
      else if (name === 'point') { this.anim = { t: 0, dur: 1300, kind: 'point' }; }
      else if (name === 'yawn') { this.anim = { t: 0, dur: 1800, kind: 'yawn' }; this.express('sleepy', 1800); }
      else if (name === 'giggle') { this.anim = { t: 0, dur: 700, kind: 'giggle' }; this.express('happy', 900); }
    }
    // a sound action, e.g. move('snake', 3600)
    move(kind, dur) {
      if (!MOVES[kind]) return;
      this.anim = { t: 0, dur: dur || 3600, kind: 'move', move: kind };
      const e = MOVES[kind](0).expr; if (e) this.express(e, dur || 3600);
    }
    setEyes(k) { for (const n in this.eyes) this.eyes[n].style.display = n === k ? '' : 'none'; }
    setMouth(k) {
      if (this.mouthState === k) return; this.mouthState = k;
      for (const n in this.mouths) this.mouths[n].style.display = n === k ? '' : 'none';
      this.tongue.style.display = k === 'big' || k === 'open' ? '' : 'none';
    }
    update(now, dt, level) {
      const s = this.spr, k = Math.min(dt, 40) / 16.67;
      if (this.exprUntil && now > this.exprUntil) { this.expr = 'neutral'; this.exprUntil = 0; }
      // springs
      s.vy += (-s.y * 0.12) * k; s.vy *= Math.pow(0.82, k); s.y += s.vy * k;
      if (s.y < -2 && s.vy > 0 && s.y + s.vy * k >= 0) s.vsx += 0.1;
      s.vsx += ((1 - s.sx) * 0.2) * k; s.vsx *= Math.pow(0.78, k); s.sx += s.vsx * k;
      s.vsprout += ((-s.sprout) * 0.08 - s.vy * 0.15) * k; s.vsprout *= Math.pow(0.9, k); s.sprout += s.vsprout * k;
      let rot = 0, armL = 0, armR = 0, bob = Math.sin(now / 420) * 1.2, dy = 0, sq = 1;
      const a = this.anim;
      if (a) {
        a.t += dt; const p = a.t / a.dur;
        if (p >= 1) this.anim = null;
        else if (a.kind === 'move') {
          // reduced motion: hold one still pose for the move instead of bouncing
          const m = MOVES[a.move](LP.reduced ? 0.25 : a.t / 1000);
          // ease in and out so a move starts and ends at rest
          const env = Math.min(1, p * 8, (1 - p) * 8);
          rot = (m.rot || 0) * env; armL = (m.armL || 0) * env; armR = (m.armR || 0) * env; dy = (m.dy || 0) * env; sq = 1 + ((m.sq || 1) - 1) * env;
          if (LP.reduced) { rot = 0; dy = 0; sq = 1; }
        }
        else if (a.kind === 'shake') rot = Math.sin(p * Math.PI * 6) * 8 * (1 - p);
        else if (a.kind === 'dance') { rot = Math.sin(p * Math.PI * 4) * 12; armL = Math.sin(p * Math.PI * 8) * 40 - 30; armR = -Math.sin(p * Math.PI * 8) * 40 + 30; if (Math.abs(Math.sin(p * Math.PI * 4)) > 0.98 && s.y > -1) s.vy -= 4; }
        else if (a.kind === 'wave') armR = -70 + Math.sin(p * Math.PI * 8) * 25;
        else if (a.kind === 'point') armR = -95 * Math.min(1, p * 5) * (p > 0.85 ? (1 - p) / 0.15 : 1);
        else if (a.kind === 'yawn') { armL = -60 * Math.sin(p * Math.PI); armR = 60 * Math.sin(p * Math.PI); }
        else if (a.kind === 'giggle') rot = Math.sin(p * Math.PI * 10) * 4;
      }
      // arms that fold inward (cross, rub) are drawn in front of the belly while the move runs
      const front = !!(this.anim && this.anim.kind === 'move' && (this.anim.move === 'cross' || this.anim.move === 'rub'));
      if (front !== this.armsFront) {
        this.armsFront = front;
        const ref = front ? this.face : this.sprout;
        this.body.insertBefore(this.armL, ref); this.body.insertBefore(this.armR, ref);
      }
      const follow = a && a.kind === 'move' ? 0.45 : 0.25; // moves track their arms more tightly
      s.armL += (armL - s.armL) * follow * k; s.armR += (armR - s.armR) * follow * k;
      const sy = 2 - s.sx;
      this.body.setAttribute('transform', `translate(112 ${(238 + s.y + bob + dy).toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${(s.sx * (2 - sq)).toFixed(3)} ${(sy * sq).toFixed(3)}) translate(-112 -238)`);
      this.shadow.setAttribute('rx', (66 * (1 + Math.min(0, s.y) / 120)).toFixed(1));
      // shoulders sit at the body edge so a raised arm swings out, not behind the body
      this.armL.setAttribute('transform', `rotate(${(-s.armL).toFixed(1)} 30 156)`);
      this.armR.setAttribute('transform', `rotate(${(s.armR).toFixed(1)} 194 156)`);
      this.sprout.setAttribute('transform', `rotate(${(s.sprout * 3 + Math.sin(now / 700) * 4).toFixed(1)} 112 40)`);
      // eyes follow
      this.lookCur.x += (this.look.x - this.lookCur.x) * 0.15 * k; this.lookCur.y += (this.look.y - this.lookCur.y) * 0.15 * k;
      const lx = this.lookCur.x.toFixed(2), ly = this.lookCur.y.toFixed(2);
      this.pupils.forEach(p => p.setAttribute('transform', `translate(${lx} ${ly})`));
      this.face.setAttribute('transform', `translate(${(this.lookCur.x * 0.4).toFixed(2)} ${(this.lookCur.y * 0.3).toFixed(2)})`);
      // expression
      const e = this.expr;
      const eyeKind = e === 'happy' || e === 'proud' ? 'happy' : e === 'oops' ? 'squeeze' : e === 'star' ? 'star' : 'open';
      this.setEyes(eyeKind);
      let brow = 0, browTilt = 0;
      if (e === 'surprised') brow = -8; else if (e === 'thinking') { brow = -4; browTilt = 1; } else if (e === 'sleepy') brow = 3; else if (e === 'oops') brow = -3;
      this.browL.setAttribute('transform', `translate(0 ${brow + (browTilt ? 0 : 0)})`);
      this.browR.setAttribute('transform', `translate(0 ${brow - browTilt * 6})`);
      // blink + lids
      this.blinkT += dt;
      let lid = e === 'sleepy' ? 0.55 : e === 'surprised' ? -0.1 : 0;
      if (this.blinkT > this.nextBlink) { const bp = (this.blinkT - this.nextBlink) / 140; if (bp >= 1) { this.blinkT = 0; this.nextBlink = 1800 + Math.random() * 3500; if (Math.random() < 0.2) this.nextBlink = 200; } else lid = Math.max(lid, Math.sin(bp * Math.PI)); }
      const lidY = -64 + Math.max(0, lid) * 60;
      this.lids.forEach(l => l.setAttribute('transform', `translate(0 ${lidY.toFixed(1)})`));
      // mouth: audio-driven shapes while speaking, expression shape otherwise
      if (level > 0.06) {
        this.visT -= dt;
        if (this.visT <= 0) { this.visT = 70 + Math.random() * 60; this.vis = level > 0.45 ? LP.rand(['big', 'open', 'round', 'ee']) : level > 0.2 ? LP.rand(['open', 'small', 'ee', 'round']) : 'small'; }
        this.setMouth(this.vis);
      } else {
        this.setMouth(e === 'happy' || e === 'proud' || e === 'star' ? 'big' : e === 'surprised' ? 'round' : e === 'oops' ? 'wobble' : e === 'thinking' ? 'flat' : e === 'sleepy' ? 'round' : 'smile');
      }
      // idle life
      if (this.idle && !this.anim && now > this.nextIdle && !LP.speaking) {
        this.nextIdle = now + 4000 + Math.random() * 5000;
        const quiet = now - LP.lastAct;
        if (quiet > 25000) this.act('yawn');
        else {
          const pick = LP.rand(['look', 'look', 'blink2', 'wave', 'hop', 'think']);
          if (pick === 'look') this.look = { x: (Math.random() - 0.5) * 14, y: (Math.random() - 0.5) * 8 };
          else if (pick === 'blink2') { this.blinkT = this.nextBlink; }
          else if (pick === 'wave') this.act('wave');
          else if (pick === 'hop') this.act('hop');
          else if (pick === 'think') this.express('thinking', 1400);
        }
      }
    }
  }
  LP.Pip = Pip;
})();
