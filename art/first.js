// The drinks, in the first hand they were drawn in: its own pen, its own cup. Kept apart from brush.js on purpose,
// so changing how the rest of the art is drawn never changes the drinks.
const FIRST = (() => {
let cv, g, W, H, K, X0 = 0, Y0 = 0, seed = 7;
const art = {}, pic = (name, w, h, draw, o = {}) => { art[name] = { w, h, k: 1.375, seed: 7, paper: PAPER, draw, ...o }; };
/** Pick this hand up at the same desk, and hand the desk back afterwards. */
const by = draw => (...a) => { [cv, g, W, H, K, X0, Y0, seed] = desk(); draw(...a); desk([cv, g, W, H, K, X0, Y0, seed]); };
const rnd = (a = 0, b = 1) => { seed = (seed * 48271) % 2147483647; return a + ((b - a) * seed) / 2147483647; };
const gauss = s => s * Math.sqrt(-2 * Math.log(rnd(1e-6, 1))) * Math.cos(6.2832 * rnd());
const pts = s => (typeof s === 'string' ? s.trim().split(/\s*,\s*/).map(p => p.split(/\s+/).map(Number)) : s);
const at = (s, x, y, k = 1, rot = 0) => { const c = Math.cos(rot) * k, n = Math.sin(rot) * k; return pts(s).map(([a, b]) => [x + a * c - b * n, y + a * n + b * c]); };

/** Smooth curve through points. */
function curve(p, closed = false, step = 7) {
  p = pts(p); const out = [], m = p.length, get = i => (closed ? p[(i + m) % m] : p[Math.max(0, Math.min(m - 1, i))]);
  for (let i = 0; i < (closed ? m : m - 1); i++) {
    const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)], q = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < q; j++) { const t = j / q, u = t * t, v = u * t; out.push([0, 1].map(z => 0.5 * (2 * b[z] + (c[z] - a[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * u + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * v))); }
  }
  if (!closed) out.push(p[m - 1]);
  return out;
}
const poly = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
function deform(p, amp, rounds) {
  for (let r = 0; r < rounds; r++) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; const t = rnd(0.35, 0.65); o.push(a, [a[0] + (b[0] - a[0]) * t + gauss(amp), a[1] + (b[1] - a[1]) * t + gauss(amp)]); } p = o; amp *= 0.62; }
  return p;
}
let grain;
function paperGrain() {
  if (grain) return grain;
  const c = document.createElement('canvas'); c.width = c.height = 320; const x = c.getContext('2d'), d = x.createImageData(320, 320), v = new Float32Array(102400);
  for (let i = 0; i < v.length; i++) v[i] = rnd();
  for (let y = 0; y < 320; y++) for (let q = 0; q < 320; q++) { let s = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]) s += v[((y + b) % 320) * 320 + ((q + a) % 320)]; const i = (y * 320 + q) * 4; d.data[i + 3] = Math.max(0, Math.min(255, (s / 6 - 0.4) * 620)); }
  x.putImageData(d, 0, 0); return (grain = c);
}
/** Watercolour wash. bleed: how far the edge wanders. pool: darker rim. dry: how much paper shows. */
function wash(p, color, { a = 0.75, bleed = 4, layers = 16, pool = 0.4, dry = 0.22, bloom = 3, closed = true, raw = false, mode = 'multiply', fade } = {}) {
  const base = raw ? pts(p) : curve(p, closed, Math.max(9, bleed * 3.4)), xs = base.map(q => q[0]), ys = base.map(q => q[1]);
  const x0 = Math.max(X0, Math.min(...xs) - bleed * 6 - 6), y0 = Math.max(Y0, Math.min(...ys) - bleed * 6 - 6), x1 = Math.min(W, Math.max(...xs) + bleed * 6 + 6), y1 = Math.min(H, Math.max(...ys) + bleed * 6 + 6);
  if (x1 <= x0 || y1 <= y0) return;
  const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * K); c.height = Math.ceil((y1 - y0) * K);
  const t = c.getContext('2d'); t.scale(K, K); t.translate(-x0, -y0); t.fillStyle = t.strokeStyle = color;
  const body = deform(base, bleed * 0.55, 1), size = Math.max(x1 - x0, y1 - y0);
  for (let i = 0; i < layers; i++) {
    const q = deform(body, bleed * (i % 4 === 0 ? 1.5 : 0.7), 2); poly(t, q); t.globalAlpha = 2.1 / layers; t.fill();
    if (i % 5 === 0) { t.globalAlpha = pool * 0.35; t.lineWidth = Math.min(3.4, 1 + size / 160); t.stroke(); }
  }
  t.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < bloom; i++) { const x = rnd(x0, x1), y = rnd(y0, y1), r = size * rnd(0.12, 0.34), q = t.createRadialGradient(x, y, r * 0.1, x, y, r); q.addColorStop(0, 'rgba(0,0,0,.42)'); q.addColorStop(0.7, 'rgba(0,0,0,.16)'); q.addColorStop(1, 'rgba(0,0,0,0)'); t.globalAlpha = 1; t.fillStyle = q; t.fillRect(x0, y0, x1 - x0, y1 - y0); }
  t.globalAlpha = dry; t.fillStyle = t.createPattern(paperGrain(), 'repeat'); t.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (fade) { const q = t.createLinearGradient(...fade); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); t.globalAlpha = 1; t.fillStyle = q; t.fillRect(x0, y0, x1 - x0, y1 - y0); }
  g.save(); g.globalCompositeOperation = mode; g.globalAlpha = a; g.drawImage(c, x0, y0, x1 - x0, y1 - y0); g.restore();
}
/** Lift back to bare paper, for anything sitting in front. */
const lift = (p, c = PAPER, bleed = 1.4) => { g.fillStyle = c; poly(g, deform(curve(p, true, 9), bleed, 1)); g.fill(); };
/** Pencil: short strokes laid end over end, each a little off the last, pressed harder in the middle.
 *  It has its own dice, so how a line is drawn never moves the thing being drawn. */
function graphite(q, w, a, dice) {
  const r = (m = 0, n = 1) => { dice = (dice * 48271) % 2147483647; return m + ((n - m) * dice) / 2147483647; }, n = q.length;
  g.save(); g.fillStyle = '#4f3b30';
  for (let pass = 0; pass < (w >= 1.6 ? 2 : 1); pass++) {
    for (let s = pass ? -Math.floor(r(0, 9)) : 0; s < n - 2;) {
      const e = Math.min(n - 1, s + Math.floor(r(8, 22))), b = Math.max(0, s), off = w < 1.6 ? 0.8 : pass ? 3 : 1.3, o0 = r(-off, off), o1 = r(-off, off), wide = Math.min(1.9, 0.5 + w * 0.46) * r(0.65, 1.15) * (pass ? 0.7 : 1), press = r(0.5, 1) * (pass ? 0.75 : 1);
      if (e - b > 1 && (!pass || r() < 0.7)) {
        // the hand cuts bends a little short, and carries on past where the stroke should stop
        const flat = r(0.05, 0.3), line = []; for (let i = b; i <= e; i++) { const t = (i - b) / (e - b), A = q[Math.max(0, i - 1)], B = q[Math.min(n - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, o = o0 + (o1 - o0) * t, z = [0, 1].map(k => { const c = q[b][k] + (q[e][k] - q[b][k]) * t - q[i][k]; return Math.max(-2.2, Math.min(2.2, c * flat)); }); line.push([q[i][0] + z[0] - ((B[1] - A[1]) / l) * o, q[i][1] + z[1] + ((B[0] - A[0]) / l) * o]); }
        const past = (u, v, d) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [v[0] + ((v[0] - u[0]) / l) * d, v[1] + ((v[1] - u[1]) / l) * d]; }, reach = Math.min(7, w * 2.6); line.unshift(past(line[1], line[0], r(0, reach))); line.push(past(line.at(-2), line.at(-1), r(0, reach)));
        // one smooth pass of the lead, thin at both ends
        const L = [], R = [], m = line.length; for (let i = 0; i < m; i++) { const A = line[Math.max(0, i - 1)], B = line[Math.min(m - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, t = i / (m - 1), k = wide * 0.5 * (0.25 + 0.75 * Math.sin(Math.min(1, t * 0.86 + 0.14) * 3.14) ** 0.55) * r(0.8, 1.2), nx = (-(B[1] - A[1]) / l) * k, ny = ((B[0] - A[0]) / l) * k; L.push([line[i][0] + nx, line[i][1] + ny]); R.unshift([line[i][0] - nx, line[i][1] - ny]); }
        g.globalAlpha = Math.min(1, a * press); poly(g, [...L, ...R]); g.fill();
      }
      if (e >= n - 1) break;
      s = e + Math.round(r(-4, 2.4));
    }
  }
  g.restore();
}
let pen = false;
/** Pen line, or pencil when it is the outline of a drink. */
function ink(p, w = 2, { a = 0.85, c = INK, wob = 0.9, gap = 0.1, closed = false, taper = 0.12, over = 3 } = {}) {
  const lead = !pen && c === INK, dice = seed; let q = curve(p, closed, 5);
  if (closed) q = q.concat(q.slice(0, Math.min(q.length, 4 + Math.floor(rnd(0, 6)))).map(([x, y]) => [x + gauss(1.2), y + gauss(1.2)]));
  else if (over && q.length > 3) { const [e, f] = [q[q.length - 3], q[q.length - 1]], l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; q.push([f[0] + ((f[0] - e[0]) / l) * rnd(0, over), f[1] + ((f[1] - e[1]) / l) * rnd(0, over)]); }
  const n = q.length, f1 = rnd(0, 9), f2 = rnd(0, 9), f3 = rnd(0, 9); let skip = 0;
  g.save(); g.strokeStyle = c; g.lineCap = 'round';
  let prev = null;
  for (let i = 0; i < n; i++) {
    const t = i / Math.max(1, n - 1), [x, y] = q[i], o = wob * (Math.sin(i * 0.21 + f1) + 0.6 * Math.sin(i * 0.53 + f2)), z = q[Math.min(n - 1, i + 1)], b = q[Math.max(0, i - 1)], l = Math.hypot(z[0] - b[0], z[1] - b[1]) || 1;
    const cur = [x - ((z[1] - b[1]) / l) * o, y + ((z[0] - b[0]) / l) * o];
    if (skip > 0) skip--; else if (n > 14 && rnd() < gap * 0.12) skip = Math.floor(rnd(1, 4));
    if (prev && !skip) { const e = taper ? Math.min(1, 0.3 + t / taper, 0.3 + (1 - t) / taper) : 1; g.lineWidth = Math.max(0.35, w * e * (0.78 + 0.34 * Math.sin(i * 0.13 + f3) + rnd(-0.12, 0.12))); g.globalAlpha = a * rnd(0.8, 1); if (!lead) { g.beginPath(); g.moveTo(...prev); g.lineTo(...cur); g.stroke(); } }
    prev = cur;
  }
  g.restore();
  if (lead) graphite(q, w, a, dice);
}
/** Pen outline gone over twice, the second time not quite on the first. */
const sketch = (p, w = 2, o = {}) => { ink(p, w, o); ink(pts(p).map(([x, y]) => [x + gauss(1.7), y + gauss(1.7)]), w * 0.5, { ...o, a: 0.42, gap: 0.9 }); };
const pencil = (p, o = {}) => ink(p, 1.1, { a: 0.24, c: '#6d6258', wob: 1.6, gap: 0.4, over: 14, ...o });
/** One loaded brush stroke: bristles, dry at the end. */
function stroke(p, color, w, { a = 0.6, dry = 0.5, mode = 'multiply' } = {}) {
  const q = curve(p, false, 6), n = q.length, m = Math.max(4, Math.round(w / 1.5));
  g.save(); g.globalCompositeOperation = mode; g.strokeStyle = color; g.lineCap = 'round';
  for (let b = 0; b < m; b++) {
    const off = ((b + 0.5) / m - 0.5) * w + gauss(0.5), end = n * (1 - rnd(0, dry * 0.6)), st = Math.floor(rnd(0, dry * 0.12 * n)); g.lineWidth = (w / m) * rnd(1, 2); g.globalAlpha = a * rnd(0.35, 0.85); g.beginPath(); let up = true;
    for (let i = st; i < end; i++) { const A = q[Math.max(0, i - 1)], B = q[Math.min(n - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, x = q[i][0] - ((B[1] - A[1]) / l) * off, y = q[i][1] + ((B[0] - A[0]) / l) * off; if (i / n > 0.6 && rnd() < dry * 0.14) { up = true; continue; } up ? g.moveTo(x, y) : g.lineTo(x, y); up = false; }
    g.stroke();
  }
  g.restore();
}
const white = (p, w = 3, a = 0.85) => stroke(p, '#fffdf8', w, { a, dry: 0.5, mode: 'source-over' });
function spatter(x, y, r, color, n = 12, big = 3) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = color; for (let i = 0; i < n; i++) { const d = r * Math.sqrt(rnd()), t = rnd(0, 6.283); g.globalAlpha = rnd(0.25, 0.7); g.beginPath(); g.ellipse(x + Math.cos(t) * d, y + Math.sin(t) * d, big * rnd(0.2, 1), big * rnd(0.2, 0.8), rnd(0, 3), 0, 6.283); g.fill(); } g.restore(); }
/** A ring as a person draws it: lopsided. */
const round = (x, y, a, b = a, rot = 0, k = 0.03, n = 11) => { const s = rnd(0, 6.28), e = rnd(0, 6.28); return Array.from({ length: n }, (_, i) => { const t = s + (i / n) * 6.2832, q = 1 + k * Math.sin(t * 2 + e) + gauss(k * 0.4), u = Math.cos(t) * a * q, v = Math.sin(t) * b * q; return [x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]; }); };
const arc = (x, y, a, b, t0, t1, n = 9) => Array.from({ length: n }, (_, i) => { const t = t0 + ((t1 - t0) * i) / (n - 1); return [x + Math.cos(t) * a + gauss(0.6), y + Math.sin(t) * b + gauss(0.6)]; });
const built = (p, d = 5) => { p = pts(p); return p.flatMap((b, i) => { const a = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length], t = (q, k) => { const l = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1, m = Math.min(k, l * 0.3); return [b[0] + ((q[0] - b[0]) / l) * m, b[1] + ((q[1] - b[1]) / l) * m]; }; return [t(a, d), t(a, d * 0.3), t(c, d * 0.3), t(c, d)].map(([x, y]) => [x + gauss(0.35), y + gauss(0.35)]); }); };

function logo(x, y, r, c = '#6b4630') {
  const L = (p, w = 0.022) => ink(at(p, x, y, r / 100), Math.max(0.9, r * w), { c, wob: 0.3, gap: 0, over: 0, a: 0.9 });
  ink(round(x, y - r * 0.24, r * 0.4, r * 0.4, 0, 0.02), Math.max(0.8, r * 0.018), { c, wob: 0.3, closed: true, gap: 0, over: 0 });
  L('0 -52, 9 -47, 8 -37, 0 -33, -8 -38, -8 -47, 0 -52'); L('2 -51, -2 -43, 1 -34');
  L('0 -8, -4 -20, -14 -27, -26 -28, -23 -17, -13 -9, 0 -8'); L('0 -8, 5 -21, 15 -28, 26 -28, 23 -16, 12 -9, 0 -8'); L('0 -9, 1 2, 0 12'); L('1 4, 9 -2, 13 2, 6 7, 1 7'); L('0 8, -8 4, -12 8, -5 12, 0 11');
  rnd(); handName(g, x, y + r * 0.45, r * 0.36, c);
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

pic('berry-hibiscus', 640, 800, () => {
  wash('70 90, 300 44, 560 84, 602 320, 570 580, 320 610, 60 580, 40 320', '#efd9cc', { a: 0.6, bleed: 12, bloom: 7, dry: 0.4 }); table(566);
  cup(316, 226, 129, 424, { fill: '#cf3f60', deep: '#8c1737', after: (T, R, h) => {
    wash(T(`${-R} ${h * 0.5}, 0 ${h * 0.42}, ${R} ${h * 0.5}, ${R} ${h + 20}, ${-R} ${h + 20}`), '#a81f43', { a: 0.6, bleed: 16, pool: 0 }); iceGaps(T, R, 26, 150, '#8c1c3c', 20);
    for (const s of [`${-R * 0.5} 34, ${-R * 0.3} 90, ${-R * 0.46} 170`, `${R * 0.3} 30, ${R * 0.4} 110`]) stroke(T(s), '#f2a3b2', 15, { a: 0.4, mode: 'source-over', dry: 1 });
  }, top: (T, R) => { const s = round(...T([[0, 0]])[0], R * 0.98, 13, 0, 0.02); lift(s, '#f8dfe0'); wash(s, '#dd5a74', { a: 0.75, bleed: 2 }); rim(T, R); } });
  raspberry(508, 668, 1.1, 0.3); raspberry(566, 706, 0.95, -0.5); blueberry(118, 690, 21); blueberry(160, 716, 19); raspberry(82, 726, 1, 0.9);
}, { seed: 21 });

pic('horchata', 640, 800, () => {
  wash('70 90, 300 44, 560 84, 602 330, 570 580, 320 612, 60 580, 40 330', '#f0dfc0', { a: 0.6, bleed: 12, bloom: 7, dry: 0.4 }); table(570);
  cup(322, 238, 126, 404, { fill: '#e0c293', deep: '#a97c4c', tilt: -0.012, after: (T, R, h) => {
    wash(T(`${-R} ${h * 0.42}, ${-R * 0.4} ${h * 0.48}, ${R * 0.3} ${h * 0.4}, ${R} ${h * 0.46}, ${R} ${h + 20}, ${-R} ${h + 20}`), '#c08d58', { a: 0.6, bleed: 16, pool: 0 });
    for (const s of [`${-R * 0.5} ${h * 0.26}, ${-R * 0.58} ${h * 0.46}, ${-R * 0.5} ${h * 0.64}`, `${R * 0.3} ${h * 0.3}, ${R * 0.24} ${h * 0.5}`]) stroke(T(s), '#fbefd8', 16, { a: 0.5, mode: 'source-over', dry: 1 }); iceGaps(T, R, 30, 180, '#94683f', 22);
  }, top: (T, R) => { const s = round(...T([[0, 0]])[0], R * 0.98, 13, 0, 0.02); lift(s, '#fffaf0'); wash(s, '#ead6b2', { a: 0.6, bleed: 2 }); const [q] = T([[0, 0]]); g.save(); poly(g, curve(s, true, 6)); g.clip(); for (const d of [-44, 4, 48]) spatter(q[0] + d, q[1], 34, '#8a4c22', 34, 2.4); g.restore(); rim(T, R); } });
  canela(134, 700, 1.05, 0.14); canela(166, 728, 0.95, -0.08); rice([[486, 690, 0.3], [512, 704, -0.5], [534, 688, 0.9], [556, 708, 0.1], [500, 724, -0.2], [540, 728, 0.6], [574, 692, -0.7], [470, 712, 0.9], [586, 720, 0.4]]);
}, { seed: 52 });

/** The two that also stand on the table in the big painting. */
const mocha = { fill: '#b58763', deep: '#7b4c30', tilt: -0.015, after: (T, R, h) => { iceGaps(T, R, 22, 150, '#6a3c25', 30); iceGaps(T, R, 150, 200, '#8a5a3b', 7); stroke(T([[-R * 0.5, 40], [-R * 0.2, 90], [-R * 0.4, 190]]), '#e6cba8', 13, { a: 0.4, mode: 'source-over', dry: 0.9 }); }, top: (T, R) => { rim(T, R); cream(T, R, 'cocoa'); ink(T(arc(0, 0, R * 1.03, 12, 0.1, 3.05)), 2.4, { gap: 0.3 }); } }, matcha = { fill: '#e3bdb0', deep: '#b98a80', after: (T, R, h) => {
    wash(T(`${-R * 0.86} 118, ${-R * 0.5} 150, ${-R * 0.2} 118, ${R * 0.1} 168, ${R * 0.4} 126, ${R * 0.86} 156, ${R * 0.8} ${h * 0.5}, ${R * 0.7} ${h - 10}, 0 ${h + 8}, ${-R * 0.7} ${h - 8}, ${-R * 0.79} ${h * 0.5}`), '#8aa353', { a: 0.95, bleed: 7, layers: 18 });
    wash(T(`${-R * 0.6} ${h * 0.7}, ${R * 0.7} ${h * 0.62}, ${R * 0.7} ${h - 6}, 0 ${h + 6}, ${-R * 0.68} ${h - 8}`), '#5d7a35', { a: 0.6, bleed: 14, pool: 0 });
    for (const s of [`${-R * 0.62} 110, ${-R * 0.66} 170, ${-R * 0.58} 240`, `${R * 0.02} 116, ${-R * 0.03} 190, ${R * 0.04} 226`, `${R * 0.6} 120, ${R * 0.62} 200`]) stroke(T(s), '#efd3c6', 15, { a: 0.5, mode: 'source-over', dry: 1 });
    iceGaps(T, R, 24, 62, '#a5566a', 11); iceGaps(T, R, 70, 130, '#9a7a62', 8);
  }, top: (T, R) => { const s = round(...T([[0, 0]])[0], R * 0.98, 12, 0, 0.02); lift(s, '#f8e4db'); wash(s, '#e8b9b0', { a: 0.6, bleed: 2 }); rim(T, R); } };
pic('mexican-mocha', 640, 800, () => {
  wash('90 90, 330 50, 560 100, 590 340, 560 540, 300 560, 70 520, 50 300', '#d9c09b', { a: 0.55, bleed: 14, bloom: 7, dry: 0.4 }); table(570);
  cup(330, 268, 124, 400, mocha);
  for (const [x, y, r] of [[122, 690, -0.3], [176, 722, 0.25], [520, 716, 0.5]]) { const s = at('-34 -18, 24 -24, 36 12, -22 22', x, y, 1, r); lift(s, '#ead3b8'); wash(s, '#6b3820', { a: 0.92, bleed: 2 }); wash(at('-22 22, 36 12, 37 23, -20 34', x, y, 1, r), '#3d1c0f', { a: 0.9, bleed: 1.5 }); sketch(s, 1.8, { closed: true }); ink(at('-20 -9, 16 -13, 23 7, -13 13', x, y, 1, r), 1.2, { closed: true, a: 0.6 }); }
}, { seed: 33 });

pic('strawberry-matcha', 640, 800, () => {
  wall(300, 612, 500, [[380, 190], [420, 330, 12], [470, 250], [520, 440, 13], [566, 380]]); wash('60 120, 290 80, 310 480, 70 520, 40 300', '#e9dccb', { a: 0.5, bleed: 12 }); table(560);
  cup(318, 250, 130, 404, matcha);
  for (const [x, y, k, r] of [[120, 668, 1, -0.5], [176, 712, 0.86, 0.7], [540, 706, 0.95, 0.2]]) berry(x, y, k, r);
}, { seed: 45 });
function berry(x, y, k, r) {
  const P = s => at(s, x, y, k, r), b = '-4 44, -26 24, -38 -4, -30 -24, -6 -29, 18 -28, 35 -14, 30 12, 14 34';
  wash(P('-20 34, 30 28, 70 40, 40 54, -10 52'), '#a88d74', { a: 0.4, bleed: 4, pool: 0 }); lift(P(b)); wash(P(b), '#d1473f', { a: 0.95, bleed: 2 }); wash(P('10 -26, 34 -12, 28 14, 4 40, 14 6'), '#8f1f2a', { a: 0.6, bleed: 5, pool: 0 }); white(P('-24 -10, -20 6'), 5, 0.6);
  for (let i = 0; i < 13; i++) { const q = P([[rnd(-24, 22), rnd(-18, 26)]])[0]; ink([[q[0], q[1]], [q[0] + 1, q[1] + 4]], 1.8, { c: '#f7dfae', over: 0, wob: 0 }); }
  sketch(P(b), 1.8, { closed: true }); for (const [a, l] of [[-2.7, 24], [-2.1, 27], [-1.5, 24], [-0.8, 28], [-0.3, 22]]) { const u = at(`0 0, ${l * 0.5} -6, ${l} -2, ${l * 0.5} 5`, ...P([[0, -28]])[0], k, a + r); wash(u, '#6f8f45', { a: 0.95, bleed: 1.4, layers: 8 }); ink(u, 1.1, { closed: true, a: 0.7 }); }
}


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

// ---------- the Mexican mocha in pieces, on clear canvas, so the page can lift them apart ----------
const LR = 124, layer = (name, h, draw, seed) => pic('mocha-' + name, 420, h, draw, { k: 2, seed, paper: null });
/** A slab of drink: oval top, uneven bottom, drips where it pulled away. */
function slab(y, rt, rb, h, top, body, deep, drips) {
  const x = 210, ry = rt * 0.17, low = Array.from({ length: 13 }, (_, i) => { const t = i / 12, u = Math.cos(t * Math.PI), d = drips[i % drips.length]; return [x + u * rb, y + h + Math.sin(t * Math.PI) * rb * 0.17 + d]; });
  const side = [[x - rt, y], [x - (rt + rb) / 2 - 1, y + h * 0.5], ...low.slice().reverse(), [x + (rt + rb) / 2 + 1, y + h * 0.5], [x + rt, y], [x + rt * 0.5, y + ry * 0.86], [x, y + ry], [x - rt * 0.5, y + ry * 0.86]];
  lift(side); wash(side, body, { a: 0.95, bleed: 2, layers: 14, bloom: 4 }); wash([[x + rt * 0.35, y + ry], [x + rt * 0.98, y + 3], [x + rb * 0.98, y + h], [x + rb * 0.4, y + h + rb * 0.14], [x + rb * 0.55, y + h * 0.5]], deep, { a: 0.6, bleed: 6, pool: 0 });
  sketch(side.slice(0, 17), 2.2, { gap: 0.25 });
  const o = round(x, y, rt, ry, 0, 0.01, 14); lift(o); wash(o, top, { a: 0.95, bleed: 1.6 }); sketch(o, 2, { closed: true, gap: 0.4 }); white([[x - rt * 0.85, y + 16], [x - (rt * 0.5 + rb * 0.36), y + h * 0.7]], 6, 0.5);
  return o;
}
layer('cocoa', 200, () => { g.translate(0, 32);
  spatter(210, 70, 92, '#5a2d18', 190, 4); spatter(210, 74, 60, '#7a3f22', 90, 6);
  for (const [x, y, r] of [[140, 52, 0.4], [262, 40, -0.5], [286, 86, 0.2], [176, 94, -0.2]]) { const s = at('-22 -3, -8 -9, 10 -8, 24 -1, 12 5, -8 3', x, y, 1, r); lift(s, '#d9b08a', 0.6); wash(s, '#6b3820', { a: 0.95, bleed: 1.4 }); ink(s, 1.4, { closed: true }); }
  const c = at('-58 -9, 0 -12, 58 -8, 60 8, 0 11, -57 9', 214, 66, 1, -0.16); lift(c); wash(c, '#a9622f', { a: 0.95, bleed: 1.6 }); stroke(at('-54 5, 0 7, 54 4', 214, 66, 1, -0.16), '#5e2c14', 5, { a: 0.6 }); sketch(c, 1.8, { closed: true }); ink(at('-56 -2, 6 -4, 55 -1', 214, 66, 1, -0.16), 1, { a: 0.6 });
}, 3);
layer('cream', 170, () => { const T = p => at(p, 210, 132); wash(T('-118 10, 118 8, 90 24, 0 28, -92 24'), '#c2ab95', { a: 0.5, bleed: 5, pool: 0 }); cream(T, LR, 'plain'); ink(T(arc(0, 2, LR * 0.98, 15, 0.1, 3.05)), 2.1); }, 9);
layer('milk', 260, () => { const o = slab(34, 114, 104, 132, '#fbf0dc', '#f2dfc2', '#c9a47c', [2, 14, 34, 12, 3, 8, 24, 52, 20, 6, 4, 18, 3]); for (const s of ['130 60, 150 110, 138 160', '196 62, 186 120, 204 176', '262 60, 274 116, 260 150']) stroke(s, '#c89a6c', 9, { a: 0.4, dry: 0.9 }); }, 15);
layer('ice', 190, () => { for (const [x, y, k, r] of [[128, 78, 1, -0.3], [286, 70, 1.05, 0.35], [206, 56, 1.15, 0.1], [162, 128, 1.05, 0.28], [250, 126, 1.12, -0.22]]) {
  const P = s => at(s, x, y, k, r), all = '-34 -20, 0 -34, 34 -22, 35 20, 2 38, -33 22', q = built(P(all), 9); lift(q, '#fbfaf4'); wash(q, '#c3d3d0', { a: 0.75, bleed: 3, bloom: 5 }); wash(built(P('0 -6, 34 -22, 35 20, 2 38'), 5), '#8fa9a6', { a: 0.6, bleed: 3 }); wash(P('-22 -18, 2 -28, 22 -20, 0 -10'), '#fffefa', { a: 0.8, bleed: 3, mode: 'source-over' }); sketch(q, 2, { closed: true }); ink(P('-34 -20, 0 -6, 34 -22'), 1.7); ink(P('0 -6, 2 38'), 1.7); white(P('-24 -6, -22 12'), 5, 0.8); } }, 21);
layer('espresso', 240, () => { slab(34, 105, 97, 112, '#b06a35', '#6d3c20', '#2f150a', [4, 20, 8, 30, 58, 24, 6, 14, 5, 34, 12, 4, 3]); const o = round(206, 33, 84, 12, 0, 0.03); wash(o, '#d99a58', { a: 0.6, bleed: 4, mode: 'source-over' }); for (let i = 0; i < 20; i++) ink(round(210 + rnd(-84, 84), 34 + rnd(-9, 10), rnd(2, 5), rnd(1.5, 3)), 1, { closed: true, a: 0.6, wob: 0, over: 0 }); }, 27);
layer('chocolate', 210, () => { slab(56, 98, 91, 66, '#5b2c17', '#4a2212', '#1f0b05', [3, 10, 28, 14, 5, 40, 16, 4, 20, 8, 3, 12, 2]); for (const [x, y, r] of [[176, 48, -0.25], [236, 44, 0.3], [208, 60, 0.05]]) { const P = s => at(s, x, y, 0.95, r), q = built(P('-34 -16, 26 -22, 36 10, -24 18'), 6); lift(q, '#d9b08a'); wash(q, '#7a4023', { a: 0.95, bleed: 1.6 }); wash(built(P('-24 18, 36 10, 36 21, -23 30'), 4), '#3d1c0f', { a: 0.95, bleed: 1.2 }); sketch(q, 1.8, { closed: true }); ink(built(P('-22 -9, 18 -13, 24 6, -15 11'), 4), 1.2, { closed: true, a: 0.7 }); } }, 33);
layer('cup', 470, () => {
  const y = 26, h = 400, b = LR * 0.71, T = p => at(p, 210, y), side = s => [[LR, 0], [LR * 0.985, 12], [LR * 0.93, 22], [LR * 0.945, 40], [LR * 0.93, 54], [LR * 0.885, 62], [LR * 0.9, 78], [LR * 0.875, 96], [LR * 0.83, h * 0.45], [LR * 0.775, h * 0.72], [b * 1.02, h - 46], [b * 1.03, h - 24], [b * 0.95, h - 4]].map(([a, c]) => [s * a + gauss(1), c + gauss(1)]), l = side(-1), r = side(1), foot = [[-b * 0.5, h + 9], [0, h + 12], [b * 0.5, h + 8]];
  wash(T([...l, ...foot, ...r.slice().reverse()]), '#c9d3cb', { a: 0.3, bleed: 2, bloom: 6 }); wash(T([[LR * 0.6, 14], ...r, [b * 0.6, h + 6], [LR * 0.62, h * 0.5]]), '#8fa39a', { a: 0.34, bleed: 4, pool: 0 });
  const s = LR * 0.55, [px, py] = [206, y + h * 0.56], c = round(px, py, s, s * 1.02, 0, 0.018, 14); lift(c, '#fffcf6', 0.6); wash([[px + s * 0.2, py - s * 0.95], [px + s * 0.95, py - s * 0.2], [px + s * 0.75, py + s * 0.7], [px + s * 0.1, py + s], [px + s * 0.6, py + s * 0.2]], '#d8c6b0', { a: 0.45, bleed: 3, pool: 0 }); ink(c, 1.3, { closed: true, a: 0.5 }); logo(px, py, s * 0.94);
  sketch(T(l), 2.6, { gap: 0.2 }); sketch(T(r), 3, { gap: 0.12 }); ink(T([l[12], ...foot, r[12]]), 2.5); ink(T(arc(0, h - 30, b * 1.02, 12, 2.9, 0.4)), 1.2, { a: 0.45, gap: 1 }); for (const [yy, k] of [[24, 0.93], [60, 0.89], [95, 0.87]]) ink(T(arc(0, yy, LR * k, 11, 2.95, rnd(0.2, 1))), 1.3, { a: 0.5, gap: 0.9 });
  white(T([[-LR * 0.74, 104], [-LR * 0.7, h * 0.42], [-LR * 0.62, h * 0.72]]), 7, 0.7); white(T([[LR * 0.72, h * 0.6], [LR * 0.67, h * 0.8]]), 3, 0.6); rim(T, LR);
}, 39);

// ---------- the board over the door ----------
function sign() {
  const P = s => at(s, -48, -31, 1.4), W1 = (s, c, { base = '#fbf1df', line = 2, ...o } = {}) => { const q = built(P(s)); lift(q, base); wash(q, c, { a: 0.9, bleed: 1.8, ...o }); if (line) sketch(q, line, { closed: true, gap: 0.4, wob: 0.4 }); };
  for (const [x, s] of [[432, -1], [536, 1]]) { ink(P([[x, 183], [x + s * 10, 178], [x + s * 18, 184]]), 2.4); wash(P(round(x + s * 20, 189, 6, 5)), '#3d3632', { a: 1, bleed: 1 }); }
  W1('338 200, 480 199, 624 201, 623 211, 480 210, 339 211', '#7d716a'); W1('338 251, 480 250, 624 251, 623 261, 480 260, 339 262', '#7d716a'); W1('346 211, 480 210, 618 211, 617 250, 480 251, 346 251', '#a86434', { a: 0.95 }); wash(P('400 212, 480 224, 560 212, 580 250, 380 250'), '#ffd27a', { a: 0.5, bleed: 7, mode: 'source-over', pool: 0 });
  handName(g, 627, 306, 46, '#fffaf0', { a: 1 });
}

for (const n in art) PICS[n] = { ...art[n], draw: by(art[n].draw) };
return { mocha: by((x, y) => cup(x, y, 124, 400, mocha)), matcha: by((x, y) => cup(x, y, 130, 404, matcha)), sign: by(() => { pen = true; sign(); pen = false; }) };
})();
