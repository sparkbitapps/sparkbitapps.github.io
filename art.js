// The game's own art (ported from the Android game's Canvas code), drawn on <canvas> so it stays sharp at any size.
(function () {
  'use strict';

  // ---------- small drawing helpers ----------
  const C = (hex, a = 1) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a]; };
  const css = c => typeof c === 'string' ? c : Array.isArray(c) ? `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[3]})` : c;
  const darken = (c, f) => [c[0] * (1 - f), c[1] * (1 - f), c[2] * (1 - f), c[3]];
  const lighten = (c, f) => [c[0] + (255 - c[0]) * f, c[1] + (255 - c[1]) * f, c[2] + (255 - c[2]) * f, c[3]];
  const alpha = (c, a) => [c[0], c[1], c[2], a];
  const WHITE = C('#FFFFFF'), BLACK = C('#000000'), INK = C('#2B2118');
  const rad = d => d * Math.PI / 180;

  let g; // current 2D context
  const paint = (c, sw, round) => {
    if (sw) { g.strokeStyle = css(c); g.lineWidth = sw; g.lineCap = round ? 'round' : 'butt'; g.lineJoin = 'miter'; g.stroke(); }
    else { g.fillStyle = css(c); g.fill(); }
  };
  const circ = (c, r, x, y, sw) => { g.beginPath(); g.arc(x, y, r, 0, 7); paint(c, sw); };
  const oval = (c, x, y, w, h, sw) => { g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); paint(c, sw); };
  const rect = (c, x, y, w, h) => { g.fillStyle = css(c); g.fillRect(x, y, w, h); };
  const rr = (c, x, y, w, h, r, sw) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); paint(c, sw); };
  const line = (c, x1, y1, x2, y2, sw, round) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); paint(c, sw, round); };
  const arc = (c, start, sweep, x, y, w, h, sw) => { // no sw = a filled wedge
    g.beginPath();
    if (!sw) g.moveTo(x + w / 2, y + h / 2);
    g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, rad(start), rad(start + sweep));
    if (!sw) g.closePath();
    paint(c, sw, true);
  };
  // path: a list of [x,y] (line), [cx,cy,x,y] (quadratic), [x1,y1,x2,y2,x,y] (cubic); the first one is the start
  const path = (pts, close = true) => {
    g.beginPath();
    pts.forEach((p, i) => {
      if (!i) g.moveTo(p[0], p[1]);
      else if (p.length === 2) g.lineTo(p[0], p[1]);
      else if (p.length === 4) g.quadraticCurveTo(...p);
      else g.bezierCurveTo(...p);
    });
    if (close) g.closePath();
  };
  const shape = (c, pts, sw) => { path(pts, !sw || sw < 0); paint(c, sw && Math.abs(sw), true); };
  const vgrad = (cols, y0, y1) => { const gr = g.createLinearGradient(0, y0, 0, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), css(c))); return gr; };
  const rgrad = (cols, x, y, r) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), css(c))); return gr; };
  const random = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // ---------- taco ----------
  const Shell = C('#F6C453'), ShellDark = C('#E0A93B'), ShellLight = C('#FFE39A'), ShellEdge = C('#C4862C'), ShellToast = C('#B8741F');
  function taco(w, h) {
    const r = Math.min(w * 0.46, h * 0.62), cx = w / 2, cy = h - r - h * 0.04;
    oval(vgrad([ShellEdge, ShellDark], cy - r * 0.16, cy), cx - r * 0.97, cy - r * 0.16, r * 1.94, r * 0.32);
    // lettuce
    const ruffle = (x, base, rw, rh, color, bumps) => {
      const left = x - rw / 2, bw = rw / bumps, p = [[left, base], [left, base - rh * 0.55]];
      for (let i = 0; i < bumps; i++) p.push([left + i * bw + bw / 2, base - rh * (i % 2 ? 1.05 : 1.2), left + (i + 1) * bw, base - rh * 0.55]);
      p.push([left + rw, base]);
      shape(color, p); shape(C('#33691E'), p, -rw * 0.035);
      line(C('#AED581'), x, base, x - rw * 0.05, base - rh * 0.75, rw * 0.04, true);
    };
    const lb = cy - r * 0.02;
    [-0.76, -0.44, -0.12, 0.2, 0.52, 0.8].forEach((f, i) => ruffle(cx + f * r, lb, r * 0.42, r * (i % 2 ? 0.28 : 0.34), i % 2 ? C('#558B2F') : C('#7CB342'), 3));
    [-0.6, -0.02, 0.56].forEach(f => ruffle(cx + f * r, lb + r * 0.02, r * 0.36, r * 0.2, C('#AED581'), 2));
    // meat
    for (let i = 0; i < 9; i++) circ(C('#7B4A2A'), r * (i % 2 ? 0.11 : 0.14), cx - r * 0.8 + i * r * 0.2, cy - r * 0.04 - (i % 3 === 1 ? r * 0.05 : 0));
    for (let i = 0; i < 7; i++) circ(C('#9A6034'), r * 0.055, cx - r * 0.68 + i * r * 0.23, cy - r * 0.13 + (i % 2) * r * 0.05);
    // cheese
    const top = cy - r * 0.16;
    [[-0.66, 0.02, -20], [-0.44, 0.1, 15], [-0.22, 0, -35], [0, 0.12, 10], [0.2, 0.03, 30], [0.42, 0.11, -15], [0.62, 0.02, 25], [-0.32, 0.17, 40], [0.3, 0.18, -40], [0.08, -0.02, -5]].forEach((s, i) => {
      g.save(); g.translate(cx + s[0] * r, top - s[1] * r); g.rotate(rad(s[2]));
      rr(i % 3 ? C('#FFCA28') : C('#FFA726'), -r * 0.14, -r * 0.035, r * 0.28, r * 0.07, r * 0.035);
      line(alpha(WHITE, 0.5), -r * 0.1, -r * 0.012, r * 0.06, -r * 0.012, r * 0.015, true);
      g.restore();
    });
    // salsa
    const L = cx - r * 0.6, R = cx + r * 0.55, st = top - r * 0.17, sb = top + r * 0.01;
    const sauce = [[L, sb], [L, st + r * 0.07], [L + r * 0.08, st - r * 0.02, L + r * 0.24, st + r * 0.03], [L + r * 0.4, st - r * 0.06, L + r * 0.58, st + r * 0.01],
      [L + r * 0.76, st - r * 0.05, L + r * 0.94, st + r * 0.03], [R + r * 0.02, st + r * 0.02, R, sb - r * 0.03], [R - r * 0.14, sb], [R - r * 0.2, sb + r * 0.17, R - r * 0.26, sb],
      [L + r * 0.42, sb], [L + r * 0.35, sb + r * 0.21, L + r * 0.28, sb]];
    shape(C('#D32F2F'), sauce); shape(C('#8E0000'), sauce, -r * 0.022);
    line(alpha(WHITE, 0.5), L + r * 0.12, st + r * 0.07, L + r * 0.3, st + r * 0.04, r * 0.03, true);
    const c = r * 0.07;
    for (const s of [[0.12, 0.09], [0.5, 0.11], [0.78, 0.08], [0.32, 0.05]]) rr(darken(C('#E53935'), 0.15), L + s[0] * r, top - s[1] * r - c / 2, c, c, c * 0.3);
    for (const s of [[0.24, 0.1], [0.66, 0.06], [0.95, 0.1]]) rr(C('#FFF3E0'), L + s[0] * r, top - s[1] * r, c * 0.6, c * 0.5, c * 0.15);
    for (const s of [[0.4, 0.13], [0.86, 0.13], [0.05, 0.06]]) { circ(C('#2E7D32'), r * 0.03, L + s[0] * r, top - s[1] * r); circ(C('#2E7D32'), r * 0.03, L + s[0] * r + r * 0.04, top - s[1] * r - r * 0.015); }
    // front of the shell
    arc(vgrad([ShellLight, Shell, ShellDark], cy, cy + r), 0, 180, cx - r, cy - r, r * 2, r * 2);
    for (const s of [[-0.55, 0.3, 0.1], [-0.18, 0.62, 0.08], [0.28, 0.34, 0.09], [0.52, 0.56, 0.07], [0.05, 0.2, 0.06], [-0.42, 0.66, 0.05]]) {
      const sr = r * s[2]; oval(alpha(ShellToast, 0.4), cx + s[0] * r - sr, cy + s[1] * r - sr * 0.7, sr * 2, sr * 1.4);
    }
    arc(alpha(WHITE, 0.35), 120, 45, cx - r * 0.8, cy - r * 0.8, r * 1.6, r * 1.6, r * 0.07);
    arc(ShellEdge, 0, 180, cx - r, cy - r, r * 2, r * 2, r * 0.06);
    line(ShellLight, cx - r * 0.97, cy, cx + r * 0.97, cy, r * 0.09, true);
  }

  // ---------- truck ----------
  function wheel(w, h) {
    const r = Math.min(w, h) / 2, x = w / 2, y = h / 2;
    circ(rgrad([C('#424242'), C('#151515')], x, y, r), r, x, y);
    circ(rgrad([C('#F5F5F5'), C('#9E9E9E')], x, y, r * 0.5), r * 0.5, x, y);
    circ(C('#616161'), r * 0.16, x, y);
    for (let k = 0; k < 5; k++) { const a = k * 2 * Math.PI / 5; circ(C('#757575'), r * 0.06, x + Math.cos(a) * r * 0.32, y + Math.sin(a) * r * 0.32); }
  }
  function truck(w, h, wheels = true) {
    const top = h * 0.15, bottom = h * 0.8;
    oval(alpha(BLACK, 0.18), w * 0.04, h * 0.85, w * 0.92, h * 0.09);
    rr(vgrad([C('#FFA562'), C('#FF8A3D'), C('#D9651F')], top, bottom), w * 0.05, top, w * 0.68, bottom - top, w * 0.03);
    rr(C('#FFB57A'), w * 0.045, top - h * 0.015, w * 0.69, h * 0.035, w * 0.015);
    rr(C('#B0BEC5'), w * 0.5, top - h * 0.06, w * 0.12, h * 0.05, w * 0.008);
    rect(C('#78909C'), w * 0.5, top - h * 0.02, w * 0.12, h * 0.008);
    // cab
    const cab = h * 0.32;
    rr(vgrad([C('#F2803A'), C('#E5631A'), C('#BF4E12')], cab, bottom), w * 0.7, cab, w * 0.25, bottom - cab, w * 0.045);
    const gt = h * 0.37, gh = h * 0.17;
    rr(vgrad([C('#B3E5FC'), C('#4FC3F7'), C('#0288D1')], gt, gt + gh), w * 0.75, gt, w * 0.15, gh, w * 0.02);
    shape(alpha(WHITE, 0.35), [[w * 0.79, gt], [w * 0.83, gt], [w * 0.78, gt + gh], [w * 0.755, gt + gh], [w * 0.755, gt + gh * 0.6]]);
    line(C('#9E3F0C'), w * 0.73, h * 0.36, w * 0.73, h * 0.72, w * 0.004);
    rr(C('#CFD8DC'), w * 0.745, h * 0.58, w * 0.04, h * 0.018, w * 0.006);
    rr(C('#37474F'), w * 0.925, h * 0.4, w * 0.035, h * 0.07, w * 0.008);
    circ(C('#FFF9C4'), h * 0.035, w * 0.93, h * 0.6); circ(C('#FFF59D', 0.4), h * 0.06, w * 0.93, h * 0.6);
    rr(vgrad([C('#ECEFF1'), C('#90A4AE')], h * 0.72, h * 0.78), w * 0.86, h * 0.72, w * 0.11, h * 0.06, w * 0.015);
    // serving window with a taco
    rr(vgrad([C('#2B1B17'), C('#4E342E')], h * 0.32, h * 0.59), w * 0.1, h * 0.32, w * 0.55, h * 0.27, w * 0.015);
    g.save(); g.translate(w * 0.26, h * 0.35); taco(w * 0.26, h * 0.2); g.restore();
    rect(alpha(BLACK, 0.25), w * 0.1, h * 0.32, w * 0.55, h * 0.04);
    const sw = w * 0.59 / 7;
    for (let i = 0; i < 7; i++) {
      const c = i % 2 ? C('#FAFAFA') : C('#E53935');
      rect(c, w * 0.08 + i * sw, h * 0.22, sw, h * 0.09); circ(c, sw / 2, w * 0.08 + i * sw + sw / 2, h * 0.31);
    }
    rect(alpha(BLACK, 0.12), w * 0.08, h * 0.22, w * 0.59, h * 0.015);
    rect(vgrad([C('#F5F5F5'), C('#9E9E9E')], h * 0.58, h * 0.62), w * 0.08, h * 0.58, w * 0.59, h * 0.04);
    rect(C('#2E7D32'), w * 0.05, h * 0.66, w * 0.84, h * 0.022);
    rect(C('#FFD54F'), w * 0.05, h * 0.682, w * 0.84, h * 0.01);
    rect(alpha(WHITE, 0.25), w * 0.07, top + h * 0.025, w * 0.64, h * 0.008);
    rr(vgrad([C('#ECEFF1'), C('#90A4AE')], h * 0.74, h * 0.79), w * 0.03, h * 0.74, w * 0.07, h * 0.05, w * 0.012);
    const wr = h * 0.11;
    for (const f of [0.24, 0.8]) {
      arc(C('#3A1E12'), 180, 180, w * f - wr * 1.22, h * 0.8 - wr * 1.22, wr * 2.44, wr * 2.44);
      if (wheels) { g.save(); g.translate(w * f - wr, h * 0.8 - wr); wheel(wr * 2, wr * 2); g.restore(); }
    }
  }

  // ---------- customers ----------
  const PEOPLE = {
    regular: { skin: '#E0AC69', shirt: '#EF5350', hair: '#8D6E63', eyes: '#43A047', style: 'long', lashes: true, freckles: true },
    rushed: { skin: '#F1C27D', shirt: '#37474F', hair: '#3E2723', eyes: '#6D4C41', style: 'short' },
    grandma: { skin: '#FFDBAC', shirt: '#B39DDB', hair: '#E0E0E0', eyes: '#1E88E5', style: 'bun', lashes: true, glasses: true },
    critic: { skin: '#C68642', shirt: '#263238', hair: '#212121', eyes: '#4E342E', style: 'beret', glasses: true },
  };
  function customer(w, h, type, mood) {
    const p = PEOPLE[type], s = Math.min(w, h * 0.8), cx = w / 2, ln = alpha(INK, 0.35);
    const skin = C(p.skin), shade = darken(skin, 0.14), shirt = C(p.shirt), hair = C(p.hair), hs = darken(hair, 0.25);
    const bt = h - s * 0.38, r = s * 0.25, hy = bt - r * 0.78, angry = mood < 0.35, sides = [-1, 1];
    const X = f => cx + r * f, Y = f => hy + r * f;
    // body
    const sh = s * 0.34;
    const torso = [[cx - sh, h], [cx - sh, bt + s * 0.14], [cx - sh, bt + s * 0.02, cx - sh * 0.7, bt, cx - s * 0.12, bt], [cx + s * 0.12, bt], [cx + sh * 0.7, bt, cx + sh, bt + s * 0.02, cx + sh, bt + s * 0.14], [cx + sh, h]];
    shape(vgrad([lighten(shirt, 0.15), darken(shirt, 0.12)], bt, h), torso);
    for (const d of sides) line(darken(shirt, 0.22), cx + d * s * 0.23, bt + s * 0.13, cx + d * s * 0.23, h, s * 0.012);
    rr(shade, cx - s * 0.065, bt - s * 0.08, s * 0.13, s * 0.13, s * 0.03);
    // outfit
    if (type === 'rushed') {
      shape(WHITE, [[cx - s * 0.12, bt], [cx + s * 0.12, bt], [cx, bt + s * 0.26]]);
      shape(C('#E53935'), [[cx - s * 0.03, bt + s * 0.02], [cx + s * 0.03, bt + s * 0.02], [cx + s * 0.045, bt + s * 0.22], [cx, bt + s * 0.28], [cx - s * 0.045, bt + s * 0.22]]);
      line(alpha(WHITE, 0.4), cx - s * 0.012, bt + s * 0.05, cx - s * 0.02, bt + s * 0.2, s * 0.01);
      for (const d of sides) line(darken(shirt, 0.35), cx + d * s * 0.12, bt, cx + d * s * 0.02, bt + s * 0.3, s * 0.02, true);
    } else if (type === 'grandma') {
      line(darken(shirt, 0.2), cx, bt + s * 0.06, cx, h, s * 0.015);
      for (let i = 0; i < 3; i++) circ(C('#FFF8E1'), s * 0.022, cx + s * 0.035, bt + s * (0.12 + i * 0.1));
      for (let i = -3; i <= 3; i++) { const x = cx + i * s * 0.03, y = bt + s * 0.025 + i * i * s * 0.004; circ(WHITE, s * 0.018, x, y); circ(C('#E1BEE7'), s * 0.018, x, y, s * 0.004); }
    } else if (type === 'critic') {
      rr(C('#C62828'), cx - s * 0.14, bt - s * 0.025, s * 0.28, s * 0.075, s * 0.035);
      rr(C('#B71C1C'), cx + s * 0.04, bt + s * 0.03, s * 0.065, s * 0.22, s * 0.025);
      for (let i = 0; i < 3; i++) line(C('#FFCDD2'), cx + s * (0.045 + i * 0.02), bt + s * 0.24, cx + s * (0.045 + i * 0.02), bt + s * 0.27, s * 0.008);
    } else {
      const x = cx + s * 0.1, y = bt + s * 0.17, q = s * 0.032, c = alpha(WHITE, 0.9);
      circ(c, q, x - q * 0.8, y); circ(c, q, x + q * 0.8, y); shape(c, [[x - q * 1.75, y + q * 0.3], [x + q * 1.75, y + q * 0.3], [x, y + q * 2.1]]);
    }
    shape(ln, torso, -s * 0.014);
    // long hair behind the face
    if (p.style === 'long') {
      const tip = bt + r * 0.88, crown = Y(-1.24), B = f => bt + r * f;
      const back = [[cx, crown], [X(0.9), crown, X(1.25), Y(-0.9), X(1.2), Y(-0.45)], [X(1.2), Y(0.2), X(1.42), Y(0.9), X(1.3), B(0.5)],
        [X(1.3), B(0.75), X(1.14), tip], [X(1.08), B(0.68), X(1), B(0.7)], [X(0.95), B(0.82), X(0.86), B(0.8)], [X(0.8), B(0.4), X(0.72), Y(1), X(0.72), Y(0.5)],
        [X(-0.72), Y(0.5)], [X(-0.72), Y(1), X(-0.8), B(0.4), X(-0.86), B(0.8)], [X(-0.95), B(0.82), X(-1), B(0.7)], [X(-1.08), B(0.68), X(-1.14), tip],
        [X(-1.3), B(0.75), X(-1.3), B(0.5)], [X(-1.42), Y(0.9), X(-1.2), Y(0.2), X(-1.2), Y(-0.45)], [X(-1.25), Y(-0.9), X(-0.9), crown, cx, crown]];
      shape(vgrad([hair, hs], crown, tip), back); shape(hs, back, -r * 0.045);
      for (const d of sides) shape(hs, [[X(d * 1.12), Y(-0.1)], [X(d * 1.34), Y(0.8), X(d * 1.12), B(0.55)]], r * 0.04);
    } else for (const d of sides) { circ(skin, r * 0.2, X(d * 0.97), Y(0.12)); circ(shade, r * 0.1, X(d * 0.97), Y(0.12)); }
    // head
    oval(rgrad([lighten(skin, 0.1), skin, shade], X(-0.3), Y(-0.35), r * 1.7), X(-1), Y(-1.02), r * 2, r * 2.02);
    oval(ln, X(-1), Y(-1.02), r * 2, r * 2.02, s * 0.014);
    // hair on top
    if (p.style === 'long') {
      shape(hair, [[cx, Y(-0.8)], [X(0.6), Y(-0.8), X(0.78), Y(-0.35)], [X(0.8), Y(0.05), X(0.92), Y(0.55)], [X(1.12), Y(0.45)], [X(1.2), Y(-0.6), X(0.8), Y(-1.22), cx, Y(-1.2)],
        [X(-0.8), Y(-1.22), X(-1.2), Y(-0.6), X(-1.12), Y(0.45)], [X(-0.92), Y(0.55)], [X(-0.8), Y(0.05), X(-0.78), Y(-0.35)], [X(-0.6), Y(-0.8), cx, Y(-0.8)]]);
      line(hs, cx, Y(-0.8), X(0.04), Y(-1.02), r * 0.04, true);
    } else if (p.style === 'bun') {
      const cap = [[X(-1.04), Y(-0.05)], [X(-1.1), Y(-1.3), X(1.1), Y(-1.3), X(1.04), Y(-0.05)], [X(0.95), Y(-0.5), X(0.5), Y(-0.55)], [X(0.25), Y(-0.45), cx, Y(-0.55)],
        [X(-0.25), Y(-0.45), X(-0.5), Y(-0.55)], [X(-0.95), Y(-0.5), X(-1.04), Y(-0.05)]];
      shape(hair, cap); shape(hs, cap, -r * 0.05);
    } else {
      const cap = [[X(-1.03), Y(0.2)], [X(-1.1), Y(-0.1)], [X(-1.2), Y(-0.9), X(-0.78), Y(-1.42), X(-0.2), Y(-1.38)], [X(0.5), Y(-1.34), X(1.22), Y(-1.05), X(1.1), Y(-0.1)],
        [X(1.03), Y(0.2)], [X(0.9), Y(0.2)], [X(0.92), Y(-0.2)], [X(0.85), Y(-0.45), X(0.3), Y(-0.5)], [X(-0.25), Y(-0.5), X(-0.55), Y(-0.78)], [X(-0.7), Y(-0.35), X(-0.92), Y(-0.2)], [X(-0.9), Y(0.2)]];
      shape(hair, cap); shape(hs, cap, -r * 0.035);
      for (const [a, b, e] of [[-0.45, -1.12, 0.88], [-0.15, -0.9, 0.74]]) shape(alpha(hs, 0.6), [[X(a), Y(b)], [X(0.35), Y(b + 0.02), X(e), Y(-0.5)]], r * 0.035);
    }
    arc(alpha(WHITE, 0.35), 205, 55, X(-0.75), Y(-1.02), r * 1.5, r, r * 0.1);
    if (p.style === 'bun') {
      const by = Y(-1.18);
      circ(hair, r * 0.38, cx, by); circ(hs, r * 0.38, cx, by, r * 0.06);
      arc(hs, 200, 120, X(-0.22), by - r * 0.18, r * 0.44, r * 0.36, r * 0.05); circ(alpha(WHITE, 0.35), r * 0.08, X(-0.15), by - r * 0.16);
    }
    if (p.style === 'beret') {
      oval(C('#6A1B9A'), X(-1.18), Y(-1.4), r * 2.25, r * 0.75); oval(C('#8E24AA'), X(-0.9), Y(-1.36), r * 1.3, r * 0.3); circ(C('#4A148C'), r * 0.12, X(0.15), Y(-1.44));
    }
    // eyes
    const ey = Y(0.12);
    for (const d of sides) {
      const ex = X(d * 0.38), box = [ex - r * 0.17, ey - r * 0.21, r * 0.34, r * 0.42];
      oval(WHITE, ...box);
      circ(C(p.eyes), r * 0.14, ex, ey + r * 0.04); circ(INK, r * 0.075, ex, ey + r * 0.05);
      circ(WHITE, r * 0.055, ex + r * 0.05, ey - r * 0.03); circ(alpha(WHITE, 0.8), r * 0.025, ex - r * 0.05, ey + r * 0.1);
      if (angry) {
        const inX = ex - d * r * 0.2, outX = ex + d * r * 0.2;
        g.save(); g.beginPath(); g.ellipse(ex, ey, r * 0.17, r * 0.21, 0, 0, 7); g.clip();
        shape(shade, [[inX, ey - r * 0.3], [outX, ey - r * 0.3], [outX, ey - r * 0.14], [inX, ey + r * 0.02]]);
        line(INK, outX, ey - r * 0.14, inX, ey + r * 0.02, r * 0.05); g.restore();
      }
      arc(INK, 200, 140, ...box, r * 0.055);
      if (p.lashes) line(INK, ex + d * r * 0.14, ey - r * 0.15, ex + d * r * 0.25, ey - r * 0.22, r * 0.045, true);
      line(type === 'grandma' ? C('#9E9E9E') : hs, X(d * 0.18), ey - r * (angry ? 0.26 : 0.36), X(d * 0.56), ey - r * (angry ? 0.42 : 0.38), r * 0.085, true);
      if (p.glasses) {
        circ(alpha(WHITE, 0.18), r * 0.26, ex, ey + r * 0.02);
        line(alpha(WHITE, 0.6), ex - r * 0.12, ey + r * 0.04, ex - r * 0.02, ey - r * 0.1, r * 0.04, true);
        circ(INK, r * 0.26, ex, ey + r * 0.02, r * 0.055);
      }
    }
    if (p.glasses) line(INK, X(-0.12), ey, X(0.12), ey, r * 0.055);
    // nose, cheeks, freckles
    oval(shade, X(-0.09), ey + r * 0.2, r * 0.18, r * 0.13); circ(alpha(WHITE, 0.35), r * 0.03, X(-0.03), ey + r * 0.23);
    for (const d of sides) {
      oval(C('#FF8A80', mood > 0.4 ? 0.42 : 0.2), X(d * 0.6 - 0.16), ey + r * 0.28, r * 0.32, r * 0.18);
      if (p.freckles) for (let i = 0; i < 3; i++) circ(alpha(darken(skin, 0.35), 0.6), r * 0.025, X(d * (0.48 + i * 0.1)), ey + r * (0.3 + (i % 2) * 0.06));
    }
    if (type === 'critic') for (const d of sides)
      shape(hs, [[cx, ey + r * 0.38], [X(d * 0.22), ey + r * 0.28, X(d * 0.36), ey + r * 0.4], [X(d * 0.42), ey + r * 0.3, X(d * 0.34), ey + r * 0.26]], r * 0.08);
    // mouth
    const my = Y(0.6);
    if (mood > 0.7) {
      const smile = [[X(-0.3), my - r * 0.04], [cx, my + r * 0.44, X(0.3), my - r * 0.04]];
      shape(C('#8E2B2B'), smile);
      g.save(); path(smile); g.clip();
      rect(WHITE, X(-0.3), my - r * 0.06, r * 0.6, r * 0.08); oval(C('#FF8A80'), X(-0.14), my + r * 0.12, r * 0.28, r * 0.16);
      g.restore(); shape(alpha(INK, 0.6), smile, -r * 0.04);
    } else shape(INK, [[X(-0.26), my], [cx, my + r * (mood - 0.45) * 0.8, X(0.26), my]], r * 0.085);
    if (type === 'rushed' && mood < 0.6) {
      const x = X(0.95), y = Y(-0.4);
      shape(C('#81D4FA'), [[x, y - r * 0.22], [x + r * 0.14, y, x, y + r * 0.08], [x - r * 0.14, y, x, y - r * 0.22]]); circ(alpha(WHITE, 0.7), r * 0.03, x - r * 0.03, y - r * 0.02);
    }
  }

  // ---------- the chef ----------
  function chef(w, h, mouth, blink) {
    const s = Math.min(w, h / 1.05), cx = w / 2, ln = alpha(INK, 0.35), skin = C('#EDB98A'), shade = darken(skin, 0.14);
    const cloth = C('#F4F1EC'), cs = C('#D9D3CA'), brown = C('#4E342E'), bl = C('#6D4C41'), red = C('#E53935'), sides = [-1, 1];
    const bt = h - s * 0.30, r = s * 0.235, hy = bt - r * 0.74, X = f => cx + r * f, Y = f => hy + r * f;
    const sh = s * 0.42;
    const jacket = [[cx - sh, h], [cx - sh, bt + s * 0.15], [cx - sh, bt + s * 0.02, cx - sh * 0.7, bt, cx - s * 0.13, bt], [cx + s * 0.13, bt], [cx + sh * 0.7, bt, cx + sh, bt + s * 0.02, cx + sh, bt + s * 0.15], [cx + sh, h]];
    shape(vgrad([WHITE, cs], bt, h), jacket); shape(ln, jacket, -s * 0.012);
    for (const d of sides) line(cs, cx + d * s * 0.29, bt + s * 0.12, cx + d * s * 0.29, h, s * 0.012, true);
    shape(cs, [[cx + s * 0.06, bt + s * 0.03], [cx + s * 0.12, bt + s * 0.12, cx + s * 0.11, h]], s * 0.012);
    for (let i = 0; i < 2; i++) for (const b of [-0.06, 0.18]) { const x = cx + s * b, y = bt + s * (0.13 + i * 0.1); circ(C('#E0DAD0'), s * 0.022, x, y); circ(WHITE, s * 0.009, x - s * 0.006, y - s * 0.006); }
    rr(shade, cx - s * 0.07, bt - s * 0.08, s * 0.14, s * 0.12, s * 0.03);
    rr(red, cx - s * 0.15, bt - s * 0.03, s * 0.3, s * 0.07, s * 0.035);
    shape(C('#B71C1C'), [[cx - s * 0.02, bt + s * 0.02], [cx - s * 0.09, bt + s * 0.15], [cx - s * 0.01, bt + s * 0.12]]);
    shape(red, [[cx + s * 0.02, bt + s * 0.02], [cx + s * 0.08, bt + s * 0.16], [cx, bt + s * 0.12]]);
    circ(red, s * 0.035, cx, bt + s * 0.02); circ(alpha(WHITE, 0.35), s * 0.01, cx - s * 0.012, bt + s * 0.008);
    for (const d of sides) { circ(skin, r * 0.2, X(d * 0.97), Y(0.12)); circ(shade, r * 0.1, X(d * 0.97), Y(0.12)); }
    oval(rgrad([lighten(skin, 0.1), skin, shade], X(-0.3), Y(-0.35), r * 1.7), X(-1), Y(-1.01), r * 2, r * 2.02);
    oval(ln, X(-1), Y(-1.01), r * 2, r * 2.02, s * 0.014);
    for (const d of sides) shape(bl, [[X(d * 0.98), Y(-0.15)], [X(d * 1.06), Y(-0.55), X(d * 0.82), Y(-0.7)], [X(d * 0.78), Y(-0.5)], [X(d * 0.9), Y(-0.35), X(d * 0.9), Y(-0.05)]]);
    const ey = Y(0.06);
    for (const d of sides) {
      const ex = X(d * 0.37);
      if (blink) shape(INK, [[ex - r * 0.15, ey + r * 0.02], [ex, ey + r * 0.12, ex + r * 0.15, ey + r * 0.02]], r * 0.06);
      else {
        oval(WHITE, ex - r * 0.16, ey - r * 0.19, r * 0.32, r * 0.38);
        circ(C('#5D4037'), r * 0.13, ex, ey + r * 0.04); circ(INK, r * 0.07, ex, ey + r * 0.05);
        circ(WHITE, r * 0.05, ex + r * 0.045, ey - r * 0.02); circ(alpha(WHITE, 0.8), r * 0.022, ex - r * 0.045, ey + r * 0.09);
        arc(INK, 200, 140, ex - r * 0.16, ey - r * 0.19, r * 0.32, r * 0.38, r * 0.05);
      }
      shape(brown, [[X(d * 0.16), ey - r * 0.3], [X(d * 0.38), ey - r * 0.46, X(d * 0.6), ey - r * 0.3]], r * 0.11);
      oval(C('#FF8A80', 0.45), X(d * 0.62 - 0.17), ey + r * 0.26, r * 0.34, r * 0.2);
    }
    const my = Y(0.6);
    if (mouth < 0.08) shape(C('#8E2B2B'), [[X(-0.2), my - r * 0.02], [cx, my + r * 0.14, X(0.2), my - r * 0.02]], r * 0.07);
    else {
      const mw = r * (0.42 - 0.08 * mouth), mh = r * (0.1 + 0.26 * mouth), box = [cx - mw / 2, my + mh * 0.35 - mh / 2 - r * 0.02, mw, mh + r * 0.04];
      oval(C('#7A2424'), ...box); g.save(); g.clip(); oval(C('#FF8A80'), cx - mw * 0.3, my + mh * 0.45, mw * 0.6, mh * 0.6); g.restore(); oval(alpha(INK, 0.6), ...box, r * 0.035);
    }
    const nr = r * 0.17, ny = ey + r * 0.28;
    circ(rgrad([C('#F7C6A8'), C('#D9826E')], cx - nr * 0.35, ny - nr * 0.35, nr * 1.4), nr, cx, ny); circ(alpha(WHITE, 0.5), nr * 0.25, cx - nr * 0.35, ny - nr * 0.35);
    const mt = ny + nr * 0.55, M = f => mt + r * f;
    for (const d of sides) {
      const x = f => X(d * f);
      shape(vgrad([bl, brown], M(-0.1), M(0.2)), [[cx, mt], [x(0.18), M(-0.1), x(0.42), M(-0.06), x(0.58), M(-0.02)], [x(0.68), mt, x(0.76), M(-0.1), x(0.74), M(-0.2)],
        [x(0.85), M(-0.14), x(0.86), M(0.06), x(0.7), M(0.12)], [x(0.5), M(0.2), x(0.22), M(0.2), cx, M(0.1)]]);
      shape(alpha(WHITE, 0.25), [[x(0.1), M(0.01)], [x(0.3), M(-0.02), x(0.5), M(0.03)]], r * 0.04);
    }
    const puffs = [[-0.55, -1.28, 0.5], [0.55, -1.28, 0.5], [0, -1.6, 0.62], [-0.3, -1.85, 0.42], [0.32, -1.85, 0.42]], ow = s * 0.014;
    // outline first, as one flat color under all the puffs
    const rim = [189, 181, 171, 1];
    for (const [a, b, q] of puffs) circ(rim, r * q + ow, X(a), Y(b));
    rect(rim, X(-0.92) - ow, Y(-1.3), r * 1.84 + ow * 2, r * 0.4);
    for (const [a, b, q] of puffs) circ(cloth, r * q, X(a), Y(b));
    rect(cloth, X(-0.92), Y(-1.3), r * 1.84, r * 0.4);
    for (const [a, b, q] of puffs.slice(0, 2)) { g.save(); g.beginPath(); g.arc(X(a), Y(b), r * q, 0, 7); g.clip(); oval(alpha(cs, 0.8), X(a - q * 0.9), Y(b + q * 0.2), r * q * 1.8, r * q * 1.2); g.restore(); }
    circ(alpha(WHITE, 0.9), r * 0.16, X(-0.18), Y(-1.95));
    const by = Y(-0.98), bh = r * 0.36;
    rr(vgrad([WHITE, cs], by, by + bh), X(-0.95), by, r * 1.9, bh, r * 0.1); rr(ln, X(-0.95), by, r * 1.9, bh, r * 0.1, s * 0.012);
    for (let i = -3; i <= 3; i++) line(cs, X(i * 0.24), by + bh * 0.18, X(i * 0.24), by + bh * 0.82, r * 0.035, true);
  }

  function recipeBook(w, h) {
    const m = Math.min(w, h), cx = w / 2, cy = h / 2, bw = m * 0.7, bh = m * 0.86, x = cx - bw / 2, y = cy - bh / 2;
    rr(C('#FFF3E0'), x + m * 0.05, y + m * 0.03, bw, bh, m * 0.05);
    for (let i = 1; i <= 4; i++) line(C('#D7CCC8'), x + bw, y + m * 0.03 + bh * i / 5, x + bw + m * 0.045, y + m * 0.03 + bh * i / 5, m * 0.008);
    rr(vgrad([C('#C0392B'), C('#8E2A1F')], y, y + bh), x, y, bw, bh, m * 0.05);
    rr(C('#6D1F16'), x, y, m * 0.09, bh, m * 0.05);
    rr(C('#FFD54F'), x + m * 0.15, y + m * 0.08, bw - m * 0.22, bh - m * 0.16, m * 0.03, m * 0.02);
    const er = m * 0.17, ex = cx + m * 0.04, ey = cy + m * 0.02;
    arc(C('#FFD54F'), 180, 180, ex - er, ey - er, er * 2, er * 2); arc(C('#FFA000'), 180, 180, ex - er, ey - er, er * 2, er * 2, m * 0.02);
    for (let i = -1; i <= 1; i++) circ(C('#7CB342'), m * 0.035, ex + i * er * 0.45, ey - er * 0.12);
    const rx = x + bw * 0.72, ry = y + bh;
    shape(C('#43A047'), [[rx, ry - m * 0.02], [rx, ry + m * 0.08], [rx + m * 0.035, ry + m * 0.05], [rx + m * 0.07, ry + m * 0.08], [rx + m * 0.07, ry - m * 0.02]]);
    line(alpha(WHITE, 0.3), x + m * 0.13, y + m * 0.05, x + m * 0.13, y + bh - m * 0.05, m * 0.015);
  }

  // ---------- places ----------
  function city(w, h) {
    const rt = h * 0.72;
    const sky = g.createLinearGradient(0, 0, 0, rt); sky.addColorStop(0, '#6A3A8C'); sky.addColorStop(0.45, '#E0566E'); sky.addColorStop(0.8, '#FF9248'); sky.addColorStop(1, '#FFD08A');
    rect(sky, 0, 0, w, h);
    const sx = w * 0.7, sy = rt - h * 0.2;
    circ(rgrad([C('#FFE082', 0.6), C('#FFE082', 0)], sx, sy, h * 0.6), h * 0.6, sx, sy); circ(C('#FFE082'), h * 0.17, sx, sy);
    let q = random(7);
    for (let x = 0; x < w;) { const bw = w * (0.05 + q() * 0.05), bh = h * (0.25 + q() * 0.3); rect(C('#A65485', 0.7), x, rt - bh, bw + 1, bh); x += bw; }
    q = random(3);
    for (let x = 0; x < w;) {
      const bw = w * (0.07 + q() * 0.05), top = rt - h * (0.16 + q() * 0.2);
      rect(C('#5B2A57'), x, top, bw + 1, rt - top); rect(C('#7A3B6E'), x, top, bw + 1, h * 0.02);
      for (let y = top + h * 0.05; y < rt - h * 0.06; y += h * 0.075) for (let k = x + w * 0.01; k < x + bw - w * 0.015; k += w * 0.02) rect(q() < 0.45 ? C('#FFD54F') : C('#42203F'), k, y, w * 0.01, h * 0.04);
      x += bw;
    }
    const wy = rt - h * 0.46, sag = h * 0.12;
    shape(C('#2E1A2E'), [[0, wy], [w * 0.5, wy + sag * 2, w, wy]], h * 0.012);
    const bulbs = ['#FF5252', '#FFD740', '#69F0AE', '#40C4FF', '#FF80AB'];
    for (let i = 1; i <= 15; i++) { const t = i / 16, y = wy + sag * 4 * t * (1 - t) + h * 0.025; circ(C(bulbs[i % 5], 0.35), h * 0.04, w * t, y); circ(C(bulbs[i % 5]), h * 0.018, w * t, y); }
    rect(C('#7A6E80'), 0, rt, w, h * 0.03); rect(C('#4A4458'), 0, rt + h * 0.03, w, h - rt);
    for (let x = w * 0.02; x < w; x += w * 0.09) line(C('#FFD54F'), x, rt + (h - rt) * 0.55, x + w * 0.04, rt + (h - rt) * 0.55, h * 0.022, true);
    const th = h * 0.56; g.save(); g.translate(w * 0.05, h * 0.99 - th); truck(th * 1.6, th); g.restore();
  }
  function beachUmbrella(w, h, bx) { // stands in the sand at bx, leaning a little to the right
    const R = h * 0.174, H = R * 0.86, by = h * 0.92, hub = by - h * 0.47;
    oval(alpha(BLACK, 0.13), bx - R * 0.55, by - h * 0.03, R * 1.7, h * 0.06);
    g.save(); g.translate(bx, by); g.rotate(rad(9)); g.translate(-bx, -by);
    // wooden pole
    const pw = h * 0.024;
    rect(C('#B07B4A'), bx - pw / 2, hub - H * 0.5, pw, by - hub + H * 0.5);
    rect(C('#D9A871'), bx - pw / 2, hub - H * 0.5, pw * 0.4, by - hub + H * 0.5);
    // canopy: 5 panels from the top to the rim, each with a scalloped edge
    const pt = i => { const t = rad(-90 + 36 * i); return [bx + R * Math.sin(t), hub + R * 0.2 * Math.cos(t)]; };
    const side = p => [bx + (p[0] - bx) * 0.92, hub - H * 0.86];
    const top = [bx, hub - H];
    const panel = i => {
      const a = pt(i), b = pt(i + 1), ca = side(a), cb = side(b);
      g.beginPath(); g.moveTo(...top); g.quadraticCurveTo(...ca, ...a);
      g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - R * 0.1, ...b); g.quadraticCurveTo(...cb, ...top); g.closePath();
    };
    const red = ['#F4574F', '#EF4A43', '#E53935', '#D9322E', '#C62828'], white = ['#FFFFFF', '#FFFFFF', '#FFFDF7', '#F3EADB', '#E9DDCB'];
    for (let i = 0; i < 5; i++) { panel(i); paint(C((i % 2 ? white : red)[i])); }
    for (let i = 0; i < 5; i++) { panel(i); paint(vgrad([alpha(BLACK, 0), alpha(BLACK, 0), alpha(BLACK, 0.16)], hub - H, hub + R * 0.2)); }
    // soft shine on the left, wooden tip
    g.beginPath(); g.moveTo(bx - R * 0.62, hub - H * 0.34); g.quadraticCurveTo(bx - R * 0.52, hub - H * 0.68, bx - R * 0.26, hub - H * 0.82); paint(alpha(WHITE, 0.5), h * 0.014, true);
    rr(C('#B07B4A'), bx - pw * 0.4, hub - H - h * 0.018, pw * 0.8, h * 0.026, pw * 0.4);
    g.restore();
    // sand heaped around the pole
    oval(C('#EDBB66'), bx - h * 0.05, by - h * 0.018, h * 0.1, h * 0.036);
    oval(C('#FAD692'), bx - h * 0.04, by - h * 0.02, h * 0.07, h * 0.02);
  }
  function palmTree(w, h) {
    const bx = w * 0.86, by = h * 0.93, tx = w * 0.82, ty = h * 0.23, cx = w * 0.86 + h * 0.035, cy = h * 0.55;
    const q = (t, a, b, c) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
    oval(alpha(BLACK, 0.13), bx - h * 0.13, by - h * 0.03, h * 0.24, h * 0.055);
    // trunk: ringed segments, wide in the sand and thin at the top, each flared a little at its upper edge
    const N = 13, half = t => h * (0.017 + 0.013 * (1 - t) * (1 - t));
    for (let i = 0; i < N; i++) {
      const a = i / N, b = (i + 1) / N, ax = q(a, bx, cx, tx), ay = q(a, by, cy, ty), ex = q(b, bx, cx, tx), ey = q(b, by, cy, ty), wa = half(a) * 0.86, wb = half(b) * 1.14;
      shape(C(i % 2 ? '#A97C50' : '#9C7046'), [[ax - wa, ay], [ex - wb, ey], [ex + wb, ey], [ax + wa, ay]]);
      shape(alpha(BLACK, 0.16), [[ax + wa * 0.25, ay], [ex + wb * 0.25, ey], [ex + wb, ey], [ax + wa, ay]]);
      line(alpha(C('#5D4037'), 0.55), ex - wb, ey, ex + wb, ey, h * 0.005);
    }
    // a leaf: curved rib with pointed leaflets on both sides
    const leaf = (kx, ky, ex, ey, half, color) => {
      const X = t => q(t, tx, tx + h * kx, tx + h * ex), Y = t => q(t, ty, ty + h * ky, ty + h * ey);
      const at = (t, side, out) => {
        const d = 0.02, dx = X(t + d) - X(t - d), dy = Y(t + d) - Y(t - d), l = Math.hypot(dx, dy) || 1, o = h * half * out * side;
        return [X(t) - dy / l * o, Y(t) + dx / l * o];
      };
      const n = 10, fat = t => Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * t)) * 0.75 + 0.25, pts = [[tx, ty]];
      for (let i = 0; i < n; i++) { const t = i / n; pts.push(at(t + 0.03, 1, fat(t) * 0.62), at(t + 1.25 / n, 1, fat(t))); }
      pts.push([X(1.04), Y(1.04)]);
      for (let i = n - 1; i >= 0; i--) { const t = i / n; pts.push(at(t + 1.25 / n, -1, fat(t)), at(t + 0.03, -1, fat(t) * 0.62)); }
      shape(C(color), pts);
      g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + h * kx, ty + h * ky, X(0.97), Y(0.97)); paint(alpha(C('#C5E1A5'), 0.75), h * 0.006, true);
    };
    leaf(-0.04, -0.14, -0.14, -0.17, 0.034, '#256B2A');
    leaf(0.05, -0.14, 0.14, -0.16, 0.034, '#256B2A');
    leaf(-0.14, -0.16, -0.27, -0.01, 0.04, '#2E7D32');
    leaf(0.13, -0.15, 0.24, 0, 0.04, '#2E7D32');
    leaf(-0.13, -0.06, -0.2, 0.14, 0.038, '#43A047');
    leaf(0.12, -0.05, 0.18, 0.15, 0.038, '#3B9440');
    // coconuts
    for (const [x, y] of [[-0.024, 0.03], [0.026, 0.032], [0.002, 0.048]]) {
      circ(C('#5D4037'), h * 0.027, tx + h * x, ty + h * y);
      circ(alpha(C('#A1887F'), 0.8), h * 0.009, tx + h * (x - 0.009), ty + h * (y - 0.009));
    }
    leaf(-0.03, -0.07, -0.08, 0.02, 0.026, '#58B65C');
    leaf(0.03, -0.07, 0.085, 0.02, 0.026, '#4CAF50');
    // sand heaped around the trunk
    oval(C('#EDBB66'), bx - h * 0.062, by - h * 0.018, h * 0.124, h * 0.038);
    oval(C('#FAD692'), bx - h * 0.05, by - h * 0.02, h * 0.085, h * 0.021);
  }
  function beach(w, h) {
    const sea = h * 0.46;
    rect(vgrad([C('#29B6F6'), C('#B3E5FC')], 0, sea), 0, 0, w, h);
    const sx = w * 0.36, sy = h * 0.2;
    circ(rgrad([C('#FFF9C4', 0.6), C('#FFF9C4', 0)], sx, sy, h * 0.4), h * 0.4, sx, sy); circ(C('#FFF176'), h * 0.12, sx, sy);
    for (const [a, b, k] of [[0.58, 0.14, 1], [0.12, 0.24, 0.7]]) {
      const x = w * a, y = h * b, r = h * 0.06 * k; g.beginPath(); g.arc(x, y, r, 0, 7); g.arc(x + r * 1.3, y - r * 0.3, r * 1.3, 0, 7); g.arc(x + r * 2.6, y, r, 0, 7); g.rect(x, y - r * 0.1, r * 2.6, r * 1.1); paint(WHITE);
    }
    rect(vgrad([C('#0277BD'), C('#26C6DA')], sea, h * 0.76), 0, sea, w, h * 0.3); rect(alpha(WHITE, 0.35), 0, sea, w, h * 0.012);
    const q = random(4);
    for (let i = 0; i < 9; i++) arc(alpha(WHITE, 0.6), 200, 140, q() * w, sea + h * (0.05 + q() * 0.16), w * 0.05, h * 0.05, h * 0.012);
    const shore = d => [[0, h * 0.74 + d], [w * 0.25, h * 0.66 + d, w * 0.5, h * 0.76 + d, w * 0.75, h * 0.68 + d], [w * 0.9, h * 0.64 + d, w, h * 0.7 + d], [w, h], [0, h]];
    shape(alpha(WHITE, 0.8), shore(-h * 0.03)); shape(vgrad([C('#FFECB3'), C('#F5C26B')], h * 0.64, h), shore(0));
    beachUmbrella(w, h, w * 0.56);
    palmTree(w, h);
  }

  // ---------- put them on the page ----------
  const ART = { taco, wheel, truck: (w, h) => truck(w, h, false), book: recipeBook, city, beach };
  function draw(cv, fn, ...args) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5), w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); fn(w, h, ...args);
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the truck drives in once the road is on screen
  const truckEl = document.querySelector(".truck");
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { truckEl.classList.add("go"); o.disconnect(); } }, { threshold: 0.5 }).observe(document.querySelector(".road"));

  // customers: hungry until you serve them
  const people = [...document.querySelectorAll('[data-customer]')].map(card => {
    const cv = card.querySelector('.face'), type = card.dataset.customer, hungry = +card.dataset.mood;
    const me = { paint: () => draw(cv, customer, type, me.mood), mood: hungry }; let timer;
    const say = card.querySelector('.say'), before = say.textContent;
    card.addEventListener('click', () => {
      clearTimeout(timer); me.mood = 1; me.paint(); say.textContent = card.dataset.thanks;
      card.classList.remove('served'); void card.offsetWidth; card.classList.add('served');
      timer = setTimeout(() => { me.mood = hungry; me.paint(); say.textContent = before; card.classList.remove('served'); }, 2600);
    });
    return me;
  });

  // the chef tells the story, one page at a time
  const chefCv = document.getElementById('chef'), text = document.getElementById('story-text'), next = document.getElementById('story-next'), dots = [...document.querySelectorAll('#story-dots i')];
  const pages = [
    'Hola! I cooked with your grandma for 40 years. She left you her old taco truck… and her secret recipe book!',
    'Her big dream was to win the Taco Festival at the end of the road. Let’s make it come true, together!',
    'First stop: the City street. Hungry people everywhere! Let me show you how it’s done.',
  ];
  let page = 0, raf = 0;
  const chefStill = () => draw(chefCv, chef, 0, false);
  function talk() {
    cancelAnimationFrame(raf);
    if (still) return chefStill();
    const t0 = performance.now(), len = Math.min(3500, Math.max(600, pages[page].length * 32));
    (function frame(now) {
      const t = now - t0;
      if (t >= len) return chefStill();
      draw(chefCv, chef, Math.abs(Math.sin(t / 1000 * Math.PI * 4.2)), false); raf = requestAnimationFrame(frame);
    })(t0);
  }
  next.addEventListener('click', () => {
    page = (page + 1) % pages.length; text.textContent = pages[page];
    dots.forEach((d, i) => d.classList.toggle('on', i === page)); next.textContent = page === pages.length - 1 ? 'Again ↺' : 'Next ›'; talk();
  });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { talk(); o.disconnect(); } }, { threshold: 0.6 }).observe(chefCv);
  if (!still) setInterval(() => { draw(chefCv, chef, 0, true); setTimeout(chefStill, 130); }, 3800);

  const all = () => { document.querySelectorAll('[data-art]').forEach(cv => draw(cv, ART[cv.dataset.art])); people.forEach(p => p.paint()); chefStill(); };
  all(); let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(all, 120); });
})();
