/* Shared UI: Pip in the dock, speech bubble, alphabet dock, the jelly letter, pictures, word ribbon,
   rewards (stars, stickers, eggs, hats), grown-up panel, pause overlay. */
(function () {
  'use strict';
  const LP = window.LP, $ = LP.$, D = LP.DATA;
  const ABC = 'abcdefghijklmnopqrstuvwxyz'.split('');
  LP.ABC = ABC;
  LP.colorOf = l => D.letters[l] || { hue: '#8a4dff', deep: '#5a26b8', light: '#d2bbff' };
  LP.wordsOf = l => D.letters[l].words;
  LP.firstLetterOf = w => w[0];
  LP.img = w => `img/w_${w}.png`;
  LP.praise = () => 'p_' + LP.rand(['ok1', 'ok2', 'ok3', 'ok4', 'ok5', 'ok6']);
  /* ---------------- her name ---------------- */
  // keeps letters (accents too), spaces, hyphens and apostrophes; the iPad's curly apostrophe becomes a plain one
  LP.cleanName = s => (s || '').normalize('NFC').replace(/[‘’ʼ]/g, "'").replace(/[^A-Za-zÀ-ɏ' -]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
  LP.nameKey = () => 'nm_' + LP.cleanName(LP.S.name).toLowerCase();
  // the recorded clip when the name is in the bank, otherwise the browser voice; nothing if no name is set
  LP.nameSeq = () => { const n = LP.cleanName(LP.S.name); if (!n) return []; return LP.hasClip(LP.nameKey()) ? [LP.nameKey()] : [{ tts: n }]; };
  // the letter her name starts with, ignoring accents (Élodie -> e)
  LP.nameLetter = () => { const n = LP.cleanName(LP.S.name).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); return /^[a-z]/.test(n) ? n[0] : null; };
  LP.niceName = () => { const n = LP.cleanName(LP.S.name); return n ? n[0].toUpperCase() + n.slice(1) : ''; };
  // a whole sentence recorded with her name in it ("Well done, Evie!"), when there is one for this name
  LP.nameLine = kind => { const n = LP.cleanName(LP.S.name).toLowerCase(), k = `nm${kind}_${n}`; return n && LP.hasClip(k) ? k : null; };
  // praise, and every third time with her name ("Well done, Evie!")
  LP.praiseSeq = () => {
    LP.S.praiseN = (LP.S.praiseN || 0) + 1;
    const name = LP.nameSeq();
    if (name.length && LP.S.praiseN % 3 === 0) {
      const kind = LP.rand(['well', 'clever']), whole = LP.nameLine(kind);
      return whole ? [whole] : [kind === 'well' ? 'p_well_done' : 'p_clever', { gap: 80 }].concat(name);
    }
    return [LP.praise()];
  };
  LP.tryAgain = () => 'p_' + LP.rand(['try1', 'try2', 'try3']);
  LP.sound = l => ['s_' + l];
  // "sss ... sss ... sun" (+ letter name if the grown-up switched names on); the whole line is one natural
  // recording when there is one, so it never sounds stitched together
  LP.letterLine = (l, w) => {
    const seq = LP.hasClip('lw_' + w) ? ['lw_' + w] : ['s_' + l, { gap: 260 }, 's_' + l, { gap: 260 }, 'w_' + w];
    if (LP.S.names) seq.push({ gap: 350 }, 'p_the_letter', { gap: 120 }, 'n_' + l);
    return seq;
  };

  /* ---------------- Pip dock ---------------- */
  LP.initPip = function () {
    LP.pip = new LP.Pip($('#pip'));
    LP.frameHooks.push((t, dt) => { LP.pip.update(t, dt, LP.mouthLevel()); });
    $('#pip').addEventListener('pointerdown', () => { LP.pip.act('giggle'); LP.SFX.giggle(); LP.scene && LP.scene.onPip && LP.scene.onPip(); });
    $('#say').addEventListener('click', e => { e.currentTarget.blur(); LP.scene && LP.scene.onRepeat && LP.scene.onRepeat(); });
  };
  LP.showPip = on => { $('#pipDock').hidden = !on; };
  // the bubble shows a picture-first line a non-reader can follow; text is a small caption for grown-ups
  LP.bubble = function (big, caption) {
    const b = $('#say');
    b.innerHTML = `<span class="sb-big">${big || ''}</span>${caption ? `<span class="sb-cap">${caption}</span>` : ''}<svg class="sb-spk" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
    b.setAttribute('aria-label', caption || '');
    b.hidden = !big && !caption;
    LP.restart(b, 'pop-in');
  };
  // capitals by default: they match the letters printed on the keyboard keys
  LP.disp = l => (LP.S.caps ? l.toUpperCase() : l);
  LP.glyphChip = (l, cls) => `<b class="chip ${cls || ''}" style="--c:${LP.colorOf(l).hue};--d:${LP.colorOf(l).deep}">${LP.disp(l)}</b>`;

  /* ---------------- alphabet dock ---------------- */
  const tiles = (LP.tiles = {});
  LP.buildDock = function () {
    const dock = $('#dock');
    ABC.forEach(l => {
      const b = LP.el('button', 'tile'); b.type = 'button'; b.textContent = LP.disp(l); b.setAttribute('aria-label', 'letter ' + l);
      const c = LP.colorOf(l); b.style.setProperty('--c', c.hue); b.style.setProperty('--d', c.deep); b.style.setProperty('--l', c.light);
      b.addEventListener('pointerdown', e => { e.preventDefault(); LP.unlockAudio(); LP.flash(b, 'press', 'tilePress'); LP.scene && LP.scene.onLetter && LP.scene.onLetter(l, 'tap', b); });
      b.addEventListener('click', e => e.preventDefault());
      dock.appendChild(b); tiles[l] = b;
    });
    LP.refreshDock();
  };
  LP.refreshDock = function (except) {
    ABC.forEach(l => { tiles[l].classList.toggle('found', LP.S.found.includes(l) && l !== except); tiles[l].textContent = LP.disp(l); });
  };
  LP.showDock = on => { $('#dock').hidden = !on; document.body.classList.toggle('has-dock', on); };
  LP.markTile = (l, cls, on) => tiles[l] && tiles[l].classList.toggle(cls, on);
  LP.clearTileMarks = () => ABC.forEach(l => tiles[l].classList.remove('hint', 'now', 'dim'));

  /* ---------------- jelly letter ---------------- */
  // The "hero" letter is glossy candy with googly eyes; its partner (the other case) stands beside it in cream.
  // With capitals on (default) the hero is the capital, like the keyboard; otherwise the small letter leads.
  let gid = 0;
  LP.jellyLetter = function (l, opts) {
    const o = Object.assign({ upper: true, eyes: true, q: false }, opts || {});
    const c = o.q ? { hue: '#ffffff', deep: '#c9b8f5', light: '#ffffff' } : LP.colorOf(l);
    const id = 'jl' + gid++;
    const caps = LP.S.caps;
    const hero = o.q ? '?' : caps ? l.toUpperCase() : l;
    const side = o.q || !o.upper ? '' : caps ? l : l.toUpperCase();
    // layout: capital on the left, small letter on the right, whichever is the hero
    const L = !side ? { hx: 280, hs: o.q ? 330 : 320, sx: 0, ss: 0, shadowX: 280, shadowW: 130 }
      : caps ? { hx: 215, hs: 320, sx: 440, ss: 240, shadowX: 300, shadowW: 210 }
        : { hx: 340, hs: 310, sx: 132, ss: 220, shadowX: 300, shadowW: 200 };
    const eyeY = caps && !o.q ? 200 : 240;
    const ex = Array.from({ length: 12 }, (_, i) => `<use href="#${id}t" y="${(12 - i) * 1.4}" fill="${c.deep}" opacity="${0.6 + i * 0.03}"/>`).join('');
    const svg = `
    <svg class="jelly" viewBox="0 0 560 400" aria-label="${o.q ? 'which letter?' : 'letter ' + l}" role="img">
      <defs>
        <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.q ? '#fff' : c.light}"/><stop offset=".55" stop-color="${o.q ? '#efe9ff' : c.hue}"/><stop offset="1" stop-color="${o.q ? '#d8ccff' : c.hue}"/></linearGradient>
        <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <text id="${id}t" x="${L.hx}" y="318" text-anchor="middle" font-family="Andika, sans-serif" font-weight="700" font-size="${L.hs}">${hero}</text>
        <text id="${id}u" x="${L.sx}" y="318" text-anchor="middle" font-family="Andika, sans-serif" font-weight="700" font-size="${L.ss}">${side}</text>
        <clipPath id="${id}c"><use href="#${id}t"/></clipPath>
      </defs>
      <ellipse class="j-shadow" cx="${L.shadowX}" cy="352" rx="${L.shadowW}" ry="20" fill="rgba(42,35,66,.2)"/>
      ${side ? `<g class="j-up"><use href="#${id}u" y="10" fill="${c.deep}" opacity=".85"/><use href="#${id}u" fill="#fff8ec" stroke="${c.deep}" stroke-width="9" paint-order="stroke" stroke-linejoin="round"/><use href="#${id}u" fill="${c.hue}" opacity=".18"/></g>` : ''}
      <g class="j-low">
        ${ex}
        <use href="#${id}t" fill="url(#${id}g)" stroke="${c.deep}" stroke-width="10" paint-order="stroke" stroke-linejoin="round"/>
        <g clip-path="url(#${id}c)"><ellipse cx="${L.hx - 40}" cy="${caps ? 105 : 140}" rx="130" ry="55" fill="url(#${id}s)"/></g>
        ${o.eyes && !o.q ? `<g class="j-eyes" transform="translate(${L.hx} ${eyeY + 60})"><g class="j-eye"><circle cx="-26" cy="-60" r="17" fill="#fff" stroke="${c.deep}" stroke-width="4"/><circle class="j-pupil" cx="-22" cy="-58" r="8" fill="#2a2342"/></g><g class="j-eye"><circle cx="26" cy="-60" r="17" fill="#fff" stroke="${c.deep}" stroke-width="4"/><circle class="j-pupil" cx="30" cy="-58" r="8" fill="#2a2342"/></g></g>` : ''}
      </g>
    </svg>`;
    const wrap = LP.el('div', 'jelly-wrap', svg);
    return wrap;
  };

  /* ---------------- picture ---------------- */
  LP.picture = function (word, motion) {
    const w = LP.el('div', 'pic');
    w.innerHTML = `<div class="pic-shadow"></div><div class="pic-move e-${motion || 'wobble'}"><div class="pic-loop l-${motion || 'wobble'}"><img alt="${word}" draggable="false"></div></div><div class="pic-glint"></div>`;
    const im = w.querySelector('img');
    im.onerror = () => { im.replaceWith(LP.el('div', 'pic-fallback', word)); };
    im.src = LP.img(word);
    return w;
  };

  /* ---------------- word ribbon ---------------- */
  LP.ribbon = function (word, l, mode) {
    const r = $('#ribbon'); r.innerHTML = ''; r.hidden = false; r.classList.remove('name'); r.style.setProperty('--len', word.length);
    const at = mode === 'end' ? word.lastIndexOf(l) : word.indexOf(l);
    [...word].forEach((ch, i) => {
      const s = LP.el('span', 'rb'); s.textContent = ch === '-' ? '-' : ch; s.style.animationDelay = i * 0.06 + 's';
      if (i === at) {
        if (mode === 'blank' || mode === 'end') { s.className = 'rb slot'; s.textContent = ''; s.dataset.l = l; }
        else { s.className = 'rb hit'; s.style.setProperty('--c', LP.colorOf(l).hue); s.style.setProperty('--d', LP.colorOf(l).deep); }
      }
      r.appendChild(s);
    });
    LP.restart(r, 'show');
    return r;
  };
  LP.hideRibbon = () => { $('#ribbon').hidden = true; };

  /* ---------------- rewards ---------------- */
  LP.updateCounters = function () {
    $('#starCount').textContent = LP.S.stars;
    $('#stickerCount').textContent = LP.S.stickers.length;
  };
  LP.flyTo = function (fromEl, toEl, html, cls, done) {
    if (!fromEl || !toEl) { done && done(); return; }
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    const el = LP.el('div', 'flyer ' + (cls || ''), html); document.body.appendChild(el);
    const mx = (x0 + x1) / 2 + (Math.random() - 0.5) * 160, my = Math.min(y0, y1) - 110;
    const anim = el.animate([
      { transform: `translate(${x0}px,${y0}px) scale(1.8)` },
      { transform: `translate(${mx}px,${my}px) scale(1.4) rotate(180deg)`, offset: 0.5 },
      { transform: `translate(${x1}px,${y1}px) scale(.8) rotate(360deg)` }], { duration: LP.reduced ? 10 : 850, easing: 'cubic-bezier(.45,0,.4,1)' });
    anim.onfinish = () => { el.remove(); done && done(x1, y1); };
    return anim;
  };
  // a correct answer: +1 star, a sticker for the word, and an egg every 3 stickers
  LP.reward = function (sc, word, fromEl) {
    LP.S.stars++;
    const newSticker = !LP.S.stickers.includes(word);
    if (newSticker) LP.S.stickers.push(word);
    if (newSticker) LP.S.eggs = Math.max(LP.S.eggs, LP.eggsDue());
    LP.save();
    LP.flyTo(fromEl, $('#starCount'), '<img src="img/ui_star.png" alt="">', 'star', () => { if (!sc.alive()) return; LP.updateCounters(); LP.SFX.sparkle(); LP.restart($('#starCount').parentElement, 'bump'); });
    return newSticker;
  };
  // a letter found for the first time in any game plants its flower
  LP.plant = function (sc, l, fromEl) {
    if (LP.S.found.includes(l)) return false;
    LP.S.found.push(l);
    const n = LP.S.found.length;
    if (n === 26) LP.S.finalePending = true;
    LP.save();
    // milestones and the finale are decided here, the moment the flower is planted, in every game
    if (LP.celebrate) LP.celebrate(sc, n);
    LP.refreshDock(l);
    const tile = LP.tiles[l];
    const done = () => {
      LP.updateWorld(l); LP.refreshDock();
      if (tile) LP.flash(tile, 'just', 'sticker');
      const p = LP.flowerPoint(l); LP.burst(p.x, p.y, { n: 16, spread: 0.5 }); LP.SFX.sparkle();
    };
    const c = LP.colorOf(l);
    const p = LP.flowerPoint(l), target = LP.el('div', 'fly-target'); target.style.left = p.x + 'px'; target.style.top = p.y + 'px'; document.body.appendChild(target);
    LP.SFX.whoosh();
    LP.flyTo(fromEl, target, LP.disp(l), 'letter', () => { target.remove(); done(); });
    setTimeout(() => target.remove(), 2000);
    return true;
  };

  /* ---------------- grown-up panel (press and hold) ---------------- */
  LP.initGrownups = function () {
    const btn = $('#grownBtn'); let t = 0, raf = 0, start = 0;
    const ring = btn.querySelector('.hold-ring');
    const stop = () => { clearTimeout(t); t = 0; cancelAnimationFrame(raf); btn.classList.remove('holding'); ring.style.strokeDashoffset = 101; };
    const tick = () => { const p = Math.min(1, (performance.now() - start) / 1300); ring.style.strokeDashoffset = 101 * (1 - p); if (p < 1) raf = requestAnimationFrame(tick); };
    btn.addEventListener('pointerdown', e => { e.preventDefault(); start = performance.now(); btn.classList.add('holding'); tick(); t = setTimeout(() => { stop(); openPanel(); }, 1300); });
    // a quick tap opens nothing (children cannot wander into the settings), but tells a grown-up to keep holding.
    // Registered before stop(), which clears t: a pending t here means the button was let go too soon
    const tip = $('#holdTip'); let tipT = 0;
    btn.addEventListener('pointerup', () => {
      if (!t) return;
      tip.hidden = false; clearTimeout(tipT); tipT = setTimeout(() => { tip.hidden = true; }, 4000);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, stop));
    btn.addEventListener('keydown', e => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); openPanel(); } });
    const ov = $('#grownOv');
    // the settings shown are the child's who is playing now (switching child in the panel refills them)
    function fillPanel() {
      $('#tMusic').checked = LP.S.music; $('#tSound').checked = LP.S.sound; $('#tNames').checked = LP.S.names; $('#tCaps').checked = LP.S.caps;
      $('#tName').value = LP.S.name || ''; nameHint();
      $('#resetYes').hidden = true; $('#kidHint').hidden = true;
      LP.renderKids();
    }
    LP.fillGrownPanel = fillPanel;
    function openPanel() {
      fillPanel();
      $('#fsHint').hidden = true;
      ov.hidden = false; LP.paused = true;
    }
    function nameHint() {
      const n = LP.cleanName($('#tName').value);
      const raw = $('#tName').value.trim();
      $('#nameHint').textContent = !n ? (raw ? 'Only letters from the English alphabet (with accents) can be used.' : 'No name: Pip will just say hello.')
        : LP.hasClip('nm_' + n.toLowerCase()) ? `Pip says "${n}" in his own voice. The name stays on this device.`
          : `Pip will say "${n}" with your browser's voice` + (LP.ttsOnline() ? ' (an online voice, so the name is sent to its speech service).' : '.');
    }
    $('#tName').addEventListener('input', () => {
      LP.S.name = LP.cleanName($('#tName').value); LP.save(); nameHint(); LP.updateWorld(false, true); LP.renderKids(); LP.showWhoBtnIfHub();
    });
    $('#tName').addEventListener('change', () => { if (LP.S.name) LP.say(LP.nameSeq()); });
    $('#tMusic').addEventListener('change', e => LP.setMusic(e.target.checked));
    $('#tSound').addEventListener('change', e => LP.setSound(e.target.checked));
    $('#tNames').addEventListener('change', e => { LP.S.names = e.target.checked; LP.save(); });
    $('#tCaps').addEventListener('change', e => {
      LP.S.caps = e.target.checked; LP.save();
      LP.refreshDock(); LP.updateWorld(false, true);
      // redraw the letter on stage, or the trace board, in the new style
      if (LP.scene && LP.scene.cur && LP.scene.show) LP.scene.show(LP.scene.cur, true);
      else if (LP.scene && LP.scene.name === 'trace' && LP.scene.l) LP.scene.load(LP.scene.l, true);
      else if (LP.scene && LP.scene.restyle) LP.scene.restyle();
    });
    $('#fsToggle').addEventListener('click', () => {
      const de = document.documentElement;
      const ok = document.fullscreenEnabled && de.requestFullscreen;
      if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
      if (!ok) { $('#fsHint').hidden = false; return; }
      de.requestFullscreen().then(() => { ov.hidden = true; LP.paused = false; }).catch(() => { $('#fsHint').hidden = false; });
    });
    $('#resetBtn').addEventListener('click', () => {
      const n = LP.cleanName(LP.S.name);
      $('#resetYes').textContent = n ? `Yes, clear ${n}'s progress` : "Yes, clear this child's progress";
      $('#resetYes').hidden = false;
    });
    $('#resetYes').addEventListener('click', () => {
      Object.assign(LP.S, { found: [], stickers: [], stars: 0, eggs: 0, hats: [], hat: null, clothes: [], outfit: {}, boxes: {}, acted: [], stats: {}, mix: {}, wordsBuilt: [], days: {}, finalePending: false }); LP.save();
      LP.pip.dress(LP.S); LP.updateWorld(); LP.refreshDock(); LP.updateCounters();
      ov.hidden = true; LP.paused = false; LP.go('hub');
    });
    $('#grownClose').addEventListener('click', () => { ov.hidden = true; LP.paused = false; });
  };

  /* ---------------- pause when the game loses keyboard focus ---------------- */
  LP.initPause = function () {
    let blurT = 0;
    addEventListener('blur', () => {
      clearTimeout(blurT);
      blurT = setTimeout(() => {
        if (!LP.started || document.hasFocus() || document.fullscreenElement || !$('#grownOv').hidden) return;
        $('#pauseOv').hidden = false;
      }, 400);
    });
    addEventListener('focus', () => { clearTimeout(blurT); $('#pauseOv').hidden = true; });
    $('#pauseBtn').addEventListener('click', () => { $('#pauseOv').hidden = true; LP.unlockAudio(); window.focus(); });
  };
})();
