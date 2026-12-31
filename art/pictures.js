// The drinks and food, looked at in photos of the real ones and drawn again by eye.
const PICS = {};
const pic = (name, w, h, draw, o = {}) => { PICS[name] = { w, h, k: 1.375, seed: 7, paper: PAPER, draw, ...o }; };

/** The flower with a coffee bean for a head, in its double ring. */
function mark(x, y, r, c = '#6b4630', k = 1) {
  const L = (p, w = 0.05) => ink(at(p, x, y, r / 44), Math.max(0.8, r * w * k), { c, wob: 0.15, gap: 0, over: 0, a: 0.95, taper: 0.2 });
  const O = (q, w) => ink(round(x, y, r * q, r * q, 0, 0.008, 14), Math.max(0.7, r * w * k), { c, wob: 0.15, closed: true, gap: 0, over: 0, a: 0.95 }); O(1, 0.045); O(0.9, 0.028);
  L('0 -32, 9 -27, 9 -17, 1 -12, -8 -17, -9 -26, 0 -32'); L('4 -30, -2 -23, 2 -14');
  L('0 11, -4 -2, -14 -10, -27 -10, -25 1, -14 10, 0 11'); L('-24 -7, -12 1, -2 9'); L('0 11, 5 -3, 15 -11, 27 -11, 25 1, 13 10, 0 11'); L('24 -8, 12 1, 2 9'); L('0 10, 1 22, 0 33'); L('1 24, 9 17, 15 20, 9 26, 1 27'); L('0 31, -8 25, -14 28, -7 34, 0 33');
}
const word = (x, y, size, c) => { for (let i = 0; i < 40; i++) rnd(); handName(g, x, y, size, c); };
function logo(x, y, r, c = '#6b4630') { mark(x, y - r * 0.24, r * 0.42, c); word(x, y + r * 0.5, r * 0.36, c); ink([[x - r * 0.42, y + r * 0.66], [x, y + r * 0.67], [x + r * 0.42, y + r * 0.655]], Math.max(0.6, r * 0.02), { c, a: 0.5, gap: 0, wob: 0.2 }); }

/** One petal, from the middle outwards. */
const petal = (x, y, l, w, t, tone = '#d8cfc2') => { const p = at(`0 ${-w * 0.16}, ${l * 0.34} ${-w * 0.46}, ${l * 0.78} ${-w * 0.5}, ${l} ${-w * 0.06}, ${l * 0.8} ${w * 0.48}, ${l * 0.34} ${w * 0.42}, 0 ${w * 0.16}`, x, y, 1, t); body(p, tone, { base: '#fffefb', a: 0.38, line: 1.15, edge: 0.15, bleed: 1.2, layers: 6, bloom: 1, gap: 0.1 }); ink(at(`${l * 0.2} 0, ${l * 0.62} ${w * 0.05}`, x, y, 1, t), 0.7, { a: 0.35, over: 0 }); };
function blossom(x, y, r, t = 0) { for (let i = 0; i < 5; i++) petal(x, y, r * rnd(0.92, 1.08), r * 0.92, t + i * 1.2566 + rnd(-0.08, 0.08)); dab(round(x, y, r * 0.2, r * 0.18), '#a9b86a', 0.9); for (let i = 0; i < 8; i++) { const a = rnd(0, 6.28), d = r * rnd(0.26, 0.46), q = [x + Math.cos(a) * d, y + Math.sin(a) * d]; ink([[x, y], q], 0.8, { a: 0.5, over: 0, wob: 0, c: '#8a7a3a' }); dab(round(...q, r * 0.055, r * 0.055), '#c98f2c', 1); } }
/** Bud: cupped by its green base, which is the end of the twig. */
function bud(x, y, r, t) { body(at(`0 ${-r * 0.42}, ${r * 0.7} ${-r * 0.56}, ${r * 1.4} ${-r * 0.1}, ${r * 1.3} ${r * 0.2}, ${r * 0.7} ${r * 0.56}, 0 ${r * 0.42}`, x, y, 1, t), '#e2d9c9', { base: '#fffefb', a: 0.5, line: 1.2 }); ink(at(`${r * 0.2} 0, ${r * 1.2} ${r * 0.05}`, x, y, 1, t), 0.8, { a: 0.45, over: 0 }); body(at(`${-r * 0.3} 0, 0 ${-r * 0.46}, ${r * 0.52} ${-r * 0.4}, ${r * 0.34} 0, ${r * 0.52} ${r * 0.4}, 0 ${r * 0.46}`, x, y, 1, t), '#7f9450', { base: '#e4e9bd', line: 1.1 }); }
function mum(x, y, r) { for (const [n, k, w, tone, o] of [[17, 1, 0.3, '#c9bfb2', 0], [14, 0.76, 0.27, '#d8cfc2', 0.2], [10, 0.5, 0.24, '#e2dacd', 0.1]]) { for (let i = 0; i < n; i++) { const t = o + (i / n) * 6.283 + rnd(-0.07, 0.07); petal(x + Math.cos(t) * r * 0.08, y + Math.sin(t) * r * 0.07, r * k * rnd(0.9, 1.06), r * w, t, tone); } wash(round(x, y, r * k * 0.62, r * k * 0.6), '#a99a88', { a: 0.22, bleed: 3, pool: 0 }); } for (let i = 0; i < 6; i++) petal(x, y, r * 0.26, r * 0.17, i * 1.05, '#ead9a8'); }
const leafAt = (x, y, l, w, t, c = '#7f9f5c') => { const s = `0 0, ${l * 0.3} ${-w * 0.5}, ${l * 0.7} ${-w * 0.42}, ${l} 0, ${l * 0.66} ${w * 0.46}, ${l * 0.28} ${w * 0.4}`; body(at(s, x, y, 1, t), c, { base: '#e3ebc4', line: 1.3 }); ink(at(`2 0, ${l * 0.5} ${w * 0.04}, ${l * 0.9} 0`, x, y, 1, t), 0.8, { a: 0.55, over: 0 }); };
/** Their white jar. The branches start down inside the neck and run unbroken to the flowers; the stems of the two big ones do too. */
function blossoms(x, y, k = 1) {
  scaled(x, y, k, () => {
    const jar = '-52 0, -40 14, -44 40, -78 86, -92 150, -84 206, -52 226, 4 230, 56 222, 84 196, 88 142, 70 84, 42 42, 40 14, 50 0, 4 -7';
    wash('-70 208, 90 208, 170 218, 150 238, -20 246, -76 234', '#a88d74', { a: 0.5, bleed: 6, pool: 0.1 });
    lift(jar, '#fdfaf4'); wash('20 -4, 44 6, 42 42, 72 86, 88 146, 82 200, 40 226, 10 226, 48 150, 26 60', '#b9b1a8', { a: 0.55, bleed: 8, pool: 0.1 }); wash('-88 170, -40 200, 30 204, 60 220, -10 230, -66 222', '#c8ae90', { a: 0.4, bleed: 6, pool: 0 });
    const mouth = arc(0, 3, 44, 9, 0, 6.1, 13); wash(mouth, '#8a7763', { a: 0.6, bleed: 1.6, layers: 8 });
    const br = '#7a543d'; twig('10 8, 12 -30, 26 -66, 46 -98, 70 -118, 106 -140', 6.5, 2.6, br); twig('46 -98, 66 -124, 76 -150, 67 -178', 3.8, 2, br); twig('-6 8, -4 -40, -18 -84, -38 -114, -40 -154', 6, 2.4, br); twig('12 -30, 4 -66, -4 -92, 8 -126', 4.2, 2.2, br); twig('-16 7, -24 -20, -40 -48', 4, 3, '#8a9a62'); twig('0 9, -2 -10, -8 -28', 3.6, 3, '#8a9a62');
    sketch('-52 0, -40 14, -44 40, -78 86, -92 150, -84 206, -52 226, 4 230, 56 222, 84 196, 88 142, 70 84, 42 42, 40 14, 50 0', 2.2, { gap: 0.3 }); ink(arc(0, 3, 46, 9, 3.2, 6.2), 1.5, { a: 0.7 }); ink(arc(-1, 4, 47, 9, 0.1, 3.05), 2, { a: 0.85 });
    for (const [a, b, r, m] of [[-42, -54, 38, 21], [106, -142, 14, 5], [67, -181, 12, 5], [48, -98, 17, 5], [-40, -157, 15, 5], [9, -130, 15, 5], [-8, -32, 25, 14]]) {
      for (let i = 0; i < m; i++) { const t = (i / m) * 6.28 + rnd(-0.15, 0.15), q = r * rnd(0.8, 1.12), u = at(`0 0, ${q * 0.4} ${-q * 0.24}, ${q} ${-q * 0.1}, ${q * 0.92} ${q * 0.15}, ${q * 0.4} ${q * 0.2}`, a, b, 1, t); lift(u, '#fffdf9', 0.5); wash(u, '#d9cfbf', { a: 0.42, bleed: 1.3, layers: 5, bloom: 1 }); ink(u, 1.1, { closed: true, a: 0.55, gap: 0.6 }); }
      wash(round(a, b, r * 0.2, r * 0.2), '#cf9f3e', { a: 0.9, bleed: 1.2, layers: 6, bloom: 0 });
    }
  });
}

function raspberry(x, y, k, r) {
  const P = s => at(s, x, y, k, r); wash(at('-26 22, 6 32, 60 26, 74 34, 30 44, -22 38', x, y, k), '#7d5340', { a: 0.55, bleed: 3, pool: 0 }); body(P('-26 -12, -14 -28, 8 -30, 26 -16, 30 6, 18 26, -4 31, -24 18, -31 2'), '#a8213f', { base: '#f4b8be', line: 0 });
  for (const [a, b] of [[-14, -20], [2, -23], [16, -17], [-23, -7], [-8, -8], [8, -9], [23, -3], [-24, 8], [-10, 6], [6, 6], [20, 11], [-14, 20], [1, 20], [13, 22]]) { const q = P([[a, b]])[0], s = 8.6 * k; body(round(...q, s, s * 0.95, 0, 0.05, 8), '#cf3a56', { base: '#f9cdd0', line: 1.1, edge: 0.1, bleed: 0.8, layers: 6, bloom: 1 }); dab(round(q[0] - s * 0.3, q[1] - s * 0.35, s * 0.24, s * 0.18), '#fff4f2', 0.9); }
  sketch(P('-26 -12, -14 -29, 8 -31, 26 -17, 31 6, 19 27, -4 32, -25 19, -32 2'), 1.7, { closed: true, gap: 0.1 });
}
function blueberry(x, y, r) { wash([[x - r * 0.7, y + r * 0.8], [x + r, y + r * 0.6], [x + r * 2.3, y + r * 0.95], [x + r, y + r * 1.4], [x - r * 0.5, y + r * 1.25]], '#6d5a50', { a: 0.55, bleed: 3, pool: 0 }); body(round(x, y, r, r * 0.95), '#5a6f9e', { base: '#ccd5e6', line: 1.8, shade: [[[[x - r, y + r * 0.4], [x + r * 0.4, y + r * 0.5], [x + r, y - r * 0.4], [x + r, y + r], [x - r * 0.6, y + r]], '#2d3a66', { a: 0.6, bleed: 3 }]] }); const c = Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * 6.283, q = r * (i % 2 ? 0.2 : 0.42); return [x + r * 0.2 + Math.cos(t) * q, y - r * 0.34 + Math.sin(t) * q * 0.72]; }); dab(c, '#26315a', 0.85); white([[x - r * 0.62, y - r * 0.1], [x - r * 0.46, y - r * 0.44]], r * 0.16, 0.8); }

/** Cinnamon stick: a quill of bark, rolled in from both sides. */
function canela(x, y, k, r) { const P = s => at(s, x, y, k, r); wash(P('-76 10, 0 16, 84 12, 104 18, 60 30, -66 28'), '#6b4a34', { a: 0.6, bleed: 3, pool: 0 }); body(P('-78 -11, 0 -14, 78 -11, 82 0, 78 12, 0 15, -78 12, -82 0'), '#b36b35', { base: '#f0d0a4', line: 2, shade: [[P('-80 4, 0 6, 80 3, 80 16, 0 19, -80 16'), '#6b3517', { a: 0.6, bleed: 3 }]] }); ink(P('-70 -3, 0 -5, 74 -2'), 1.6, { a: 0.7 }); ink(P('-64 -8, -20 -9, 30 -8'), 0.9, { a: 0.4 }); ink(P('-50 7, 10 9, 66 6'), 0.9, { a: 0.4 }); ink(P('78 -10, 72 -4, 77 0, 82 -5, 78 -10'), 1.3, { over: 0, gap: 0 }); ink(P('77 0, 72 6, 78 11'), 1.3, { over: 0, gap: 0 }); }

/** Loose grains of rice. */
const rice = grains => { for (const [x, y, r] of grains) { dab(at('-8 3, 0 6, 12 5, 6 8, -6 7', x, y, 1), '#7d5f44', 0.4); body(at('-10 0, -5 -3.6, 5 -3.4, 10 0, 5 3.4, -5 3.6', x, y, 1, r), '#efe6d2', { base: '#fffef9', a: 0.6, line: 1.2, edge: 0.1 }); } };
/** A clay mug, seen from just above. side: which way the handle points. */
function mug(x, y, R, h, side, { clay, deep, drink, band, belly = 1.06 }) {
  const ry = R * 0.24, P = p => p.map(([a, b]) => [x + a * R * side, y + b * h]);
  const ear = P([[0.92, 0.2], [1.24, 0.14], [1.52, 0.24], [1.58, 0.46], [1.42, 0.68], [1.14, 0.8], [0.9, 0.8]]); stroke(ear, deep, R * 0.27, { a: 0.95, dry: 0.12, mode: 'source-over' }); stroke(ear.map(([u, v]) => [u, v - R * 0.03]), clay, R * 0.18, { a: 0.95, dry: 0.3, mode: 'source-over' });
  sketch(P([[0.94, 0.12], [1.28, 0.04], [1.62, 0.16], [1.7, 0.46], [1.5, 0.76], [1.16, 0.9], [0.9, 0.9]]), 2.2, { gap: 0.3 }); ink(P([[0.98, 0.29], [1.22, 0.24], [1.42, 0.32], [1.46, 0.47], [1.32, 0.62], [1.1, 0.7], [0.96, 0.7]]), 1.8, { gap: 0.4 });
  const wall = P([[-1, 0], [-belly, 0.3], [-belly * 1.02, 0.55], [-0.94, 0.82], [-0.72, 0.99], [-0.3, 1.07], [0.3, 1.07], [0.72, 0.99], [0.94, 0.82], [belly * 1.02, 0.55], [belly, 0.3], [1, 0]]);
  body(wall, clay, { base: '#fbead6', line: 2.4, gap: 0.3, bloom: 7, dry: 0.34, shade: [[[[x + R * 0.36, y], [x + R * 1.15, y], [x + R * 1.12, y + h * 0.7], [x + R * 0.6, y + h * 1.1], [x + R * 0.1, y + h * 1.1], [x + R * 0.5, y + h * 0.6]], deep, { a: 0.6, bleed: 7 }]],
    inside: () => { for (const [t, w] of [[0.42, 9], [0.55, 4]]) stroke([[x - R * 1.1, y + h * t], [x - R * 0.4, y + h * (t + 0.09)], [x + R * 0.4, y + h * (t + 0.09)], [x + R * 1.1, y + h * t]], band, w, { a: 0.85, dry: 0.4, mode: 'source-over' }); for (let i = -4; i <= 4; i++) { const u = x + i * R * 0.24 + rnd(-3, 3), v = y + h * (0.3 + 0.07 * (1 - (i / 4.6) ** 2)); dab(round(u, v, rnd(3.4, 5), rnd(3.2, 4.4)), band, 0.9); } white([[x - R * 0.84, y + h * 0.2], [x - R * 0.88, y + h * 0.5], [x - R * 0.78, y + h * 0.78]], 7, 0.5); } });
  const lip = round(x, y, R * 1.02, ry * 1.05, 0, 0.012, 16); lift(lip, '#fbead6', 0.4); wash(lip, clay, { a: 0.95, bleed: 1.4 }); const o = round(x, y + 3, R * 0.88, ry * 0.84, 0, 0.012, 16); lift(o, '#e6c79c', 0.4); wash(o, drink, { a: 0.98, bleed: 1.4, bloom: 6 }); wash(arc(x, y + 1, R * 0.86, ry * 0.8, 3.2, 6.2, 12), '#2a1409', { a: 0.4, bleed: 3, pool: 0 });
  for (let i = 0; i < 9; i++) ink(round(x + rnd(-0.6, 0.3) * R, y + 4 + rnd(-0.3, 0.45) * ry, rnd(2, 4.4), rnd(1.2, 2.4)), 0.9, { closed: true, a: 0.5, c: '#f0cfa0' }); sketch(lip, 2.2, { closed: true, gap: 0.3 }); ink(o, 1.4, { closed: true, a: 0.6, gap: 0.6 });
}
/** Two cups of cafe de olla, close enough to touch. */
pic('two-mugs', 640, 330, () => {
  wash('84 270, 200 256, 440 258, 560 270, 574 284, 460 296, 200 297, 78 286', '#8a6a4c', { a: 0.5, bleed: 3.4, pool: 0.05 });
  mug(218, 92, 88, 176, -1, { clay: '#c9764a', deep: '#8a4326', drink: '#5f341d', band: '#fbead0' });
  mug(420, 104, 84, 166, 1, { clay: '#8fae98', deep: '#4f7463', drink: '#6d3d21', band: '#fdf6e6', belly: 1.1 });
  canela(128, 288, 0.6, 0.06);
}, { k: 1.6, seed: 91, paper: null });
/** The round sticker off their cups, cut out so it can be peeled. */
pic('sticker', 420, 420, () => {
  const o = round(210, 210, 190, 190, 0, 0.01, 20); g.save(); poly(g, curve(o, true, 6)); g.clip(); g.fillStyle = '#e4ebdc'; g.fillRect(0, 0, W, H); wash(round(210, 210, 200, 200), '#6f9480', { a: 0.95, bleed: 1, bloom: 6, dry: 0.3 }); const face = round(210, 210, 171, 171, 0, 0.012, 20); lift(face, '#fffdf7', 0.6); wash('300 70, 370 150, 376 250, 320 340, 230 378, 310 300, 330 190', '#d8ccb6', { a: 0.35, bleed: 9, pool: 0 }); g.restore();
  ink(face, 2, { closed: true, a: 0.7, gap: 0.5 }); logo(210, 208, 158);
}, { k: 1.8, seed: 23, paper: null });

// ---------- food, from photos of the real plates ----------
/** Measured by eye off the photo, then fitted to the card. */
const fit = (sx, ox, sy, oy) => s => pts(s).map(([x, y]) => [x * sx + ox, y * sy + oy]);
function wood(c = '#dcbd90') {
  wash('-20 -20, 320 -26, 660 -20, 664 400, 660 820, 320 826, -20 820, -26 400', c, { a: 0.62, bleed: 6, bloom: 8, dry: 0.36 });
  for (let i = 0; i < 26; i++) { const y = -10 + i * 33 + rnd(-8, 8), x = rnd(-60, 200); ink([[x, y], [x + 130, y + rnd(-7, 7)], [x + 260, y + rnd(-9, 9)], [x + rnd(330, 520), y + rnd(-8, 8)]], rnd(1, 2), { c: '#a5784a', a: 0.34, gap: 0.8, taper: 0.4 }); if (i % 3 === 0) stroke([[x + 40, y + 12], [x + 200, y + 9], [x + rnd(300, 420), y + 14]], '#b1834c', rnd(4, 9), { a: 0.18, dry: 1 }); }
}
function plate(x, y, a, b) {
  wash(round(x + 10, y + 20, a * 1.01, b * 1.02, 0, 0.005, 18), '#7d6248', { a: 0.55, bleed: 7, pool: 0 });
  const o = round(x, y, a, b, 0, 0.006, 20); lift(o, '#fefcf8', 0.4);
  g.save(); poly(g, curve(o, true, 8)); g.clip(); wash(round(x + a * 0.1, y + b * 0.12, a * 0.98, b * 0.96), '#d9d3ca', { a: 0.4, bleed: 8, pool: 0.2 }); lift(round(x - 2, y - 3, a * 0.86, b * 0.84), '#fdfbf6', 2); wash(round(x + 4, y + 8, a * 0.84, b * 0.8), '#e4ddd2', { a: 0.4, bleed: 9, pool: 0 }); g.restore();
  sketch(o, 2.3, { closed: true, gap: 0.1 }); ink(arc(x, y - 1, a * 0.87, b * 0.85, 0.25, 2.7, 12), 1.2, { a: 0.42, gap: 0.3 }); ink(arc(x, y - 1, a * 0.87, b * 0.85, 3.5, 4.6, 9), 1, { a: 0.3 });
}
/** Half a cherry tomato lying on its back, pressed into whatever is under it. */
function tomato([x, y], a, b, r) {
  const P = s => at(s, x, y, 1, r), o = P(`${-a} 1, ${-a * 0.78} ${-b * 0.66}, ${-a * 0.2} ${-b * 0.98}, ${a * 0.46} ${-b * 0.86}, ${a * 0.94} ${-b * 0.34}, ${a} ${b * 0.2}, ${a * 0.64} ${b * 0.78}, 0 ${b}, ${-a * 0.68} ${b * 0.72}`);
  wash(P(`${-a * 0.9} ${b * 0.3}, 0 ${b * 0.8}, ${a} ${b * 0.2}, ${a * 1.08} ${b * 0.7}, ${a * 0.3} ${b * 1.32}, ${-a * 0.7} ${b * 1.16}`), '#48561c', { a: 0.75, bleed: 2.4, pool: 0 });
  body(o, '#d8432f', { base: '#f6cdb4', line: 0, shade: [[P(`${-a} ${b * 0.2}, 0 ${b * 0.62}, ${a} ${b * 0.1}, ${a} ${b}, 0 ${b * 1.1}, ${-a} ${b}`), '#9c2018', { a: 0.6, bleed: 3 }]] });
  const face = P(`${-a * 0.78} -2, ${-a * 0.5} ${-b * 0.62}, 0 ${-b * 0.76}, ${a * 0.56} ${-b * 0.58}, ${a * 0.8} ${-b * 0.06}, ${a * 0.4} ${b * 0.4}, ${-a * 0.3} ${b * 0.42}`); wash(face, '#f08a55', { a: 0.6, bleed: 2, mode: 'source-over', pool: 0 }); ink(face, 1.1, { closed: true, a: 0.45, c: '#8c2a1c', gap: 0.5 });
  for (const s of [-1, 1]) { const cy = s * b * 0.25 - b * 0.15, v = rnd(-0.06, 0.06) * a, ch = P(`${-a * 0.5 + v} ${cy}, ${-a * 0.16} ${cy - b * 0.13}, ${a * 0.34} ${cy - b * 0.11}, ${a * 0.52 + v} ${cy + b * 0.03}, ${a * 0.24} ${cy + b * 0.14}, ${-a * 0.26} ${cy + b * 0.13}`); dab(ch, '#c2331f', 0.5); for (let i = 0; i < 4; i++) dab(at('-3.4 0, 0 -1.6, 3.6 0, 0 1.9', ...P([[(-0.36 + i * 0.23 + rnd(-0.05, 0.05)) * a, cy + rnd(-0.05, 0.05) * b]])[0], rnd(0.75, 1.1), r + rnd(-0.6, 0.6)), '#fbe3a6', 0.95); }
  ink(P(`${-a * 0.62} ${-b * 0.1}, 0 ${-b * 0.16}, ${a * 0.64} ${-b * 0.08}`), 1.5, { c: '#fbd9ab', a: 0.85 });
  sketch(o, 1.9, { closed: true, gap: 0 }); white(P(`${-a * 0.74} ${b * 0.42}, ${-a * 0.3} ${b * 0.72}`), 2.6, 0.75);
}
/** Crumbled feta: broken lumps with corners, a lit top and a grey side, and the dust that falls off them. */
function feta([x, y], rx, ry, n) {
  const spot = () => { const t = rnd(0, 6.28), d = Math.sqrt(rnd()); return [x + Math.cos(t) * d * rx, y + Math.sin(t) * d * ry]; };
  for (let i = 0; i < n * 2.2; i++) { const [u, v] = spot().map((q, j) => q + rnd(-7, 7) * (j ? 0.7 : 1)), k = rnd(0.9, 2.3); dab([[u - k, v + 0.6], [u, v - k], [u + k * 1.2, v], [u, v + k]], '#fffdf3', 0.95); }
  const L = Array.from({ length: Math.ceil(n * 0.62) }, () => [...spot(), rnd() < 0.3 ? rnd(8, 12.5) : rnd(3.8, 7)]).sort((p, q) => p[1] - q[1]);
  for (const [u, v, k] of L) {
    const m = 5 + Math.floor(rnd(0, 3)), r0 = rnd(0, 6), o = Array.from({ length: m }, (_, i) => { const t = r0 + ((i + rnd(-0.25, 0.25)) / m) * 6.283, q = k * rnd(0.68, 1.12); return [u + Math.cos(t) * q * 1.12, v + Math.sin(t) * q * 0.86]; });
    dab(o.map(([p, q]) => [p + k * 0.2, q + k * 0.42]), '#4b5a1e', 0.5); g.save(); poly(g, o); g.fillStyle = '#fffdf4'; g.fill(); g.clip(); g.globalAlpha = 0.85; g.fillStyle = '#d9cdb0'; poly(g, [[u + k * rnd(-0.3, 0.3), v - k * 0.1], [u + k * 1.3, v - k * 0.5], [u + k * 1.3, v + k * 1.3], [u - k * 0.7, v + k * 1.2]]); g.fill(); g.restore();
    if (k > 4.6) { ink(corners(o, 1), 1.15, { closed: true, a: 0.72, wob: 0.2, gap: 0.6 }); }
  }
}
/** Microgreen: the stem lies across the toast and both leaves are joined to the end of it. */
function sprout(stem, k = 1, r = 0) {
  if (stem.length > 3) stem = [stem[0], stem[1].map((v, i) => (v + stem[2][i]) / 2), stem[stem.length - 1]];
  const q = curve(stem, false, 4), n = q.length, e = q[n - 1], d = q[n - 4] ?? q[0], t = Math.atan2(e[1] - d[1], e[0] - d[0]);
  ink(stem.map(([x, y]) => [x + 2, y + 3]), 3, { c: '#4c5a20', a: 0.35, wob: 0, over: 0, gap: 0 }); ink(stem, 4.6 * k, { c: '#55662c', a: 0.95, wob: 0, over: 0, gap: 0, taper: 0.05 }); ink(stem, 2.7 * k, { c: '#eef0cf', a: 1, wob: 0, over: 0, gap: 0, taper: 0.05 });
  for (const s of [-1, 1]) { const P = z => at(z, e[0], e[1], k, t + s * (0.62 + r * 0.2)), leaf = P(s < 0 ? '-1 0, 5 -8, 14 -12, 23 -9, 26 -1, 20 6, 9 5' : '-1 0, 8 -6, 19 -8, 26 -2, 24 8, 14 12, 5 7'), dark = (e[0] + e[1] + s) % 3 < 0.8; dab(leaf.map(([x, y]) => [x + 2.5, y + 4]), '#48561c', 0.45); body(leaf, dark ? '#4f7a3a' : '#7da24e', { base: '#dbe6b4', line: 1.4, edge: 0.2, gap: 0, bleed: 1 }); ink(P(s < 0 ? '2 -1, 12 -4, 22 -3' : '2 0, 13 1, 22 2'), 0.9, { a: 0.5, over: 0, wob: 0.2 }); }
}
/** Mashed avocado dragged on with a fork: the edge follows the bread but squeezes out where each ridge ends. */
function avocado(p, rows) {
  const q = curve(p, true, 6), n = q.length, cx = q.reduce((s, v) => s + v[0], 0) / n, cy = q.reduce((s, v) => s + v[1], 0) / n, f = rnd(0, 6);
  let d = 0; const edge = q.map(([x, y], i) => { const z = q[(i + 1) % n], l = Math.hypot(x - cx, y - cy); d += Math.hypot(z[0] - x, z[1] - y); const o = 2.6 * Math.sin(d / 7.5 + f) + 1.8 * Math.sin(d / 3.9) + rnd(-0.8, 0.8); return [x + ((x - cx) / l) * o, y + ((y - cy) / l) * o]; });
  g.save(); poly(g, edge.map(([x, y]) => [x + 1, y + 6])); g.globalAlpha = 0.42; g.fillStyle = '#7a5a26'; g.fill(); g.restore();
  g.save(); poly(g, edge); g.clip(); g.fillStyle = '#e2e39c'; g.fillRect(0, 0, W, H); wash(p, '#a9bd45', { a: 0.95, bleed: 3, layers: 14, bloom: 5 });
  for (const r of rows) {
    const w = rnd(0.7, 1.35), sway = curve(r, false, 26).map(([x, y], i) => [x, y + 3.4 * Math.sin(i * 0.8 + f + w * 9) + rnd(-1.2, 1.2)]), n = sway.length, cut = rnd() < 0.55 ? Math.floor(n * rnd(0.25, 0.7)) : 0;
    for (const part of cut ? [sway.slice(0, cut), sway.slice(cut).map(([x, y]) => [x + 5, y + rnd(-5, 5)])] : [sway]) { if (part.length < 3) continue; stroke(part.map(([x, y]) => [x, y + 5 * w]), '#5f7722', 8 * w, { a: 0.42, dry: 0.4 }); stroke(part.map(([x, y]) => [x, y - 4 * w]), '#eef1ac', 6 * w, { a: 0.55, dry: 0.7, mode: 'source-over' }); ink(part, 1.8 * w, { c: '#4d5f1c', a: 0.66, gap: 1, wob: 1.4, taper: 0.4 }); }
  }
  for (let i = 0; i < 26; i++) { const [x, y] = [rnd(Math.min(...q.map(v => v[0])), Math.max(...q.map(v => v[0]))), rnd(Math.min(...q.map(v => v[1])), Math.max(...q.map(v => v[1])))]; dab(round(x, y, rnd(1, 2), rnd(0.8, 1.4)), '#5a4a1c', 0.45); }
  g.restore(); ink(edge.filter((_, i) => i % 2 === 0), 2.1, { closed: true, wob: 0.2, gap: 0.1 });
}
pic('garden-bloom', 640, 800, () => {
  wood(); const P = fit(0.575, -20, 0.62, 152), Q = (x, y) => P([[x, y]])[0]; plate(322, 446, 302, 272);
  const rows = (list) => list.map(([y, x0, x1, dy]) => P([[x0, y], [x0 + (x1 - x0) * 0.3, y + dy * 0.2 + rnd(-6, 6)], [x0 + (x1 - x0) * 0.65, y + dy * 0.6 + rnd(-6, 6)], [x1, y + dy]]));
  const leafy = (a, k = 1) => sprout(P(a), k, rnd(-1, 1));
  // back slice
  wash(P('180 400, 330 440, 330 508, 200 514, 164 494, 156 420'), '#7f736a', { a: 0.7, bleed: 4, pool: 0 });
  const slab = '166 392, 170 330, 178 272, 214 236, 292 196, 400 160, 520 142, 640 144, 752 164, 806 200, 820 250, 800 330, 500 420, 300 478, 214 490, 182 476, 174 436';
  body(P(slab), '#e2b36c', { base: '#fdeecf', line: 2.5, shade: [[P('166 392, 176 436, 300 440, 300 486, 200 494, 178 474'), '#b9803c', { a: 0.45, bleed: 4 }]] });
  avocado(P('172 388, 178 330, 188 276, 222 244, 298 206, 402 170, 520 152, 640 154, 742 173, 794 208, 806 254, 790 330, 500 412, 300 432, 186 432'), rows([[226, 240, 800, -34], [262, 200, 812, -40], [298, 186, 800, -36], [334, 180, 780, -34], [368, 176, 640, -30], [402, 176, 520, -24]]));
  ink(P('178 442, 230 448, 300 440'), 1.3, { a: 0.6 });
  tomato(Q(545, 176), 41, 20, -0.08); tomato(Q(322, 224), 43, 19, -0.06); tomato(Q(738, 236), 36, 24, -0.08); feta(Q(600, 232), 44, 14, 22); feta(Q(404, 286), 42, 20, 24); tomato(Q(478, 278), 36, 28, -0.2); tomato(Q(266, 352), 40, 32, -0.2); feta(Q(262, 338), 26, 13, 15); feta(Q(232, 286), 18, 9, 7);
  leafy('500 214, 470 190, 484 150, 520 148', 0.8); leafy('640 260, 612 214, 636 190, 668 184', 0.95); leafy('770 260, 740 226, 748 188, 772 190', 0.85); leafy('420 250, 372 232, 330 240, 306 262', 0.95); leafy('470 330, 430 292, 384 300, 346 332', 0.9); leafy('566 262, 540 230, 520 236, 500 262', 0.9); leafy('300 236, 256 232, 232 262, 226 300', 0.85);
  // front slice, resting on the back one
  wash(P('300 640, 640 650, 1020 660, 1040 560, 1072 640, 1082 720, 1052 770, 980 780, 640 748, 340 766, 290 748, 268 700'), '#7f736a', { a: 0.75, bleed: 4, pool: 0 }); wash(P('300 420, 460 312, 640 262, 860 270, 900 246, 640 226, 420 290, 280 396'), '#4a5518', { a: 0.55, bleed: 5, pool: 0 });
  const loaf = '286 690, 280 610, 276 548, 288 500, 292 440, 330 404, 420 350, 510 304, 610 274, 740 262, 862 280, 952 314, 1006 356, 1036 414, 1036 490, 1044 566, 1050 640, 1048 700, 1034 736, 990 744, 900 732, 760 718, 640 714, 480 730, 350 738, 306 724';
  body(P(loaf), '#e2b36c', { base: '#fdeecf', line: 2.7, shade: [[P('290 700, 480 700, 640 690, 900 704, 1048 706, 1040 750, 640 730, 310 744'), '#c08a46', { a: 0.42, bleed: 4 }], [P('1000 700, 1050 640, 1056 740, 990 750'), '#9a6228', { a: 0.55, bleed: 4 }]] });
  avocado(P('292 660, 288 606, 286 550, 298 502, 302 448, 338 412, 424 360, 514 314, 612 284, 740 272, 856 290, 944 324, 996 364, 1024 420, 1024 490, 1032 566, 1038 640, 1030 690, 940 690, 860 680, 740 670, 640 668, 500 680, 380 682, 304 678'),
    rows([[330, 500, 960, -14], [362, 420, 1000, -14], [394, 360, 1024, -12], [426, 316, 1024, -10], [458, 302, 1026, -8], [490, 300, 1028, -6], [522, 296, 1030, -4], [554, 288, 1032, 0], [586, 290, 1034, 4], [618, 290, 1036, 8], [648, 292, 1038, 14], [672, 300, 1030, 14]]));
  for (const c of ['330 700, 480 696, 640 686, 780 690, 1020 712', '360 716, 420 714', '560 704, 650 700, 720 703', '860 716, 940 724']) ink(P(c), 1.1, { a: 0.42, gap: 0.6 }); for (let i = 0; i < 44; i++) { const x = rnd(320, 1020), y = 706 + rnd(-8, 16) + Math.max(0, x - 700) * 0.035; dab(round(...Q(x, y), rnd(0.8, 1.9), rnd(0.7, 1.4)), '#8a5a2a', 0.5); }
  tomato(Q(708, 346), 48, 30, -0.12); tomato(Q(452, 396), 44, 28, -0.24); tomato(Q(952, 450), 42, 31, 0.06); feta(Q(560, 440), 30, 22, 20); tomato(Q(634, 488), 46, 28, 0.05); feta(Q(626, 470), 36, 14, 18); tomato(Q(398, 574), 52, 31, -0.07); tomato(Q(796, 584), 49, 28, 0.02); feta(Q(806, 528), 48, 15, 28); feta(Q(626, 590), 26, 24, 16); feta(Q(840, 660), 32, 8, 10); feta(Q(372, 470), 13, 8, 4); feta(Q(890, 500), 24, 12, 10); feta(Q(500, 520), 28, 12, 12);
  for (const [a, k] of [['420 520, 480 470, 470 404, 486 372', 0.95], ['640 420, 690 400, 700 356, 712 322', 1], ['560 480, 540 440, 500 424, 456 436', 1], ['700 470, 760 440, 836 452, 868 470', 1], ['800 380, 836 370, 856 330, 858 300', 1.05], ['600 560, 596 500, 640 440, 716 420, 748 400', 1.05], ['330 650, 380 604, 440 610, 372 640', 0.95], ['520 600, 560 560, 540 536, 520 540', 1], ['640 540, 700 520, 716 480, 720 462', 0.95], ['900 380, 950 430, 990 480, 950 520, 938 600, 906 640', 1.1], ['470 640, 440 590, 420 560, 430 536', 1], ['690 640, 696 590, 730 600, 752 594', 0.9], ['290 520, 370 490, 430 470, 440 500, 450 472', 0.85], ['520 660, 560 640, 590 640', 0.8], ['980 560, 1010 548, 1040 544', 0.75]]) leafy(a, k);
  for (const [x, y] of [[250, 700], [1010, 770], [700, 790]]) dab(round(...Q(x, y), 3, 1.8, 0.5), '#5c7a35', 0.9);
}, { seed: 83 });

/** Ruffled lettuce edge between two lines, folded over itself. */
function lettuce(top, low, c = '#6b9a3c', folds = 9) {
  const t = curve(top, false, 6), l = curve(low, false, 6), f = rnd(0, 6), wav = l.map(([x, y], i) => [x + 2 * Math.sin(i * 0.9 + f), y + 4.5 * Math.sin(i * 0.62 + f) + 2.2 * Math.sin(i * 1.5)]), o = [...t, ...wav.slice().reverse()];
  g.save(); poly(g, o); g.clip(); g.fillStyle = '#dcebaa'; poly(g, o); g.fill(); wash(o.filter((_, i) => i % 4 === 0), c, { a: 0.95, bleed: 3, bloom: 5 });
  for (let i = 0; i < folds; i++) { const u = (i + rnd(0.2, 0.8)) / folds, A = t[Math.floor(u * (t.length - 1))], B = wav[Math.min(wav.length - 1, Math.floor((u + rnd(-0.03, 0.05)) * (wav.length - 1)))], m = [(A[0] + B[0]) / 2 + rnd(-7, 7), (A[1] + B[1]) / 2]; wash([A, m, B, [B[0] + rnd(9, 15), B[1] - 1], [m[0] + 9, m[1]], [A[0] + 8, A[1]]], '#2c5a22', { a: 0.6, bleed: 2, layers: 8, pool: 0, bloom: 0 }); stroke([[A[0] - 9, A[1]], [m[0] - 9, m[1]], [B[0] - 8, B[1]]], '#d4e892', 4, { a: 0.5, dry: 0.4, mode: 'source-over' }); ink([A, m, B], 1.3, { c: '#274d1d', a: 0.75, over: 0 }); }
  g.restore(); ink(wav.filter((_, i) => i % 2 === 0), 2, { c: '#2f4a22', gap: 0.05, wob: 0.2 }); ink(top, 1.2, { a: 0.5 });
}
/** Cut face of the bread: pale crumb with holes. */
const crumb = (P, s, holes) => { body(P(s), '#efd6a4', { base: '#fff8e6', line: 2.3, a: 0.75, bloom: 5 }); for (const [x, y, r] of holes) { const q = round(...P([[x, y]])[0], r, r * 0.66, 0.2, 0.12, 7); dab(q, '#c79a5c', 0.55); if (r > 2.4) ink(q, 0.8, { closed: true, a: 0.5, wob: 0.1 }); } };
const holes = (x0, y0, x1, y1, n, sp = 14) => Array.from({ length: n }, () => { const t = rnd(0.03, 0.97); return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + rnd(-sp, sp), rnd(1, 3)]; });
function pick(P, x, y0, y1) { twig(P([[x + 4, y0], [x, (y0 + y1) / 2], [x - 4, y1]]), 4.4, 3.8, '#e8cb98'); const q = P([[x - 4, y1]])[0], k = P([[0, 0], [100, 0]]), s = (k[1][0] - k[0][0]) / 62; body(at('-3 6, -4 -22, -6 -40, 1 -52, 7 -42, 5 -22, 4 6', ...q, s), '#e9962a', { base: '#ffe0a0', line: 1.5 }); }
pic('stacked-club', 640, 800, () => {
  wood(); plate(332, 540, 300, 218); const P = fit(0.66, -46, 0.76, 132);
  // the far half, side on
  wash(P('640 420, 880 420, 930 400, 972 440, 966 490, 900 506, 760 494, 640 476'), '#7f736a', { a: 0.7, bleed: 4, pool: 0 });
  body(P('580 240, 890 262, 906 360, 890 466, 640 446, 580 370'), '#4a5a2a', { line: 0 });
  crumb(P, '620 412, 700 420, 800 434, 898 450, 902 474, 888 482, 780 470, 680 456, 600 440', holes(640, 432, 890, 466, 16, 6));
  body(P('630 392, 720 412, 820 420, 904 416, 906 440, 890 456, 800 446, 700 430, 624 418'), '#eda394', { base: '#fff0ea', line: 1.7 }); body(P('630 382, 720 396, 850 424, 862 434, 800 436, 700 420, 630 404'), '#f0b02e', { base: '#fff0c0', line: 1.5 });
  lettuce(P('624 356, 700 368, 780 376, 916 400'), P('630 390, 700 408, 780 428, 860 440, 916 430'), '#5f8f38', 7);
  crumb(P, '556 288, 640 312, 740 332, 860 346, 916 348, 928 388, 914 424, 860 414, 740 386, 640 362, 566 330', holes(600, 326, 890, 386, 26, 14)); body(P('900 346, 924 350, 930 392, 914 426, 896 420, 904 384'), '#c98a40', { line: 1.6 });
  body(P('560 276, 660 292, 780 312, 900 322, 912 350, 850 352, 740 338, 640 318, 556 294'), '#eab9a4', { base: '#fff3ec', line: 1.6 }); body(P('770 316, 838 330, 906 336, 910 362, 880 366, 820 350, 768 336'), '#b9452f', { base: '#f6cbb4', line: 1.6 });
  body(P('600 268, 700 276, 800 294, 872 306, 866 336, 790 326, 690 306, 604 290'), '#bccb5c', { base: '#eff0bc', line: 1.4 }); body(P('690 276, 740 270, 800 284, 814 306, 770 316, 716 308'), '#dc5a34', { base: '#ffd9b8', line: 1.6 });
  lettuce(P('556 236, 660 236, 780 250, 916 268'), P('520 268, 590 296, 700 300, 790 310, 880 322, 938 322'), '#679a3a', 9);
  crumb(P, '562 196, 640 200, 760 208, 880 222, 926 226, 924 264, 902 274, 780 262, 660 250, 566 238', holes(590, 220, 890, 246, 24, 12)); body(P('562 198, 584 178, 680 178, 800 188, 922 214, 926 230, 860 222, 740 208, 640 202'), '#e0a557', { base: '#fdebc6', line: 2 }); body(P('900 226, 926 222, 926 264, 904 274'), '#b9762f', { line: 1.6 });
  pick(P, 748, 192, 118);
  // the near half: we look at the cut side and one crusted end. Every layer rests on the one below it
  wash(P('210 540, 400 600, 560 640, 650 560, 700 560, 726 590, 690 650, 580 702, 500 692, 360 650, 220 608, 184 580'), '#7f736a', { a: 0.8, bleed: 4, pool: 0 });
  body(P('196 320, 596 440, 640 440, 650 540, 566 650, 400 612, 214 556, 192 460'), '#4a5a2a', { line: 0 });
  body(P('566 630, 604 604, 640 560, 650 600, 590 660, 562 672'), '#c08238', { line: 1.8 });
  crumb(P, '194 528, 300 560, 420 596, 566 634, 566 672, 540 668, 400 630, 290 600, 206 576', holes(220, 556, 550, 648, 30, 10));
  body(P('176 508, 230 520, 330 552, 460 588, 586 616, 604 596, 640 560, 648 500, 656 540, 654 612, 626 622, 598 640, 560 646, 420 606, 290 570, 196 540'), '#ee9f94', { base: '#fff0ea', line: 1.9, shade: [[P('580 640, 650 612, 656 540, 630 600'), '#b8545a', { a: 0.5, bleed: 4 }]] }); ink(P('220 532, 340 568, 470 604, 590 630'), 1.1, { a: 0.5, c: '#8f3f45' });
  body(P('240 528, 340 556, 460 590, 560 606, 590 588, 618 536, 612 570, 594 618, 540 624, 440 604, 330 574, 246 548'), '#f3b22c', { base: '#fff0c0', line: 1.8 });
  body(P('370 560, 430 566, 486 584, 480 604, 420 598, 366 578'), '#f7e7da', { base: '#fffaf4', line: 1.4 });
  lettuce(P('180 496, 320 526, 440 556, 590 570'), P('176 534, 240 556, 330 564, 420 584, 500 606, 552 616, 596 592'), '#5d8f38', 11);
  // middle slice
  body(P('538 536, 580 512, 630 470, 672 420, 678 440, 664 480, 620 540, 560 590, 540 588'), '#cc8d40', { base: '#fbe0ae', line: 2 });
  crumb(P, '164 452, 190 458, 300 484, 420 510, 542 536, 548 586, 530 588, 410 560, 290 532, 176 508, 166 480', holes(190, 484, 530, 560, 40, 16));
  body(P('196 444, 300 460, 420 488, 556 516, 600 500, 640 478, 636 494, 600 520, 556 540, 420 514, 300 490, 190 462'), '#edbcaa', { base: '#fff4ee', line: 1.8 }); ink(P('206 456, 320 480, 440 506, 552 528'), 1.4, { a: 0.65, c: '#a3473e' });
  body(P('560 490, 610 470, 650 450, 668 484, 650 496, 620 486, 590 512, 560 520'), '#c25a34', { base: '#f9d3b0', line: 1.8 }); ink(P('572 502, 616 478, 652 468'), 2.4, { c: '#f3cfa0', a: 0.8 });
  body(P('226 424, 320 440, 440 470, 566 494, 566 522, 520 520, 420 500, 310 472, 222 450'), '#bccb58', { base: '#eff0bc', line: 1.6 }); for (const q of [[280, 450], [340, 462], [410, 482], [470, 496], [520, 508]]) dab(round(...P([q])[0], 6, 3, 0.3, 0.2, 7), '#8ea336', 0.6);
  const on = P('240 416, 270 440, 312 448, 356 436, 372 424, 330 422, 280 412'); body(on, '#f4e6ee', { base: '#fffafc', line: 2.2, lineC: '#7c3f63' }); ink(P('256 420, 290 436, 330 438, 360 426'), 1.2, { c: '#7c3f63', a: 0.7 });
  lettuce(P('166 318, 300 350, 420 394, 610 438, 640 424'), P('150 398, 196 424, 280 416, 380 434, 470 474, 548 508, 606 490, 660 450'), '#659a39', 14);
  // top slice, toasted side up
  body(P('604 424, 628 384, 650 342, 652 364, 640 412, 610 458, 600 464'), '#c07c30', { base: '#fbe0ae', line: 2.2 });
  crumb(P, '170 278, 280 308, 400 350, 520 394, 606 424, 604 464, 580 460, 520 446, 420 410, 320 370, 230 342, 168 330', [...holes(190, 306, 590, 440, 44, 17), [352, 354, 6]]);
  body(P('168 280, 176 270, 230 268, 310 260, 414 264, 530 300, 652 342, 640 372, 606 426, 520 396, 400 352, 280 310'), '#f0cf8d', { base: '#fff3d6', line: 2.6, bloom: 5, shade: [[P('230 278, 320 268, 420 276, 530 310, 610 346, 560 380, 440 336, 320 300'), '#cf8a3a', { a: 0.6, bleed: 9, bloom: 4, dry: 0.5 }]] });
  for (let i = 0; i < 46; i++) { const u = rnd(), v = rnd(0.1, 0.9), a = [190 + u * 420, 276 + u * u * 140 - 6], b = [320 + u * 300, 264 + u * 84]; dab(round(...P([[a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]])[0], rnd(0.8, 2), rnd(0.6, 1.3)), '#8f5a22', 0.5); }
  pick(P, 466, 312, 186);
  for (const [x, y, r] of [[438, 706, 0.3], [630, 700, 1], [748, 672, 0.2], [760, 690, 0.8], [784, 648, 0.4], [724, 720, 0.1], [832, 568, 0.6]]) dab(at('-6 0, -1 -4, 6 -1, 2 4', ...P([[x, y]])[0], 1, r), '#47662c', 0.95);
}, { seed: 95 });
