/* Child profiles. With more than one child, "Who's playing?" comes up after Play (each child is the first letter of
   their name, so pressing that letter on the keyboard picks them too), a button on the island switches player, and
   the grown-up panel lists the children to add, switch to or remove. Each child's progress has its own saved slot
   (engine.js); sound and music stay the same for everyone on the device. */
(function () {
  'use strict';
  const LP = window.LP, $ = LP.$;
  const MAX = 8;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // a child's letter: the first letter of their name with accents folded (Élodie -> e)
  const initial = name => { const n = LP.cleanName(name).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); return /^[a-z]/.test(n) ? n[0] : null; };
  LP.displayName = name => LP.cleanName(name) || 'No name';
  LP.faceHTML = name => {
    const l = initial(name), c = LP.colorOf(l || '?');
    return `<span class="who-face" style="--c:${c.hue};--d:${c.deep};--l:${c.light}" aria-hidden="true">${l ? l.toUpperCase() : '?'}</span>`;
  };

  // everything on screen that shows the child's own progress, redrawn for the child now playing
  LP.refreshProfile = function () {
    LP.stopVoice();
    // a "Your garden is full!" overlay belongs to the child who earned it (keepFinale saved it for them)
    $('#finaleOv').hidden = true;
    LP.updateWorld(false, true); LP.refreshDock(); LP.updateCounters();
    if (LP.pip) LP.pip.dress(LP.S);
    const titlePip = LP.scenes.title && LP.scenes.title.pip; if (titlePip) titlePip.dress(LP.S);
    updateWhoBtn();
  };
  // if a child is switched away while their finale is showing, it waits for their next turn instead of being lost
  function keepFinale() { if (!$('#finaleOv').hidden) LP.S.finalePending = true; }
  // greet the child on the island as if they had just pressed Play
  LP.greetChild = function () {
    const returning = LP.S.plays > 0;
    LP.S.plays++; LP.save();
    LP.go('hub', returning ? { back: true } : { first: true });
  };

  /* ---------- who's playing? ---------- */
  // a letter picks a child only once the cards are up and not in the middle of key mashing, so a starting key
  // or a toddler's burst never puts anyone on a sibling's progress
  const SETTLE_MS = 700, CALM_MS = 350;
  let onPick = null, canCancel = false, openedAt = 0, lastKeyAt = 0;
  function renderWho() {
    const g = $('#whoGrid'); g.innerHTML = '';
    LP.profiles().forEach((p, i) => {
      const b = LP.el('button', 'who-btn' + (p.current ? ' current' : '')); b.type = 'button';
      b.style.animationDelay = i * 0.07 + 's';
      b.setAttribute('aria-label', LP.displayName(p.name));
      b.innerHTML = `${LP.faceHTML(p.name)}<span class="who-name">${esc(LP.displayName(p.name))}</span>`;
      b.addEventListener('click', () => pick(p.id));
      g.appendChild(b);
    });
    $('#whoAddBtn').hidden = LP.profiles().length >= MAX;
  }
  LP.chooseChild = function (then, opts) {
    onPick = then || null; canCancel = !!(opts && opts.cancel);
    openedAt = performance.now(); lastKeyAt = 0;
    renderWho();
    $('#whoAddForm').hidden = true; $('#whoAddHint').hidden = true;
    // the rest of the game is out of reach (no Tab to the grown-up button underneath), and focus goes to the
    // panel, not a child's button, so the Space or Enter that started the game cannot choose the last player
    $('#whoOv').hidden = false; LP.paused = true; $('#app').inert = true;
    $('#whoOv .who-panel').focus({ preventScroll: true });
  };
  function closeWho() { $('#whoOv').hidden = true; LP.paused = false; $('#app').inert = false; onPick = null; }
  function pick(id) {
    const then = onPick;
    closeWho();
    if (id !== LP.profileId()) keepFinale();
    const changed = LP.switchProfile(id);
    if (changed) LP.refreshProfile();
    LP.SFX.pop();
    if (then) then(changed);
  }

  /* ---------- the switch-player button on the island ---------- */
  function updateWhoBtn() {
    const b = $('#whoBtn'); if (!b) return;
    b.innerHTML = LP.faceHTML(LP.S.name);
    b.setAttribute('aria-label', 'Change player (now ' + LP.displayName(LP.S.name) + ')');
  }
  LP.showWhoBtn = function () {
    const b = $('#whoBtn'); if (!b) return;
    updateWhoBtn(); b.hidden = LP.profiles().length < 2;
  };

  /* ---------- the Children list in the grown-up panel ---------- */
  LP.renderKids = function () {
    const list = $('#kidsList'); if (!list) return;
    list.innerHTML = '';
    const ps = LP.profiles();
    ps.forEach(p => {
      const row = LP.el('div', 'kid-row' + (p.current ? ' current' : ''));
      row.innerHTML = `${LP.faceHTML(p.name)}<span class="kid-name">${esc(LP.displayName(p.name))}</span>`;
      if (p.current) row.appendChild(LP.el('span', 'kid-now', 'playing now'));
      else {
        const play = LP.el('button', 'text-btn small', 'Play as ' + esc(LP.displayName(p.name))); play.type = 'button';
        play.addEventListener('click', () => switchFromPanel(p.id));
        const del = LP.el('button', 'text-btn small danger', 'Remove'); del.type = 'button';
        del.addEventListener('click', () => {
          if (!del.dataset.sure) { del.dataset.sure = '1'; del.textContent = 'Yes, remove ' + LP.displayName(p.name) + ' and their progress'; return; }
          LP.removeProfile(p.id); LP.renderKids(); LP.showWhoBtnIfHub();
        });
        row.append(play, del);
      }
      list.appendChild(row);
    });
    $('#kidAdd').disabled = $('#kidName').disabled = ps.length >= MAX;
    $('#kidName').placeholder = ps.length >= MAX ? `Up to ${MAX} children` : 'Add a child: their name';
  };
  LP.showWhoBtnIfHub = () => { if (LP.scene && LP.scene.name === 'hub') LP.showWhoBtn(); };
  function switchFromPanel(id) {
    keepFinale();
    if (!LP.switchProfile(id)) return;
    LP.refreshProfile();
    // on the title the panel stays open; anywhere else (even the island reached by "Start over") the child is greeted
    if (LP.scene && LP.scene.name !== 'title') {
      // the panel closes and Pip says hello to the child who is playing now
      $('#grownOv').hidden = true; LP.paused = false;
      LP.greetChild();
    } else if (LP.fillGrownPanel) LP.fillGrownPanel();
  }
  // a child added from a name box (the grown-up panel's or the picker's): their name, or null with the reason shown
  function addFrom(input, hint) {
    const n = LP.cleanName(input.value);
    hint.hidden = false;
    if (!n) { hint.textContent = "Type the child's name first (letters only)."; return null; }
    if (LP.profiles().length >= MAX) { hint.textContent = `Letter Pop keeps up to ${MAX} children.`; return null; }
    LP.addProfile(n);
    input.value = '';
    return n;
  }
  function addKid() {
    const n = addFrom($('#kidName'), $('#kidHint')); if (!n) return;
    $('#kidHint').textContent = `${n} is added. When there is more than one child, Letter Pop asks who's playing after Play.`;
    LP.renderKids(); LP.showWhoBtnIfHub();
  }
  // "+ Add a child" in Who's playing?: the new child's card appears with the others, ready to be picked
  function addFromPicker() {
    const n = addFrom($('#whoAddName'), $('#whoAddHint')); if (!n) return;
    $('#whoAddHint').textContent = `${n} is added. Tap a name to choose who's playing.`;
    $('#whoAddForm').hidden = true;
    renderWho(); LP.showWhoBtnIfHub();
  }

  LP.initProfiles = function () {
    $('#kidAdd').addEventListener('click', addKid);
    $('#kidName').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addKid(); } });
    $('#whoBtn').addEventListener('click', e => {
      e.currentTarget.blur(); LP.SFX.tap();
      LP.chooseChild(changed => { if (changed) LP.greetChild(); }, { cancel: true });
    });
    // tapping the dimmed edge closes "Who's playing?" when it was opened from the island
    $('#whoOv').addEventListener('click', e => { if (e.target === e.currentTarget && canCancel) closeWho(); });
    $('#whoAddBtn').addEventListener('click', () => {
      $('#whoAddForm').hidden = false; $('#whoAddHint').hidden = true; $('#whoAddName').focus();
    });
    $('#whoAddGo').addEventListener('click', addFromPicker);
    // the Children button on the start screen: who's playing, and where to add a child, with nothing to hold
    $('#kidsPill').addEventListener('click', e => {
      e.currentTarget.blur(); LP.SFX.tap();
      LP.chooseChild(null, { cancel: true });
    });
    // while it is open, a child's letter on the keyboard picks them; the game underneath gets no keys (LP.paused)
    addEventListener('keydown', e => {
      if ($('#whoOv').hidden) return;
      // a name being typed into the Add box is just typing (Enter adds it, Escape still closes)
      if (e.target === $('#whoAddName') && e.code !== 'Escape') {
        if (e.key === 'Enter') { e.preventDefault(); addFromPicker(); }
        return;
      }
      // browser shortcuts (Ctrl+R, Ctrl+F) are left alone, and so is the key that opened the picker:
      // the game already used it (it starts the game on the title) and marked it handled
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      if (e.code === 'Escape') { if (canCancel) { e.preventDefault(); closeWho(); } return; }
      const now = performance.now(), settled = now - openedAt > SETTLE_MS, calm = now - lastKeyAt > CALM_MS;
      if (!e.repeat) lastKeyAt = now;
      // Space and Enter only work on a button a grown-up tabbed to, and never while held down or too soon
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') { if (e.repeat || !settled) e.preventDefault(); return; }
      const l = LP.letterFromEvent(e);
      if (!l) return;
      e.preventDefault();
      if (e.repeat || !settled || !calm) return;
      const match = LP.profiles().filter(p => initial(p.name) === l);
      if (match.length === 1) pick(match[0].id); else LP.SFX.boop();
    }, true);
    updateWhoBtn();
  };
})();
