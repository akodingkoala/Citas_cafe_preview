// The drinks and food, looked at in photos of the real ones and drawn again by eye.
const PICS = {};
const pic = (name, w, h, draw, o = {}) => { PICS[name] = { w, h, k: 1.375, seed: 7, paper: PAPER, draw, ...o }; };

function logo(x, y, r, c = '#6b4630') {
  const L = (p, w = 0.022) => ink(at(p, x, y, r / 100), Math.max(0.9, r * w), { c, wob: 0.3, gap: 0, over: 0, a: 0.9 });
  ink(round(x, y - r * 0.24, r * 0.4, r * 0.4, 0, 0.02), Math.max(0.8, r * 0.018), { c, wob: 0.3, closed: true, gap: 0, over: 0 });
  L('0 -52, 9 -47, 8 -37, 0 -33, -8 -38, -8 -47, 0 -52'); L('2 -51, -2 -43, 1 -34');
  L('0 -8, -4 -20, -14 -27, -26 -28, -23 -17, -13 -9, 0 -8'); L('0 -8, 5 -21, 15 -28, 26 -28, 23 -16, 12 -9, 0 -8'); L('0 -9, 1 2, 0 12'); L('1 4, 9 -2, 13 2, 6 7, 1 7'); L('0 8, -8 4, -12 8, -5 12, 0 11');
  g.save(); g.fillStyle = c; g.globalAlpha = 0.92; g.font = `${r * 0.33}px Gilda`; g.textAlign = 'center'; g.translate(x, y + r * 0.45); g.rotate(rnd(-0.02, 0.02)); g.fillText('Citas Cafe', 0, 0); g.restore();
  ink([[x - r * 0.42, y + r * 0.6], [x, y + r * 0.61], [x + r * 0.42, y + r * 0.59]], 1, { c, a: 0.4, gap: 2, wob: 0.4 });
}
/** Their takeaway cup: rolled rim, two ridges at the shoulder, a step at the foot. */
function cup(x, y, R, h, { fill, deep, top, line = 0, tilt = 0, sticker = true, after }) {
  const b = R * 0.71, side = s => [[R, 0], [R * 0.985, 12], [R * 0.93, 22], [R * 0.945, 40], [R * 0.93, 54], [R * 0.885, 62], [R * 0.9, 78], [R * 0.875, 96], [R * 0.83, h * 0.45], [R * 0.775, h * 0.72], [b * 1.02, h - 46], [b * 1.03, h - 24], [b * 0.95, h - 4]].map(([a, c]) => [s * a + gauss(1), c + gauss(1)]);
  const l = side(-1), r = side(1), T = p => at(p, x, y, 1, tilt), foot = [[-b * 0.5, h + 9], [0, h + 12], [b * 0.5, h + 8]];
  const body = [...l, ...foot, ...r.slice().reverse(), [R * 0.5, 9 + line], [0, 13 + line], [-R * 0.5, 9 + line]];
  // shadow on the table first
  wash(T(`${-b * 0.8} ${h - 4}, ${b} ${h - 8}, ${b + 90} ${h - 2}, ${b + 128} ${h + 12}, ${b + 60} ${h + 26}, ${-b * 0.4} ${h + 22}`), '#a88d74', { a: 0.5, bleed: 6, pool: 0.1 });
  lift(T(body));
  wash(T(body), fill, { a: 0.95, bleed: 2.2, layers: 12, bloom: 4, dry: 0.16 });
  wash(T([[R * 0.3, 20], [R * 0.86, 14], ...r.slice(4), [b * 0.3, h + 8], [b * 0.55, h * 0.7], [R * 0.5, h * 0.4]]), deep, { a: 0.55, bleed: 7, pool: 0.15 });
  if (after) { g.save(); poly(g, curve(T(body), true, 9)); g.clip(); after(T, R, h, b); g.restore(); }
  if (sticker) {
    const s = R * 0.55, sx = rnd(-8, 5), sy = h * 0.53, [px, py] = T([[sx, sy]])[0], c = round(px, py, s, s * 1.02, 0, 0.018, 14);
    lift(c, '#fffcf6', 0.6); wash([[px + s * 0.2, py - s * 0.95], [px + s * 0.95, py - s * 0.2], [px + s * 0.75, py + s * 0.7], [px + s * 0.1, py + s], [px + s * 0.6, py + s * 0.2]], '#d8c6b0', { a: 0.45, bleed: 3, pool: 0 });
    ink(c, 1.3, { closed: true, a: 0.5 }); logo(px, py, s * 0.94);
  }
  sketch(T(l), 2.5, { gap: 0.25 }); sketch(T(r), 2.9, { gap: 0.15 }); ink(T([l[12], ...foot, r[12]]), 2.4);
  ink(T(arc(0, h - 30, b * 1.02, 12, 2.9, 0.4)), 1.2, { a: 0.45, gap: 1 });
  for (const [yy, k] of [[24, 0.93], [60, 0.89], [95, 0.87]]) ink(T(arc(0, yy, R * k, 11, 2.95, rnd(0.2, 1.1))), 1.3, { a: 0.5, gap: 0.9 });
  white(T([[-R * 0.74, 104], [-R * 0.7, h * 0.42], [-R * 0.62, h * 0.72]]), 7, 0.55); white(T([[-R * 0.6, 112], [-R * 0.585, h * 0.3]]), 3, 0.5); white(T([[R * 0.72, h * 0.6], [R * 0.67, h * 0.8]]), 3, 0.5);
  if (top) top(T, R, h);
}
const rim = (T, R) => { ink(T(arc(0, 0, R * 1.02, 12, 0.05, 3.1)), 2.6, { gap: 0.2 }); ink(T(arc(0, 0, R * 1.02, 11, 3.2, 6.2)), 1.6, { a: 0.65, gap: 0.5 }); ink(T(arc(0, 6, R * 1.0, 12, 0.15, 3)), 1, { a: 0.5, gap: 1 }); white(T(arc(0, 1, R * 0.97, 11, 2.1, 2.8)), 2.4); };
/** Where cubes press on the wall you see small dark gaps, not cubes. */
const iceGaps = (T, R, y0, y1, c, n = 24) => { for (let i = 0; i < n; i++) { const y = rnd(y0, y1), x = rnd(-0.8, 0.8) * R, k = rnd(6, 15); wash(T(at(`${-k} ${-k * 0.2}, ${-k * 0.1} ${-k * 0.55}, ${k} ${-k * 0.1}, ${k * 0.2} ${k * 0.4}`, x, y, 1, rnd(-0.9, 0.9))), c, { a: rnd(0.4, 0.85), bleed: 1.4, layers: 5, bloom: 0 }); } };

function table(y, c = '#dcb988') {
  wash([[-30, y + 20], [150, y + 4], [330, y - 4], [520, y + 2], [670, y + 14], [660, 820], [-20, 820]], c, { a: 0.62, bleed: 9, dry: 0.4, bloom: 5 });
  for (let i = 0; i < 13; i++) { const yy = y + 22 + i * rnd(9, 13) + rnd(-3, 3), x = rnd(-20, 380); stroke([[x, yy], [x + rnd(70, 150), yy + rnd(-5, 5)], [x + rnd(170, 330), yy + rnd(-7, 7)]], '#b98a55', rnd(2, 5), { a: 0.32, dry: 0.9 }); }
  ink([[rnd(6, 40), y + 14], [190, y + 1], [400, y - 4], [rnd(570, 620), y + 8]], 1.6, { a: 0.5, gap: 0.8 });
}
/** Loose patch of their sage wall with the uneven wood slats. */
function wall(x0, x1, y1, slats = [], c = '#9fb7a2') {
  wash([[x0 + 14, 60], [(x0 + x1) / 2, 34], [x1 - 6, 52], [x1 + 8, y1 * 0.5], [x1 - 10, y1], [(x0 + x1) / 2, y1 + 10], [x0 - 6, y1 - 8], [x0 + 6, y1 * 0.45]], c, { a: 0.72, bleed: 11, bloom: 6, dry: 0.36 });
  for (let i = 0; i < 7; i++) { const y = rnd(70, y1 - 20); stroke([[rnd(x0, x0 + 40), y], [(x0 + x1) / 2, y + rnd(-14, 14)], [x1 - rnd(0, 50), y + rnd(-10, 10)]], '#7f9c86', rnd(14, 30), { a: 0.13, dry: 1 }); }
  for (const [x, len, w = 11] of slats) { const e = rnd(-3, 3); stroke([[x, 44 + rnd(0, 14)], [x + e, len * 0.5], [x + e * 0.4, len]], '#a77c4c', w, { a: 0.72, dry: 0.12 }); ink([[x + w * 0.55, 48], [x + w * 0.55 + e, len * 0.5], [x + w * 0.5 + e * 0.4, len]], 1.5, { a: 0.65 }); ink([[x - w * 0.5, len], [x + w * 0.6, len + 1]], 1.4, { over: 0, a: 0.7 }); }
}
const crumbs = (x, y, r, c, n) => spatter(x, y, r, c, n, 3.6);
function cream(T, R, kind) {
  const s = `${-R * 0.99} 2, ${-R * 0.93} -22, ${-R * 0.66} -35, ${-R * 0.5} -56, ${-R * 0.18} -62, ${-R * 0.06} -84, ${R * 0.13} -101, ${R * 0.21} -84, ${R * 0.42} -60, ${R * 0.68} -48, ${R * 0.8} -24, ${R * 0.97} -8, ${R * 0.6} 12, 0 17, ${-R * 0.6} 13`;
  lift(T(s), '#fffdf7');
  for (const p of [`${-R * 0.8} -14, ${-R * 0.3} -24, ${R * 0.1} -14, ${R * 0.5} -24, ${R * 0.86} -10`, `${-R * 0.4} -44, 0 -36, ${R * 0.4} -44`, `${R * 0.08} -88, ${R * 0.16} -68, ${R * 0.4} -54`]) stroke(T(p), '#cdb8a0', 13, { a: 0.36, dry: 0.7 });
  wash(T(`${R * 0.2} -80, ${R * 0.68} -46, ${R * 0.96} -8, ${R * 0.5} 8, ${R * 0.55} -28`), '#c2ab95', { a: 0.4, bleed: 6, pool: 0 });
  sketch(T(s.split(',').slice(0, 12).join(',')), 2.2, { gap: 0.4 });
  for (const p of [`${-R * 0.62} -34, ${-R * 0.3} -26, ${R * 0.02} -34, ${R * 0.18} -48`, `${-R * 0.12} -62, ${R * 0.1} -56, ${R * 0.34} -58`, `${R * 0.2} -22, ${R * 0.46} -14, ${R * 0.7} -26`]) ink(T(p), 1.4, { a: 0.55, gap: 0.5 });
  if (kind === 'cocoa') for (const [a, b, r, n] of [[-0.55, -30, 30, 34], [0.1, -88, 17, 34], [0.35, -52, 34, 46], [-0.1, -46, 40, 40], [0.7, -22, 20, 20]]) { const [q] = T([[R * a, b]]); spatter(q[0], q[1], r, '#5a2d18', n, 3.4); }
  if (kind === 'crumble') for (let i = 0; i < 34; i++) { const a = rnd(-0.74, 0.74), k = rnd(5, 12), q = T([[R * a, -34 - 46 * (1 - Math.abs(a)) * rnd(0.2, 1.1)]])[0], p = round(q[0], q[1], k, k * 0.75, rnd(0, 3), 0.16, 6); lift(p, '#f3dcb6', 0.4); wash(p, i % 3 ? '#c47c37' : '#a35c24', { a: 0.9, bleed: 1.2, layers: 6, bloom: 1 }); ink(p, 1.1, { closed: true, a: 0.6 }); }
}
function blossoms(x, y, k = 1) {
  const P = s => at(s, x, y, k);
  const jar = '-52 0, -40 14, -44 40, -78 86, -92 150, -84 206, -52 226, 4 230, 56 222, 84 196, 88 142, 70 84, 42 42, 40 14, 50 0, 4 -7';
  wash(P('-60 214, 90 208, 170 220, 150 240, -20 244'), '#a88d74', { a: 0.45, bleed: 6, pool: 0.1 });
  for (const s of ['4 0, 12 -50, 40 -94, 58 -116, 104 -140', '58 -116, 74 -150, 66 -176', '-6 0, -14 -60, -42 -110, -40 -150', '12 -50, -4 -88, 6 -124']) ink(P(s), 4 * k, { c: '#6b4a35', taper: 0.7 });
  lift(P(jar), '#fdfaf4'); wash(P('20 -4, 44 6, 42 42, 72 86, 88 146, 82 200, 40 226, 10 226, 48 150, 26 60'), '#b9b1a8', { a: 0.55, bleed: 8, pool: 0.1 }); wash(P('-88 170, -40 200, 30 204, 60 220, -10 230, -66 222'), '#c8ae90', { a: 0.4, bleed: 6, pool: 0 });
  sketch(P(jar), 2.2, { closed: true, gap: 0.4 }); ink(P(arcS(2, 3, 42, 8)), 1.4, { a: 0.5 });
  for (const [a, b, r, m] of [[-42, -52, 38, 22], [104, -142, 13, 5], [66, -180, 11, 5], [40, -96, 17, 5], [-40, -154, 15, 5], [8, -128, 14, 5], [-8, -30, 24, 15]]) {
    for (let i = 0; i < m; i++) { const t = (i / m) * 6.28 + rnd(-0.15, 0.15), q = r * rnd(0.8, 1.1), u = at(`0 0, ${q * 0.4} ${-q * 0.24}, ${q} ${-q * 0.1}, ${q * 0.92} ${q * 0.15}, ${q * 0.4} ${q * 0.2}`, x + a * k, y + b * k, k, t); lift(u, '#fffdf9', 0.5); wash(u, '#d9cfbf', { a: 0.42, bleed: 1.3, layers: 5, bloom: 1 }); ink(u, 1, { closed: true, a: 0.5, gap: 0.6 }); }
    wash(round(x + a * k, y + b * k, r * 0.2 * k), '#cf9f3e', { a: 0.9, bleed: 1.2, layers: 6, bloom: 0 });
  }
}
const arcS = (x, y, a, b) => arc(x, y, a, b, 0, 6);

pic('berry-hibiscus', 640, 800, () => {
  wall(170, 610, 520, [[540, 330], [570, 470, 13], [500, 210, 9]]); table(585);
  blossoms(118, 402, 1.05);
  cup(350, 236, 128, 440, { fill: '#a32c46', deep: '#3f0d1c', after: (T, R, h) => {
    wash(T(`${-R * 0.72} ${h * 0.4}, 0 ${h * 0.34}, ${R * 0.78} ${h * 0.42}, ${R * 0.68} ${h}, 0 ${h + 8}, ${-R * 0.66} ${h - 4}`), '#5b1428', { a: 0.8, bleed: 16, pool: 0 });
    iceGaps(T, R, 20, 130, '#5a1226', 16); for (let i = 0; i < 9; i++) { const q = T([[rnd(-0.7, 0.7) * R, rnd(36, 170)]])[0]; wash(round(q[0], q[1], rnd(9, 15), rnd(8, 13), 0, 0.12, 8), '#e08a94', { a: 0.5, bleed: 2, layers: 6, mode: 'screen' }); }
  }, top: (T, R) => {
    for (const [a, b, k, r] of [[-86, -8, 1, 0.2], [-44, -18, 1.15, -0.3], [4, -24, 1.3, 0.25], [54, -19, 1.1, -0.15], [92, -7, 0.9, 0.4]]) { const s = at('-24 12, -19 -12, 4 -20, 24 -8, 22 13, 0 18', ...T([[a, b]])[0], k, r); lift(s, '#f7e3df'); wash(s, '#b5405a', { a: 0.6, bleed: 3 }); ink(s, 1.6, { closed: true, a: 0.7 }); ink(at('-19 -12, 0 -3, 24 -8', ...T([[a, b]])[0], k, r), 1.1, { a: 0.5 }); white(at('-14 -6, -2 -11', ...T([[a, b]])[0], k, r), 3, 0.8); }
    rim(T, R);
  } });
}, { seed: 21 });

pic('mexican-mocha', 640, 800, () => {
  wash('90 90, 330 50, 560 100, 590 340, 560 540, 300 560, 70 520, 50 300', '#d9c09b', { a: 0.55, bleed: 14, bloom: 7, dry: 0.4 }); table(570);
  cup(330, 268, 124, 400, { fill: '#b58763', deep: '#7b4c30', tilt: -0.015, after: (T, R, h) => { iceGaps(T, R, 22, 150, '#6a3c25', 30); iceGaps(T, R, 150, 200, '#8a5a3b', 7); stroke(T([[-R * 0.5, 40], [-R * 0.2, 90], [-R * 0.4, 190]]), '#e6cba8', 13, { a: 0.4, mode: 'source-over', dry: 0.9 }); }, top: (T, R) => { rim(T, R); cream(T, R, 'cocoa'); ink(T(arc(0, 0, R * 1.03, 12, 0.1, 3.05)), 2.4, { gap: 0.3 }); } });
  for (const [x, y, r] of [[122, 690, -0.3], [176, 722, 0.25], [520, 716, 0.5]]) { const s = at('-34 -18, 24 -24, 36 12, -22 22', x, y, 1, r); lift(s, '#ead3b8'); wash(s, '#6b3820', { a: 0.92, bleed: 2 }); wash(at('-22 22, 36 12, 37 23, -20 34', x, y, 1, r), '#3d1c0f', { a: 0.9, bleed: 1.5 }); sketch(s, 1.8, { closed: true }); ink(at('-20 -9, 16 -13, 23 7, -13 13', x, y, 1, r), 1.2, { closed: true, a: 0.6 }); }
}, { seed: 33 });

pic('strawberry-matcha', 640, 800, () => {
  wall(300, 612, 500, [[380, 190], [420, 330, 12], [470, 250], [520, 440, 13], [566, 380]]); wash('60 120, 290 80, 310 480, 70 520, 40 300', '#e9dccb', { a: 0.5, bleed: 12 }); table(560);
  cup(318, 250, 130, 404, { fill: '#e3bdb0', deep: '#b98a80', after: (T, R, h) => {
    wash(T(`${-R * 0.86} 118, ${-R * 0.5} 150, ${-R * 0.2} 118, ${R * 0.1} 168, ${R * 0.4} 126, ${R * 0.86} 156, ${R * 0.8} ${h * 0.5}, ${R * 0.7} ${h - 10}, 0 ${h + 8}, ${-R * 0.7} ${h - 8}, ${-R * 0.79} ${h * 0.5}`), '#8aa353', { a: 0.95, bleed: 7, layers: 18 });
    wash(T(`${-R * 0.6} ${h * 0.7}, ${R * 0.7} ${h * 0.62}, ${R * 0.7} ${h - 6}, 0 ${h + 6}, ${-R * 0.68} ${h - 8}`), '#5d7a35', { a: 0.6, bleed: 14, pool: 0 });
    for (const s of [`${-R * 0.62} 110, ${-R * 0.66} 170, ${-R * 0.58} 240`, `${R * 0.02} 116, ${-R * 0.03} 190, ${R * 0.04} 226`, `${R * 0.6} 120, ${R * 0.62} 200`]) stroke(T(s), '#efd3c6', 15, { a: 0.5, mode: 'source-over', dry: 1 });
    iceGaps(T, R, 24, 62, '#a5566a', 11); iceGaps(T, R, 70, 130, '#9a7a62', 8);
  }, top: (T, R) => { const s = round(...T([[0, 0]])[0], R * 0.98, 12, 0, 0.02); lift(s, '#f8e4db'); wash(s, '#e8b9b0', { a: 0.6, bleed: 2 }); rim(T, R); } });
  for (const [x, y, k, r] of [[120, 668, 1, -0.5], [176, 712, 0.86, 0.7], [540, 706, 0.95, 0.2]]) berry(x, y, k, r);
}, { seed: 45 });
function berry(x, y, k, r) {
  const P = s => at(s, x, y, k, r), b = '-4 44, -26 24, -38 -4, -30 -24, -6 -29, 18 -28, 35 -14, 30 12, 14 34';
  wash(P('-20 34, 30 28, 70 40, 40 54, -10 52'), '#a88d74', { a: 0.4, bleed: 4, pool: 0 }); lift(P(b)); wash(P(b), '#d1473f', { a: 0.95, bleed: 2 }); wash(P('10 -26, 34 -12, 28 14, 4 40, 14 6'), '#8f1f2a', { a: 0.6, bleed: 5, pool: 0 }); white(P('-24 -10, -20 6'), 5, 0.6);
  for (let i = 0; i < 13; i++) { const q = P([[rnd(-24, 22), rnd(-18, 26)]])[0]; ink([[q[0], q[1]], [q[0] + 1, q[1] + 4]], 1.8, { c: '#f7dfae', over: 0, wob: 0 }); }
  sketch(P(b), 1.8, { closed: true }); for (const [a, l] of [[-2.7, 24], [-2.1, 27], [-1.5, 24], [-0.8, 28], [-0.3, 22]]) { const u = at(`0 0, ${l * 0.5} -6, ${l} -2, ${l * 0.5} 5`, ...P([[0, -28]])[0], k, a + r); wash(u, '#6f8f45', { a: 0.95, bleed: 1.4, layers: 8 }); ink(u, 1.1, { closed: true, a: 0.7 }); }
}

pic('horchata', 640, 800, () => {
  wall(60, 580, 500, [[96, 420, 13], [130, 260], [168, 350], [520, 210], [552, 380, 13]]);
  // the round brass mirror, off centre and cut by the cup
  const m = round(330, 196, 142, 146, 0.1, 0.012, 16); lift(m, '#f7efe2'); wash(m, '#e7dcc8', { a: 0.5, bleed: 3 }); ink(m, 9, { c: '#bd8c36', closed: true, wob: 1.2, gap: 0, a: 0.9 }); ink(m, 1.4, { closed: true, a: 0.6 }); logo(352, 176, 84, '#a5683a'); table(590);
  cup(322, 330, 120, 368, { fill: '#cba67c', deep: '#94683f', sticker: false, after: (T, R, h) => {
    iceGaps(T, R, 60, 190, '#6d4427', 20); const f = `${-R * 0.95} 14, ${-R * 0.4} 20, ${R * 0.4} 20, ${R * 0.95} 14, ${R * 0.9} 62, ${R * 0.5} 74, ${R * 0.1} 64, ${-R * 0.3} 80, ${-R * 0.89} 62`; lift(T(f), '#fdf7ea', 3); wash(T(f), '#e2cfb2', { a: 0.5, bleed: 5 });
  }, top: (T, R) => { const s = round(...T([[0, 0]])[0], R * 0.98, 14, 0, 0.02); lift(s, '#fffaf0'); wash(s, '#e6d5bb', { a: 0.5, bleed: 2 }); const [q] = T([[0, 0]]); spatter(q[0] - 8, q[1], 58, '#8a4c22', 60, 2.6); rim(T, R); } });
  for (const [x, y, r] of [[128, 704, 0.12], [150, 724, -0.1]]) { const s = at('-74 -9, 0 -12, 74 -8, 76 9, 0 12, -72 9', x, y, 1, r); lift(s); wash(s, '#a9622f', { a: 0.9, bleed: 2 }); stroke(at('-70 5, 0 7, 70 5', x, y, 1, r), '#5e2c14', 5, { a: 0.6 }); sketch(s, 1.7, { closed: true }); ink(at('-72 -2, 10 -4, 70 -1', x, y, 1, r), 1, { a: 0.6 }); }
}, { seed: 52 });

pic('caramel-crumble', 640, 800, () => {
  wash('110 120, 360 60, 560 130, 600 380, 540 590, 280 610, 80 560, 60 330', '#a9bfa9', { a: 0.55, bleed: 15, bloom: 7, dry: 0.42 }); table(600);
  stroke([[362, 330], [408, 170], [432, 74]], '#2f2723', 17, { a: 0.95, dry: 0.02, mode: 'source-over' }); ink([[352, 330], [399, 168], [423, 72]], 1.4); white([[370, 280], [412, 130]], 2.4, 0.5);
  cup(316, 272, 126, 412, { fill: '#d9a86c', deep: '#a8703a', tilt: 0.012, after: (T, R) => { iceGaps(T, R, 30, 190, '#9c6030', 24); for (const s of [`${-R * 0.8} 30, ${-R * 0.72} 120, ${-R * 0.76} 170`, `${-R * 0.1} 20, ${-R * 0.2} 80, ${-R * 0.1} 140`, `${R * 0.5} 24, ${R * 0.42} 110`]) stroke(T(s), '#fbf0dc', 17, { a: 0.6, mode: 'source-over', dry: 1 }); }, top: (T, R) => { rim(T, R); cream(T, R, 'crumble'); ink(T(arc(0, 0, R * 1.03, 12, 0.1, 3.05)), 2.4, { gap: 0.3 }); } });
}, { seed: 61 });

pic('latte', 640, 800, () => {
  wash('-20 -20, 660 -20, 660 820, -20 820', '#a58a70', { a: 0.55, bleed: 6, bloom: 8, dry: 0.4 });
  for (let i = 0; i < 34; i++) { const y = rnd(-120, 860), x = rnd(-60, 420); stroke([[x, y], [x + 130, y + rnd(26, 44)], [x + rnd(220, 340), y + rnd(66, 96)]], '#765a43', rnd(3, 13), { a: 0.26, dry: 1 }); }
  wash(round(352, 446, 262, 268), '#5d4534', { a: 0.55, bleed: 16, pool: 0 });
  const h = '96 340, 60 318, 24 322, 10 356, 22 388, 62 404, 104 396'; lift(h, '#fdfaf4'); wash('30 372, 60 386, 104 380, 104 398, 60 406, 24 390', '#9fb0b8', { a: 0.6, bleed: 4 }); sketch(h, 2.4);
  const o = round(330, 420, 256, 260, 0, 0.012, 18), i = round(332, 424, 226, 230, 0, 0.014, 18);
  lift(o, '#fdfaf4'); wash('560 330, 588 420, 566 540, 480 640, 360 682, 440 640, 530 560, 560 440', '#a9b6bb', { a: 0.6, bleed: 7 }); lift(i, '#f0d9b4'); wash(i, '#b97634', { a: 0.95, bleed: 3, layers: 20, bloom: 7 }); wash('120 330, 160 240, 260 200, 380 196, 280 230, 180 310, 140 420, 150 520, 116 440', '#7d4417', { a: 0.6, bleed: 9, pool: 0 }); wash('190 590, 300 640, 430 620, 520 540, 470 630, 340 662, 230 636', '#7d4417', { a: 0.55, bleed: 9, pool: 0 });
  // the pour: pairs of petals dragged up through the middle, none of them matching
  const milk = '#fdf3e0', petals = ['312 588, 262 552, 196 520, 152 486, 160 462, 214 468, 270 492, 304 540', '318 560, 372 536, 440 522, 494 500, 480 478, 420 474, 356 498, 322 530', '306 520, 256 476, 190 440, 150 408, 164 382, 220 390, 278 420, 308 470', '318 500, 356 450, 430 430, 510 414, 516 388, 458 380, 376 398, 324 450', '308 452, 262 404, 200 374, 160 346, 172 324, 230 330, 284 360, 312 404', '320 430, 362 380, 432 356, 500 342, 500 316, 440 314, 366 334, 324 384', '312 392, 276 344, 224 314, 196 286, 226 276, 278 296, 312 340', '320 372, 346 326, 404 300, 456 288, 442 268, 384 272, 338 300', '316 330, 304 284, 324 246, 356 226, 372 238, 350 268, 326 300'];
  for (const p of petals) { const q = pts(p); wash(q, '#e2b579', { a: 1, bleed: 3, mode: 'source-over', layers: 8 }); lift(q.map(([x, y]) => [x + (322 - x) * 0.09, y + (440 - y) * 0.03]), milk, 0.5); const mid = q.slice(1, 4), back = q.slice(4, 7); for (const t of [0.25, 0.5, 0.72]) { const l = mid.map((a, j) => { const b = back[Math.min(back.length - 1, back.length - 1 - j)] ?? back[0]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }); stroke([q[0], ...l], '#c98f4c', rnd(3, 7), { a: 0.55, dry: 0.7 }); } ink(q, 1.2, { a: 0.35, c: '#7a431b', closed: true, gap: 1.4 }); }
  stroke('296 640, 312 560, 314 440, 318 320, 326 240', '#9a5a24', 7, { a: 0.8, dry: 0.3 }); spatter(330, 430, 210, '#5f3010', 90, 2);
  sketch(o, 2.8, { closed: true, gap: 0.3 }); ink(i, 1.8, { closed: true, a: 0.7, gap: 0.5 }); white(arc(330, 424, 240, 244, 3.5, 4.3), 7, 0.9);
}, { seed: 70 });

function sprout(x, y, k = 1) { // microgreen: a pale curly stem and two round leaves
  const a = rnd(-0.6, 0.6), l = rnd(34, 74) * k, b = rnd(-26, 26), e = at([[0, 0], [b, -l * 0.5], [b * 0.2, -l]], x, y, 1, a + rnd(-1.2, 1.2)), q = curve(e), t = q[q.length - 1]; ink(e, 3 * k, { c: '#e6eac0', a: 1, wob: 0.4, gap: 0 }); ink(e.map(([u, v]) => [u + 1.6, v + 1]), 1, { a: 0.4, c: '#5d7434' });
  for (const s of [-1, 1]) { const r = rnd(10, 16) * k, z = at(`0 0, ${r * 0.3} ${-r * 0.7}, ${r} ${-r * 0.9}, ${r * 1.5} ${-r * 0.2}, ${r} ${r * 0.5}, ${r * 0.3} ${r * 0.4}`, ...t, 1, s > 0 ? rnd(-0.7, 0.3) : rnd(2.6, 3.7)); lift(z, '#dfe8bd', 0.5); wash(z, rnd() < 0.3 ? '#5f8a45' : '#7fa556', { a: 0.9, bleed: 1.5, layers: 7, bloom: 1 }); ink(z, 1.1, { closed: true, a: 0.65 }); }
}
function tomato(x, y, a, b, r) { const o = round(x, y, a, b, r, 0.04, 10); wash(round(x + 5, y + 9, a, b, r), '#4f5f22', { a: 0.5, bleed: 5, pool: 0 }); lift(o, '#f8d5bd'); wash(o, '#cf3f2b', { a: 0.95, bleed: 2 }); wash(round(x + 3, y + 1, a * 0.66, b * 0.52, r), '#e98a4c', { a: 0.6, bleed: 4, mode: 'source-over' }); ink(at(`${-a * 0.6} 0, 0 ${-b * 0.12}, ${a * 0.62} ${b * 0.05}`, x, y, 1, r), 2, { c: '#f6c592', a: 0.9 }); for (let i = 0; i < 7; i++) { const q = at([[rnd(-0.6, 0.6) * a, rnd(-0.45, 0.45) * b]], x, y, 1, r)[0]; ink([q, [q[0] + 4, q[1] + 2]], 2.4, { c: '#f9dfa6', wob: 0, over: 0 }); } sketch(o, 1.7, { closed: true }); white(at(`${-a * 0.7} ${-b * 0.35}, ${-a * 0.2} ${-b * 0.72}`, x, y, 1, r), 3.4, 0.8); }
function feta(x, y, r, n) { for (let i = 0; i < n; i++) { const t = rnd(0, 6.28), d = r * Math.sqrt(rnd()), k = rnd(3, 10), p = round(x + Math.cos(t) * d, y + Math.sin(t) * d * 0.7, k, k * 0.8, 0, 0.2, 5); lift(p, '#fffdf6', 0.4); if (k > 5) { ink(p, 1, { closed: true, a: 0.5 }); wash(at(`0 0, ${k} 0, ${k * 0.6} ${k * 0.7}, 0 ${k * 0.7}`, x + Math.cos(t) * d, y + Math.sin(t) * d * 0.7), '#cfc3a6', { a: 0.6, bleed: 1, layers: 4, bloom: 0 }); } } }
function plate(x, y, a, b) { wash(round(x + 12, y + 24, a * 1.02, b * 1.03), '#8f7355', { a: 0.5, bleed: 12, pool: 0 }); const o = round(x, y, a, b, 0, 0.008, 18); lift(o, '#fefcf8'); wash([[x + a * 0.2, y + b * 0.86], [x + a * 0.8, y + b * 0.5], [x + a * 0.97, y], [x + a * 0.9, y + b * 0.42], [x + a * 0.5, y + b * 0.88], [x, y + b * 0.97]], '#b9b4b0', { a: 0.6, bleed: 6 }); wash(round(x - 10, y + b * 0.1, a * 0.72, b * 0.7), '#ddd6cd', { a: 0.4, bleed: 9, pool: 0.2 }); sketch(o, 2.4, { closed: true, gap: 0.4 }); ink(arc(x, y + 3, a * 0.95, b * 0.94, 0.3, 2.9), 1.2, { a: 0.4, gap: 1 }); }

pic('garden-bloom', 640, 800, () => {
  wash('-20 60, 300 20, 660 50, 660 760, 320 800, -20 750', '#dcbd8e', { a: 0.6, bleed: 12, bloom: 8, dry: 0.42 }); for (let i = 0; i < 22; i++) { const y = rnd(60, 760), x = rnd(-20, 360); stroke([[x, y], [x + 130, y + rnd(-9, 9)], [x + rnd(200, 300), y + rnd(-14, 14)]], '#b1834c', rnd(2, 8), { a: 0.26, dry: 1 }); }
  plate(322, 420, 292, 268);
  const slice = (P, crust, top) => { wash(P(crust).map(([x, y]) => [x + 10, y + 14]), '#a79a8c', { a: 0.55, bleed: 8, pool: 0 }); lift(P(crust), '#fbeed2'); wash(P(crust), '#dba960', { a: 0.85, bleed: 3 }); sketch(P(crust), 2.2, { closed: true }); lift(P(top), '#e3e2a0'); wash(P(top), '#a5b648', { a: 0.95, bleed: 5, layers: 18 }); };
  const ridges = (rows, x0, x1, y0, dy, sl) => { for (let i = 0; i < rows; i++) { const y = y0 + i * dy + rnd(-3, 3), a = x0 + rnd(-8, 14), b = x1 + rnd(-16, 10); stroke([[a, y], [(a + b) / 2, y + sl * 0.5 + rnd(-6, 6)], [b, y + sl + rnd(-4, 4)]], i % 2 ? '#6f8528' : '#dfe08a', rnd(4, 8), { a: i % 2 ? 0.48 : 0.5, dry: 0.5, mode: i % 2 ? 'multiply' : 'source-over' }); } };
  const id = s => pts(s);
  slice(id, '84 372, 78 300, 96 262, 150 236, 236 210, 330 204, 396 226, 420 262, 408 330, 300 372, 150 404, 92 404', '80 364, 76 302, 98 258, 160 232, 240 206, 330 200, 398 224, 418 258, 402 322, 290 358, 150 384'); ridges(9, 96, 396, 246, 15, -10);
  tomato(196, 262, 44, 25, -0.15); tomato(330, 236, 44, 23, -0.1); tomato(130, 342, 40, 29, -0.35); tomato(268, 306, 40, 27, -0.3); feta(222, 312, 60, 26); for (const [x, y] of [[110, 300], [180, 300], [236, 260], [300, 260], [370, 268], [384, 246], [212, 352]]) sprout(x, y, 0.9);
  slice(id, '150 570, 144 450, 166 404, 260 366, 370 336, 470 340, 540 376, 566 428, 562 520, 570 598, 548 616, 420 612, 280 620, 168 608', '142 548, 140 452, 160 398, 262 360, 372 330, 474 334, 546 372, 572 432, 562 500, 574 560, 552 586, 420 572, 280 580, 156 584'); ridges(15, 158, 562, 392, 13, -6);
  tomato(222, 440, 46, 31, -0.3); tomato(376, 402, 50, 34, -0.12); tomato(206, 540, 52, 32, -0.08); tomato(506, 448, 42, 29, -0.15); tomato(424, 548, 52, 27, 0.05); tomato(332, 488, 46, 25, 0.1);
  feta(318, 466, 74, 44); feta(434, 512, 62, 34); feta(214, 500, 50, 12); feta(382, 566, 60, 14); for (const [x, y] of [[176, 470], [268, 474], [300, 524], [344, 446], [390, 480], [424, 440], [470, 470], [516, 500], [446, 398], [270, 556], [170, 590], [500, 566], [350, 548]]) sprout(x, y, 1); spatter(500, 700, 40, '#5c6b2c', 7, 2.4);
}, { seed: 83 });

pic('stacked-club', 640, 800, () => {
  wash('40 70, 300 40, 600 80, 610 270, 330 250, 50 290', '#a5bbb0', { a: 0.6, bleed: 12 }); for (const [x, y] of [[486, 190], [532, 220], [574, 236]]) stroke([[x, 74], [x + 2, y]], '#a77c4c', 11, { a: 0.65, dry: 0.2 });
  wash('-20 300, 160 262, 340 250, 520 266, 660 310, 660 790, 330 812, -20 780', '#dcbd90', { a: 0.72, bleed: 9, bloom: 8, dry: 0.4 }); for (let i = 0; i < 22; i++) { const y = rnd(300, 780), x = rnd(-20, 340); stroke([[x, y], [x + 140, y + rnd(-10, 14)], [x + rnd(210, 320), y + rnd(-6, 26)]], '#b1834c', rnd(2, 8), { a: 0.27, dry: 1 }); } ink('6 298, 160 262, 340 250, 520 266, 634 302', 1.6, { a: 0.5, gap: 0.8 });
  plate(338, 556, 276, 176);
  const layer = (P, s, c, d, w = 1.8) => { lift(P(s), '#fbf0da'); wash(P(s), c, { a: 0.9, bleed: 2.6 }); if (d) wash(P(s).map(([x, y], i, z) => [x, y + (i > z.length / 2 ? -1 : 6)]), d, { a: 0.3, bleed: 6, pool: 0 }); sketch(P(s), w, { closed: true, gap: 0.3 }); };
  const leaf = (P, s, c = '#6c9440') => { lift(P(s), '#dfe8ac', 3); wash(P(s), c, { a: 0.95, bleed: 3.4 }); const q = P(s); for (let i = 1; i < q.length / 2 - 1; i++) { const b = q[q.length - 1 - i]; ink([q[i], [(q[i][0] + b[0]) / 2 + rnd(-6, 6), (q[i][1] + b[1]) / 2], b], 1.2, { c: '#33521f', a: 0.55, gap: 0.6 }); wash([q[i], b, [b[0] + 12, b[1] - 2], [q[i][0] + 8, q[i][1] + 4]], '#2f5322', { a: 0.45, bleed: 3, layers: 6, pool: 0 }); } sketch(q, 1.6, { closed: true }); };
  const half = (x, y, k, rot) => { const P = s => at(s, x, y, k, rot);
    wash(P('-110 176, 120 206, 206 190, 190 214, 90 236, -90 204'), '#8d8178', { a: 0.55, bleed: 9, pool: 0 });
    layer(P, '-118 132, -20 158, 118 188, 144 168, 146 146, 20 120, -112 104', '#efd9ad', '#c99a55'); layer(P, '-124 100, -40 116, 70 142, 158 146, 190 120, 196 96, 60 104, -60 84, -122 84', '#e3a196', '#b8605c', 1.5); layer(P, '-104 88, -20 108, 66 128, 110 140, 164 100, 160 84, 40 92, -60 72', '#eeb13c', null, 1.4); leaf(P, '-106 78, -60 64, 0 70, 60 84, 116 92, 150 84, 128 122, 96 108, 60 116, 24 98, -20 100, -60 86, -92 92');
    layer(P, '-140 46, -40 66, 90 104, 116 118, 186 70, 184 46, 60 46, -60 22, -136 20', '#efdcb2', '#cf9f59'); layer(P, '-128 24, -40 40, 60 60, 130 78, 178 52, 170 26, 40 30, -60 6', '#dfae9c', '#a8564d', 1.4); wash(P('176 36, 196 22, 202 58, 180 84, 160 96, 168 62'), '#a8452f', { a: 0.85, bleed: 3 }); ink(P('176 36, 196 22, 202 58, 180 84, 160 96'), 1.7);
    wash(P('-60 -2, 0 8, 60 30, 110 40, 60 46, -20 26, -70 14'), '#b3c25a', { a: 0.95, bleed: 4 }); const on = P('-66 0, -40 14, -8 12, 18 0, -6 4, -38 4'); lift(on, '#fdf5f2'); ink(on, 2.2, { closed: true, c: '#8a4b6b' });
    leaf(P, '-134 -34, -104 -56, -50 -46, 10 -28, 70 -10, 120 -2, 164 -16, 180 0, 150 22, 122 48, 96 26, 60 30, 30 10, -20 6, -60 -16, -98 -14, -124 -2, -142 -16');
    const t = '-150 -78, -126 -104, -20 -118, 70 -100, 196 -58, 200 -34, 160 30, 148 40, 60 6, -40 -30, -146 -52'; lift(P(t), '#fdf3dc'); wash(P(t), '#f0dbad', { a: 0.9, bleed: 3 }); wash(P('-134 -88, -20 -112, 70 -94, 184 -54, 140 -12, 40 -44, -60 -68'), '#d99c4b', { a: 0.6, bleed: 11, bloom: 5, dry: 0.5 }); wash(P('150 -4, 196 -50, 200 -34, 160 32, 148 40'), '#b9762f', { a: 0.85, bleed: 2 }); sketch(P(t), 2.4, { closed: true }); ink(P('-148 -76, -60 -60, 40 -34, 146 -2, 196 -56'), 1.4, { a: 0.6 }); for (let i = 0; i < 26; i++) { const q = P([[rnd(-130, 130), 0]])[0], z = P([[0, rnd(-52, -40)]])[0]; const u = rnd(-0.9, 0.95), v = P([[u * 140, -50 + u * 34 + rnd(-6, 16)]])[0]; ink([v, [v[0] + 3, v[1] + 1.5]], 1.5, { a: 0.35, over: 0 }); }
    ink(P('14 -64, 10 -120, 8 -168'), 4.4 * k, { c: '#dcb985', a: 1 }); ink(P('17 -64, 13 -120, 11 -168'), 1.1, { a: 0.7 }); wash(P('2 -168, 0 -196, 8 -214, 18 -196, 17 -166'), '#e0992a', { a: 1, bleed: 2 }); ink(P('2 -168, 0 -196, 8 -214, 18 -196, 17 -166'), 1.4); };
  half(452, 398, 0.74, 0.05); half(236, 526, 0.98, 0.04); for (const [x, y] of [[470, 640], [520, 610], [420, 690]]) { wash(round(x, y, 7, 4, rnd(0, 2), 0.2, 6), '#5c7a35', { a: 0.9, bleed: 1.4, layers: 6 }); }
}, { seed: 95 });
