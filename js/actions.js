/* Sound actions: Pip does a move for each sound with a little prop, says what to do, then says the
   sound three times in rhythm so the child can copy him ("Wiggle like a snake! Do it with me! sss, sss, sss"). */
(function () {
  'use strict';
  const LP = window.LP, $ = LP.$;
  let propTimer = 0, actTok = 0;
  function showProp(src, ms) {
    const dock = $('#pipDock'); if (!dock) return;
    let p = dock.querySelector('.pip-prop');
    if (!p) { p = LP.el('img', 'pip-prop'); p.alt = ''; p.draggable = false; dock.appendChild(p); }
    p.src = `img/${src}.png`; p.hidden = false; LP.restart(p, 'in');
    clearTimeout(propTimer); propTimer = setTimeout(() => { p.hidden = true; }, ms);
  }
  LP.hideProp = () => { clearTimeout(propTimer); const p = $('#pipDock .pip-prop'); if (p) p.hidden = true; };

  // opts.silent: just the move and the prop (used as a hint while Pip is already talking)
  LP.doAction = function (sc, l, opts) {
    const a = LP.DATA.actions && LP.DATA.actions[l]; if (!a) return Promise.resolve(false);
    const o = opts || {};
    const tok = ++actTok;
    const sounds = ['s_' + l, { gap: 480 }, 's_' + l, { gap: 480 }, 's_' + l];
    const dur = o.silent ? 3000 : Math.round((LP.clipLen('p_act_' + l) + LP.clipLen('p_with_me') + 3 * LP.clipLen('s_' + l)) * 1000 + 1600);
    showProp(a.prop, dur);
    LP.pip.move(a.move, dur);
    if (o.silent) return Promise.resolve(true);
    LP.bubble(`${LP.glyphChip(l)}<img class="sb-img" src="img/${a.prop}.png" alt="">`, `${a.text} Do it with Pip!`);
    return LP.say(['p_act_' + l, { gap: 200 }, 'p_with_me', { gap: 350 }].concat(sounds)).then(ok => {
      // a letter only counts as "done its action" once the whole action was heard
      if (ok) { if (!LP.S.acted) LP.S.acted = []; if (!LP.S.acted.includes(l)) { LP.S.acted.push(l); LP.save(); } }
      else if (tok === actTok) LP.hideProp(); // a newer action keeps its own prop
      return ok;
    });
  };
})();
