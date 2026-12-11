/* Progress: what each game records about each sound, and the grown-up progress page that shows it.
   Everything is stored only in this browser (LP.S, saved to localStorage). */
(function () {
  'use strict';
  const LP = window.LP, $ = LP.$;

  /* ---------------- recording ---------------- */
  LP.stat = l => {
    const all = LP.S.stats || (LP.S.stats = {});
    return all[l] || (all[l] = { ok: 0, first: 0, miss: 0, seen: 0, traced: 0, last: 0 });
  };
  const touch = st => { st.last = Date.now(); };
  // a correct answer for sound l; first = right on the first try
  LP.track = (l, first) => { if (!l) return; const st = LP.stat(l); st.ok++; if (first) st.first++; touch(st); LP.save(); };
  // a miss on sound `want`; `got` is the other sound she chose, when it was a real alternative on screen
  LP.trackMix = (want, got) => {
    if (!want) return;
    const st = LP.stat(want); st.miss++; touch(st);
    if (got && got !== want) { const m = LP.S.mix || (LP.S.mix = {}); m[want + got] = (m[want + got] || 0) + 1; }
    LP.save();
  };
  // seeing a letter in the garden counts as "played" but is not practice
  LP.trackSeen = l => { const st = LP.stat(l); st.seen++; st.last = st.last || Date.now(); LP.save(); };
  LP.trackTraced = l => { const st = LP.stat(l); st.traced++; touch(st); LP.save(); };
  LP.trackWord = w => { const ws = LP.S.wordsBuilt || (LP.S.wordsBuilt = []); if (!ws.includes(w)) ws.push(w); LP.save(); };

  // play time: 15-second ticks while the game is open, visible, not paused and touched in the last minute
  const dayKey = d => { const x = d || new Date(); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  setInterval(() => {
    if (!LP.started || document.hidden || LP.paused || !$('#pauseOv').hidden || !$('#finaleOv').hidden || performance.now() - LP.lastAct > 60000) return;
    const days = LP.S.days || (LP.S.days = {}), k = dayKey();
    days[k] = (days[k] || 0) + 15;
    const keys = Object.keys(days).sort(); while (keys.length > 35) delete days[keys.shift()];
    LP.save();
  }, 15000);

  /* ---------------- reading ---------------- */
  const STATUS = {
    none: { label: 'Not met yet', cls: 'st-none' },
    met: { label: 'Met', cls: 'st-met' },
    learning: { label: 'Learning', cls: 'st-learning' },
    nearly: { label: 'Nearly there', cls: 'st-nearly' },
    knows: { label: 'Knows it', cls: 'st-knows' },
  };
  // the top two levels need answers she got right on the first try, not just tracing or seeing
  LP.statusOf = l => {
    const st = (LP.S.stats || {})[l], box = LP.box(l), firsts = st ? st.first : 0, practised = st && (st.ok + st.miss) > 0;
    if (box >= 4 && firsts >= 2) return 'knows';
    if ((box >= 2 && firsts >= 1) || firsts >= 4) return 'nearly';
    if (practised || box >= 1) return 'learning';
    if (LP.S.found.includes(l) || (st && st.seen)) return 'met';
    return 'none';
  };
  const when = t => {
    if (!t) return 'not yet';
    const d = new Date(t), today = new Date(), y = new Date(); y.setDate(today.getDate() - 1);
    if (dayKey(d) === dayKey(today)) return 'today';
    if (dayKey(d) === dayKey(y)) return 'yesterday';
    return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
  };
  const mins = s => Math.round((s || 0) / 60);
  const lc = t => (t ? t[0].toLowerCase() + t.slice(1) : t);

  /* ---------------- the page ---------------- */
  LP.openProgress = function () {
    const ov = $('#progressOv'), body = $('#progressBody');
    const D = LP.DATA, order = D.order, S = LP.S;
    const nm = LP.niceName(), name = nm || 'your child';
    const counts = { knows: 0, nearly: 0, learning: 0, met: 0, none: 0 };
    order.forEach(l => counts[LP.statusOf(l)]++);
    const met = 26 - counts.none;
    const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push({ d, s: (S.days || {})[dayKey(d)] || 0 }); }
    const maxS = Math.max(300, ...days.map(x => x.s));
    const weekMin = mins(days.reduce((a, x) => a + x.s, 0));
    const pairs = {};
    Object.entries(S.mix || {}).forEach(([k, n]) => { const key = [k[0], k[1]].sort().join(''); pairs[key] = (pairs[key] || 0) + n; });
    const mixes = Object.entries(pairs).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const stats = S.stats || {};
    const weak = order.filter(l => ['learning', 'met'].includes(LP.statusOf(l)) && stats[l] && stats[l].miss > 0)
      .sort((a, b) => (stats[b].miss - stats[b].first) - (stats[a].miss - stats[a].first)).slice(0, 3);
    const fresh = order.filter(l => LP.statusOf(l) === 'none').slice(0, 3);
    // a sound worth practising away from the screen: her wobbliest, otherwise the one she played most recently
    const away = weak[0] || order.filter(l => LP.statusOf(l) !== 'none').sort((a, b) => ((stats[b] || {}).last || 0) - ((stats[a] || {}).last || 0))[0];
    // the first phrase of the action ("Rub your tummy. Yummy!" -> "Rub your tummy")
    const actionTip = l => { const a = D.actions && D.actions[l]; return a ? a.text.split(/[.!?]/)[0].trim() : ''; };

    const tile = l => {
      const s = LP.statusOf(l), c = LP.colorOf(l), st = stats[l];
      return `<button class="pg-tile ${STATUS[s].cls}" type="button" data-l="${l}" style="--c:${c.hue};--d:${c.deep}"
        aria-label="${LP.disp(l)}: ${STATUS[s].label}${st && st.traced ? ', traced' : ''}" title="${STATUS[s].label}">
        <span class="pg-l">${LP.disp(l)}</span>${st && st.traced ? '<img class="pg-mini" src="img/ui_pencil.png" alt="">' : ''}</button>`;
    };
    body.innerHTML = `
      <div class="pg-head"><h2>${nm ? nm + "'s progress" : 'Progress'}</h2><p class="hint">Worked out from ${nm || 'your child'}'s own play. It stays in this browser.</p></div>
      <div class="pg-sum">
        <div class="pg-card"><b>${met}</b><span>of 26 sounds met</span></div>
        <div class="pg-card"><b>${counts.knows}</b><span>sounds known well</span></div>
        <div class="pg-card"><b>${(S.wordsBuilt || []).length}</b><span>words built</span></div>
        <div class="pg-card"><b>${weekMin}</b><span>minutes played this week</span></div>
      </div>
      <section><h3>Sounds</h3>
        <p class="hint">In the order schools usually teach them. Tap a sound for details.</p>
        <div class="pg-grid">${order.map(tile).join('')}</div>
        <div class="pg-key">${Object.keys(STATUS).map(k => `<span class="pg-k ${STATUS[k].cls}"><i aria-hidden="true"></i>${STATUS[k].label} (${counts[k]})</span>`).join('')}</div>
        <p class="pg-detail" id="pgDetail" aria-live="polite">&nbsp;</p>
      </section>
      <section><h3>Sounds ${name} mixes up</h3>
        ${mixes.length ? `<ul class="pg-list">${mixes.map(([p, n]) => `<li><b>${LP.disp(p[0])} and ${LP.disp(p[1])}</b>: mixed up ${n} time${n > 1 ? 's' : ''}. Try the two actions side by side: ${lc(actionTip(p[0]))} for ${LP.disp(p[0])}, and ${lc(actionTip(p[1]))} for ${LP.disp(p[1])}.</li>`).join('')}</ul>`
          : `<p class="hint">Nothing yet. Mix-ups show up here after a few rounds of Sound Hunt, Bubble Pop, Hungry Gobble or Magic Words.</p>`}
      </section>
      <section><h3>Try next</h3>
        <ul class="pg-list">
          ${weak.length ? `<li><b>Practise:</b> ${weak.map(l => `${LP.disp(l)} (${lc(actionTip(l))})`).join(', ')}. Sound Hunt and Bubble Pop pick these more often on their own.</li>` : ''}
          ${fresh.length ? `<li><b>New sounds coming up:</b> ${fresh.map(LP.disp).join(', ')}. Open Letter Garden and press ${LP.disp(fresh[0])} together.</li>` : '<li>All 26 sounds met. Magic Words is the best next step: blending sounds into words.</li>'}
          <li><b>Away from the screen:</b> ${away ? `ask ${name} to show you the action for ${LP.disp(away)} (${lc(actionTip(away))}), or spot things around the house that start with that sound.` : 'play Letter Garden together first, then come back here.'}</li>
        </ul>
      </section>
      <section><h3>Words built in Magic Words</h3>
        ${(S.wordsBuilt || []).length ? `<div class="pg-words">${S.wordsBuilt.map(w => `<span class="pg-word"><img src="${LP.img(w)}" alt="">${w}</span>`).join('')}</div>` : '<p class="hint">None yet.</p>'}
      </section>
      <section><h3>Play time, last 7 days</h3>
        <div class="pg-bars">${days.map(x => `<div class="pg-bar"><i style="height:${Math.round((x.s / maxS) * 100)}%"></i><b>${mins(x.s)}</b><span>${x.d.toLocaleDateString(undefined, { weekday: 'short' })}</span></div>`).join('')}</div>
        <p class="hint">Minutes of active play. Short sessions most days work better than long ones.</p>
      </section>`;
    body.querySelectorAll('.pg-tile').forEach(b => b.addEventListener('click', () => {
      const l = b.dataset.l, st = stats[l], s = LP.statusOf(l);
      body.querySelectorAll('.pg-tile').forEach(x => x.classList.toggle('sel', x === b));
      let txt;
      if (s === 'none') txt = `${LP.disp(l)}: not met yet.`;
      else if (!st) txt = `${LP.disp(l)} (${STATUS[s].label.toLowerCase()}): from play before details were kept. New play will show here.`;
      else txt = `${LP.disp(l)} (${STATUS[s].label.toLowerCase()}): right ${st.ok} time${st.ok === 1 ? '' : 's'}` +
        `${st.first ? `, ${st.first} on the first try` : ''}, missed ${st.miss}. ` +
        `${st.traced ? 'Traced it. ' : 'Not traced yet. '}Last played ${when(st.last)}.`;
      $('#pgDetail').textContent = txt;
    }));
    ov.hidden = false; LP.paused = true; body.scrollTop = 0;
    // nothing behind the page can be tabbed to or clicked while it is open
    $('#app').inert = true;
    $('#progressClose').focus({ preventScroll: true });
  };
  LP.initProgress = function () {
    $('#progressBtn').addEventListener('click', () => { $('#grownOv').hidden = true; LP.openProgress(); });
    $('#progressClose').addEventListener('click', () => {
      $('#progressOv').hidden = true; LP.paused = false; $('#app').inert = false;
      $('#grownBtn').focus({ preventScroll: true });
    });
  };
})();
