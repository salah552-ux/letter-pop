/* The scenes: title, island hub, Letter Garden, Bubble Pop, Hungry Gobble, Sound Hunt, Sticker Book, Hats. */
(function () {
  'use strict';
  const LP = window.LP, $ = LP.$, D = LP.DATA, ABC = LP.ABC;
  const SAME = { c: 'kq', k: 'cq', q: 'ck' }; // letters that sound (nearly) the same must never be distractors for each other
  const sameSound = (a, b) => a === b || (SAME[a] || '').includes(b);
  const chrome = (home, counters, dock, pip) => {
    $('#homeBtn').hidden = !home; $('#counters').hidden = !counters; LP.showDock(dock); LP.showPip(pip);
    $('#kidsPill').hidden = true;   // the start screen shows it
    LP.updateCounters(); LP.clearTileMarks();
  };
  const clearPlay = () => { $('#onPlinth').innerHTML = ''; $('#playTop').innerHTML = ''; $('#choices').innerHTML = ''; $('#choices').hidden = true; LP.hideRibbon(); $('#ribbon').classList.remove('name'); };
  LP.box = l => LP.S.boxes[l] || 0;
  LP.bump = (l, d) => { LP.S.boxes[l] = Math.max(0, Math.min(4, LP.box(l) + d)); LP.save(); };
  // pick a target sound: teaching order, a window that grows with progress, weaker sounds more often
  LP.pickTarget = function (avoid) {
    const n = Math.min(26, Math.max(6, LP.S.found.length + 3));
    const pool = D.order.slice(0, n).filter(l => !(avoid || []).includes(l));
    const w = pool.map(l => 5 - LP.box(l));
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) return pool[i]; }
    return pool[0];
  };
  LP.distractors = function (l, n) {
    const pool = LP.shuffle(ABC.filter(x => !sameSound(x, l) && !(x === 'b' && l === 'd') && !(x === 'd' && l === 'b')));
    // early on keep distractors from the sounds she is meeting, so choices feel familiar
    const known = pool.filter(x => D.order.indexOf(x) < Math.max(8, LP.S.found.length + 4));
    return (known.length >= n ? known : pool).slice(0, n);
  };
  // put a letter and its picture on the stage plinth, popping the old ones away
  LP.stageLetter = function (sc, l, word, motion, opts) {
    const host = $('#onPlinth');
    host.querySelectorAll('.press-hint').forEach(h => h.remove());
    host.querySelectorAll('.jelly-wrap, .pic').forEach(old => { old.classList.add('leave'); setTimeout(() => old.remove(), 260); });
    const j = LP.jellyLetter(l, opts); j.classList.add('drop');
    const p = word ? LP.picture(word, motion) : null;
    host.appendChild(j); if (p) host.appendChild(p);
    sc.after(LP.reduced ? 0 : 380, () => {
      const r = j.getBoundingClientRect(); LP.dust(r.left + r.width / 2, r.bottom - r.height * 0.1, r.width); LP.SFX.thud();
      LP.pip.act('land'); LP.restart($('#stage'), 'impact');
    });
    j.addEventListener('pointerdown', () => sc.onRepeat && sc.onRepeat());
    if (p) p.addEventListener('pointerdown', () => { LP.restart(p, 'boing'); if (!sc.busy) LP.say(['w_' + word]); });
    return { j, p };
  };
  const ctr = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

  /* ================= TITLE ================= */
  LP.defineScene('title', {
    root: $('#sc-title'),
    enter() {
      chrome(false, false, false, false);
      $('#kidsPill').hidden = false;   // children: who's playing, and adding a child
      const tw = $('#titleWord'); tw.innerHTML = '';
      'Letter Pop'.split('').forEach((ch, i) => {
        const s = LP.el('span', ch === ' ' ? 'tw-gap' : 'tw-l'); s.textContent = ch;
        const c = LP.colorOf('abcdefghij'[i % 10]); s.style.setProperty('--c', c.hue); s.style.setProperty('--d', c.deep); s.style.animationDelay = (0.25 + i * 0.09) + 's';
        tw.appendChild(s);
      });
      if (!this.pip) { this.pip = new LP.Pip($('#titlePip')); LP.frameHooks.push((t, dt) => { if (LP.scene === this) this.pip.update(t, dt, 0); }); }
      this.pip.dress(LP.S);   // whatever the child put on in Dress up since this Pip was made
      this.after(900, () => this.pip.act('wave'));
    },
    onLetter() { if (!$('#playBtn').disabled) LP.startGame(); },
    onRepeat() { if (!$('#playBtn').disabled) LP.startGame(); },
  });

  /* ================= HUB ================= */
  const GAMES = [
    { id: 'garden', name: 'Letter Garden', img: 'img/ui_garden.png', clip: 'p_g_garden' },
    { id: 'bubbles', name: 'Bubble Pop', img: 'img/ui_bubbles.png', clip: 'p_g_bubbles' },
    { id: 'gobble', name: 'Hungry Gobble', img: null, clip: 'p_g_gobble' },
    { id: 'hunt', name: 'Sound Hunt', img: 'img/ui_hunt.png', clip: 'p_g_hunt' },
    { id: 'trace', name: 'Trace It', img: 'img/ui_pencil.png', clip: 'p_g_trace' },
    { id: 'words', name: 'Magic Words', img: 'img/ui_wand.png', clip: 'p_g_words' },
  ];
  let gobN = 0;
  LP.gobbleSVG = () => { const gid = 'gbg' + (++gobN); return `
    <svg class="gobble" viewBox="0 0 240 220" aria-hidden="true">
      <defs><radialGradient id="${gid}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#8ef0c9"/><stop offset=".6" stop-color="#2ec4a0"/><stop offset="1" stop-color="#1a8f78"/></radialGradient></defs>
      <ellipse cx="120" cy="212" rx="80" ry="8" fill="rgba(42,35,66,.2)"/>
      <g class="gb-body">
        <path d="M70 50 L58 14 L92 40Z M170 50 L182 14 L148 40Z" fill="#ffd23f" stroke="#e09a00" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="88" cy="204" rx="22" ry="11" fill="#16806b"/><ellipse cx="152" cy="204" rx="22" ry="11" fill="#16806b"/>
        <path d="M120 28 C180 28 214 74 214 128 C214 182 176 208 120 208 C64 208 26 182 26 128 C26 74 60 28 120 28Z" fill="url(#${gid})"/>
        <g fill="#24a88a" opacity=".5"><circle cx="60" cy="100" r="6"/><circle cx="180" cy="96" r="5"/><circle cx="190" cy="150" r="7"/><circle cx="50" cy="160" r="5"/></g>
        <g class="gb-eye"><ellipse cx="120" cy="86" rx="34" ry="32" fill="#fff" stroke="#16806b" stroke-width="4"/><circle class="gb-pupil" cx="120" cy="90" r="15" fill="#2a2342"/><circle cx="126" cy="83" r="5" fill="#fff"/><path class="gb-lid" d="M84 86 Q120 40 156 86 Z" fill="#2ec4a0" opacity="0"/></g>
        <g class="gb-mouth" transform="translate(120 150)">
          <path class="gb-mouth-in" d="M-56 -6 Q0 0 56 -6 Q48 44 0 50 Q-48 44 -56 -6Z" fill="#5a1f3e"/>
          <ellipse cx="0" cy="34" rx="26" ry="12" fill="#ff6f91"/>
          <path d="M-44 -4 L-34 12 L-24 -2 M24 -2 L34 12 L44 -4" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
        </g>
      </g>
    </svg>`; };
  let suggest = 0;
  LP.defineScene('hub', {
    root: $('#sc-hub'),
    enter(p) {
      chrome(false, true, false, true);
      LP.showWhoBtn();
      const g = $('#hubGrid'); g.innerHTML = '';
      const sug = GAMES[suggest % GAMES.length].id;
      GAMES.forEach((gm, i) => {
        const b = LP.el('button', 'game-card' + (gm.id === sug ? ' suggested' : '')); b.type = 'button'; b.dataset.id = gm.id;
        b.style.animationDelay = i * 0.08 + 's';
        b.innerHTML = `<div class="gc-art">${gm.img ? `<img src="${gm.img}" alt="" draggable="false">` : LP.gobbleSVG()}</div><span class="gc-name">${gm.name}</span>`;
        b.addEventListener('click', () => { b.blur(); LP.SFX.tap(); suggest++; LP.go(gm.id); });
        g.appendChild(b);
      });
      $('#stickersBtn').onclick = () => { LP.SFX.tap(); LP.go('stickers'); };
      $('#hatsBtn').onclick = () => { LP.SFX.tap(); LP.go('hats'); };
      this.updateEgg();
      const nm = LP.niceName(), name = LP.nameSeq();
      LP.bubble('<img class="sb-img" src="img/ui_hand.png" alt="">', (p.first || p.back) && nm ? `Hi ${nm}! Which game shall we play?` : 'Which game shall we play?');
      LP.pip.express('happy', 1200); LP.pip.act('wave');
      this.after(150, () => { const card = $(`.game-card[data-id="${sug}"]`); LP.pip.lookAtEl(card); });
      // a greeting recorded whole with her name, else the name joined into the greeting, else no name
      const greet = (kind, pre, post, plain) => {
        const whole = LP.nameLine(kind);
        if (whole) return [whole, { gap: 300 }, 'p_pick'];
        return name.length ? [pre, { gap: 60 }].concat(name, post ? [{ gap: 200 }, post] : [], [{ gap: 300 }, 'p_pick']) : [plain, { gap: 300 }, 'p_pick'];
      };
      const intro = p.first ? LP.say(greet('hi', 'p_hi_pre', 'p_hi_post', 'p_hi'))
        : p.back ? LP.say(greet('back', 'p_back_pre', null, 'p_back'))
          : LP.say(['p_pick']);
      if (LP.S.eggs) intro.then(ok => { if (ok && this.alive()) this.after(400, () => LP.say(['p_egg'])); });
      if (LP.S.finalePending) this.after(600, () => LP.runFinale(this));
    },
    updateEgg() {
      // eggs earned by stickers found before clothes came out of eggs too
      const due = LP.eggsDue(); if (LP.S.eggs < due) { LP.S.eggs = due; LP.save(); }
      const egg = $('#egg'); egg.hidden = !LP.S.eggs; egg.dataset.taps = 0; egg.classList.remove('cracked', 'shake');
      $('#eggCount').textContent = LP.S.eggs > 1 ? LP.S.eggs : '';
      egg.onclick = () => this.tapEgg();
    },
    tapEgg() {
      const egg = $('#egg');
      if (egg.classList.contains('cracked') || !LP.S.eggs) return;
      const n = +egg.dataset.taps + 1; egg.dataset.taps = n;
      LP.flash(egg, 'shake', 'eggShake'); LP.SFX.crack();
      if (n < 3) return;
      // the next hat or piece of clothing, which Pip puts on straight away
      const next = LP.giveNext();
      LP.S.eggs = Math.max(0, LP.S.eggs - 1);
      LP.save();
      const c = ctr(egg); LP.burst(c.x, c.y, { n: 50 }); LP.SFX.fanfare();
      egg.classList.add('cracked');
      if (next) { LP.pip.dress(LP.S); LP.pip.act('dance'); LP.pip.express('star', 1800); }
      // "Wow! A new hat! Thank you!" only suits a hat: new clothes get "Do I look good?" on its own
      LP.say(next && !LP.HATS[next] ? ['p_hat_on'] : ['p_egg_open', { gap: 300 }, 'p_hat_on']);
      this.after(1500, () => this.updateEgg());
    },
    onLetter(l) { suggest++; LP.go('garden', { letter: l }); },
    onRepeat() { LP.say(['p_pick']); },
    onPip() { LP.say(['p_pick']); },
    onOther() { LP.SFX.boop(); },
  });

  /* ================= LETTER GARDEN ================= */
  const MILESTONES = { 5: 'p_m5', 10: 'p_m10', 15: 'p_m15', 20: 'p_m20' };
  // called by LP.plant the moment a new flower is planted (any game). The celebration waits for the
  // current line to finish so it does not cut off the letter's sound.
  LP.celebrate = function (sc, n) {
    if (!MILESTONES[n] && n !== 26) return;
    sc.after(2600, () => {
      if (n === 26) { LP.runFinale(sc); return; }
      LP.fireworks(sc, 5); LP.pip.act('dance'); LP.pip.express('star', 2000); LP.SFX.fanfare();
      if (!LP.speaking) LP.say([MILESTONES[n]]);
    });
  };
  LP.runFinale = function (sc) {
    if (!LP.S.finalePending) return;
    LP.S.finalePending = false; LP.save();
    LP.fireworks(sc, 10); LP.confettiRain(); LP.SFX.fanfare(); LP.pip.act('dance'); LP.pip.express('star', 3000);
    LP.say(['p_m26']);
    sc.after(1800, () => { $('#finaleOv').hidden = false; });
  };
  LP.defineScene('garden', {
    root: $('#sc-play'),
    enter(p) {
      chrome(true, true, true, true); clearPlay();
      this.cur = null; this.ix = {}; this.visit = (this.visit || 0) + 1;
      const host = $('#onPlinth');
      // the big A B C are buttons too: a child taps those first
      const abc = ['a', 'b', 'c'].map(l => `<button type="button" class="key" data-l="${l}" aria-label="letter ${l}">${LP.disp(l)}</button>`).join('');
      host.innerHTML = `<div class="press-hint"><div class="keys">${abc}</div><div class="ph-text">Press any letter!</div></div>`;
      host.querySelectorAll('.press-hint .key').forEach(k => k.addEventListener('pointerdown', e => {
        e.preventDefault(); LP.unlockAudio();
        const l = k.dataset.l; LP.flash(LP.tiles[l], 'press', 'tilePress'); this.onLetter(l, 'tap', LP.tiles[l]);
      }));
      LP.bubble('<img class="sb-img" src="img/ui_garden.png" alt="">', 'Press any letter, and watch it grow!');
      if (p.letter) this.show(p.letter); else LP.say(['p_g_garden']);
    },
    show(l, repeat) {
      // the first letter of her name gets her name as its very first word
      const isName = l === LP.nameLetter();
      const words = isName ? [{ w: '__name', m: 'spin' }].concat(LP.wordsOf(l)) : LP.wordsOf(l);
      // the list grows or shrinks by one when the name changes, so keep the saved position inside it
      if (this.ix[l] !== undefined && this.ix[l] >= words.length) this.ix[l] = 0;
      if (!repeat || this.ix[l] === undefined) this.ix[l] = this.ix[l] === undefined ? 0 : (this.ix[l] + 1) % words.length;
      const { w, m } = words[this.ix[l]];
      this.cur = l; this.word = w;
      if (!repeat) LP.trackSeen(l);
      if (w === '__name') { this.showName(l, repeat); return; }
      const { j } = LP.stageLetter(this, l, w, m);
      LP.ribbon(w, l);
      this.pencil(l);
      LP.clearTileMarks(); LP.markTile(l, 'now', true);
      LP.bubble(LP.glyphChip(l), l === 'x' ? `${LP.disp('x')} says "ks", like fox` : `${LP.disp(l)} says its sound, like ${w}`);
      LP.pip.act('point'); LP.pip.lookAtEl(j); LP.pip.express('happy', 900);
      LP.SFX.pop(); LP.SFX.chime(ABC.indexOf(l));
      this.after(420, () => { const c = ctr(j); LP.burst(c.x, c.y, { n: 26, letter: l }); });
      const line = LP.say(LP.letterLine(l, w));
      if (!repeat && !LP.S.found.includes(l)) this.after(900, () => LP.plant(this, l, j));
      // the first time she meets a letter, Pip shows its action straight after the sound
      // (but not when this letter brings a milestone celebration; the action waits for next time)
      const nextN = LP.S.found.length + 1, celebrating = !repeat && !LP.S.found.includes(l) && (MILESTONES[nextN] || nextN === 26);
      if (!repeat && !celebrating && !(LP.S.acted || []).includes(l)) {
        const v = this.visit;
        line.then(ok => { if (ok && this.alive() && this.visit === v && this.cur === l) this.after(300, () => { if (this.cur === l) LP.doAction(this, l); }); });
      }
    },
    // "E ... Evie starts with E! That's the first letter of your name!" with a crown and golden sparkles
    showName(l, repeat) {
      const nm = LP.niceName();
      const { j, p } = LP.stageLetter(this, l, null);
      const crown = LP.el('div', 'pic name-pic'); crown.innerHTML = '<div class="pic-shadow"></div><div class="pic-move e-spin"><div class="pic-loop l-spin"><img src="img/hat_crown.png" alt="" draggable="false"></div></div>';
      $('#onPlinth').appendChild(crown);
      const r = $('#ribbon'); r.innerHTML = ''; r.hidden = false; r.classList.add('name'); r.style.setProperty('--len', [...nm].length);
      [...nm].forEach((ch, i) => { const s = LP.el('span', 'rb' + (i === 0 ? ' hit' : '')); s.textContent = ch; s.style.animationDelay = i * 0.06 + 's'; if (!i) { s.style.setProperty('--c', '#e0a100'); s.style.setProperty('--d', '#9a6a00'); } r.appendChild(s); });
      LP.restart(r, 'show');
      this.pencil(l);
      LP.clearTileMarks(); LP.markTile(l, 'now', true);
      LP.bubble(LP.glyphChip(l), `${nm} starts with ${LP.disp(l)}!`);
      LP.pip.act('dance'); LP.pip.express('star', 1600); LP.pip.lookAtEl(j);
      LP.SFX.fanfare();
      this.after(420, () => { const c = ctr(j); LP.burst(c.x, c.y, { n: 50, colors: ['#ffd23f', '#ffb800', '#fff3b0', '#ffffff'] }); });
      const whole = LP.nameLine('start');
      LP.say(whole ? [whole] : LP.nameSeq().concat([{ gap: 200 }, 'p_starts_with', { gap: 120 }, 'n_' + l, { gap: 350 }, 'p_name_letter']));
      if (!repeat && !LP.S.found.includes(l)) this.after(900, () => LP.plant(this, l, j));
    },
    // a small pencil on the stage opens Trace It for this letter
    pencil(l) {
      let b = $('#onPlinth .trace-btn');
      if (!b) { b = LP.el('button', 'trace-btn', '<img src="img/ui_pencil.png" alt="">'); b.type = 'button'; b.setAttribute('aria-label', 'trace this letter'); $('#onPlinth').appendChild(b); }
      b.onclick = e => { e.currentTarget.blur(); LP.SFX.tap(); LP.go('trace', { letter: l }); };
      // and a "moves" button: Pip does the letter's action again
      let m = $('#onPlinth .act-btn');
      if (!m) { m = LP.el('button', 'act-btn', '<img src="img/ui_moves.png" alt="">'); m.type = 'button'; m.setAttribute('aria-label', 'do the action'); $('#onPlinth').appendChild(m); }
      m.onclick = e => { e.currentTarget.blur(); LP.SFX.tap(); LP.doAction(this, l); };
    },
    onLetter(l) { this.show(l); },
    onRepeat() { if (this.cur) this.show(this.cur, true); else LP.say(['p_press']); },
    onPip() { this.onRepeat(); },
    onOther() { LP.SFX.boop(); LP.restart($('#onPlinth'), 'shake'); LP.pip.express('surprised', 700); if (!LP.speaking) LP.say([LP.rand(['p_key1', 'p_key2'])]); },
    onBack() { LP.go('hub', { back: false }); },
    exit() { $('#finaleOv').hidden = true; },
  });

  /* ================= BUBBLE POP ================= */
  LP.defineScene('bubbles', {
    root: $('#sc-bubbles'),
    enter() {
      chrome(true, true, true, true);
      this.field = $('#bubbleField'); this.field.innerHTML = '';
      this.bubbles = []; this.round = 0; this.lastSpawn = 0; this.lastWrongVoice = 0; this.visit = (this.visit || 0) + 1;
      if (!this.hooked) { this.hooked = true; LP.frameHooks.push((t, dt) => { if (LP.scene === this) this.tick(t, dt); }); }
      this.newRound(true);
    },
    newRound(first) {
      this.round++;
      this.target = LP.pickTarget(this.target ? [this.target] : []);
      this.need = 5; this.popped = 0; this.playing = true; this.misses = 0; this.mixed = {};
      const l = this.target, c = LP.colorOf(l);
      $('#targetCard').innerHTML = `<button class="tc" type="button" aria-label="hear the sound again"><span class="tc-say">Pop</span>${LP.glyphChip(l, 'big')}<span class="tc-dots">${'<i></i>'.repeat(this.need)}</span></button>`;
      $('#targetCard .tc').onclick = e => { e.currentTarget.blur(); this.onRepeat(); };
      LP.clearTileMarks(); LP.markTile(l, 'now', true);
      LP.bubble(LP.glyphChip(l), 'Pop the bubbles that say this sound!');
      const seq = (first ? ['p_g_bubbles', { gap: 200 }] : []).concat(['p_pop_q', { gap: 150 }, 's_' + l, { gap: 220 }, 's_' + l]);
      LP.say(seq);
      LP.pip.lookAtEl($('#targetCard'));
    },
    spawn(now) {
      const fh = this.field.clientHeight, fw = this.field.clientWidth;
      const alive = this.bubbles.filter(b => !b.dead);
      if (alive.length >= 7) return;
      const hasTarget = alive.some(b => b.l === this.target);
      const isT = !hasTarget || Math.random() < 0.42;
      const l = isT ? this.target : LP.rand(LP.distractors(this.target, 5));
      const size = Math.max(64, Math.min(112, fw / 6.5));
      const el = LP.el('button', 'bub'); el.type = 'button'; el.textContent = LP.disp(l); el.setAttribute('aria-label', 'bubble ' + l);
      const c = LP.colorOf(l); el.style.setProperty('--c', c.hue); el.style.setProperty('--d', c.deep);
      el.style.width = el.style.height = size + 'px';
      // keep new bubbles away from the ones already rising so taps are clear
      let x = 0; for (let k = 0; k < 8; k++) { x = size * 0.6 + Math.random() * (fw - size * 1.2); if (!alive.some(b => Math.abs(b.x - x) < size && b.y > fh - size * 2)) break; }
      const b = { el, l, x, y: fh + size, size, sp: (fh / 9.5) * (0.85 + Math.random() * 0.3), ph: Math.random() * 6, dead: false };
      el.addEventListener('pointerdown', e => { e.preventDefault(); this.tapBubble(b); });
      this.field.appendChild(el); this.bubbles.push(b);
    },
    tick(now, dt) {
      if (LP.paused) return;
      if (this.playing && now - this.lastSpawn > 850) { this.lastSpawn = now; this.spawn(now); }
      for (const b of this.bubbles) {
        if (b.dead) continue;
        b.y -= (b.sp * dt) / 1000;
        const x = b.x + Math.sin(now / 900 + b.ph) * 14;
        b.el.style.transform = `translate(${x - b.size / 2}px, ${b.y - b.size / 2}px)`;
        if (b.y < -b.size) { b.dead = true; b.el.remove(); }
      }
      this.bubbles = this.bubbles.filter(b => !b.dead || b.el.isConnected);
    },
    popB(b, good) {
      b.dead = true;
      const r = b.el.getBoundingClientRect();
      LP.burst(r.left + r.width / 2, r.top + r.height / 2, { n: good ? 18 : 8, spread: 0.6, colors: ['#ffffff', '#bfe8ff', LP.colorOf(b.l).hue] });
      b.el.classList.add('popped'); setTimeout(() => b.el.remove(), 300);
      LP.SFX.bubble();
    },
    tapBubble(b) {
      if (b.dead || !this.playing) return;
      if (b.l === this.target) this.hit(b);
      else this.miss(b);
    },
    hit(b) {
      this.popB(b, true); this.popped++;
      const dots = LP.$$('#targetCard .tc-dots i'); if (dots[this.popped - 1]) dots[this.popped - 1].classList.add('on');
      LP.pip.express('happy', 600); LP.pip.act('hop');
      if (!LP.speaking) LP.say(['s_' + this.target]);
      if (this.popped >= this.need) this.win();
    },
    miss(b) {
      LP.restart(b.el, 'wobble'); LP.SFX.boing(); this.misses++;
      // each wrong letter counts once per round, however many times it is tapped
      if (!this.mixed[b.l]) { this.mixed[b.l] = 1; LP.trackMix(this.target, sameSound(b.l, this.target) ? null : b.l); }
      LP.pip.act('shake'); LP.pip.express('oops', 700);
      const now = performance.now();
      if (now - this.lastWrongVoice > 3500) { this.lastWrongVoice = now; LP.say(['p_that_says', { gap: 100 }, 's_' + b.l, { gap: 300 }, 'p_we_want', { gap: 100 }, 's_' + this.target]); }
    },
    win() {
      this.playing = false;
      const l = this.target;
      this.bubbles.forEach(b => { if (!b.dead) this.after(Math.random() * 400, () => { if (!b.dead) this.popB(b, false); }); });
      LP.bump(l, this.misses === 0 ? 1 : 0); LP.track(l, this.misses === 0);
      LP.pip.act('dance'); LP.pip.express('star', 1800); LP.SFX.fanfare(); LP.confettiRain();
      const word = LP.wordsOf(l)[0].w;
      const newS = LP.reward(this, word, $('#targetCard'));
      LP.plant(this, l, $('#targetCard'));
      // the next round comes whether or not the cheer was cut short (a tap, Space or muting)
      const r = this.round, v = this.visit;
      const next = () => { if (this.alive() && this.visit === v && this.round === r && !this.playing) this.newRound(false); };
      LP.say(['p_pop_done', { gap: 250 }].concat(LP.letterLine(l, word), newS ? [{ gap: 250 }, 'p_sticker'] : [])).then(() => this.after(600, next));
    },
    onLetter(l) {
      if (!this.playing) return;
      const fh = this.field.clientHeight;
      const vis = this.bubbles.filter(b => !b.dead && b.y < fh + b.size * 0.2 && b.y > -b.size * 0.5);
      const mine = vis.filter(b => b.l === l).sort((a, b) => b.y - a.y)[0];
      if (l === this.target) { if (mine) this.hit(mine); else { LP.SFX.tap(); LP.restart($('#targetCard'), 'bump'); } }
      else if (mine) this.miss(mine);
      else { LP.SFX.boop(); LP.pip.express('thinking', 700); }
    },
    onRepeat() { if (this.playing) LP.say(['p_pop_q', { gap: 150 }, 's_' + this.target, { gap: 220 }, 's_' + this.target]); },
    onPip() { this.onRepeat(); },
    onOther() { LP.SFX.boop(); },
    onBack() { LP.go('hub'); },
    exit() { this.playing = false; this.field.innerHTML = ''; this.bubbles = []; },
  });

  /* ================= HUNGRY GOBBLE ================= */
  LP.defineScene('gobble', {
    root: $('#sc-play'),
    enter() {
      chrome(true, true, false, true); clearPlay();
      $('#onPlinth').innerHTML = `<div class="gobble-wrap">${LP.gobbleSVG()}</div>`;
      this.gob = $('#onPlinth .gobble'); this.rounds = 0; this.prompt = null; this.busy = true;
      const v = this.visit = (this.visit || 0) + 1;
      if (!this.hooked) {
        this.hooked = true;
        LP.frameHooks.push(t => {
          if (LP.scene !== this || !this.gob) return;
          const pu = this.gob.querySelector('.gb-pupil'); if (!pu) return;
          const k = Math.sin(t / 700) * 6; pu.setAttribute('transform', `translate(${(this.lookX || k).toFixed(1)} ${(Math.cos(t / 900) * 3).toFixed(1)})`);
        });
      }
      LP.bubble('<span class="sb-gob">' + LP.gobbleSVG() + '</span>', 'Gobble is hungry!');
      LP.say(['p_g_gobble']).then(() => { if (this.alive() && this.visit === v && this.rounds === 0) this.newRound(); });
    },
    newRound() {
      this.rounds++; this.tries = 0; this.busy = false; this.mixed = {};
      const blend = this.rounds % 2 === 0 || LP.S.found.length >= 8 && Math.random() < 0.5;
      let target, options;
      if (blend) {
        target = LP.rand(D.cvc.filter(w => w !== this.last));
        const others = LP.shuffle(D.cvc.filter(w => w !== target && !sameSound(w[0], target[0]) && w.slice(1) !== target.slice(1))).slice(0, 2);
        options = LP.shuffle([target, ...others]);
        this.mode = 'blend';
        this.prompt = ['p_gob_blend', { gap: 300 }].concat(...[...target].map((ch, i) => (i ? [{ gap: 320 }, 's_' + ch] : ['s_' + ch])), [{ gap: 450 }, 'p_gob_find']);
        LP.bubble([...target].map(ch => LP.glyphChip(ch, 'small')).join('<i class="dash">-</i>'), 'Gobble wants a... (listen to the sounds)');
      } else {
        // x is heard at the end of its words (fox, box), so it never leads a "starts with" round
        const l = LP.pickTarget((this.lastL ? [this.lastL] : []).concat('x')); this.lastL = l;
        target = LP.rand(LP.wordsOf(l)).w;
        const ds = LP.distractors(l, 3).filter(d => d !== 'x').slice(0, 2);
        options = LP.shuffle([target, ...ds.map(d => LP.wordsOf(d)[0].w)]);
        this.mode = 'start'; this.l = l;
        this.prompt = ['p_gob_start', { gap: 200 }, 's_' + l, { gap: 250 }, 's_' + l];
        LP.bubble(LP.glyphChip(l), 'Something that starts with this sound!');
      }
      this.last = target; this.target = target;
      const ch = $('#choices'); ch.innerHTML = ''; ch.hidden = false; ch.className = 'choices plates';
      options.forEach((w, i) => {
        const b = LP.el('button', 'plate'); b.type = 'button'; b.dataset.w = w; b.style.animationDelay = i * 0.1 + 's';
        b.innerHTML = `<img src="${LP.img(w)}" alt="${w}" draggable="false"><span class="plate-dish"></span>`;
        b.addEventListener('click', () => { b.blur(); this.choose(b); });
        ch.appendChild(b);
      });
      LP.say(this.prompt);
    },
    choose(b) {
      if (this.busy) return;
      const w = b.dataset.w;
      if (w === this.target) {
        this.busy = true;
        LP.$$('.plate').forEach(p => p.classList.toggle('fade', p !== b));
        const mouth = this.gob.querySelector('.gb-mouth');
        this.gob.classList.add('open');
        LP.flyTo(b.querySelector('img'), mouth, `<img src="${LP.img(w)}" alt="">`, 'food', () => {
          if (!this.alive()) return;
          this.gob.classList.remove('open', 'bleh'); LP.flash(this.gob, 'chomp', 'chomp'); LP.SFX.chomp();
          const c = ctr(mouth); LP.burst(c.x, c.y, { n: 40 });
          LP.pip.act('dance'); LP.pip.express('happy', 1500);
        });
        b.querySelector('img').style.visibility = 'hidden';
        const l = w[0];
        if (this.mode === 'start') { LP.bump(this.l, this.tries === 0 ? 1 : 0); LP.track(this.l, this.tries === 0); }
        const newS = LP.reward(this, w, b);
        if (this.mode === 'start') LP.plant(this, this.l, b);
        LP.SFX.yay();
        const r = this.rounds, v = this.visit;
        LP.say([{ gap: 700 }, 'p_gob_yum', { gap: 200 }, 'w_' + w, { gap: 250 }].concat(LP.praiseSeq(), newS ? [{ gap: 250 }, 'p_sticker'] : []))
          .then(() => this.after(500, () => { if (this.alive() && this.visit === v && this.rounds === r) this.newRound(); }));
      } else {
        this.tries++; LP.SFX.resetStreak();
        LP.restart(b, 'wobble'); this.gob.classList.remove('chomp'); LP.flash(this.gob, 'bleh', 'shakeRot'); LP.SFX.boing();
        LP.pip.express('oops', 800);
        if (this.mode === 'start') {
          LP.bump(this.l, -1);
          if (!this.mixed[w]) { this.mixed[w] = 1; LP.trackMix(this.l, sameSound(w[0], this.l) ? null : w[0]); }
        }
        const seq = ['p_gob_bleh', { gap: 200 }, 'p_thats_a', { gap: 80 }, 'w_' + w, { gap: 350 }];
        if (this.mode === 'start') seq.push('p_we_want', { gap: 100 }, 's_' + this.l);
        else seq.push(...this.prompt.slice(2));
        LP.say(seq);
        if (this.tries >= 2) { const t = $(`.plate[data-w="${this.target}"]`); t && t.classList.add('hint'); }
      }
    },
    onLetter(l) {
      const plates = LP.$$('.plate').filter(p => p.dataset.w[0] === l);
      if (plates.length === 1) this.choose(plates[0]); else { LP.SFX.boop(); LP.pip.express('thinking', 700); }
    },
    onOther(code) { const m = /^(?:Digit|Numpad)([1-3])$/.exec(code); const p = m && LP.$$('.plate')[+m[1] - 1]; if (p) this.choose(p); else LP.SFX.boop(); },
    onRepeat() { if (this.prompt && !this.busy) LP.say(this.prompt); },
    onPip() { this.onRepeat(); },
    onBack() { LP.go('hub'); },
    exit() { clearPlay(); this.gob = null; },
  });

  /* ================= SOUND HUNT ================= */
  LP.defineScene('hunt', {
    root: $('#sc-play'),
    enter() {
      chrome(true, true, true, true); clearPlay();
      this.prompt = null; this.l = null; this.busy = true; this.round = 0;
      const v = this.visit = (this.visit || 0) + 1;
      LP.bubble('<img class="sb-img" src="img/ui_hunt.png" alt="">', 'Sound Hunt!');
      LP.say(['p_g_hunt']).then(() => { if (this.alive() && this.visit === v && this.round === 0) this.newRound(); });
    },
    newRound() {
      this.round++; this.tries = 0; this.busy = false; this.mixed = {};
      const l = LP.pickTarget(this.l ? [this.l] : []); this.l = l;
      const { w, m } = LP.rand(LP.wordsOf(l)); this.word = w;
      this.end = w.indexOf(l) !== 0; // x is heard at the end of fox and box
      LP.stageLetter(this, l, w, m, { q: true, upper: false });
      LP.ribbon(w, l, this.end ? 'end' : 'blank');
      const opts = LP.shuffle([l, ...LP.distractors(l, 2)]);
      const ch = $('#choices'); ch.innerHTML = ''; ch.hidden = false; ch.className = 'choices letters';
      opts.forEach((x, i) => {
        const b = LP.el('button', 'lchoice'); b.type = 'button'; b.dataset.l = x; b.innerHTML = LP.glyphChip(x, 'big'); b.style.animationDelay = i * 0.1 + 's';
        b.addEventListener('click', () => { b.blur(); this.answer(x, b); });
        ch.appendChild(b);
      });
      LP.clearTileMarks();
      LP.bubble(`<img class="sb-img" src="${LP.img(w)}" alt="">`, this.end ? `Which letter does ${w} end with?` : `Which letter does ${w} start with?`);
      this.prompt = ['w_' + w, { gap: 300 }, this.end ? 'p_hunt_end' : 'p_hunt_q'];
      LP.say(this.prompt);
      LP.pip.express('thinking', 1200);
    },
    answer(x, btn) {
      if (this.busy) return;
      const l = this.l;
      if (x === l || (sameSound(x, l) && x !== 'q' && l !== 'q')) {
        this.busy = true;
        const slot = $('#ribbon .slot'); if (slot) { slot.textContent = l; slot.classList.add('filled'); slot.style.setProperty('--c', LP.colorOf(l).hue); slot.style.setProperty('--d', LP.colorOf(l).deep); }
        const { j } = LP.stageLetter(this, l, this.word, LP.wordsOf(l).find(o => o.w === this.word).m);
        LP.$$('.lchoice').forEach(b => b.classList.toggle('fade', b.dataset.l !== x));
        LP.clearTileMarks(); LP.markTile(l, 'now', true);
        LP.SFX.yay(); LP.pip.act('dance'); LP.pip.express('star', 1600);
        LP.bump(l, this.tries === 0 ? 1 : 0); LP.track(l, this.tries === 0);
        const newS = LP.reward(this, this.word, btn || j);
        LP.plant(this, l, j);
        LP.bubble(LP.glyphChip(l), `Yes! ${this.word} ${this.end ? 'ends' : 'starts'} with ${LP.disp(l)}!`);
        const r = this.round, v = this.visit;
        LP.say(LP.praiseSeq().concat([{ gap: 250 }], LP.letterLine(l, this.word), newS ? [{ gap: 250 }, 'p_sticker'] : []))
          .then(() => this.after(600, () => { if (this.alive() && this.visit === v && this.round === r) this.newRound(); }));
      } else {
        this.tries++; LP.SFX.resetStreak(); LP.bump(l, -1);
        // a pair is recorded once per round, and only for a letter that was one of the choices on screen
        if (!this.mixed[x]) { this.mixed[x] = 1; const shown = !!$(`.lchoice[data-l="${x}"]`); LP.trackMix(l, shown && !sameSound(x, l) ? x : null); }
        if (btn) LP.restart(btn, 'wobble'); else { const b = $(`.lchoice[data-l="${x}"]`); b && LP.restart(b, 'wobble'); }
        const slot = $('#ribbon .slot'); if (slot) { slot.textContent = x; LP.restart(slot, 'wrong'); this.after(900, () => { if (!slot.classList.contains('filled')) { slot.textContent = ''; slot.classList.remove('wrong'); } }); }
        LP.SFX.boing();
        // hint: Pip silently does the action of the sound we want (then an "oops" face on top)
        LP.doAction(this, l, { silent: true });
        LP.pip.express('oops', 800);
        LP.say(['p_that_says', { gap: 100 }, 's_' + x, { gap: 350 }, 'p_we_want', { gap: 100 }, 's_' + l, { gap: 200 }, 'p_like', { gap: 80 }, 'w_' + this.word]);
        if (this.tries >= 2) { const b = $(`.lchoice[data-l="${l}"]`); b && b.classList.add('hint'); LP.markTile(l, 'hint', true); }
      }
    },
    onLetter(l) { if (!this.busy && this.l) this.answer(l, null); },
    onRepeat() { if (this.prompt && !this.busy) LP.say(this.prompt); },
    onPip() { this.onRepeat(); },
    onOther() { LP.SFX.boop(); },
    onBack() { LP.go('hub'); },
    exit() { clearPlay(); },
  });

  /* ================= STICKER BOOK ================= */
  LP.defineScene('stickers', {
    root: $('#sc-stickers'),
    enter() {
      chrome(true, true, false, false);
      const book = $('#book'); book.innerHTML = '';
      const all = []; ABC.forEach(l => LP.wordsOf(l).forEach(o => all.includes(o.w) || all.push(o.w))); D.cvc.forEach(w => all.includes(w) || all.push(w));
      const have = all.filter(w => LP.S.stickers.includes(w)).length;
      book.appendChild(LP.el('div', 'book-head', `<img src="img/ui_book.png" alt=""><span>${have} of ${all.length} stickers</span>`));
      const grid = LP.el('div', 'book-grid');
      all.forEach(w => {
        const got = LP.S.stickers.includes(w);
        const b = LP.el('button', 'stk' + (got ? ' got' : '')); b.type = 'button';
        b.innerHTML = `<img src="${LP.img(w)}" alt="${got ? w : 'not found yet'}" draggable="false">${got ? `<span>${w}</span>` : ''}`;
        b.style.setProperty('--r', (Math.random() * 10 - 5).toFixed(1) + 'deg');
        b.addEventListener('click', () => { b.blur(); if (got) { LP.restart(b, 'boing'); LP.say(['w_' + w]); } else LP.SFX.boop(); });
        grid.appendChild(b);
      });
      book.appendChild(grid);
      LP.say(['p_g_stickers']);
    },
    onLetter() {}, onOther() {}, onRepeat() {},
    onBack() { LP.go('hub'); },
  });

  /* ================= DRESS UP: hats and clothes for Pip ================= */
  // the wardrobe's tabs; each shows the pieces for its slots (the extras: neck, back and feet together)
  const WARD = [
    { id: 'hats', label: 'Hats', slots: ['hat'] },
    { id: 'tops', label: 'Tops', slots: ['top'], icon: 'tee_red' },
    { id: 'bottoms', label: 'Skirts', slots: ['bottom'], icon: 'skirt_pink' },
    { id: 'extras', label: 'Extras', slots: ['neck', 'back', 'feet'], icon: 'bowtie' },
  ];
  const slotOf = k => (LP.HATS[k] ? 'hat' : LP.CLOTHES[k].slot);
  const wornIn = slot => (slot === 'hat' ? LP.S.hat : LP.S.outfit[slot]) || null;
  const piecesOf = tab => (tab.id === 'hats' ? D.hats : Object.keys(LP.CLOTHES).filter(k => tab.slots.includes(LP.CLOTHES[k].slot)));
  const hatImg = k => `<img src="img/hat_${k}.png" alt="" draggable="false">`;
  LP.defineScene('hats', {
    root: $('#sc-hats'),
    enter() {
      chrome(true, true, false, false);
      if (!this.pip) { this.pip = new LP.Pip($('#hatPip')); LP.frameHooks.push((t, dt) => { if (LP.scene === this) this.pip.update(t, dt, LP.mouthLevel()); }); }
      this.pip.dress(LP.S);
      this.tab = this.tab || 'hats';
      this.render();
      if (this.tab === 'hats') LP.say(['p_g_hats']);
    },
    render() {
      const g = $('#hatGrid'); g.innerHTML = '';
      const tab = WARD.find(t => t.id === this.tab), tabs = LP.el('div', 'ward-tabs');
      WARD.forEach(t => {
        const b = LP.el('button', 'ward-tab' + (t === tab ? ' on' : ''), `${t.icon ? LP.clothIcon(t.icon) : hatImg('tophat')}<span>${t.label}</span>`);
        b.type = 'button'; b.dataset.tab = t.id; b.setAttribute('aria-pressed', String(t === tab));
        b.onclick = () => { if (this.tab === t.id) return; this.tab = t.id; LP.SFX.tap(); this.render(); };
        tabs.appendChild(b);
      });
      g.appendChild(tabs);
      // "none" takes off everything this tab puts on; a piece Pip is wearing comes off when it is tapped again
      const none = LP.el('button', 'hat-btn' + (tab.slots.every(s => !wornIn(s)) ? ' on' : ''), `<span class="no-hat">${tab.id === 'hats' ? 'no hat' : 'none'}</span>`);
      none.type = 'button'; none.onclick = () => this.wear(tab.slots, null);
      g.appendChild(none);
      piecesOf(tab).forEach(k => {
        const have = LP.owns(k), on = wornIn(slotOf(k)) === k;
        const b = LP.el('button', 'hat-btn' + (have ? '' : ' locked') + (on ? ' on' : ''), LP.HATS[k] ? hatImg(k) : LP.clothIcon(k));
        b.type = 'button'; b.dataset.k = k;
        b.setAttribute('aria-label', have ? (LP.HATS[k] ? k : LP.CLOTHES[k].name) : 'locked');
        b.onclick = () => (have ? this.wear([slotOf(k)], on ? null : k) : (LP.SFX.boop(), LP.restart(b, 'wobble')));
        g.appendChild(b);
      });
      // what is still to come: nothing, only what the eggs already waiting hold, or more eggs as stickers are found
      const missing = LP.REWARDS.filter(k => !LP.owns(k)).length, waiting = LP.S.eggs, next = 3 - (LP.S.stickers.length % 3);
      g.appendChild(LP.el('p', 'hat-note', !missing ? 'Everything found!'
        : waiting >= missing ? 'Open the surprise eggs on the island to find the rest!'
          : `Every 3 new stickers bring a surprise egg with a new hat or new clothes for Pip. ${waiting ? 'An egg is waiting on the island! ' : ''}${next} more to the next egg.`));
    },
    wear(slots, key) {
      slots.forEach(s => { if (s === 'hat') LP.S.hat = key; else LP.S.outfit[s] = key; });
      LP.save(); this.render();
      this.pip.dress(LP.S); LP.pip.dress(LP.S); this.pip.act('jump'); this.pip.express('happy', 1200); LP.SFX.sparkle();
      if (key) LP.say(['p_hat_on']);
    },
    onLetter() {}, onOther() {}, onRepeat() {},
    onBack() { LP.go('hub'); },
  });
})();
