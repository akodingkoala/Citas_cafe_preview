// Their room and their building, drawn from the cafe's own photos.
/** Keep the corners of anything built, not grown: extra points hold each corner while the edges still wander. */
const built = (p, d = 5) => { p = pts(p); return p.flatMap((b, i) => { const a = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length], t = (q, k) => { const l = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1, m = Math.min(k, l * 0.3); return [b[0] + ((q[0] - b[0]) / l) * m, b[1] + ((q[1] - b[1]) / l) * m]; }; return [t(a, d), t(a, d * 0.3), t(c, d * 0.3), t(c, d)].map(([x, y]) => [x + gauss(0.35), y + gauss(0.35)]); }); };
function basketPlant(x, y, k = 1, n = 6, weave = Math.floor(rnd(0, 3.99))) {
  const P = s => at(s, x, y, k), greens = ['#6f8a5c', '#577552', '#7f966a', '#4f7058', '#8c9c5e'], fuss = rnd(0, n); let last = -1;
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1) - 0.5) * 2 + rnd(-0.1, 0.1), h = rnd(100, 215) * (1 - Math.abs(u) * 0.22), lean = u * rnd(12, 42) + rnd(-9, 9), w = rnd(8, 13), bx = u * 26, twist = rnd(-10, 10), near = Math.abs(i - fuss) < 1.7;
    const blade = [[bx - w * 0.6, -4], [bx - w + twist * 0.4, -h * 0.35], [bx + lean * 0.6 - w * 0.8 + twist, -h * 0.72], [bx + lean, -h], [bx + lean * 0.62 + w * 0.7 + twist, -h * 0.68], [bx + w + twist * 0.4, -h * 0.32], [bx + w * 0.6, -2]], mid = t => bx + lean * t * 0.9 + twist * t;
    let c = Math.floor(rnd(0, 4.99)); if (c === last) c = (c + 2) % 5; last = c; lift(P(blade), '#dfe0b8', 0.6); wash(P(blade), greens[c], { a: rnd(0.68, 0.95), bleed: 1.2, layers: 8, pool: rnd(0.3, 0.9), dry: rnd(0.2, 0.42) });
    // a second colour let into the wet leaf, not always in the same place
    const t0 = rnd(0, 0.55), t1 = t0 + rnd(0.25, 0.45); if (rnd() < 0.75) wash(P([[mid(t0) - w * 0.1, -h * t0], [mid(t1) - w * 0.2, -h * t1], [mid(t1) + w * 0.7, -h * t1 * 0.96], [mid(t0) + w * 0.9, -h * t0]]), rnd() < 0.7 ? '#38573f' : '#b3a24e', { a: rnd(0.3, 0.6), bleed: 2.2 * k + 0.6, pool: 0, layers: 7 });
    // markings on the leaves being looked at; the others get one or two, or none
    for (let j = Math.floor(near ? rnd(6, 11) : rnd(0, 5)); j > 0; j--) { const t = rnd(0.12, 0.84), v = rnd(-1, 1) > 0 ? 1 : -1, m = mid(t); ink(P([[m - w * rnd(0.3, 0.85), -h * t + rnd(-3, 3)], [m + rnd(-2, 2), -h * t - 4 * v], [m + w * rnd(0.1, 0.8), -h * t + rnd(-4, 4)]]), rnd(0.9, 1.7) * k, { c: '#2f4a35', a: rnd(0.3, 0.6), over: 0, lift: 0 }); }
    if (!near && rnd() < 0.5) ink(P([[mid(0.1), -h * 0.1], [mid(0.4) + 1, -h * 0.4], [mid(0.72), -h * 0.74]]), 0.9 * k, { c: '#2f4a35', a: 0.4, over: 0 });
    ink(P(blade), rnd(1, 1.9), { a: rnd(0.6, 0.85), lift: rnd(0.1, 0.9) }); if (rnd() < 0.3) ink(P(blade.slice(1, 5).map(([a, b]) => [a + rnd(1, 3), b + rnd(-2, 2)])), 0.8, { a: 0.4, over: 6 });
  }
  const b = [[-40, -6], [-44, 24], [-36, 56], [0, 62], [37, 55], [44, 22], [40, -7], [0, -12]].map(([a, c]) => [a + rnd(-2, 2), c + (c > 40 ? 0 : rnd(-2, 2))]); lift(P(b), '#e6c794'); wash(P(b), ['#c39355', '#b98a52', '#cda064', '#bd8c4a'][Math.floor(rnd(0, 3.99))], { a: 0.88, bleed: 2, pool: 0.7, dry: 0.32 }); wash(P([[rnd(4, 18), -8], [42, -4], [42, 24], [36, 54], [rnd(0, 16), 60]]), '#8a5a2c', { a: 0.45, bleed: 4, pool: 0 });
  // the weave is drawn where the eye lands and dies out from there
  const fx = rnd(-24, 16), fy = rnd(8, 42), seen = (a, c, m = 1) => Math.hypot((a - fx) / 30, (c - fy) / 24) < rnd(0.35, 1.25) * m, o = { a: 0.55, c: '#6b4522', over: 0, lift: 0 };
  if (weave === 0) for (let i = 0; i < 5; i++) for (let j = -3; j < 4; j++) { const a = j * 11 + (i % 2) * 5 + rnd(-2, 2), c = i * 11 + rnd(-1.6, 1.6); if (seen(a, c)) ink(P([[a - 5, 3 + c], [a, c], [a + 5, 3 + c + rnd(-1, 1)]]), rnd(1, 1.7), o); }
  if (weave === 1) for (let i = 0; i < 6; i++) { const c = 2 + i * 9.5 + rnd(-1.5, 1.5), a = rnd(-38, -6), e = rnd(2, 38); ink(P([[a, c], [(a + e) / 2, c + 2.4], [e, c + 0.4]]), rnd(0.9, 1.5), { ...o, lift: 0.3 }); for (let j = -34; j < 36; j += rnd(5, 9)) if (seen(j, c, 0.8)) ink(P([[j, c + 1.5], [j + rnd(-1.5, 1.5), c + 8]]), 1, o); }
  if (weave === 2) for (const d of [-1, 1]) for (let j = -60; j < 60; j += rnd(8, 13)) { const a = rnd(0, 0.35), e = rnd(0.55, 1), L = t => [j + d * 28 * t - d * 14, -4 + 60 * t]; if (seen(L(0.5)[0], 26, 1.2)) { g.save(); poly(g, curve(P(b), true)); g.clip(); ink(P([L(a), L((a + e) / 2), L(e)]), 1.1, { ...o, a: 0.45, lift: 0.2 }); g.restore(); } }
  if (weave === 3) for (let i = 0; i < 26; i++) { const a = rnd(-36, 36), c = rnd(0, 54); if (seen(a, c, 1.15)) ink(P([[a - rnd(3, 6), c + rnd(-1, 1)], [a, c - rnd(1, 3)], [a + rnd(3, 7), c + rnd(-1, 1)]]), rnd(0.9, 1.6), o); }
  if (rnd() < 0.7) { g.save(); poly(g, curve(P(b), true)); g.clip(); scrub(P([[rnd(6, 20), -8], [44, -8], [44, 60], [rnd(6, 20), 60]]), rnd(1.9, 2.5), { step: 4.5 * k + 1.2, a: 0.34, w: 0.9, c: '#5a3822' }); g.restore(); }
  ink(P(b), 1.7, { closed: true, lift: rnd(0.15, 0.7) }); if (rnd() < 0.6) ink(P(b.slice(2, 7).map(([a, c]) => [a + rnd(-2, 2), c + rnd(-1, 2)])), 0.9, { a: 0.42, over: 5 });
}
function rattan(x, y, r, top) {
  const P = s => at(s, x, y, r / 100); ink([[x + rnd(-3, 3), top], [x + 1, (top + y) / 2], [x, y - r * 0.98]], 2.2, { gap: 0.1, over: 0 });
  const d = '-100 0, -99 -30, -84 -62, -54 -86, -16 -97, 18 -97, 55 -85, 85 -60, 100 -28, 99 2, 60 14, 0 18, -60 13'; lift(P(d), '#fbe9bd'); wash(P(d), '#e0b469', { a: 0.85, bleed: 2.4 }); wash(P('30 -94, 85 -60, 100 -28, 99 2, 50 15, 62 -40'), '#a9702f', { a: 0.45, bleed: 6, pool: 0 });
  g.save(); poly(g, curve(P(d), true)); g.clip(); const fx = rnd(-50, 35), fy = rnd(-50, -20);
  for (let j = 0; j < 7; j++) { const yy = -6 - j * 13.5 + rnd(-2.5, 2.5), w = 99 * Math.sqrt(Math.max(0.05, 1 - ((yy + 4) / 101) ** 2)), e = 15 - j * 1.5, cuts = rnd() < 0.45 ? [[3.05, 0.1]] : rnd() < 0.5 ? [[3.05, rnd(0.8, 1.8)]] : [[3.05, rnd(2, 2.4)], [rnd(1.1, 1.7), 0.1]]; for (const [m, n] of cuts) ink(P(arc(0, yy, w, e, m, n, 7)), rnd(1.4, 2.8), { c: '#7d5226', a: rnd(0.5, 0.8), lift: rnd(0.05, 0.4) });
    for (let t = 0.12 + rnd(0, 0.15); t < 3; t += rnd(0.12, 0.3)) { const a = Math.cos(t) * w, b = yy + Math.sin(t) * e; if (Math.hypot((a - fx) / 70, (b - fy) / 46) < rnd(0.3, 1.35)) ink(P([[a, b], [a * 0.965 + rnd(-4, 4), b - rnd(8, 15)]]), rnd(0.9, 1.7), { c: '#8a5b2b', a: rnd(0.4, 0.7), over: 0, taper: 0, lift: 0 }); } }
  scrub(P('40 -90, 100 -50, 100 10, 58 12, 66 -40'), 2.1, { step: Math.max(3, r * 0.055), a: 0.36, w: 1, c: '#6b4522' }); g.restore();
  sketch(P(d), 2.2, { closed: true }); ink(P(arc(0, 1, 99, 16, 3.1, 0.05)), 3.2, { c: '#6b4522', gap: 0.1 });
}
// ---------- the room, measured in centimetres and seen from one place ----------
/** Where we stand: eye height 116 cm (sitting down), horizon at 446. Everything on the floor goes through this, so sizes and ovals agree. */
const EYE = 116, FOC = 1400, see = (X, Y, Z) => [1120 + (FOC * X) / Z, 446 + (FOC * (EYE - Y)) / Z], near = Z => FOC / Z;
const ringAt = (X, Y, Z, r, t0 = 0, t1 = 6.283, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const t = t0 + ((t1 - t0) * i) / n; return see(X + Math.cos(t) * r, Y, Z - Math.sin(t) * r); });
/** Cane chair. turn is which way the sitter faces, seen from above: 0 away from us, 1.57 to our right, 3.14 towards us. */
function chair(X, Z, turn) {
  const c = Math.cos(turn), s = Math.sin(turn), S = near(Z), w = v => Math.max(0.9, v * S * 0.42), at3 = (x, y, z) => see(X + x * c + z * s, y, Z - x * s + z * c), deep = (x, z) => Z - x * s + z * c, WOOD = '#b98350', DARK = '#7d5230';
  wash([at3(-30, 0, -34), at3(0, 0, -36), at3(28, 0, -30), at3(30, 0, 26), at3(6, 0, 32), at3(-26, 0, 28)].map(([a, b]) => [a + 6 * S, b + S]), '#6d4f36', { a: 0.45, bleed: 1.6 * S, pool: 0 });
  const limb = (a, b, r0, r1) => { const A = at3(...a), B = at3(...b), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / l, ny = (B[0] - A[0]) / l, p = [[A[0] + nx * r0 * S, A[1] + ny * r0 * S], [B[0] + nx * r1 * S, B[1] + ny * r1 * S], [B[0] - nx * r1 * S, B[1] - ny * r1 * S], [A[0] - nx * r0 * S, A[1] - ny * r0 * S]]; body(p, WOOD, { base: '#efd8b2', sharp: true, line: Math.max(1.1, 0.6 * S), bleed: 1, layers: 7, gap: 0 }); wash([p[2], p[3], [(p[0][0] + p[3][0]) / 2, (p[0][1] + p[3][1]) / 2], [(p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2]], DARK, { a: 0.5, bleed: 0.8, layers: 5, pool: 0, bloom: 0, raw: true }); };
  // the back is a bent panel: u across, v up. It leans away from the sitter and wraps round them at the sides
  const B = (u, v) => at3(23 * u, 46 + v, -20 - v * 0.17 + 7 * u * u), out = [[-1, 3], [-1.02, 16], [-1, 27], [-0.84, 34], [-0.5, 37.4], [0, 38.4], [0.5, 37.4], [0.84, 34], [1, 27], [1.02, 16], [1, 3], [0.5, 2], [0, 1.6], [-0.5, 2]].map(q => B(...q)), hole = [[-0.8, 7.5], [-0.82, 17], [-0.79, 26], [-0.62, 31], [-0.3, 33.4], [0, 33.8], [0.3, 33.4], [0.62, 31], [0.79, 26], [0.82, 17], [0.8, 7.5], [0.4, 6.6], [0, 6.3], [-0.4, 6.6]].map(q => B(...q));
  const back = () => {
    const th = [at3(0, 60, -20), at3(0, 60, -23)], d = [th[1][0] - th[0][0], th[1][1] - th[0][1]]; body(out.map(([x, y]) => [x + d[0], y + d[1]]), DARK, { base: '#c99a68', line: 1.2 });
    body(out, WOOD, { base: '#efd8b2', line: Math.max(1.7, 0.75 * S) }); body(hole, '#ecd4a4', { base: '#fdf3dc', line: Math.max(1.1, 0.5 * S), a: 0.8 });
    g.save(); poly(g, curve(hole, true)); g.clip(); const lw = Math.max(0.6, 0.24 * S), o = { c: '#96683a', a: 0.6, gap: 0, over: 0, wob: 0.15, taper: 0 }; for (const k of [1, -1]) for (let u = -1.95; u < 1.95; u += rnd(0.1, 0.23)) { const a = rnd() < 0.5 ? 0 : rnd(0, 0.4), e = rnd() < 0.45 ? 1 : rnd(0.55, 0.95), L = Array.from({ length: 6 }, (_, j) => { const f = a + ((e - a) * j) / 5; return B(u + k * (f - 0.5) * 1.5 + rnd(-0.012, 0.012), 3 + f * 33); }); if (rnd() < 0.9) ink(L, lw * rnd(0.7, 1.35), { ...o, a: rnd(0.3, 0.68), taper: 0.2 }); } for (let v = rnd(7, 9); v < 35; v += rnd(2.6, 6)) { const a = rnd(-0.9, 0), e = rnd(0.2, 0.9); ink([0, 0.33, 0.66, 1].map(f => B(a + (e - a) * f, v)), lw * 0.8, { ...o, a: 0.4 }); } g.restore();
  };
  const seat = () => {
    const f = (y, k = 1) => [[-21, -19], [-23.5, 0], [-23, 17], [-16, 23], [0, 24.5], [16, 23], [23, 17], [23.5, 0], [21, -19], [0, -21]].map(([x, z]) => at3(x * k, y, z * k));
    for (const y of [40.5, 41.5, 42.5]) dab(f(y), DARK, 1); ink(f(40.5), Math.max(1.2, 0.6 * S), { closed: true }); for (const y of [43.5, 44.5, 45.5]) dab(f(y, 1.02), '#527a6b', 1); ink(f(43.6, 1.02), Math.max(1, 0.45 * S), { closed: true, a: 0.7 }); body(f(47.5, 1), '#86aa99', { base: '#dfebe0', line: Math.max(1.4, 0.65 * S), bleed: 1.5, shade: [[[at3(-20, 47, -18), at3(20, 47, -18), at3(22, 47, -4), at3(0, 47, -8), at3(-22, 47, -4)], '#3f6a5b', { a: 0.5, bleed: 1.5 * S }]] });
  };
  const parts = [[deep(-20, -22), () => limb([-20, 48, -20], [-21, 0, -30], 1.9, 1.3)], [deep(20, -22), () => limb([20, 48, -20], [21, 0, -30], 1.9, 1.3)], [deep(-19, 20), () => limb([-19, 42, 19], [-21, 0, 23], 1.9, 1.3)], [deep(19, 20), () => limb([19, 42, 19], [21, 0, 23], 1.9, 1.3)]].sort((a, b) => b[0] - a[0]);
  parts.forEach(p => p[1]()); if (deep(0, -20) > deep(0, 0)) { back(); seat(); } else { seat(); back(); }
}
/** Round oak table on its fluted drum. */
function drumTable(X, Z, r, H = 75) {
  const S = near(Z); wash(ringAt(X + 5, 0, Z, 34, 0, 6.283, 16), '#6d4f36', { a: 0.5, bleed: 2 * S, pool: 0 });
  const L = [[14, H - 3], [13.5, 48], [15, 22], [20, 3], [20.5, 0]], side = k => L.map(([a, y]) => see(X + k * a, y, Z)), f = ringAt(X, 0, Z, 20.5, 0, Math.PI, 10).reverse(); body([...side(-1), ...f, ...side(1).reverse()], '#c39a6a', { base: '#f0dcb8', sharp: true, line: Math.max(1.4, 0.65 * S), shade: [[[see(X + 3, H, Z), see(X + 15, H, Z), see(X + 21, 0, Z), see(X + 6, -4, Z)], '#7d5230', { a: 0.55, bleed: 1.6 * S }], [[see(X - 16, H, Z), see(X + 16, H, Z), see(X + 15, H - 13, Z), see(X - 15, H - 13, Z)], '#5f4028', { a: 0.6, bleed: 1.2 * S }]] });
  for (let i = -4.4; i < 4.6; i += rnd(0.5, 1.5)) { const t = Math.sin(i * 0.35), skip = rnd() < 0.35; ink((skip ? L.slice(0, 3) : L).map(([a, y]) => see(X + a * t, y, Z - Math.sqrt(Math.max(0, 1 - t * t)) * a * (y < 4 ? 1 : 0.4))), Math.max(0.8, 0.4 * S) * rnd(0.6, 1.3), { a: rnd(0.3, 0.6), c: '#6b4526', over: 0, lift: 0.15 }); }
  scrub([see(X + 7, H - 4, Z), see(X + 14, H - 4, Z), see(X + 20, 8, Z), see(X + 9, 20, Z)], 2.2, { step: 1.9 * S, a: 0.32, w: 1 });
  tableTop(X, Z, r, H);
}
function tableTop(X, Z, r, H = 75) {
  const S = near(Z), t = ringAt(X, H, Z, r, -Math.PI * 1.5, Math.PI * 0.5, 48).slice(0, -1);
  // the front half of a ring as we see it: from its leftmost point to its rightmost, which off to one side is not where the middle of the table is
  const front = y => { const q = ringAt(X, y, Z, r, 0, 6.283, 180), x = q.map(v => v[0]), i = x.indexOf(Math.max(...x)), j = x.indexOf(Math.min(...x)), out = []; for (let k = i; k !== j; k = (k + 1) % 180) if ((k - i) % 6 === 0) out.push(q[k]); out.push(q[j]); return out; };
  const hi = front(H), lo = front(H - 3.2), edge = [...hi, ...lo.slice().reverse()]; body(edge, '#a87846', { base: '#e3c597', sharp: true, line: 0, edge: 0, bleed: 1.1 });
  body(t, '#dfb985', { base: '#fbecd0', raw: true, line: 0, bloom: 5, dry: 0.3, edge: 0, bleed: 1.1 }); g.save(); poly(g, t); g.clip(); const F = [[-0.45, -0.3], [0.35, 0.5], [0.1, -0.75], [-0.2, 0.6]], n = Math.min(34, Math.round(9 + S * 2.8));
  for (const [u, v] of F.slice(0, S > 5 ? 4 : 2)) wash([see(X + (u - 0.4) * r, H, Z + v * r), see(X + u * r, H, Z + (v + 0.07) * r), see(X + (u + 0.5) * r, H, Z + (v + 0.02) * r), see(X + (u + 0.45) * r, H, Z + (v - 0.06) * r), see(X + (u - 0.1) * r, H, Z + (v - 0.09) * r)], '#b07c48', { a: rnd(0.2, 0.4), bleed: 0.55 * S, pool: 0.5, layers: 9 });
  for (let i = 0; i < n; i++) { const [u, v] = F[Math.floor(rnd(0, 3.99))], z = Z + (v + gauss(0.16)) * r, x = X + (u + rnd(-0.6, 0.1)) * r, l = rnd(0.15, 1.1) * r, b = rnd(-0.5, 0.5); ink([see(x, H, z), see(x + l * 0.33, H, z + b), see(x + l * 0.7, H, z + b * 0.4), see(x + l, H, z + rnd(-0.6, 0.6))], Math.max(0.7, 0.19 * S) * rnd(0.6, 1.4), { c: '#94683a', a: rnd(0.25, 0.55), lift: 0.12, taper: 0.45 }); } g.restore();
  ink([...t, t[0]], Math.max(1.4, 0.34 * S), { gap: 0, wob: 0.4, over: 0 });
  // down one side, round the front and up the other, in one go
  ink([hi[0], ...lo, hi.at(-1)], Math.max(1.6, 0.4 * S), { gap: 0, over: 0, wob: 0.3, taper: 0.02 });
}
/** Their tall cup, 15.5 cm, standing on a surface. How open its ovals look comes from how far below our eye it is. */
function cupAt(X, Z, H, draw) { const [x, y] = see(X, H, Z); scaled(x, y, (15.5 * near(Z)) / 400, () => draw(0, -408)); }
function eucalyptus(x, y, k, n = 5) { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * 1.7 + rnd(-0.12, 0.12), l = rnd(80, 135) * k, q = curve([[x, y], [x + Math.sin(a) * l * 0.5, y - Math.cos(a) * l * 0.55], [x + Math.sin(a * 1.4) * l, y - Math.cos(a * 1.15) * l]]); ink(q, 2, { c: '#6d7a58', over: 0, gap: 0 }); for (let j = 3; j < q.length; j += 2) for (const s of [-1, 1]) { const r = rnd(6, 10) * k * (1.2 - (j / q.length) * 0.5), t = a + s * rnd(0.7, 1.5), p = round(q[j][0] + Math.sin(t) * r * 0.95, q[j][1] - Math.cos(t) * r * 0.95, r, r * 0.8, t, 0.06, 7); body(p, ['#8aa98f', '#6f9480', '#a5bb9c'][j % 3], { base: '#e2ebda', line: 0.9, edge: 0.1, bleed: 0.8, layers: 6 }); } } }

function room(lit) {
  STEADY = true;
  // bare paper on the left: the painting just stops
  wash('700 -10, 1000 -14, 1300 -12, 1620 -10, 1620 520, 1200 600, 860 700, 720 640, 760 330, 716 160', '#ecd9b9', { a: 0.85, bleed: 13, bloom: 9, dry: 0.4 });
  // marble floor
  wash('640 690, 880 676, 1120 690, 1380 700, 1630 720, 1630 930, 900 930, 740 900, 640 830, 596 750', '#e6cfae', { a: 0.8, bleed: 13, bloom: 10, dry: 0.34 }); g.save(); poly(g, pts('620 716, 900 700, 1300 712, 1300 930, 610 930')); g.clip();
  for (let X = -330; X <= 60; X += 60) pull(see(X, 0, 640), see(X, 0, 300), 1.5, { a: 0.34, c: '#8a6238', gap: 0.4 }); for (const Z of [610, 520, 440, 372]) pull(see(-330, 0, Z), see(60, 0, Z), 1.4, { a: 0.3, c: '#8a6238', gap: 0.5 }); for (const [X, Z] of [[-190, 470], [-130, 400], [-215, 560], [-95, 420]]) stroke([see(X, 0, Z), see(X + 26, 0, Z - 9), see(X + 58, 0, Z - 14)], '#b98d5c', rnd(5, 10), { a: 0.2, dry: 1 }); g.restore();
  const sage = '638 119, 700 117, 780 116, 877 118, 877 300, 876 500, 877 692, 760 698, 640 702, 640 520, 636 330, 640 200'; wash(sage, '#8fab94', { a: 0.9, bleed: 4, bloom: 7, dry: 0.3 });
  aside(231, () => { for (let i = 0, x = 654; x < 866; i++, x += rnd(9.5, 17)) { const e = i % 5 === 2 ? 500 : 150 + Math.abs(Math.sin(i * 1.9)) * rnd(110, 200) + (i > 11 ? rnd(80, 150) : 0), w = rnd(2.2, 4.2), top = 121 + rnd(-6, 5), lean = rnd(-1.2, 1.2), q = [[x - w, top + rnd(-2, 2)], [x + w, top], [x + w + lean, e + rnd(-2, 2)], [x - w + lean, e]]; if (i === 4 || i === 9 || i === 13) { ink([q[0], q[3]], 1.1, { a: 0.5, lift: 0.2 }); ink([q[1], q[2]], 1, { a: 0.45, lift: 0.3 }); continue; } body(q, ['#a57a4a', '#b58a58', '#96693d', '#ad7f52'][Math.floor(rnd(0, 3.99))], { base: '#e8d2aa', sharp: true, line: 0, a: rnd(0.65, 0.95), bleed: 0.9, layers: 6, dry: rnd(0.2, 0.45) }); ink([q[1], [(q[1][0] + q[2][0]) / 2 + rnd(-0.8, 0.8), (top + e) / 2], q[2]], rnd(0.9, 1.6), { a: 0.75, lift: rnd(0.05, 0.4) }); if (rnd() < 0.55) ink([q[0], q[3]], 0.9, { a: 0.5, lift: 0.5 }); }
    scrub([[812, 130], [874, 128], [872, 300], [838, 330]], 2.2, { step: 7, a: 0.24, w: 1, c: '#4a5a4c' }); }); seed = 365691702;
  pull([877, 104], [877, 500], 2, { again: 1 });
  const m = round(744, 304, 86, 88, 0, 0.006, 18); dab(m.map(([x, y]) => [x + 5, y + 7]), '#3f5a48', 0.4); body(m, '#d9ddd0', { base: '#fdf8ec', a: 0.6, line: 0 }); stroke([[694, 350], [750, 262]], '#fffdf6', 22, { a: 0.5, dry: 0.7, mode: 'source-over' }); ink(m, 7.5, { c: '#c2923d', closed: true, gap: 0, a: 1, wob: 0.4 }); ink(round(744, 304, 90, 92, 0, 0.004, 18), 1.3, { closed: true, a: 0.7 }); ink(round(744, 304, 82, 84, 0, 0.004, 18), 1.1, { closed: true, a: 0.55 }); logo(745, 304, 66, '#9a5f35');
  // sideboard: stands on the floor against the wall, things stand on it
  wash('622 694, 850 690, 866 704, 740 716, 620 712', '#6d4f36', { a: 0.5, bleed: 5, pool: 0 }); body('624 508, 850 504, 850 698, 626 704', '#9b6c49', { base: '#ead0ac', sharp: true, line: 2.2, bleed: 1.4 }); aside(77, () => { for (let x = 636; x < 846; x += rnd(6, 24)) { const a = rnd() < 0.7 ? 514 : rnd(530, 590), e = rnd(585, 696); ink([[x, a], [x + rnd(-1, 1), (a + e) / 2], [x + rnd(-1, 1), e]], rnd(0.8, 1.7), { c: '#5a3822', a: rnd(0.35, 0.65), lift: 0.12, taper: 0.3 }); } wash('690 510, 740 512, 734 600, 700 694, 676 640', '#7a4a2c', { a: 0.35, bleed: 6, pool: 0.4 }); scrub([[790, 508], [848, 506], [848, 690], [812, 640]], 2.1, { step: 6.5, a: 0.34, w: 1.1 }); }); pull([738, 512], [738, 696], 2); body('617 498, 856 494, 857 505, 617 510', '#b98350', { base: '#f0dab4', sharp: true, line: 2 });
  eucalyptus(814, 446, 0.62, 5); dab('796 494, 834 492, 846 497, 800 499', '#4a3222', 0.45); body('802 440, 805 454, 792 468, 791 486, 804 496, 824 496, 836 484, 834 468, 821 454, 823 440, 812 443', '#d9d1c6', { base: '#fffefb', a: 0.6, line: 1.7 }); body('652 470, 716 469, 717 497, 653 499', '#6b432a', { base: '#c99a68', sharp: true, line: 1.6 }); for (const x of [664, 680, 696]) twig([[x, 471], [x + rnd(-6, 6), 450]], 3, 2.6, '#a9764a');
  // niches: their sill is the top of the bench
  const niche = (x0, x1, top, base) => { const c = (x0 + x1) / 2, w = (x1 - x0) / 2, p = Array.from({ length: 13 }, (_, i) => { const t = Math.PI - (Math.PI * i) / 12; return [c + Math.cos(t) * w, top + w - Math.sin(t) * w]; }), all = [[x0, base], ...p, [x1, base]]; g.save(); poly(g, all); g.clip(); g.fillStyle = '#fbf1dd'; g.fillRect(x0 - 5, top - 5, w * 2 + 10, base - top + 10); wash(all, '#e3cca4', { a: 0.8, bleed: 3, bloom: 6, raw: true }); wash([[x0 - 6, base], [x0 - 6, top], [c + w * 0.4, top - 8], [c + w * 0.2, top + 14], [x0 + w * 0.5, top + w * 0.46], [x0 + 24, top + w], [x0 + 22, base]], '#9c7c55', { a: 0.5, bleed: 5, pool: 0 }); g.restore(); pull([x0, base], [x0, top + w - 4], 2.3, { again: 1 }); pull([x1, top + w - 4], [x1, base], 2.3, { again: 1 }); ink(p, 2.3, { gap: 0.1, over: 4, wob: 0.5 }); ink(p.slice(2, 10).map(([a, b]) => [a + 1.6, b - 1.8]), 1.1, { a: 0.42, gap: 0.8 }); };
  niche(930, 1128, 164, 446); niche(1236, 1504, 74, 442);
  aside(58, () => { scrub([[934, 446], [934, 250], [960, 206], [962, 300], [950, 446]], 2.25, { step: 7, a: 0.3 }); scrub([[1240, 300], [1240, 200], [1290, 112], [1346, 86], [1300, 150], [1272, 260]], 2.3, { step: 8, a: 0.26 }); for (const [A, B] of [[[1370, 58], [1370, 128]], [[1226, 208], [1262, 208]], [[1488, 210], [1530, 209]], [[1029, 150], [1029, 190]]]) pencil([A, [(A[0] + B[0]) / 2 + 0.6, (A[1] + B[1]) / 2], B], { a: 0.22 }); }); seed = 1105197022;
  // each basket stands on the ledge, its foot just behind the bench
  for (const [x, k, n, weave] of [[982, 0.6, 5, 1], [1070, 0.68, 6, 0], [1312, 0.92, 6, 3], [1430, 1, 7, 2]]) { wash(round(x + 10 * k, 446, 52 * k, 9), '#4a3222', { a: 0.5, bleed: 3, pool: 0 }); basketPlant(x, 448 - 62 * k, k, n, weave); } seed = 352786596;
  ink('1184 226, 1184 330', 3.6, { c: '#b98a3a', gap: 0, over: 0 }); for (const y of [238, 318]) { ink([[1184, y], [1174, y]], 3, { c: '#b98a3a', over: 0, gap: 0 }); body(round(1168, y, 15, 15, 0, 0.02), '#f3e6c4', { base: '#fffdf4', a: 0.6, line: 1.7 }); } body(round(1190, 280, 11, 15), '#c2923d', { base: '#f0dca4', line: 1.5 });
  // bench runs along the wall towards us: channelled back, then the seat, then its plinth
  const e0 = [-104, 612], e1 = [96, 268], run = t => [e0[0] + (e1[0] - e0[0]) * t, e0[1] + (e1[1] - e0[1]) * t], bk = (t, y, d = 0) => { const [X, Z] = run(t); return see(X - d * 0.86, y, Z - d * 0.5); }, T = [0, 0.25, 0.5, 0.75, 1, 1.3];
  body([...T.map(t => bk(t, 0, 50)), ...T.slice().reverse().map(t => bk(t, 38, 50))], '#6f5138', { base: '#c9a57c', sharp: true, line: 1.6 });
  aside(4021, () => {
    const face = [...T.map(t => bk(t, 118)), ...T.slice().reverse().map(t => bk(t, 44))], pool = (t, y, dt, dy, c, o) => wash(Array.from({ length: 11 }, (_, i) => { const a = i * 0.571, k = rnd(0.7, 1.25); return bk(t + Math.cos(a) * dt * k, y + Math.sin(a) * dy * k); }), c, { bleed: 7, dry: 0.34, bloom: 4, layers: 14, ...o });
    body(face, '#a3c2b1', { base: '#eaf1e6', sharp: true, line: 0, bloom: 10, dry: 0.36, a: 0.85 }); g.save(); poly(g, face); g.clip();
    // colour dropped in wet, all over the wall and across the seams: cooler here, greener there, warm under the lamps, paper left where it stayed dry
    for (const v of [[0.05, 80, 0.09, 40, '#6f9d8b', { a: 0.4 }], [0.24, 60, 0.12, 20, '#7fae9f', { a: 0.45, pool: 0.8 }], [0.33, 104, 0.12, 13, '#c9cd98', { a: 0.4, pool: 0 }], [0.47, 74, 0.07, 26, '#6b9c90', { a: 0.3, pool: 0.7 }], [0.6, 100, 0.1, 18, '#cbd3a4', { a: 0.34, pool: 0 }], [0.68, 58, 0.13, 15, '#5f9080', { a: 0.34 }], [0.8, 92, 0.07, 24, '#79a99f', { a: 0.38, pool: 0.8 }], [0.94, 66, 0.08, 24, '#699686', { a: 0.42 }], [1.08, 98, 0.07, 18, '#86b3a3', { a: 0.45, pool: 0.7 }]]) pool(...v);
    // then each channel on its own. No two neighbours are shaded the same way, and some are left alone
    const how = ['low', 'wet', 'pencil', 'bare', 'half', 'wide', 'pencil', 'bare', 'wet', 'low', 'bare', 'half', 'pencil', 'wide', 'bare', 'wet', 'low', 'pencil', 'bare', 'half', 'wide', 'bare', 'low'], seams = how.map((_, i) => (i + rnd(-0.17, 0.17)) / 19), deep = ['#4f7a69', '#5b8a7c', '#476f66', '#668f74'];
    how.forEach((kind, i) => {
      const a = seams[i], b = seams[i + 1] ?? a + 0.053, U = (u, y) => bk(a + (b - a) * u, y), S = near(run(a)[1]), c = deep[Math.floor(rnd(0, 3.99))], q = rnd(0.42, 0.68), m = rnd(66, 98);
      const inside = draw => { g.save(); poly(g, [U(-0.02, 120), U(1, 120), U(1, 42), U(-0.02, 42)]); g.clip(); draw(); g.restore(); };
      if (kind === 'wet') inside(() => wash([U(q, 118), U(1.02, 119), U(1, 82), U(1.03, 44), U(q + 0.25, 45), U(q + rnd(0, 0.3), m)], c, { a: rnd(0.5, 0.66), bleed: 0.75 * S, pool: 0.9, dry: 0.3 }));
      if (kind === 'half') inside(() => wash([U(q - 0.1, 119), U(1.02, 119), U(1.02, m - 6), U(0.84, m - 16), U(q + 0.12, m + 8)], c, { a: rnd(0.48, 0.64), bleed: 0.95 * S, pool: 0.7, dry: 0.36 }));
      if (kind === 'low') inside(() => wash([U(q - 0.2, 42), U(q, m - 16), U(0.8, m - 4), U(1.02, m - 10), U(1.02, 42)], c, { a: rnd(0.46, 0.62), bleed: S, pool: 0.7, dry: 0.36 }));
      if (kind === 'wide') inside(() => wash([U(0.03, 117), U(0.96, 118), U(1, 70), U(0.92, 45), U(0.1, 46), U(0.04, 84)], c, { a: rnd(0.28, 0.42), bleed: 0.7 * S, pool: 1, dry: 0.4, bloom: 5 }));
      if (kind === 'pencil') { const y0 = rnd(94, 117), y1 = rnd(46, 66); scrub([U(q - 0.12, y0), U(1, y0 + 2), U(1, y1), U(q + 0.2, y1 + 6)], rnd(2, 2.5), { step: 1.1 * S + 1.5, a: rnd(0.32, 0.46), w: 0.8 + 0.07 * S, c: '#3d5c50', fade: rnd(0.1, 0.6) }); if (rnd() < 0.5) wash([U(0.6, y0), U(1, y0), U(1, y1 + 14), U(0.8, y1 + 20)], c, { a: 0.26, bleed: 1.3 * S, pool: 0 }); }
      // where the light catches, on a few only: colour lifted out with a damp brush
      if (kind !== 'wide' && rnd() < 0.42) { const y0 = rnd(96, 114), y1 = rnd(56, 84); wash([U(0.14, y0), U(0.34, y0 + 1), U(0.38, (y0 + y1) / 2), U(0.28, y1), U(0.16, y1 + 6)], '#eef4ea', { a: rnd(0.35, 0.6), bleed: 0.7 * S, pool: 0, dry: 0.5, mode: 'source-over' }); }
    });
    // shade gathers at the bottom, unevenly
    wash([bk(0, 44), bk(0.1, 56), bk(0.22, 50), bk(0.4, 55), bk(0.52, 49), bk(0.74, 57), bk(0.9, 50), bk(1.1, 54), bk(1.3, 50), bk(1.3, 42)], '#47705f', { a: 0.42, bleed: 6, pool: 0.3 }); scrub([bk(0.42, 60), bk(0.7, 62), bk(0.7, 45), bk(0.42, 45)], 2.5, { step: 9, a: 0.26, w: 1.2, c: '#3d5c50' }); g.restore();
    // seams: one pen stroke each, by hand. Some stop short, some are gone over, some are barely there
    how.forEach((_, i) => { if (!i) return; const S = near(run(seams[i])[1]), faint = rnd() < 0.24, y1 = rnd() < 0.3 ? rnd(58, 84) : 45, y0 = 118 + rnd(-0.5, 1.4), n = 5, L = Array.from({ length: n }, (_, j) => { const [x, y] = bk(seams[i], y0 + ((y1 - y0) * j) / (n - 1)); return [x + rnd(-0.16, 0.16) * S, y]; }), w = (0.32 * S + 0.7) * rnd(0.7, 1.35);
      ink(L, faint ? w * 0.6 : w, { a: faint ? 0.45 : rnd(0.7, 0.9), lift: rnd() < 0.35 ? 0.3 : 0.03, wob: 0.4, over: 5, taper: rnd(0.08, 0.35) }); if (y1 > 50 && rnd() < 0.6) ink([bk(seams[i], y1 - 7), bk(seams[i], rnd(45, y1 - 14))], w * 0.6, { a: 0.5, over: 0, lift: 0 }); if (rnd() < 0.34) { const e = rnd(0.2, 0.5) * S; ink(L.slice(rnd() < 0.5 ? 0 : 1, rnd() < 0.5 ? 4 : 5).map(([x, y]) => [x + e + rnd(-0.6, 0.6), y]), w * 0.45, { a: 0.45, lift: 0.1, over: 6 }); } });
    // top edge, with a tuck here and there where the cloth is pulled in
    pull(bk(0, 118), bk(1.3, 118), 2.6, { again: 1, lift: 0.12 }); for (const i of [2, 5, 6, 9, 12, 15, 16, 19, 21]) { const S = near(run(seams[i])[1]), [x, y] = bk(seams[i], 118), l = rnd(0.8, 2.2) * S, d = rnd(0.7, 1.9) * S; ink(rnd() < 0.4 ? [[x - l, y + 0.2 * S], [x - l * 0.3, y + d * 0.5], [x, y + d]] : [[x - l, y + rnd(0, 0.3) * S], [x + rnd(-0.2, 0.2) * S, y + d], [x + l * rnd(0.5, 1), y + 0.2 * S]], 0.3 * S + 0.6, { a: rnd(0.5, 0.75), over: 0, lift: 0, wob: 0 }); }
    pencil([bk(-0.02, 121), bk(0.4, 120.6), bk(0.86, 120.8)], { a: 0.16 });
  });
  body([...T.map(t => bk(t, 46)), ...T.slice().reverse().map(t => bk(t, 46, 52))], '#86aa99', { base: '#dfebe0', sharp: true, line: 2, shade: [[T.map(t => bk(t, 46)).concat(T.slice().reverse().map(t => bk(t, 46, 14))), '#3f6a5b', { a: 0.6, bleed: 5 }]] }); body([...T.map(t => bk(t, 46, 52)), ...T.slice().reverse().map(t => bk(t, 36, 52))], '#5f8776', { base: '#cfe0d4', sharp: true, line: 1.8 });
  seed = 358597636;
  // a table along the bench, its two chairs pulled up from different sides
  chair(-146, 500, 1.02); drumTable(-84, 500, 36); { const [x, y] = see(-84, 75, 500); scaled(x, y - 46, 0.19, () => blossoms(0, 0)); }
  chair(-88, 408, 0.42);
  seed = 1339144264;
  // our own table, close enough that its foot is out of the picture
  { const [x0, y0] = see(9, 71, 188); body([[x0 - 108, y0], [x0 + 108, y0], [x0 + 104, 960], [x0 - 104, 960]], '#a57f55', { base: '#e6cfa8', sharp: true, line: 2, shade: [[[[x0 - 120, y0], [x0 + 120, y0], [x0 + 118, 880], [x0 - 118, 880]], '#4f3520', { a: 0.6, bleed: 8 }]] }); for (let i = -4.3; i < 4.4; i += rnd(0.5, 1.5)) pull([x0 + 108 * Math.sin(i * 0.36), y0 + 40 + rnd(0, 20)], [x0 + 105 * Math.sin(i * 0.36), 930], rnd(1, 2.2), { a: rnd(0.35, 0.6), c: '#5a3822', again: 0, lift: 0.1 }); }
  tableTop(9, 188, 38);
  { const [x, y] = see(10, 75, 200); scaled(x, y - 86, 0.36, () => blossoms(0, 0)); }
  STEADY = false; cupAt(-9, 184, 75, FIRST.mocha); cupAt(25, 178, 75, FIRST.matcha); STEADY = true;
  seed = 1876988201; rattan(1010, 176, 66, -20); rattan(1178, 142, 100, -20);
  if (lit) { g.save(); g.globalCompositeOperation = 'soft-light'; for (const [x, y, r] of [[1010, 200, 260], [1178, 180, 400], [1172, 280, 160]]) { const q = g.createRadialGradient(x, y, 6, x, y, r); q.addColorStop(0, 'rgba(255,198,120,1)'); q.addColorStop(0.35, 'rgba(255,198,120,.6)'); q.addColorStop(1, 'rgba(255,198,120,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over'; for (const [x, y, r] of [[1010, 168, 44], [1178, 130, 66], [1172, 238, 26], [1172, 318, 26]]) { const q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, 'rgba(255,244,196,.95)'); q.addColorStop(1, 'rgba(255,226,140,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } g.restore(); }
  else { g.save(); g.globalCompositeOperation = 'multiply'; const q = g.createLinearGradient(560, 0, 900, 0); q.addColorStop(0, 'rgba(150,158,178,0)'); q.addColorStop(1, 'rgba(150,158,178,.42)'); g.fillStyle = q; g.fillRect(560, 0, 1040, 900); g.restore(); }
}
for (const lit of [true, false]) pic(lit ? 'hero-lit' : 'hero-dim', 1600, 900, () => room(lit), { k: 1.5, seed: 12 });

// ---------- the building, measured off their own photo of it ----------
/** Draw something with its own dice, so changing it never disturbs what is painted after it. */
const aside = (n, draw) => { const keep = seed; seed = n; draw(); seed = keep; };
pic('storefront', 1360, 880, () => {
  STEADY = true;
  const P = s => pts(s).map(([x, y]) => [(x - 36) * 1.186 + 20, (y - 82) * 1.2 + 44]), Q = (x, y) => P([[x, y]])[0], box = (s, c, o = {}) => body(P(s), c, { base: '#fbf1df', sharp: true, line: 1.9, ...o }), L = (s, w = 1.5, o) => ink(P(s), w, { gap: 0.05, over: 0, wob: 0.18, ...o });
  wash('40 40, 360 -10, 700 -16, 1040 0, 1310 50, 1340 220, 1320 420, 40 420, 10 220', '#b3c4cc', { a: 0.6, bleed: 13, bloom: 9, dry: 0.4 });
  // side roofs: standing-seam metal
  for (const s of ['40 211, 280 210, 280 330, 40 330', '802 213, 1146 214, 1146 332, 802 332']) { box(s, '#7a6e68'); const q = pts(s), y0 = q[0][1], y1 = q[2][1]; aside(Math.round(q[0][0]) + 90, () => { let last = q[0][0]; for (let x = q[0][0] + rnd(18, 34); x < q[1][0] - 10; x += rnd(15, 48)) {
      const how = Math.floor(rnd(0, 5)), e = rnd() < 0.3 ? rnd(y0 + 40, y1 - 30) : y1 - rnd(0, 5); L(`${x} ${y0 + rnd(3, 9)}, ${x + rnd(-0.7, 0.7)} ${(y0 + e) / 2}, ${x + rnd(-0.7, 0.7)} ${e}`, rnd(0.9, 1.9), { a: rnd(0.4, 0.7), lift: 0.1, gap: 0 });
      if (how === 0) wash(P([[last + 2, y0 + 4], [x - 1, y0 + 4], [x - 1, y1 - 3], [last + rnd(4, 9), y1 - 3]]), '#5b504b', { a: 0.36, bleed: 1.6, pool: 0.7, dry: 0.36 }); if (how === 1) scrub(P([[last + 3, y0 + rnd(6, 40)], [x, y0 + 6], [x, y1 - 6], [last + 8, y1 - rnd(6, 40)]]), 2.2, { step: 6, a: 0.34 }); if (how === 2) wash(P([[last + 3, y0 + rnd(40, 70)], [x - 2, y0 + rnd(30, 60)], [x - 1, y1 - 2], [last + 2, y1 - 2]]), '#8f8a92', { a: 0.4, bleed: 3, pool: 0.4 }); last = x; } }); box(`${q[0][0] - 4} ${q[0][1] - 6}, ${q[1][0] + 2} ${q[1][1] - 6}, ${q[1][0] + 2} ${q[1][1] + 5}, ${q[0][0] - 4} ${q[0][1] + 5}`, '#655a55'); }
  // stucco gable under its arched cornice
  const arch = (y, k = 0) => [[284 - k, 184], [340, 152], [410, 132], [480, 123], [542, 120], [606, 123], [676, 132], [744, 152], [800 + k, 184]].map(([a, b]) => [a, b + y]);
  body(P([...arch(-2), [806, 334], [278, 334]]), '#efdcb6', { base: '#fdf5e2', sharp: true, line: 2, bloom: 7, shade: [[P('284 190, 410 140, 542 126, 676 140, 800 190, 800 206, 676 156, 542 142, 410 156, 284 208'), '#8f7752', { a: 0.55, bleed: 4 }], [P('740 180, 806 190, 806 334, 716 334, 760 260'), '#c4a375', { a: 0.4, bleed: 7 }]] });
  const top = [[266, 143], [330, 111], [406, 91], [476, 83], [542, 81], [608, 83], [678, 91], [754, 112], [818, 146]], low = [[296, 181], [346, 156], [414, 137], [482, 128], [542, 126], [604, 128], [672, 137], [740, 157], [788, 183]], mix = t => top.map((v, i) => [v[0] + (low[i][0] - v[0]) * t, v[1] + (low[i][1] - v[1]) * t]);
  body(P([...curve(top, false, 12), ...curve(low, false, 12).reverse()]), '#83766f', { base: '#d9d0c6', sharp: true, line: 0 }); for (const [t, w, a] of [[0, 2.6, 0.95], [0.16, 1.2, 0.6], [0.42, 1.8, 0.8], [0.52, 1, 0.5], [0.78, 1.6, 0.7], [1, 2.3, 0.95]]) ink(P(mix(t)), w, { a, gap: 0.1, over: 0, wob: 0.4 }); L('266 143, 296 181', 2.3); L('818 146, 788 183', 2.3);
  for (const x of [262, 758]) { box(`${x} 199, ${x + 64} 199, ${x + 64} 210, ${x} 210`, '#8d8078'); box(`${x + 5} 210, ${x + 59} 210, ${x + 51} 234, ${x + 14} 234`, '#7d716a'); L(`${x + 8} 217, ${x + 57} 217`, 1.2, { a: 0.6 }); }
  // window, its little steel awning, the tile diamonds
  box('514 164, 580 164, 580 218, 514 218', '#3f4148', { base: '#c3c6ca', line: 2.4 }); L('547 165, 547 217', 2.2, { c: '#cfc8bc' }); L('515 190, 579 190', 2.2, { c: '#cfc8bc' }); ink(corners(P('519 169, 575 169, 575 213, 519 213')), 1.1, { closed: true, a: 0.6 }); wash(P('510 219, 584 219, 586 226, 508 226'), '#8f7752', { a: 0.5, bleed: 2, pool: 0 });
  L('502 130, 502 229', 2.4); L('599 131, 599 231', 2.4); box('499 146, 602 147, 602 156, 499 155', '#4f647c', { base: '#cdd8e2' }); wash(P('504 157, 598 157, 594 166, 508 166'), '#8f7752', { a: 0.5, bleed: 2, pool: 0 });
  for (const [x, y] of [[414, 187], [684, 191]]) { [[0, -9, '#5f8a7a'], [9, 0, '#c4713f'], [0, 9, '#5f8a7a'], [-9, 0, '#8f4f34']].forEach(([a, b, c]) => box(`${x + a} ${y + b - 8.4}, ${x + a + 8.4} ${y + b}, ${x + a} ${y + b + 8.4}, ${x + a - 8.4} ${y + b}`, c, { line: 1.3, bleed: 0.8, layers: 6 })); }
  STEADY = false; FIRST.sign(); STEADY = true;
  // clay roof, handled like the brick: tiles painted in loose groups, some only drawn, plain clay left between
  aside(311, () => {
    const roof = P('34 329, 160 330, 278 329, 540 330, 806 330, 980 331, 1152 331, 1149 396, 800 396, 500 395, 240 396, 33 395'); lift(roof, '#f7e4d2', 2); wash(roof, '#cd8658', { a: 0.85, bleed: 3.4, dry: 0.34, bloom: 9 });
    const tone = ['#a9583a', '#b5674a', '#c98660', '#b86a45', '#9a5340'], groups = [[76, 378, 74, 30], [168, 346, 70, 22], [262, 386, 56, 20], [392, 346, 84, 24], [470, 384, 60, 20], [592, 372, 92, 32], [706, 342, 58, 20], [806, 386, 76, 22], [892, 350, 78, 26], [1010, 382, 58, 22], [1092, 356, 72, 30]];
    for (let r = 0; r < 5; r++) for (let i = 0; i < 53; i++) {
      const x = 38 + i * 21 + (r % 2) * 10 + rnd(-1.8, 1.8), y = 336 + r * 12.4 + rnd(-1.2, 1.2), w = rnd(8.8, 10.8), h = rnd(9.5, 11.5), d = Math.min(...groups.map(([a, b, m, n]) => Math.hypot((x - a) / m, (y - b) / n))); if (x > 1142 || d > 1.35 || (d > 0.9 && rnd() < 0.5)) continue;
      const bare = d > 0.72 && rnd() < 0.55, top = [[x - w, y + h * 0.6], [x - w * 0.86, y - h * 0.2], [x + rnd(-1.2, 1.2), y - h * 0.82], [x + w * 0.86, y - h * 0.2], [x + w, y + h * 0.6]];
      if (!bare) wash(P([[x - w, y + 1], [x - w * 0.7, y - h * 0.5], [x + rnd(-1, 1), y - h * 0.8], [x + w * 0.7, y - h * 0.5], [x + w, y + 1], [x + w * 0.9, y + h * 0.7], [x - w * 0.9, y + h * 0.7]]), tone[Math.floor(rnd(0, 5))], { a: rnd(0.5, 0.8), bleed: 1.4, layers: 5, bloom: 1 });
      if (bare || rnd() < 0.6) ink(P(top), 1.4, { a: bare ? 0.5 : 0.6, over: 0, wob: 0.5, gap: 0.3 });
    }
  }); seed = 1254109732;
  wash(P('36 325, 278 325, 806 326, 1150 326, 1150 334, 806 334, 278 334, 36 334'), '#4b2e22', { a: 0.5, bleed: 2, pool: 0 });
  // covered walk: shadow under the eave, wall, windows
  box('36 406, 1150 406, 1150 660, 36 660', '#e6d3ac', { base: '#fbf1da', line: 0, bloom: 8 }); wash(P('30 402, 1156 406, 1156 448, 860 452, 540 446, 30 446'), '#5d4c42', { a: 0.75, bleed: 5, pool: 0 }); wash(P('264 580, 1150 580, 1150 662, 264 662'), '#b89c70', { a: 0.4, bleed: 3, pool: 0 });
  box('30 395, 1156 396, 1156 409, 30 408', '#6b5f59', { line: 2 }); aside(613, () => { for (let x = 58; x < 1140; x += rnd(38, 70)) { const w = rnd(9.5, 12.5), h = rnd(7, 9); if (rnd() < 0.22) continue; if (rnd() < 0.3) { L(`${x} 408, ${x + 2} ${408 + h}, ${x + w - 2} ${408 + h}, ${x + w} 408`, 1.1, { a: 0.5 }); continue; } box(`${x} 408, ${x + w} 408, ${x + w - 2} ${408 + h}, ${x + 2} ${408 + h}`, ['#d8cbb8', '#c9b9a2'][+(rnd() < 0.4)], { line: rnd(0.9, 1.4), bleed: 0.6, layers: 5 }); } });
  for (const [a, b] of [[36, 170], [944, 1150]]) { box(`${a} 446, ${b} 446, ${b} 652, ${a} 652`, '#7f8985', { base: '#e2e6e0', line: 2.4, a: 0.85, shade: [[P(`${a} 560, ${(a + b) / 2} 540, ${b} 566, ${b} 652, ${a} 652`), '#6f8f68', { a: 0.55, bleed: 10 }]] }); L(`${(a + b) / 2} 447, ${(a + b) / 2} 651`, 4, { c: '#2f2a27' }); L(`${a + 2} 588, ${b - 2} 588`, 2.6, { c: '#2f2a27' }); aside(a + 7, () => { const w = b - a; if (a < 500) { wash(P(`${a + 4} 520, ${a + 40} 500, ${a + 84} 516, ${a + 128} 548, ${a + 130} 610, ${a + 60} 590, ${a + 6} 600`), '#587a62', { a: 0.36, bleed: 6, pool: 0.5 }); for (const [x, l] of [[18, 86], [27, 60], [96, 44]]) wash(P(`${a + x} 556, ${a + x + 7} 556, ${a + x + 7 + l * 0.34} ${556 - l}, ${a + x + l * 0.34} ${556 - l}`), '#eef2ec', { a: 0.4, bleed: 1.2, pool: 0, mode: 'source-over', dry: 0.5 }); scrub(P(`${a + 72} 595, ${b - 3} 592, ${b - 3} 648, ${a + 90} 648`), 2.3, { step: 7, a: 0.32, c: '#33463c' }); }
    else { wash(P(`${a + 90} 470, ${a + 150} 456, ${b - 3} 476, ${b - 3} 540, ${a + 160} 556, ${a + 104} 530`), '#6d8b95', { a: 0.34, bleed: 7, pool: 0.5 }); wash(P(`${a + 8} 590, ${a + 60} 560, ${a + 98} 596, ${a + 90} 648, ${a + 8} 648`), '#46684f', { a: 0.42, bleed: 5, pool: 0.6 }); scrub(P(`${a + 4} 450, ${a + 70} 450, ${a + 40} 520, ${a + 4} 540`), 2.35, { step: 8, a: 0.28, c: '#33463c' }); wash(P(`${b - 60} 640, ${b - 46} 640, ${b - 12} 560, ${b - 24} 560`), '#eef2ec', { a: 0.34, bleed: 1.4, pool: 0, mode: 'source-over', dry: 0.5 }); } }); }
  // the cafe: light on inside
  box('352 456, 784 458, 784 650, 352 650', '#f0bd52', { base: '#fff3c9', line: 0, bloom: 9, shade: [[P('352 600, 784 600, 784 652, 352 652'), '#b9772c', { a: 0.5, bleed: 8 }]] });
  g.save(); poly(g, P('354 458, 782 460, 782 648, 354 648')); g.clip();
  wash(P('360 466, 780 466, 776 520, 540 536, 364 520'), '#fff6d0', { a: 0.65, bleed: 9, mode: 'source-over', pool: 0 }); box('352 566, 470 566, 470 654, 352 654', '#a9744a', { line: 1.4 }); L('352 566, 470 566', 2.6); aside(41, () => { for (let x = 359; x < 468; x += rnd(6, 24)) L(`${x} ${rnd(568, 584)}, ${x + rnd(-0.6, 0.6)} ${rnd(612, 650)}`, rnd(0.7, 1.3), { a: rnd(0.3, 0.55), lift: 0.1 }); scrub(P('438 568, 470 568, 470 650, 448 650'), 2.1, { step: 5.5, a: 0.32 }); });
  box('624 556, 784 556, 784 654, 624 654', '#8fb3a2', { base: '#e3eee4', line: 1.5 }); aside(43, () => { wash(P('626 560, 668 558, 660 590, 672 614, 626 614'), '#5b8a7c', { a: 0.42, bleed: 3, pool: 0.7 }); wash(P('716 557, 748 557, 742 614, 726 612'), '#4f7a69', { a: 0.34, bleed: 2.4, pool: 0.6 }); for (let x = 634; x < 780; x += rnd(9, 23)) L(`${x} 558, ${x + rnd(-0.5, 0.5)} ${rnd() < 0.3 ? rnd(580, 600) : 616}`, rnd(0.8, 1.6), { a: rnd(0.4, 0.75), lift: 0.08 }); scrub(P('756 560, 782 558, 782 614, 766 612'), 2.2, { step: 5, a: 0.36, c: '#3d5c50' }); }); box('624 616, 784 616, 784 626, 624 626', '#6f9888', { base: '#cfe0d4', line: 1.3 });
  for (const [x, k] of [[652, 0.23], [706, 0.26], [752, 0.24], [386, 0.22]]) { const [a, b] = Q(x, x < 500 ? 566 : 556); scaled(a, b - 62 * k, k, () => basketPlant(0, 0, 1, 5)); }
  for (const [x, y, r] of [[398, 500, 22], [470, 488, 15], [668, 498, 20], [738, 488, 14]]) { const [a, b] = Q(x, y); rattan(a, b, r, Q(0, 458)[1]); } g.restore();
  for (const s of ['354 460, 354 650', '782 460, 782 650', '448 460, 448 650', '532 460, 532 650', '622 460, 622 650', '702 460, 702 650']) L(s, 6, { c: '#2f2a27', taper: 0, wob: 0.15, lift: 0 }); L('350 460, 786 461', 7, { c: '#2f2a27', taper: 0 }); L('352 600, 532 600', 4, { c: '#2f2a27', taper: 0 }); L('622 600, 784 600', 4, { c: '#2f2a27', taper: 0 }); L('352 650, 786 650', 5, { c: '#2f2a27', taper: 0 });
  // the door, kept to a first sketch: a dark frame, plain glass, a handle. Lines run past the corners and the paint misses them a little
  aside(501, () => {
    const rule = (a, b, w = 1.8, o) => pull(Q(...a), Q(...b), w, { c: '#3a302a', again: 0.8, ...o }), frame = (x0, y0, x1, y1, w) => { rule([x0, y0], [x1, y0], w); rule([x1, y0], [x1, y1], w); rule([x1, y1], [x0, y1], w); rule([x0, y1], [x0, y0], w); };
    g.fillStyle = '#fbeecb'; poly(g, P('535 463, 619 463, 619 649, 535 649')); g.fill();
    wash(P('550 501, 604 500, 605 622, 549 623'), '#f0cd85', { a: 0.7, bleed: 3, dry: 0.4, bloom: 4 });
    wash(P('536 464, 618 464, 618 480, 536 480'), '#f0bd52', { a: 0.6, bleed: 2, dry: 0.3 });
    // one flat pass of brown for the frame, let run a little over the line
    for (const q of ['538 483, 616 482, 616 495, 538 495', '538 483, 549 483, 548 648, 537 648', '605 483, 617 483, 617 648, 606 648', '538 625, 616 624, 616 648, 538 648']) wash(P(q), '#7d6657', { a: 0.85, bleed: 1.5, dry: 0.3, bloom: 2, raw: true });
    frame(537, 482, 617, 648, 2.1); frame(549, 495, 605, 624, 1.6);
    // glass: two quick slants
    rule([566, 584], [580, 552], 1.1, { a: 0.4, again: 0 }); rule([572, 592], [592, 548], 1.1, { a: 0.4, again: 0 });
    { const [a, b] = Q(577, 532); logo(a, b, 25, '#5a3320'); }
    rule([599.5, 562], [599.5, 594], 3, { again: 0 });
  }); seed = 181676731;
  // paving, then the brick piers standing on it
  wash(P('10 652, 540 650, 1170 652, 1190 720, 1150 774, 600 786, 60 776, 0 730'), '#d6c8b2', { a: 0.85, bleed: 8, dry: 0.36, bloom: 8 }); L('30 660, 350 660', 1.6, { a: 0.6 }); L('786 660, 1156 660', 1.6, { a: 0.6 }); for (const s of ['300 662, 262 772', '540 662, 540 780', '776 662, 806 776', '40 706, 1150 708']) L(s, 1.1, { a: 0.3, gap: 0.3 });
  // a mat, just blocked in
  aside(77, () => { const m = P('534 666, 620 666, 634 688, 520 688'); wash(m, '#a9835c', { a: 0.6, bleed: 3, dry: 0.4 }); sides(m, 1.6, { a: 0.7 }); });
  // brick posts: painted bricks in loose groups, a few only sketched, the wall left plain between them
  for (const [x, groups] of [[174, [[20, 486, 1], [62, 548, 1.15], [22, 622, 1.2], [70, 648, 0.7]]], [860, [[64, 490, 1], [20, 552, 1.1], [60, 616, 1.2], [14, 654, 0.7]]]]) aside(x + 3, () => {
    wash(P(`${x - 6} 690, ${x + 100} 688, ${x + 146} 694, ${x + 120} 704, ${x - 20} 706`), '#6d5a48', { a: 0.5, bleed: 5, pool: 0 }); box(`${x - 12} 668, ${x + 96} 668, ${x + 102} 698, ${x - 18} 698`, '#cfc6b8', { base: '#f4efe4', line: 2 });
    box(`${x} 440, ${x + 84} 440, ${x + 84} 668, ${x} 668`, '#d2a088', { base: '#f3e3d6', line: 0, bloom: 7, a: 0.85 });
    const HI = 11.6, WI = 20; for (let r = 0, y = 442; y < 660; y += HI, r++) for (let a = x + 1 - (r % 2) * WI * 0.5; a < x + 80; a += WI) {
      const l = Math.max(a, x + 1) + rnd(0, 1.6), w = Math.min(a + WI, x + 83) - l - rnd(1.6, 3.4), z = y + rnd(-0.8, 0.8), d = Math.min(...groups.map(([u, v, k]) => Math.hypot((l + w / 2 - x - u) / (30 * k), (z + 5 - v) / (25 * k)))); if (w < 5 || d > 1.3 || (d > 0.85 && rnd() < 0.5)) continue;
      const q = P([[l, z + 1.6], [l + w * 0.5, z + 1.1], [l + w, z + 1.7], [l + w, z + HI - 2.2], [l + w * 0.5, z + HI - 1.7], [l, z + HI - 2.1]]), bare = d > 0.75 && rnd() < 0.55;
      if (!bare) wash(q, ['#a9614a', '#b56a4e', '#9a5340', '#c07a5c'][Math.floor(rnd(0, 4))], { a: rnd(0.55, 0.85), bleed: 1.1, layers: 5, bloom: 0 });
      if (bare || rnd() < 0.4) ink(corners(q, 1.5), 1.1, { closed: true, a: bare ? 0.5 : 0.55, gap: 0.5, wob: 0.3 }); else if (rnd() < 0.5) ink(P([[l - 1, z + HI - 1], [l + w * 0.5, z + HI - 1.3], [l + w + 1.5, z + HI - 0.8]]), 1, { a: 0.45, over: 0 });
    }
    wash(P(`${x + 57} 440, ${x + 86} 440, ${x + 86} 668, ${x + 61} 668`), '#7a3c2a', { a: 0.34, bleed: 4, pool: 0 }); wash(P(`${x} 438, ${x + 84} 438, ${x + 84} 460, ${x} 455`), '#4b2e22', { a: 0.5, bleed: 4, pool: 0 }); sides(P(`${x} 440, ${x + 84} 441, ${x + 82} 668, ${x + 1} 667`), 2.2);
  }); seed = 874011917;
  // two picnic tables, two umbrellas, the same size as each other. Pole goes through the table to its foot on the ground
  const plank = (s, c = '#84553a') => { const p = P(s), q = p.map(([x, y]) => [x + gauss(1.2), y + gauss(1)]); lift(q, '#d9b48c'); wash(q, c, { a: 0.95, bleed: 1.8, dry: 0.26 }); sketch(q, 1.9, { closed: true, gap: 0.4 }); };
  const leg = (s, w = 7) => { const p = P(s).map(([x, y]) => [x + gauss(1), y + gauss(1)]); stroke(p, '#5b3a2a', w, { a: 0.95, dry: 0.12, mode: 'source-over' }); ink(p.map(([x, y]) => [x + w * 0.45, y]), 1.6, { gap: 0.4, wob: 0.3 }); ink(p.map(([x, y]) => [x - w * 0.5, y]), 1.1, { a: 0.6, gap: 0.8, wob: 0.3 }); };
  const set = (x, y, v) => {
    wash(P(`${x - 124} ${y + 84}, ${x - 30} ${y + 80}, ${x + 130} ${y + 86}, ${x + 158} ${y + 94}, ${x + 20} ${y + 102}, ${x - 128} ${y + 98}`), '#6d5a48', { a: 0.5, bleed: 7, pool: 0 });
    plank(`${x - 56 + v} ${y + 35}, ${x} ${y + 34}, ${x + 58 + v} ${y + 36}, ${x + 54 + v} ${y + 43}, ${x} ${y + 44}, ${x - 53 + v} ${y + 42}`);
    leg(`${x - 30 + v} ${y + 12}, ${x - 47} ${y + 50}, ${x - 65 + v} ${y + 88}`, 8); leg(`${x + 28} ${y + 12}, ${x + 48 - v} ${y + 50}, ${x + 64 + v} ${y + 90}`, 8); leg(`${x - 104} ${y + 58}, ${x} ${y + 57 + v * 0.4}, ${x + 102} ${y + 60}`, 6);
    ink(P([[x, y + 6], [x + 1, y + 86]]), 8, { c: '#38332f', taper: 0, over: 0, wob: 0.2 }); const f = round(...Q(x, y + 88), 21, 6, 0, 0.05); wash(f, '#4a4440', { a: 0.95, bleed: 1.6 }); ink(f, 1.6, { closed: true });
    const t = P([[x - 85, y + 1], [x - 60 + v, y - 8], [x - 6, y - 12], [x + 54, y - 9 + v * 0.3], [x + 84, y], [x + 78, y + 9], [x + 40, y + 15], [x - 12, y + 17], [x - 58, y + 13], [x - 80, y + 8]]); lift(t, '#d9b48c'); wash(t, '#84553a', { a: 0.95, bleed: 2.4, dry: 0.26, bloom: 5 }); wash(P([[x - 80, y + 8], [x - 12, y + 12], [x + 78, y + 8], [x + 40, y + 17], [x - 12, y + 19], [x - 58, y + 15]]), '#3f2418', { a: 0.6, bleed: 2, pool: 0 }); sketch(t, 2.1, { closed: true, gap: 0.3 }); for (const d of [-5, 0, 5]) ink(P([[x - 62 + rnd(-8, 8), y + d + rnd(-1, 1)], [x, y + d + rnd(-1, 1)], [x + 60 + rnd(-10, 8), y + d + rnd(-1, 1)]]), 1.1, { a: 0.5, gap: 1 });
    for (const s of [-1, 1]) { leg(`${x + s * 108} ${y + 62}, ${x + s * 111} ${y + 76}, ${x + s * 114} ${y + 91 + v * s * 0.4}`, 6); plank(`${x + s * 134} ${y + 55}, ${x + s * 104} ${y + 53 + v * 0.3}, ${x + s * 80} ${y + 56}, ${x + s * 77} ${y + 64}, ${x + s * 106} ${y + 66}, ${x + s * 133} ${y + 64}`); }
  };
  // umbrellas: same width and height, but the cloth hangs its own way on each
  const brolly = (x, y, foot, cloth, ribs, dark) => {
    const O = s => P(pts(s).map(([a, b]) => [x + a, y + b])); ink(P([[x, y + 50], [x + 0.5, (y + foot) / 2], [x, foot + 2]]), 8.5, { c: '#38332f', taper: 0, over: 0, wob: 0.2 });
    const c = O(cloth); lift(c, '#aeb8c2', 1.6); wash(c, '#4b5c70', { a: 0.95, bleed: 3, bloom: 7, dry: 0.26 }); for (const d of dark) wash(O(d), '#232d3a', { a: 0.5, bleed: 3.4, pool: 0 }); for (const r of ribs) ink(O(r), 1.7, { c: '#1f2327', a: 0.8, gap: 0.3 }); sketch(c, 2.3, { closed: true, gap: 0.3 }); const k = round(...Q(x, y - 3), 8, 7, 0, 0.08); wash(k, '#2b323c', { a: 1, bleed: 1.2 }); ink(k, 1.5, { closed: true });
  };
  set(352, 664, 0); set(806, 662, 5);
  brolly(352, 398, 664, '0 0, 44 10, 96 34, 146 62, 187 80, 160 85, 122 82, 92 88, 48 92, 8 87, -34 92, -78 89, -112 82, -152 86, -186 79, -138 56, -92 31, -44 9', ['0 0, -22 40, -56 91', '0 0, 14 46, 30 90', '0 0, 58 44, 108 84', '0 0, -66 40, -128 83'], ['0 0, -24 40, -56 90, -14 90, 30 90, 16 44', '0 0, 60 42, 108 84, 160 84, 184 80, 100 40']);
  brolly(806, 400, 664, '0 0, 50 12, 98 30, 142 54, 185 77, 164 86, 132 80, 98 86, 60 91, 22 86, -20 90, -66 93, -104 84, -144 83, -187 81, -146 60, -100 36, -48 11', ['0 0, -30 44, -72 92', '0 0, 6 48, 12 87', '0 0, 46 44, 84 88', '0 0, -74 44, -132 83', '0 0, 78 36, 140 82'], ['0 0, 8 46, 14 87, 50 90, 84 88, 48 44', '0 0, -76 44, -132 83, -160 82, -186 80, -100 40']);
}, { k: 1.25, seed: 19 });

pic('blossoms', 560, 760, () => { wash('90 160, 300 90, 480 170, 500 430, 430 600, 150 610, 60 420', '#a9bfa9', { a: 0.5, bleed: 15, bloom: 7, dry: 0.42 }); blossoms(262, 362, 1.42); }, { k: 1.4, seed: 41 });
pic('wall', 1800, 1100, () => {
  wash('-40 -40, 900 -50, 1840 -40, 1850 560, 1840 1140, 900 1150, -40 1140, -50 520', '#a3bba6', { a: 0.85, bleed: 8, bloom: 14, dry: 0.34 });
  // broad, thin passes of the same green coming in from the edges, each fading out before it reaches the middle
  const pass = (p, c, a, fade) => wash(p, c, { a, fade, pool: 0.25, bleed: 9, bloom: 4, dry: 0.42, layers: 12 });
  pass('-60 -60, 700 -60, 640 120, 420 330, 180 470, -60 520', '#8fae98', 0.34, [0, 0, 480, 330]); pass('1880 -60, 1880 640, 1640 600, 1400 380, 1180 210, 1100 -60', '#86a892', 0.32, [1800, 60, 1330, 330]);
  pass('-60 1160, -60 760, 260 800, 620 930, 1040 960, 1200 1160', '#93b09c', 0.36, [200, 1100, 420, 800]); pass('1880 1160, 1880 800, 1560 850, 1300 960, 1120 1160', '#a3b48e', 0.32, [1780, 1100, 1430, 860]);
  scrub([[1500, 330], [1790, 300], [1800, 560], [1600, 600]], 2.3, { step: 19, w: 1.5, a: 0.13, c: '#4c6554' }); scrub([[20, 330], [220, 300], [190, 480], [30, 520]], 2.3, { step: 17, w: 1.4, a: 0.13, c: '#4c6554' });
  // slats: straight, but cut from different wood, set at different gaps, one or two only pencilled in
  const slat = (x, w, e, how) => { const t = rnd(-1.5, 1.5), q = [[x - w, -20], [x + w, -20], [x + w + t, e + rnd(-3, 3)], [x - w + t, e + rnd(-3, 3)]]; if (how) { ink([q[0], q[3], q[2], q[1]].flatMap((v, i, l) => (i ? [[(v[0] + l[i - 1][0]) / 2, (v[1] + l[i - 1][1]) / 2], v] : [v])), 1.6, { a: 0.42, lift: 0.15 }); return; }
    lift(q, '#ecd9b6', 0.6); wash(q, ['#a77c4c', '#b68c5c', '#976d41', '#ae8351'][Math.floor(rnd(0, 3.99))], { a: rnd(0.68, 0.92), bleed: 1.4, raw: true, pool: 0.7, dry: 0.34, bloom: 4 }); if (rnd() < 0.6) wash([[x, -20], [x + w, -20], [x + w, e * rnd(0.5, 1)], [x + w * 0.3, e * rnd(0.3, 0.9)]], '#6d4a2a', { a: 0.34, bleed: 2, pool: 0 });
    ink([q[1], [x + w + t / 2, e / 2], q[2]], rnd(1.4, 2.3), { a: 0.66, lift: 0.12 }); if (rnd() < 0.7) ink([q[0], [x - w + t / 2, e / 2], q[3]], rnd(0.9, 1.6), { a: 0.5, lift: 0.3 }); ink([q[3], q[2]], 1.7, { over: 3, a: 0.7 }); if (rnd() < 0.5) ink([[x + rnd(-4, 4), rnd(-10, e * 0.3)], [x + rnd(-3, 3), e * 0.6], [x + rnd(-3, 3), e * rnd(0.7, 0.95)]], 1, { c: '#6d4a2a', a: 0.4, lift: 0.1 }); };
  for (const v of [[22, 11, 236], [70, 9, 268], [128, 12, 184], [186, 10, 160, 1], [246, 9, 118], [302, 12, 96], [364, 8, 130]]) slat(...v); for (const v of [[1506, 9, 98], [1546, 11, 136], [1590, 9, 184, 1], [1622, 12, 196], [1672, 9, 262], [1706, 11, 214], [1752, 10, 356], [1794, 12, 284]]) slat(...v);
}, { k: 1, seed: 57 });
