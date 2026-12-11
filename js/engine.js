/* Letter Pop engine: audio (voice queue, SFX, music), input routing, scenes, timers, storage.
   Everything a scene schedules goes through its own timer registry so leaving a scene cancels it. */
(function () {
  'use strict';
  const LP = (window.LP = window.LP || {});
  const $ = (LP.$ = (s, r) => (r || document).querySelector(s));
  LP.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  LP.rand = a => a[(Math.random() * a.length) | 0];
  LP.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  LP.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  LP.wait = ms => new Promise(r => setTimeout(r, ms));
  LP.el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  LP.restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  // a one-shot effect: play it, then take the class off again when its own animation ends. A class left on
  // keeps winning the CSS cascade and silently blocks every later effect and idle loop on that element
  // (Gobble's chomp after a 'bleh', the trace board's pop after a win, a letter key's tap after 'just found').
  LP.flash = (el, cls, anim) => {
    if (!el) return;
    LP.restart(el, cls);
    const fx = el._fx || (el._fx = {}), tok = fx[cls] = (fx[cls] || 0) + 1;
    const done = () => { el.removeEventListener('animationend', onEnd); if (fx[cls] === tok) el.classList.remove(cls); };
    const onEnd = e => { if (e.animationName === anim) done(); };
    el.addEventListener('animationend', onEnd);
    setTimeout(done, 3000); // the element may be hidden or removed before its animation ends
  };

  /* ---------------- storage: one saved slot per child; sound and music belong to the device ----------------
     The first child keeps the original slot ('letterpop3'), so progress made before profiles existed is kept
     as it is. LP.S stays the same object when the child changes (other modules hold on to it). */
  const KEY = 'letterpop3', INDEX = KEY + ':profiles', DEVICE = ['sound', 'music'];
  const defaults = { found: [], stickers: [], stars: 0, eggs: 0, hats: [], hat: null, clothes: [], outfit: {}, pet: null, music: true, sound: true, names: false, caps: true, boxes: {}, plays: 0, name: '', praiseN: 0 };
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const slotOf = id => (id === 'main' ? KEY : KEY + ':p:' + id);
  let index = read(INDEX);
  if (!index || !Array.isArray(index.list) || !index.list.length) {
    const old = read(KEY) || {};
    index = { list: [{ id: 'main', name: old.name != null ? old.name : defaults.name }], current: 'main', sound: old.sound !== false, music: old.music !== false };
  }
  if (!index.list.some(p => p.id === index.current)) index.current = index.list[0].id;
  LP.S = {};
  function fill(id) {
    const saved = read(slotOf(id)), p = index.list.find(x => x.id === id);
    for (const k of Object.keys(LP.S)) delete LP.S[k];
    // a deep copy, so two new children never share the same default lists
    Object.assign(LP.S, JSON.parse(JSON.stringify(defaults)), saved || {});
    if (!saved && p) LP.S.name = p.name;
    DEVICE.forEach(k => { LP.S[k] = index[k] !== false; });
  }
  fill(index.current);
  // another window of the game (the app opened twice) may have added or removed a child since this one loaded:
  // take the stored list before every write, so neither window wipes out the other's children
  function syncList() {
    const stored = read(INDEX);
    if (stored && Array.isArray(stored.list) && stored.list.length) index.list = stored.list;
    if (!index.list.some(p => p.id === index.current)) index.list.push({ id: index.current, name: LP.S.name || '' });
  }
  LP.save = () => {
    syncList();
    const p = index.list.find(x => x.id === index.current);
    if (p) p.name = LP.S.name || '';
    DEVICE.forEach(k => { index[k] = LP.S[k]; });
    write(slotOf(index.current), LP.S); write(INDEX, index);
  };
  LP.profiles = () => { syncList(); return index.list.map(p => ({ id: p.id, name: p.name, current: p.id === index.current })); };
  LP.profileId = () => index.current;
  LP.switchProfile = id => {
    if (id === index.current || !index.list.some(p => p.id === id)) return false;
    LP.save(); index.current = id; fill(id); LP.save();
    return true;
  };
  LP.addProfile = name => {
    syncList();
    const id = 'p' + Date.now().toString(36) + (index.list.length + 1);
    index.list.push({ id, name }); write(INDEX, index);
    return id;
  };
  // the child playing now cannot be removed: switch to another child first
  LP.removeProfile = id => {
    syncList();
    if (id === index.current || !index.list.some(p => p.id === id)) return false;
    index.list = index.list.filter(p => p.id !== id); write(INDEX, index);
    try { localStorage.removeItem(slotOf(id)); } catch (e) {}
    return true;
  };

  /* ---------------- audio graph ---------------- */
  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = (LP.ac = AC ? new AC({ latencyHint: 'interactive' }) : null);
  let master, sfxBus, voiceBus, musicBus, analyser, aData;
  if (ac) {
    master = ac.createGain(); master.gain.value = LP.S.sound ? 1 : 0;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    master.connect(comp); comp.connect(ac.destination);
    sfxBus = ac.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
    voiceBus = ac.createGain(); voiceBus.gain.value = 1.1;
    analyser = ac.createAnalyser(); analyser.fftSize = 512; aData = new Float32Array(analyser.fftSize);
    voiceBus.connect(analyser); analyser.connect(master);
    musicBus = ac.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
  }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}

  LP.unlockAudio = function () {
    if (!ac) return;
    if (ac.state !== 'running') ac.resume().catch(() => {});
    if (!LP._unlocked) {
      LP._unlocked = true;
      // a one-sample buffer started inside the gesture unlocks iOS output
      const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0);
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) { LP.stopVoice && LP.stopVoice(); ac.suspend().catch(() => {}); } else if (LP._unlocked) ac.resume().catch(() => {});
  });

  /* ---------------- voice clips ---------------- */
  const VO = (LP.VO = {});
  LP.loadVoice = async function (url, onProgress) {
    // the installed (offline) copy runs from a folder, where browsers refuse fetch(); its clips arrive in
    // script files instead (voice-data.js), which fill window.LP_FILES before this runs
    const bundled = window.LP_FILES && window.LP_FILES[url];
    let json;
    if (bundled) { json = bundled; onProgress && onProgress(0.85); }
    else {
      const res = await fetch(url);
      if (!res.ok) throw new Error('voice ' + res.status);
      const total = +res.headers.get('content-length') || 0;
      let text;
      if (res.body && res.body.getReader && total) {
        const reader = res.body.getReader(), chunks = []; let got = 0;
        for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; onProgress && onProgress(Math.min(0.85, (got / total) * 0.85)); }
        const all = new Uint8Array(got); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
        text = new TextDecoder().decode(all);
      } else { text = await res.text(); onProgress && onProgress(0.85); }
      json = JSON.parse(text);
    }
    if (!ac) return;
    const keys = Object.keys(json); let done = 0;
    await Promise.all(keys.map(async k => {
      const bin = atob(json[k].d || json[k]), bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      try {
        const buf = await new Promise((ok, no) => { const p = ac.decodeAudioData(bytes.buffer, ok, no); if (p && p.catch) p.catch(no); });
        // clips are pre-trimmed by the build; only skip a sliver of encoder padding
        const d = buf.getChannelData(0), th = 0.004; let a = 0, z = d.length - 1;
        while (a < d.length && Math.abs(d[a]) < th) a++;
        while (z > a && Math.abs(d[z]) < th) z--;
        VO[k] = { buf, start: Math.max(0, a / buf.sampleRate - 0.015), end: Math.min(buf.duration, z / buf.sampleRate + 0.06) };
      } catch (e) {}
      done++; onProgress && onProgress(0.85 + (done / keys.length) * 0.15);
    }));
  };
  LP.hasClip = k => !!VO[k];
  LP.clipLen = k => (VO[k] ? VO[k].end - VO[k].start : 0);

  /* Voice queue: say([...keys or {gap:ms}]) returns a promise that ALWAYS resolves:
     on end, on cancel, when muted (after the clip's real length, so pacing stays the same) or by a safety timeout. */
  let vTok = 0, vSrc = null;
  LP.speaking = false;
  LP.stopVoice = function () {
    vTok++;
    const src = vSrc; vSrc = null;
    if (src) { try { src.onended = null; src.stop(); } catch (e) {} }
    const pending = LP._onCancel; LP._onCancel = null; if (pending) pending();
    LP.speaking = false; duck();
  };
  function playOne(key) {
    return new Promise(resolve => {
      const v = VO[key];
      if (!v) return resolve();
      const len = v.end - v.start;
      let settled = false, s = null, guard = 0;
      // finish always stops its own source, so a guard timeout or a cancel can never leave a clip playing
      const finish = () => {
        if (settled) return; settled = true; clearTimeout(guard);
        if (s) { s.onended = null; try { s.stop(); } catch (e) {} }
        if (vSrc === s) vSrc = null;
        if (LP._onCancel === finish) LP._onCancel = null;
        resolve();
      };
      LP._onCancel = finish;
      guard = setTimeout(finish, len * 1000 + 900);
      if (!ac || !LP.S.sound) return; // muted: the guard paces the line silently
      const start = () => {
        if (settled) return;
        s = ac.createBufferSource(); s.buffer = v.buf; s.connect(voiceBus);
        s.onended = finish;
        try { s.start(0, v.start, len); vSrc = s; } catch (e) { finish(); }
      };
      // the context may still be resuming after the first key press: wait for it instead of skipping the clip
      if (ac.state === 'running') start();
      else ac.resume().then(start, finish);
    });
  }
  /* Names that are not in the recorded bank are spoken by the browser's own voice, choosing a British
     voice when there is one (Edge has a natural "Libby" that matches Pip). */
  let ttsVoice = null;
  function pickTtsVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    ttsVoice = vs.find(v => /Libby/i.test(v.name)) || vs.find(v => /Sonia|Maisie/i.test(v.name)) || vs.find(v => /^en-GB/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickTtsVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', pickTtsVoice); }
  LP.ttsOnline = () => !!(ttsVoice && ttsVoice.localService === false);
  function speakTts(text) {
    return new Promise(resolve => {
      if (!('speechSynthesis' in window) || !LP.S.sound) return resolve();
      let done = false, g = 0;
      const fin = () => { if (done) return; done = true; clearTimeout(g); if (LP._onCancel === stop) LP._onCancel = null; resolve(); };
      // a hard stop: the browser voice is cut off if it runs long, so it never talks over the next clip
      const stop = () => { try { speechSynthesis.cancel(); } catch (e) {} fin(); };
      g = setTimeout(stop, 4000);
      LP._onCancel = stop;
      try {
        const u = new SpeechSynthesisUtterance(text); u.rate = 0.95; u.pitch = 1.1; u.lang = ttsVoice ? ttsVoice.lang : 'en-GB';
        if (ttsVoice) u.voice = ttsVoice;
        u.onstart = () => { clearTimeout(g); g = setTimeout(stop, 800 + text.length * 150); };
        u.onend = fin; u.onerror = fin;
        LP._utt = u; // keeps the utterance alive until it ends (Chrome can drop it otherwise)
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      } catch (e) { fin(); }
    });
  }
  LP.say = async function (seq) {
    LP.stopVoice();
    const tok = vTok;
    LP.speaking = true; duck();
    for (const item of seq) {
      if (tok !== vTok) return false;
      if (item && typeof item === 'object' && item.gap) { await LP.wait(item.gap); continue; }
      if (item && typeof item === 'object' && item.tts) { await speakTts(item.tts); continue; }
      if (typeof item === 'function') { item(); continue; }
      await playOne(item);
    }
    if (tok === vTok) { LP.speaking = false; duck(); return true; }
    return false;
  };
  LP.mouthLevel = function () {
    if (!analyser || !LP.speaking || !vSrc) return 0;
    analyser.getFloatTimeDomainData(aData); let s = 0;
    for (let i = 0; i < aData.length; i++) s += aData[i] * aData[i];
    return Math.min(1, Math.sqrt(s / aData.length) * 6.5);
  };

  /* ---------------- sound effects ---------------- */
  function tone(f, dur, type, vol, when, slideTo) {
    if (!ac || ac.state !== 'running') return;
    const t = ac.currentTime + (when || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  let noiseBuf = null;
  function noise(dur, vol, f0, f1, when, q) {
    if (!ac || ac.state !== 'running') return;
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = ac.currentTime + (when || 0), s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; fl.type = 'bandpass'; fl.Q.value = q || 1.2; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(sfxBus); s.start(t); s.stop(t + dur + 0.05);
  }
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
  let streak = 0;
  LP.SFX = {
    tap: () => tone(660, 0.07, 'triangle', 0.08),
    pop: () => { tone(380, 0.11, 'sine', 0.22, 0, 1100); noise(0.08, 0.08, 2500, 6000, 0, 2); },
    bubble: () => { const f = 500 + Math.random() * 300; tone(f, 0.12, 'sine', 0.2, 0, f * 2.4); noise(0.05, 0.06, 3000, 7000, 0, 3); },
    thud: () => { tone(140, 0.18, 'sine', 0.25, 0, 60); noise(0.12, 0.08, 400, 120); },
    chime: i => { const s = PENTA[i % PENTA.length], f = 523.25 * 2 ** (s / 12); tone(f, 0.5, 'triangle', 0.1); tone(f * 2, 0.35, 'sine', 0.04, 0.02); },
    sparkle: () => { for (let k = 0; k < 4; k++) tone(1568 * 2 ** (LP.rand(PENTA) / 12), 0.22, 'sine', 0.05, k * 0.055); },
    whoosh: () => noise(0.4, 0.14, 300, 2800),
    yay: () => { const up = Math.min(streak++, 7); [0, 4, 7, 12].forEach((s, k) => tone(587.33 * 2 ** ((s + up) / 12), 0.28, 'triangle', 0.1, k * 0.07)); },
    resetStreak: () => { streak = 0; },
    boing: () => { tone(330, 0.4, 'sine', 0.16, 0, 120); },
    giggle: () => { [0, 1, 2].forEach(k => tone(880 + k * 60, 0.08, 'sine', 0.06, k * 0.09, 1100 + k * 60)); },
    fanfare: () => [0, 4, 7, 12, 7, 12, 16].forEach((s, k) => tone(523.25 * 2 ** (s / 12), 0.38, 'triangle', 0.1, k * 0.12)),
    bang: () => { noise(0.5, 0.18, 2200, 180); tone(90, 0.35, 'sine', 0.15, 0, 40); },
    chomp: () => { noise(0.09, 0.2, 900, 300, 0); noise(0.09, 0.2, 900, 300, 0.16); tone(200, 0.1, 'square', 0.04, 0.05, 120); },
    crack: () => { noise(0.07, 0.25, 4000, 1500, 0, 4); noise(0.06, 0.18, 3500, 1200, 0.08, 4); },
    thwap: () => { noise(0.07, 0.22, 1800, 600); tone(240, 0.08, 'sine', 0.12, 0, 160); },
    boop: () => tone(240, 0.12, 'triangle', 0.05, 0, 190),
  };

  /* ---------------- music box ---------------- */
  const CHORDS = [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]];
  const ARP = [0, 1, 2, 1, 0, 2, 1, 2];
  const MEL = [12, null, 14, 16, null, 14, 12, null, 16, null, 19, 16, null, 14, 12, null, 9, null, 12, 14, null, 12, 9, null, 11, null, 14, 19, null, 17, 14, null];
  let mNext = 0, mStep = 0, mTimer = 0;
  function mNote(f, t, vol, dur) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain();
    o.frequency.value = f; o2.frequency.value = f * 3.01; g2.gain.value = 0.1;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); o2.connect(g2).connect(g); g.connect(musicBus);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  function scheduler() {
    if (!ac || ac.state !== 'running') return;
    const eighth = 60 / 100 / 2;
    if (mNext < ac.currentTime - 0.1) mNext = ac.currentTime + 0.05; // never burst-catch-up after a pause
    while (mNext < ac.currentTime + 0.3) {
      const bar = Math.floor(mStep / 8) % 4, ch = CHORDS[bar], i = mStep % 8, base = 261.63;
      mNote(base * 2 ** ((ch[ARP[i]] + (i > 3 ? 12 : 0)) / 12), mNext, 0.2, 0.9);
      if (i === 0 || i === 4) mNote((base / 2) * 2 ** (ch[0] / 12), mNext, 0.26, 1.4);
      const m = MEL[mStep % MEL.length]; if (m != null && Math.floor(mStep / 32) % 2 === 1) mNote(base * 2 ** (m / 12), mNext, 0.16, 0.7);
      mNext += eighth; mStep++;
    }
  }
  function duck() { if (musicBus) musicBus.gain.setTargetAtTime(LP.S.music ? (LP.speaking ? 0.035 : 0.12) : 0, ac.currentTime, 0.15); }
  LP.duck = duck;
  LP.startMusic = function () { if (!ac || mTimer) return; mNext = ac.currentTime + 0.1; mTimer = setInterval(scheduler, 80); duck(); };
  LP.setSound = on => { LP.S.sound = on; LP.save(); if (master) master.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, 0.05); if (!on) LP.stopVoice(); };
  LP.setMusic = on => { LP.S.music = on; LP.save(); duck(); };

  /* ---------------- scenes ---------------- */
  const scenes = (LP.scenes = {});
  LP.scene = null;
  LP.defineScene = (name, def) => { scenes[name] = def; def.name = name; };
  LP.go = function (name, params) {
    const prev = LP.scene;
    if (prev) {
      prev._timers.forEach(clearTimeout); prev._timers = [];
      prev._alive = false;
      try { prev.exit && prev.exit(); } catch (e) { console.error(e); }
      if (prev.root) prev.root.hidden = true;
    }
    LP.stopVoice();
    LP.clearFx && LP.clearFx();
    // a sound action never carries over into the next scene
    LP.hideProp && LP.hideProp();
    if (LP.pip && LP.pip.anim && LP.pip.anim.kind === 'move') LP.pip.anim = null;
    // the switch-player button belongs to the island only; the hub shows it again
    const who = $('#whoBtn'); if (who) who.hidden = true;
    const sc = scenes[name];
    sc._timers = []; sc._alive = true;
    sc.after = (ms, fn) => { const id = setTimeout(() => { sc._timers = sc._timers.filter(x => x !== id); if (sc._alive) fn(); }, ms); sc._timers.push(id); return id; };
    sc.alive = () => sc._alive && LP.scene === sc;
    LP.scene = sc;
    if (sc.root) sc.root.hidden = false;
    document.body.dataset.scene = name;
    sc.enter && sc.enter(params || {});
  };
  // helper for async flows inside a scene: resolves false if the scene has been left
  LP.sayIn = async (sc, seq) => { const ok = await LP.say(seq); return ok && sc.alive(); };

  /* ---------------- input ---------------- */
  // the printed letter (e.key) wins so AZERTY/QWERTZ keyboards are right; the key position (e.code) is the
  // fallback for non-Latin layouts such as Arabic, where e.key is not a Latin letter
  LP.letterFromEvent = function (e) {
    if (/^[a-zA-Z]$/.test(e.key || '')) return e.key.toLowerCase();
    const m = /^Key([A-Z])$/.exec(e.code || '');
    return m ? m[1].toLowerCase() : null;
  };
  let lastKeyAt = 0, keyBurst = 0;
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const sc = LP.scene; if (!sc) return;
    // an open panel or overlay owns the keyboard; Escape closes the grown-up panel
    if (LP.paused) {
      if (e.code === 'Escape') {
        // close only a panel that is open: the who's-playing screen handles its own keys
        const p = $('#progressOv'), g = $('#grownOv');
        const c = p && !p.hidden ? $('#progressClose') : g && !g.hidden ? $('#grownClose') : null;
        c && c.click();
      }
      return;
    }
    if (!$('#finaleOv').hidden || !$('#pauseOv').hidden) return;
    const onButton = e.target && (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT');
    const l = LP.letterFromEvent(e);
    LP.unlockAudio();
    LP.lastAct = performance.now();
    if (l) {
      e.preventDefault();
      if (e.repeat) return;
      // a toddler-mash guard: more than 6 letters in 1.2s are thinned so the game stays readable
      const now = performance.now();
      keyBurst = now - lastKeyAt < 1200 ? keyBurst + 1 : 0; lastKeyAt = now;
      if (keyBurst > 6 && keyBurst % 3) return;
      sc.onLetter && sc.onLetter(l, 'key');
      return;
    }
    if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') && !onButton) { e.preventDefault(); if (!e.repeat) sc.onRepeat && sc.onRepeat(); return; }
    if (e.code === 'Escape') { if (!e.repeat) sc.onBack && sc.onBack(); return; }
    if (/^(Tab|Backspace|Arrow|Page|Home|End|Digit|Numpad|Minus|Equal|Bracket|Semicolon|Quote|Comma|Period|Slash|Backslash|Backquote|IntlBackslash)/.test(e.code || '') || (e.key && e.key.length === 1)) {
      e.preventDefault();
      if (!e.repeat) sc.onOther && sc.onOther(e.code || '');
    }
  }, true);
  LP.lastAct = performance.now();
  addEventListener('pointerdown', () => { LP.unlockAudio(); LP.lastAct = performance.now(); }, true);
  // no image dragging, no long-press menus, no double-tap zoom inside the game
  addEventListener('dragstart', e => e.preventDefault());
  addEventListener('contextmenu', e => { if (!(e.target && e.target.closest && e.target.closest('.allow-menu'))) e.preventDefault(); });
})();
