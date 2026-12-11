/* Pip 2.0: a soft marshmallow character with a spring rig, eye/brow/mouth expressions,
   audio-driven mouth shapes, idle life, and a hat slot. One Pip instance per <svg>. */
(function () {
  'use strict';
  const LP = window.LP;
  const BODY_D = 'M112 34 C166 34 196 86 198 146 C200 204 164 238 112 238 C60 238 24 204 26 146 C28 86 58 34 112 34Z';
  const ARM_L = 'M44 150 C22 152 14 176 24 190 C32 200 46 194 50 182 Z', ARM_R = 'M180 150 C202 152 210 176 200 190 C192 200 178 194 174 182 Z';
  const SVG = `
  <defs>
    <radialGradient id="P_body" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#d9c9ff"/><stop offset=".55" stop-color="#a98bff"/><stop offset="1" stop-color="#7c5ae6"/></radialGradient>
    <radialGradient id="P_belly" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f1e6ff"/></radialGradient>
    <radialGradient id="P_bulb" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#fff7b8"/><stop offset=".6" stop-color="#ffd23f"/><stop offset="1" stop-color="#f0a800"/></radialGradient>
    <radialGradient id="P_glow"><stop offset="0" stop-color="rgba(255,226,90,.75)"/><stop offset="1" stop-color="rgba(255,226,90,0)"/></radialGradient>
    <clipPath id="P_eyeL"><ellipse cx="84" cy="118" rx="23" ry="27"/></clipPath>
    <clipPath id="P_eyeR"><ellipse cx="140" cy="118" rx="23" ry="27"/></clipPath>
    <clipPath id="P_bodyclip"><path d="${BODY_D}"/></clipPath>
    <clipPath id="P_armclipL"><path d="${ARM_L}"/></clipPath>
    <clipPath id="P_armclipR"><path d="${ARM_R}"/></clipPath>
    <linearGradient id="P_clshade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a2342" stop-opacity=".24"/></linearGradient>
  </defs>
  <ellipse class="p-shadow" cx="112" cy="243" rx="66" ry="9" fill="rgba(42,35,66,.22)"/>
  <g class="p-rig">
    <g class="p-body">
      <g class="p-cl-back"></g>
      <ellipse cx="82" cy="232" rx="22" ry="11" fill="#6a48d6"/><ellipse cx="142" cy="232" rx="22" ry="11" fill="#6a48d6"/>
      <g class="p-cl-feet"></g>
      <g class="p-armL"><path d="${ARM_L}" fill="#9475f5"/><g class="p-sleeve"></g><circle cx="26" cy="188" r="12" fill="#9b7dff"/></g>
      <g class="p-armR"><path d="${ARM_R}" fill="#9475f5"/><g class="p-sleeve"></g><circle cx="198" cy="188" r="12" fill="#9b7dff"/></g>
      <g class="p-sprout">
        <path d="M112 42 C108 22 116 10 128 6" stroke="#6fbf5a" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M112 36 C100 26 88 30 86 38 C96 42 106 42 112 36Z" fill="#7fd06a"/>
        <circle class="p-glow" cx="130" cy="6" r="22" fill="url(#P_glow)"/>
        <circle cx="130" cy="6" r="11" fill="url(#P_bulb)" stroke="#e09a00" stroke-width="2.5"/>
      </g>
      <path d="${BODY_D}" fill="url(#P_body)"/>
      <path d="M60 70 C72 52 92 44 110 44" stroke="rgba(255,255,255,.55)" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="112" cy="182" rx="50" ry="44" fill="url(#P_belly)"/>
      <g class="p-cl-top"></g><g class="p-cl-bottom"></g><g class="p-cl-neck"></g><g class="p-cl-front"></g>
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

  /* ---------------- Pip's wardrobe ----------------
     Clothes are drawn in Pip's own coordinates inside his body group, so they follow every hop, squash and tilt.
     A top is clipped to the body's outline and puts sleeves on the arms (which turn about the shoulders). Slots:
     top, bottom (skirts and shorts), neck, back (behind Pip) and feet; each piece fills one. LP.STARTER pieces are
     every child's from the start; the rest come out of surprise eggs, in turn with the hats (LP.REWARDS). */
  const NECK = 'M0 150 C56 152 78 180 112 180 C146 180 168 152 224 150';   // a top's neckline, just under the smile
  const HEM = 'M0 210 C74 226 150 226 224 210';                              // and its hem, tucked under a skirt's waistband
  const TOP_BAND = NECK + ' L224 210 C150 226 74 226 0 210 Z';
  const WAIST = 'M34 208 C76 217 148 217 190 208';
  const SKIRT = WAIST + ' L210 226 C158 238 66 238 14 226 Z';
  const SHORTS = WAIST + ' L198 232 C178 236 140 236 122 233 L112 222 L102 233 C84 236 46 236 26 232 Z';
  const CUFFS = 'M26 232 C46 236 84 236 102 233 M122 233 C140 236 178 236 198 232';
  const RAINBOW = ['#ff5a5f', '#ff9f1c', '#ffd23f', '#5fd068', '#3a86ff', '#9b5de5'];
  const f1 = n => +n.toFixed(1);
  const starPath = (cx, cy, R, r = R * 0.48) => 'M' + Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r : R;
    return `${f1(cx + d * Math.cos(a))} ${f1(cy + d * Math.sin(a))}`;
  }).join(' L') + 'Z';
  // a heart s wide and about s tall, its top at y
  const heartPath = (x, y, s) => {
    const h = s / 2, Y = k => f1(y + h * k);
    return `M${x} ${Y(0.5)} C${x} ${Y(-0.2)} ${f1(x - h)} ${Y(-0.2)} ${f1(x - h)} ${Y(0.5)} C${f1(x - h)} ${Y(1.1)} ${x} ${Y(1.5)} ${x} ${Y(2)} `
      + `C${x} ${Y(1.5)} ${f1(x + h)} ${Y(1.1)} ${f1(x + h)} ${Y(0.5)} C${f1(x + h)} ${Y(-0.2)} ${x} ${Y(-0.2)} ${x} ${Y(0.5)}Z`;
  };
  const flowerAt = (x, y, col, r) => `<g transform="translate(${f1(x)} ${f1(y)})" fill="${col}">`
    + [0, 72, 144, 216, 288].map(d => `<circle cx="${f1(r * 1.1 * Math.cos(d * Math.PI / 180))}" cy="${f1(r * 1.1 * Math.sin(d * Math.PI / 180))}" r="${r}"/>`).join('')
    + `<circle r="${f1(r * 0.7)}" fill="${col === '#ffd23f' ? '#ff9f1c' : '#ffd23f'}"/></g>`;
  // the bumpy hem of a tutu layer, from x1 back to x0 along y
  const scallops = (x0, x1, y, n, depth) => {
    let d = ''; const step = (x1 - x0) / n;
    for (let i = n; i > 0; i--) { const xa = x0 + i * step, xb = xa - step; d += ` Q${f1((xa + xb) / 2)} ${f1(y + depth)} ${f1(xb)} ${f1(y)}`; }
    return d;
  };
  // a garment's fill: a colour, stripes, spots or a rainbow, sized for Pip (big) or for a wardrobe button
  function paint(id, c, big) {
    const k = big ? 1 : 0.7;
    if (c.stripes) {
      const h = f1(14 * k);
      return { def: `<pattern id="${id}" width="20" height="${h}" patternUnits="userSpaceOnUse"><rect width="20" height="${h}" fill="${c.fill}"/><rect y="${f1(h * 0.55)}" width="20" height="${f1(h * 0.45)}" fill="${c.stripes}"/></pattern>`, fill: `url(#${id})` };
    }
    if (c.dots) {
      const s = f1(18 * k), r = f1(3.2 * k);
      return { def: `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><rect width="${s}" height="${s}" fill="${c.fill}"/><circle cx="${f1(s * 0.28)}" cy="${f1(s * 0.28)}" r="${r}" fill="${c.dots}"/><circle cx="${f1(s * 0.78)}" cy="${f1(s * 0.78)}" r="${r}" fill="${c.dots}"/></pattern>`, fill: `url(#${id})` };
    }
    if (c.rainbow) {
      const stops = RAINBOW.map((col, i) => `<stop offset="${f1(i / 6 * 100)}%" stop-color="${col}"/><stop offset="${f1((i + 1) / 6 * 100)}%" stop-color="${col}"/>`).join('');
      // on Pip the six stripes span the shirt itself, neckline to hem, so all six show
      const span = big ? 'gradientUnits="userSpaceOnUse" x1="0" y1="158" x2="0" y2="220"' : 'x1="0" y1="0" x2="0" y2="1"';
      return { def: `<linearGradient id="${id}" ${span}>${stops}</linearGradient>`, fill: `url(#${id})` };
    }
    return { def: '', fill: c.fill };
  }

  // each draw function returns markup for Pip's clothes layers: back, feet, top, bottom, neck, front, sleeveL, sleeveR
  const HEARTS = [[66, 186, 13], [158, 186, 13], [112, 194, 15], [42, 176, 11], [182, 176, 11], [86, 204, 11], [138, 204, 11]];
  function drawTop(uid, c) {
    const p = paint(`${uid}_t`, c, true), sleeve = c.rainbow ? RAINBOW[0] : p.fill;
    const print = c.star ? `<path d="${starPath(112, 198, 11)}" fill="${c.star}" stroke="${c.trim}" stroke-width="2.5" stroke-linejoin="round"/>`
      : c.hearts ? HEARTS.map(([x, y, s]) => `<path d="${heartPath(x, y, s)}" fill="${c.hearts}"/>`).join('') : '';
    const arm = (side, x) => `<g clip-path="url(#${uid}_armclip${side})"><rect x="${x}" y="116" width="60" height="58" fill="${sleeve}"/><rect x="${x}" y="170" width="60" height="6" fill="${c.trim}"/></g>`;
    return {
      top: `<defs>${p.def}</defs><g clip-path="url(#${uid}_bodyclip)"><path d="${TOP_BAND}" fill="${p.fill}"/>${print}<path d="${TOP_BAND}" fill="url(#${uid}_clshade)"/><path d="${NECK}" fill="none" stroke="${c.trim}" stroke-width="7"/><path d="${HEM}" fill="none" stroke="${c.trim}" stroke-width="5"/></g>`,
      sleeveL: arm('L', 0), sleeveR: arm('R', 164),
    };
  }
  function drawSkirt(uid, c) {
    const p = paint(`${uid}_b`, c, true);
    const pleats = `<path d="M74 216 L64 230 M112 218 L112 233 M150 216 L160 230" stroke="${c.trim}" stroke-width="3" stroke-linecap="round" opacity=".45"/>`;
    const stitch = c.stitch ? '<path d="M22 223 C70 233 154 233 202 223" fill="none" stroke="#ffd23f" stroke-width="2.2" stroke-dasharray="4 4"/>' : '';
    return { bottom: `<defs>${p.def}</defs><path d="${SKIRT}" fill="${p.fill}"/>${pleats}${stitch}<path d="${SKIRT}" fill="url(#${uid}_clshade)"/><path d="${WAIST}" fill="none" stroke="${c.trim}" stroke-width="7" stroke-linecap="round"/>` };
  }
  function drawTutu(uid, c) {
    const layer = (half, y, depth, fill) => `<path d="M${112 - half + 14} 205 C70 215 154 215 ${112 + half - 14} 205 L${112 + half} ${y}${scallops(112 - half, 112 + half, y, 8, depth)} Z" fill="${fill}"/>`;
    return { bottom: layer(108, 224, 10, c.fill2) + layer(96, 219, 9, c.fill) + `<path d="${WAIST}" fill="none" stroke="${c.trim}" stroke-width="8" stroke-linecap="round"/>` };
  }
  function drawShorts(uid, c) {
    const p = paint(`${uid}_b`, c, true);
    const stripe = c.stripe ? `<path d="M46 214 L34 230 M178 214 L190 230" stroke="${c.stripe}" stroke-width="5" stroke-linecap="round"/>` : '';
    return { bottom: `<defs>${p.def}</defs><path d="${SHORTS}" fill="${p.fill}"/>${stripe}<path d="${SHORTS}" fill="url(#${uid}_clshade)"/><path d="${CUFFS}" fill="none" stroke="${c.trim}" stroke-width="6" stroke-linecap="round"/><path d="${WAIST}" fill="none" stroke="${c.trim}" stroke-width="7" stroke-linecap="round"/>` };
  }
  const BOWTIE = '<path d="M112 196 L88 184 Q81 196 88 208 Z M112 196 L136 184 Q143 196 136 208 Z" fill="#e63946"/>'
    + '<g fill="#fff"><circle cx="94" cy="191" r="2.6"/><circle cx="96" cy="202" r="2.2"/><circle cx="130" cy="191" r="2.6"/><circle cx="128" cy="202" r="2.2"/></g>'
    + '<rect x="104" y="188" width="16" height="16" rx="5" fill="#b81f2c"/>';
  const LEI = ['#ff7ab0', '#ffd23f', '#ff9f1c', '#c77dff', '#ffffff'];
  function drawLei() {
    let neck = '';
    for (let i = 0; i <= 8; i++) { const a = (20 + i * 17.5) * Math.PI / 180; neck += flowerAt(112 + 76 * Math.cos(a), 170 + 24 * Math.sin(a), LEI[i % LEI.length], 5.5); }
    return { neck };
  }
  const MEDAL = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffc93c" stroke="#e09a00" stroke-width="3"/><path d="${starPath(cx, cy, r * 0.58)}" fill="#fff3b0"/>`;
  function drawCape(uid) {
    return {
      back: '<path d="M50 118 C26 160 14 206 6 248 C54 258 170 258 218 248 C210 206 198 160 174 118 Z" fill="#e63946"/>'
        + '<path d="M60 130 C42 170 32 208 26 242 C72 250 152 250 198 242 C192 208 182 170 164 130 Z" fill="#9e1a26" opacity=".35"/>',
      front: `<g clip-path="url(#${uid}_bodyclip)"><path d="M18 148 Q46 178 80 188 M206 148 Q178 178 144 188" fill="none" stroke="#e63946" stroke-width="8" stroke-linecap="round"/></g>`
        + '<circle cx="80" cy="188" r="5" fill="#ffc93c"/><circle cx="144" cy="188" r="5" fill="#ffc93c"/>',
    };
  }
  function drawShoes(uid, c) {
    const shoe = x => `<ellipse cx="${x}" cy="232" rx="24" ry="13" fill="${c.fill}"/><ellipse cx="${x}" cy="240" rx="23" ry="5" fill="${c.sole}"/>`
      + (c.star ? `<path d="${starPath(x + (x < 112 ? -11 : 11), 234, 5.5)}" fill="#ffd23f" stroke="#e09a00" stroke-width="1"/>`
        : `<path d="M${x - 9} 234 L${x + 9} 234" stroke="${c.sole}" stroke-width="2.5" stroke-linecap="round"/>`);
    return { feet: shoe(82) + shoe(142) };
  }

  const CLOTHES = {
    tee_red: { slot: 'top', name: 'red T-shirt', draw: drawTop, c: { fill: '#ff5a5f', trim: '#c9303b' } },
    tee_stripes: { slot: 'top', name: 'stripy T-shirt', draw: drawTop, c: { fill: '#3a86ff', stripes: '#ffffff', trim: '#1d4fb8' } },
    tee_star: { slot: 'top', name: 'star T-shirt', draw: drawTop, c: { fill: '#ffd23f', trim: '#e09a00', star: '#ff5a5f' } },
    tee_hearts: { slot: 'top', name: 'heart T-shirt', draw: drawTop, c: { fill: '#ff8fb8', trim: '#e0608f', hearts: '#ffffff' } },
    tee_spots: { slot: 'top', name: 'spotty T-shirt', draw: drawTop, c: { fill: '#5fd068', dots: '#ffffff', trim: '#2e9e40' } },
    tee_rainbow: { slot: 'top', name: 'rainbow T-shirt', draw: drawTop, c: { rainbow: true, trim: '#ffffff' } },
    skirt_pink: { slot: 'bottom', name: 'pink skirt', draw: drawSkirt, c: { fill: '#ff7ab0', trim: '#e0508a' } },
    skirt_tutu: { slot: 'bottom', name: 'tutu', draw: drawTutu, c: { fill: '#ffb3d6', fill2: '#ffe0ef', trim: '#ff6fa8' } },
    skirt_dots: { slot: 'bottom', name: 'spotty skirt', draw: drawSkirt, c: { fill: '#2ec4b6', dots: '#ffffff', trim: '#1a8f84' } },
    skirt_denim: { slot: 'bottom', name: 'denim skirt', draw: drawSkirt, c: { fill: '#5b8bd9', trim: '#3c66ad', stitch: true } },
    shorts_blue: { slot: 'bottom', name: 'blue shorts', draw: drawShorts, c: { fill: '#4d7cff', trim: '#2f55c9' } },
    shorts_sport: { slot: 'bottom', name: 'sporty shorts', draw: drawShorts, c: { fill: '#ff9f1c', trim: '#d97a00', stripe: '#ffffff' } },
    bowtie: { slot: 'neck', name: 'bow tie', draw: () => ({ neck: BOWTIE }) },
    lei: { slot: 'neck', name: 'flower necklace', draw: drawLei },
    medal: { slot: 'neck', name: 'medal', draw: () => ({ neck: '<path d="M86 184 L106 220 L116 214 L98 182 Z" fill="#3a86ff"/><path d="M138 184 L118 220 L108 214 L126 182 Z" fill="#e63946"/>' + MEDAL(112, 223, 13) }) },
    cape: { slot: 'back', name: 'superhero cape', draw: drawCape },
    trainers: { slot: 'feet', name: 'trainers', draw: drawShoes, c: { fill: '#ff5a5f', sole: '#ffffff' } },
    party_shoes: { slot: 'feet', name: 'party shoes', draw: drawShoes, c: { fill: '#ff7ab0', sole: '#fff3b0', star: true } },
  };
  LP.CLOTHES = CLOTHES;
  LP.STARTER = ['tee_red', 'skirt_pink', 'shorts_blue'];
  // what the surprise eggs hold, in order: the hats in their old order, with clothes in between
  LP.REWARDS = ['tophat', 'tee_stripes', 'crown', 'skirt_tutu', 'cap', 'trainers', 'bow', 'tee_star', 'sunglasses', 'cape', 'flower',
    'skirt_dots', 'grad', 'bowtie', 'tee_hearts', 'shorts_sport', 'sunhat', 'lei', 'skirt_denim', 'tee_rainbow', 'medal', 'tee_spots', 'party_shoes'];
  LP.owns = k => LP.STARTER.includes(k) || LP.S.hats.includes(k) || LP.S.clothes.includes(k);
  // eggs waiting to be opened: one for every 3 stickers, less those already opened, until everything is found. Worked
  // out from the stickers, so a child who found many words before clothes existed gets the eggs those words earn
  LP.eggsDue = () => Math.max(0, Math.min(Math.floor(LP.S.stickers.length / 3), LP.REWARDS.length) - LP.REWARDS.filter(LP.owns).length);
  // the next egg's prize: it is the child's now, and Pip puts it on straight away
  LP.giveNext = () => {
    const k = LP.REWARDS.find(x => !LP.owns(x)); if (!k) return null;
    if (HATS[k]) { LP.S.hats.push(k); LP.S.hat = k; } else { LP.S.clothes.push(k); LP.S.outfit[CLOTHES[k].slot] = k; }
    return k;
  };

  // the wardrobe buttons' pictures, drawn on a 100 x 100 grid
  const ICON = {
    tee: 'M34 14 C40 22 60 22 66 14 L84 22 L97 42 L81 51 L76 45 L76 88 L24 88 L24 45 L19 51 L3 42 L16 22 Z',
    skirt: 'M28 20 L72 20 L90 80 C64 90 36 90 10 80 Z',
    shorts: 'M22 18 L78 18 L86 80 L58 82 L50 48 L42 82 L14 80 Z',
    cape: 'M30 16 L70 16 C78 44 86 68 94 90 C64 97 36 97 6 90 C14 68 22 44 30 16 Z',
    shoe: 'M8 72 L8 48 C8 40 16 38 22 42 L36 52 C46 58 58 58 68 60 C80 62 88 68 88 74 L88 78 L8 78 Z',
  };
  let iconN = 0;
  LP.clothIcon = key => {
    const it = CLOTHES[key]; if (!it) return '';
    const c = it.c || {}, id = 'wi' + (++iconN), d = it.draw, line = c.trim === '#ffffff' ? '#7c5ae6' : c.trim;
    let g = '';
    if (d === drawTop) {
      const p = paint(id, c, false);
      g = `<defs>${p.def}</defs><path d="${ICON.tee}" fill="${p.fill}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/><path d="M34 14 C40 22 60 22 66 14" fill="none" stroke="${line}" stroke-width="4"/>`
        + (c.star ? `<path d="${starPath(50, 54, 15)}" fill="${c.star}" stroke="${c.trim}" stroke-width="2"/>` : '')
        + (c.hearts ? [[36, 38, 12], [64, 38, 12], [50, 56, 15]].map(([x, y, s]) => `<path d="${heartPath(x, y, s)}" fill="${c.hearts}"/>`).join('') : '');
    } else if (d === drawSkirt) {
      const p = paint(id, c, false);
      g = `<defs>${p.def}</defs><path d="${ICON.skirt}" fill="${p.fill}" stroke="${c.trim}" stroke-width="3" stroke-linejoin="round"/><rect x="26" y="14" width="48" height="10" rx="4" fill="${c.trim}"/>`
        + (c.stitch ? '<path d="M15 76 C38 84 62 84 85 76" fill="none" stroke="#ffd23f" stroke-width="2" stroke-dasharray="4 3"/>' : '');
    } else if (d === drawTutu) {
      g = `<path d="M26 24 L74 24 L96 66${scallops(4, 96, 66, 7, 9)} Z" fill="${c.fill2}" stroke="${c.trim}" stroke-width="2"/>`
        + `<path d="M30 24 L70 24 L88 56${scallops(12, 88, 56, 6, 8)} Z" fill="${c.fill}"/><rect x="26" y="16" width="48" height="10" rx="4" fill="${c.trim}"/>`;
    } else if (d === drawShorts) {
      const p = paint(id, c, false);
      g = `<defs>${p.def}</defs><path d="${ICON.shorts}" fill="${p.fill}" stroke="${c.trim}" stroke-width="3" stroke-linejoin="round"/><rect x="20" y="14" width="60" height="10" rx="4" fill="${c.trim}"/>`
        + (c.stripe ? `<path d="M28 30 L22 74 M72 30 L78 74" stroke="${c.stripe}" stroke-width="5" stroke-linecap="round"/>` : '');
    } else if (key === 'bowtie') {
      g = '<path d="M50 50 L16 30 Q6 50 16 70 Z M50 50 L84 30 Q94 50 84 70 Z" fill="#e63946"/><g fill="#fff"><circle cx="24" cy="42" r="3.5"/><circle cx="27" cy="58" r="3"/><circle cx="76" cy="42" r="3.5"/><circle cx="73" cy="58" r="3"/></g><rect x="41" y="40" width="18" height="20" rx="6" fill="#b81f2c"/>';
    } else if (key === 'lei') {
      g = Array.from({ length: 8 }, (_, i) => flowerAt(50 + 32 * Math.cos(i * Math.PI / 4), 50 + 32 * Math.sin(i * Math.PI / 4), LEI[i % LEI.length] === '#ffffff' ? '#ff7ab0' : LEI[i % LEI.length], 6.5)).join('');
    } else if (key === 'medal') {
      g = '<path d="M30 6 L48 56 L60 50 L44 6 Z" fill="#3a86ff"/><path d="M70 6 L52 56 L40 50 L56 6 Z" fill="#e63946"/>' + MEDAL(50, 66, 24);
    } else if (key === 'cape') {
      g = `<path d="${ICON.cape}" fill="#e63946" stroke="#9e1a26" stroke-width="3" stroke-linejoin="round"/><path d="M38 22 C34 46 28 70 22 88" stroke="#9e1a26" stroke-width="3" opacity=".4" fill="none"/><circle cx="34" cy="18" r="6" fill="#ffc93c"/><circle cx="66" cy="18" r="6" fill="#ffc93c"/>`;
    } else if (d === drawShoes) {
      g = `<path d="${ICON.shoe}" fill="${c.fill}" stroke="#2a2342" stroke-opacity=".25" stroke-width="2"/><rect x="6" y="72" width="84" height="9" rx="4" fill="${c.sole}" stroke="#2a2342" stroke-opacity=".2" stroke-width="1.5"/>`
        + (c.star ? `<path d="${starPath(58, 64, 9)}" fill="#ffd23f" stroke="#e09a00" stroke-width="1.5"/>` : '<path d="M28 50 L36 44 M36 56 L44 50" stroke="#fff" stroke-width="3" stroke-linecap="round"/>');
    }
    return `<svg class="ward-icon" viewBox="0 0 100 100" aria-hidden="true">${g}</svg>`;
  };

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
      this.uid = uid;
      this.layers = { back: q('.p-cl-back'), feet: q('.p-cl-feet'), top: q('.p-cl-top'), bottom: q('.p-cl-bottom'), neck: q('.p-cl-neck'), front: q('.p-cl-front') };
      [this.layers.sleeveL, this.layers.sleeveR] = qa('.p-sleeve');
      this.dress(LP.S);
    }
    // the hat and clothes of a child's saved state (LP.S)
    dress(S) { this.setHat(S && S.hat); this.setOutfit(S && S.outfit); }
    // outfit: { top, bottom, neck, back, feet }, each a key of LP.CLOTHES or empty
    setOutfit(outfit) {
      Object.values(this.layers).forEach(g => { g.innerHTML = ''; });
      Object.entries(outfit || {}).forEach(([slot, key]) => {
        const it = CLOTHES[key]; if (!it || it.slot !== slot) return;
        Object.entries(it.draw(this.uid, it.c || {})).forEach(([layer, svg]) => { this.layers[layer].insertAdjacentHTML('beforeend', svg); });
      });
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
