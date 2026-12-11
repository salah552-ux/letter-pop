/* Boot: build the world, wire the chrome, load the voice, show the title. */
(function () {
  'use strict';
  const LP = window.LP, $ = LP.$;
  LP.buildWorld($('#world'));
  LP.setupFx($('#fx'));
  LP.initPip();
  LP.buildDock();
  LP.initGrownups();
  LP.initPause();
  LP.initProgress();
  LP.initProfiles();
  LP.updateCounters();

  $('#homeBtn').addEventListener('click', e => { e.currentTarget.blur(); LP.SFX.tap(); LP.go('hub'); });
  $('#finaleNew').addEventListener('click', () => {
    LP.S.found = []; LP.S.finalePending = false; LP.save(); LP.updateWorld(); LP.refreshDock();
    $('#finaleOv').hidden = true; LP.go('garden');
  });
  $('#finaleKeep').addEventListener('click', () => { LP.S.finalePending = false; LP.save(); $('#finaleOv').hidden = true; });

  LP.startGame = function () {
    if (LP.started) return;
    LP.started = true;
    LP.unlockAudio(); LP.startMusic();
    // give the recorded name a moment to arrive so the first "Hi Evie!" is in Pip's own voice
    const go = () => Promise.race([LP.namesReady || Promise.resolve(), LP.wait(1500)]).then(() => LP.greetChild());
    // more than one child: they choose who is playing first (no way out of it, the game starts once they pick)
    if (LP.profiles().length > 1) LP.chooseChild(go); else go();
  };
  $('#playBtn').addEventListener('click', e => { e.currentTarget.blur(); LP.startGame(); });

  // keep the 26-key dock on screen: one row when it fits, two rows otherwise. A phone held upright gets three or four
  // rows instead, since two rows of 13 there make keys too small for a child's finger (about 21px on a 375px phone)
  const fitDock = () => {
    const w = Math.min(innerWidth, document.documentElement.clientWidth) - 24, gap = 5;
    const fit = perRow => (w - (perRow - 1) * gap) / perRow - 1;
    const one = (w - 25 * gap) / 26 >= 30;
    const perRow = one ? 26 : fit(13) >= 40 ? 13 : fit(9) >= 40 ? 9 : 7;
    const size = Math.max(20, Math.min(46, one ? (w - 25 * gap) / 26 : fit(perRow)));
    document.documentElement.style.setProperty('--tile', size + 'px');
    document.documentElement.style.setProperty('--per-row', perRow);
    document.body.classList.toggle('dock-2', !one);
  };
  fitDock(); addEventListener('resize', fitDock);

  LP.go('title');
  const ring = $('#loadRing'), C = 2 * Math.PI * 46;
  ring.style.strokeDasharray = C; ring.style.strokeDashoffset = C;
  const ready = () => { const b = $('#playBtn'); b.disabled = false; b.classList.add('ready'); ring.style.strokeDashoffset = 0; };
  LP.loadVoice('voice.json', p => { ring.style.strokeDashoffset = C * (1 - p); })
    .catch(err => { console.warn('voice failed to load', err); })
    .finally(() => {
      ready();
      // the bank of recorded first names comes in the background; until then a name uses the browser voice
      LP.namesReady = LP.loadVoice('names.json').catch(err => console.warn('names failed to load', err));
    });
  // never leave the child stuck on a spinner
  setTimeout(ready, 15000);
})();
