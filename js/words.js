/* Magic Words: build a short word sound by sound to wake up a sleeping picture.
   Pip says the word and sounds it out; she fills the boxes left to right from a tray of letter tiles
   (tap or keyboard); each letter says its sound as it lands; then the sounds blend into the word and the
   picture wakes up. */
(function () {
  'use strict';
  const LP = window.LP, $ = LP.$, D = LP.DATA;
  const SAME = { c: 'kq', k: 'cq', q: 'ck' };
  const sameSound = (a, b) => a === b || (SAME[a] || '').includes(b);
  const sounds = w => [...w].map(ch => 's_' + ch);
  // "c ... a ... t" with a pause between sounds; tight = the faster blend
  const segmented = (w, gap) => [].concat(...[...w].map((ch, i) => (i ? [{ gap }, 's_' + ch] : ['s_' + ch])));

  LP.defineScene('words', {
    root: $('#sc-words'),
    enter() {
      $('#homeBtn').hidden = false; $('#counters').hidden = false; LP.showDock(false); LP.showPip(true); LP.updateCounters(); LP.clearTileMarks();
      this.visit = (this.visit || 0) + 1; this.round = 0; this.busy = true; this.word = null; this.recent = [];
      $('#wbPic').innerHTML = ''; $('#wbSlots').innerHTML = ''; $('#wbTray').innerHTML = '';
      LP.bubble('<img class="sb-img" src="img/ui_wand.png" alt="">', 'Magic Words! Build the word to wake up the picture.');
      const v = this.visit;
      LP.say(['p_g_words']).then(() => { if (this.alive() && this.visit === v && this.round === 0) this.newRound(); });
    },
    newRound() {
      this.round++; this.busy = false; this.pos = 0; this.misses = 0;
      // short three-sound words first; a fresh word each time
      const pool = D.cvc.filter(w => !this.recent.includes(w) && (this.round > 4 || w.length === 3));
      const w = LP.rand(pool.length ? pool : D.cvc);
      this.word = w; this.recent.push(w); if (this.recent.length > 6) this.recent.shift();
      // sleeping picture
      const pic = $('#wbPic');
      pic.innerHTML = `<div class="wb-art asleep"><img src="${LP.img(w)}" alt="a sleeping picture" draggable="false"><div class="wb-zzz"><span>z</span><span>z</span><span>Z</span></div></div>`;
      LP.restart(pic, 'pop');
      // empty boxes, one per letter
      const slots = $('#wbSlots'); slots.innerHTML = '';
      [...w].forEach((ch, i) => { const s = LP.el('div', 'wb-slot'); s.dataset.i = i; s.style.animationDelay = i * 0.08 + 's'; slots.appendChild(s); });
      // tray: the word's letters plus two that sound different, shuffled
      // distractors never sound like a letter in the word, and b and d never sit together (mirror letters)
      const bad = x => [...w].some(ch => sameSound(ch, x) || (ch === 'b' && x === 'd') || (ch === 'd' && x === 'b'));
      const extra = LP.shuffle(LP.ABC.filter(x => !bad(x) && !'qxz'.includes(x))).slice(0, 2);
      const tray = $('#wbTray'); tray.innerHTML = '';
      LP.shuffle([...w].concat(extra)).forEach((ch, i) => {
        const b = LP.el('button', 'wb-tile'); b.type = 'button'; b.dataset.l = ch; b.innerHTML = LP.glyphChip(ch, 'big');
        b.style.animationDelay = (0.2 + i * 0.07) + 's';
        b.addEventListener('click', () => { b.blur(); this.pick(b); });
        tray.appendChild(b);
      });
      this.markNext();
      LP.bubble(`<img class="sb-img" src="${LP.img(w)}" alt="">`, `Let's wake up the ${w}! ${[...w].map(LP.disp).join(' - ')}`);
      LP.pip.lookAtEl(pic); LP.pip.express('thinking', 1200);
      this.prompt = ['p_wake', { gap: 100 }, 'w_' + w, { gap: 450 }].concat(segmented(w, 380), [{ gap: 450 }, 'p_first']);
      LP.say(this.prompt);
    },
    markNext() {
      LP.$$('.wb-slot').forEach((s, i) => s.classList.toggle('next', i === this.pos));
    },
    pick(btn) {
      if (this.busy || !btn || btn.classList.contains('used')) return;
      const l = btn.dataset.l, want = this.word[this.pos];
      if (l === want || (sameSound(l, want) && l !== 'q' && want !== 'q')) this.place(btn);
      else this.miss(btn, l);
    },
    place(btn) {
      const slot = $(`.wb-slot[data-i="${this.pos}"]`), ch = this.word[this.pos];
      LP.track(ch, this.misses === 0); LP.bump(ch, this.misses === 0 ? 1 : 0);
      btn.classList.add('used'); LP.$$('.wb-tile').forEach(t => t.classList.remove('hint'));
      const v = this.visit, r = this.round;
      LP.flyTo(btn, slot, LP.glyphChip(ch, 'big'), 'tile', () => {
        if (!this.alive() || this.visit !== v || this.round !== r) return;
        slot.innerHTML = LP.glyphChip(ch, 'big'); slot.classList.add('filled'); LP.restart(slot, 'land');
        LP.SFX.pop();
      });
      this.pos++; this.misses = 0; this.markNext();
      LP.pip.express('happy', 600); LP.pip.act('hop');
      if (this.pos >= this.word.length) { this.busy = true; LP.say(['s_' + ch]); this.after(1000, () => this.complete()); }
      else LP.say(['s_' + ch, { gap: 300 }, 'p_next_snd']);
    },
    miss(btn, l) {
      this.misses++; LP.SFX.resetStreak(); LP.SFX.boing(); if (btn) LP.restart(btn, 'wobble');
      // a mix-up pair only when she picked a tile that isn't in the word and sounds different;
      // picking a word letter too early, or pressing a key that isn't a tile, still counts as a miss
      const want = this.word[this.pos];
      LP.trackMix(want, btn && !sameSound(l, want) && !this.word.includes(l) ? l : null);
      LP.pip.express('oops', 700);
      LP.say(['p_that_says', { gap: 100 }, 's_' + l, { gap: 300 }, 'p_we_want', { gap: 100 }, 's_' + want]);
      if (this.misses >= 2) { const t = LP.$$('.wb-tile').find(b => b.dataset.l === want && !b.classList.contains('used')); t && t.classList.add('hint'); }
    },
    complete() {
      if (!this.alive()) return;
      const w = this.word, v = this.visit, r = this.round, slots = LP.$$('.wb-slot');
      LP.trackWord(w); // she built it, even if she leaves during the cheer
      // sound buttons: each box lights as its sound plays, slow then fast, then the word
      const light = i => () => { slots.forEach((s, k) => s.classList.toggle('lit', k === i)); };
      const slow = [].concat(...[...w].map((ch, i) => [light(i), 's_' + ch, { gap: 350 }]));
      const fast = [].concat(...[...w].map((ch, i) => [light(i), 's_' + ch, { gap: 90 }]));
      const wake = () => {
        if (!this.alive() || this.visit !== v || this.round !== r) return;
        slots.forEach(s => s.classList.remove('lit')); slots.forEach(s => s.classList.add('glow'));
        const art = $('#wbPic .wb-art'); art.classList.remove('asleep'); art.classList.add('awake');
        const rc = art.getBoundingClientRect(); LP.burst(rc.left + rc.width / 2, rc.top + rc.height / 2, { n: 60 });
        LP.SFX.fanfare(); LP.pip.act('dance'); LP.pip.express('star', 1800);
      };
      LP.bubble(`<img class="sb-img" src="${LP.img(w)}" alt="">`, `${[...w].map(LP.disp).join(' - ')} ... ${w}!`);
      let newS = false;
      const seq = slow.concat([{ gap: 250 }, 'p_fast', { gap: 200 }], fast, [{ gap: 150 }, 'w_' + w, wake, { gap: 300 }, 'p_woke', { gap: 200 }], LP.praiseSeq());
      const art = $('#wbPic .wb-art');
      LP.say(seq).then(() => {
        if (!this.alive() || this.visit !== v || this.round !== r) return;
        // if the line was cut short, still wake the picture and give the reward
        if (art && art.classList.contains('asleep')) wake();
        newS = LP.reward(this, w, $('#wbPic'));
        if (newS) LP.say(['p_sticker']);
        this.after(newS ? 1800 : 900, () => { if (this.alive() && this.visit === v && this.round === r) this.newRound(); });
      });
    },
    onLetter(l) {
      if (this.busy) return;
      const want = this.word[this.pos];
      const tiles = LP.$$('.wb-tile').filter(b => !b.classList.contains('used'));
      // prefer the tile that is needed now; otherwise the pressed letter's tile, so a wrong key still gets a gentle answer
      const t = tiles.find(b => b.dataset.l === l && l === want)
        || (sameSound(l, want) && l !== 'q' && want !== 'q' && tiles.find(b => b.dataset.l === want))
        || tiles.find(b => b.dataset.l === l);
      // a key that isn't on a tile still gets a gentle "that says /z/, we want /s/"
      if (t) this.pick(t); else this.miss(null, l);
    },
    // redraw letters when the grown-up switches between capitals and small letters
    restyle() {
      LP.$$('.wb-tile').forEach(b => { b.innerHTML = LP.glyphChip(b.dataset.l, 'big'); });
      LP.$$('.wb-slot.filled').forEach(s => { s.innerHTML = LP.glyphChip(this.word[+s.dataset.i], 'big'); });
    },
    onRepeat() { if (!this.busy && this.word) LP.say(['w_' + this.word, { gap: 400 }].concat(segmented(this.word, 380))); },
    onPip() { this.onRepeat(); },
    onOther() { LP.SFX.boop(); },
    onBack() { LP.go('hub'); },
    exit() { this.busy = true; },
  });
})();
