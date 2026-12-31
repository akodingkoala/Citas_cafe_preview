// A small paint box for canvas. Washes are built from many thin, uneven layers; lines come from a nib that
// presses, skips and overshoots. Shapes are lists of points placed by eye.
const PAPER = '#fbf5ea', INK = '#4b3327';
let cv, g, W, H, K, X0 = 0, Y0 = 0, seed = 7;
const rnd = (a = 0, b = 1) => { seed = (seed * 48271) % 2147483647; return a + ((b - a) * seed) / 2147483647; };
const gauss = s => s * Math.sqrt(-2 * Math.log(rnd(1e-6, 1))) * Math.cos(6.2832 * rnd());
const pts = s => (typeof s === 'string' ? s.trim().split(/\s*,\s*/).map(p => p.split(/\s+/).map(Number)) : s);
const at = (s, x, y, k = 1, rot = 0) => { const c = Math.cos(rot) * k, n = Math.sin(rot) * k; return pts(s).map(([a, b]) => [x + a * c - b * n, y + a * n + b * c]); };

/** Everything on the desk, to lend to another hand and take back. */
const desk = v => (v ? ([cv, g, W, H, K, X0, Y0, seed] = v) : [cv, g, W, H, K, X0, Y0, seed]);
function setup(w, h, k, s, paper) {
  cv = document.querySelector('canvas'); cv.width = w * k; cv.height = h * k; W = w; H = h; K = k; seed = s; STEADY = false;
  g = cv.getContext('2d'); g.scale(k, k); if (paper) { g.fillStyle = paper; g.fillRect(0, 0, w, h); }
}
/** Smooth curve through points. */
function curve(p, closed = false, step = 7) {
  p = pts(p); const out = [], m = p.length, get = i => (closed ? p[(i + m) % m] : p[Math.max(0, Math.min(m - 1, i))]);
  for (let i = 0; i < (closed ? m : m - 1); i++) {
    const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)], q = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    // tangents never longer than the piece they belong to, so corners do not fly past themselves
    const l = Math.hypot(c[0] - b[0], c[1] - b[1]), tan = (P, Q) => { const x = (Q[0] - P[0]) / 2, y = (Q[1] - P[1]) / 2, h = Math.hypot(x, y) || 1, z = Math.min(1, (l * 1.05) / h); return [x * z, y * z]; }, m0 = tan(a, c), m1 = tan(b, d);
    for (let j = 0; j < q; j++) { const t = j / q, u = t * t, v = u * t; out.push([0, 1].map(z => (2 * v - 3 * u + 1) * b[z] + (v - 2 * u + t) * m0[z] + (3 * u - 2 * v) * c[z] + (v - u) * m1[z])); }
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
/** Rooms and buildings are drawn with a steadier hand: circles, arches and long edges stay clean, and the pen lifts only now and then. */
let STEADY = false;
/** Pen line: a scratchy nib pulled in short touches. It beads, skips, changes weight and never quite follows the shape. */
function ink(p, w = 2, { a = 0.85, c = INK, wob = 0.9, gap = 0.1, closed = false, taper = 0.12, over = 3, lift: lifts } = {}) {
  let q = curve(p, closed, 5); if (q.length < 2) return;
  if (closed) q = q.concat(q.slice(0, Math.min(q.length, 3 + Math.floor(rnd(0, 6)))).map(([x, y]) => [x + gauss(1.1), y + gauss(1.1)]));
  else if (over && q.length > 3) { const [e, f] = [q[q.length - 3], q[q.length - 1]], l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, d = rnd(0, over); q.push([f[0] + ((f[0] - e[0]) / l) * d, f[1] + ((f[1] - e[1]) / l) * d]); }
  const n = q.length, f1 = rnd(0, 9), f2 = rnd(0, 9), f3 = rnd(0, 9), G = lifts ?? (0.5 + gap * 0.7) * (w > 5 ? 0.12 : w > 3.4 ? 0.3 : w > 2.6 ? 0.6 : 1); const calm = STEADY && lifts === undefined; let skip = 0, show = false, prev = null, run = []; w *= 0.88; wob = wob * Math.min(1, n / 12) * (calm ? 0.55 : 1);
  g.save(); g.fillStyle = c;
  // each unbroken stretch is laid down in one piece, so it never beads where touches would overlap
  const lay = () => { if (run.length > 1) { const L = [], R = []; run.forEach(([x, y, h], i) => { const A = run[Math.max(0, i - 1)], B = run[Math.min(run.length - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = (-(B[1] - A[1]) / l) * h / 2, ny = ((B[0] - A[0]) / l) * h / 2; L.push([x + nx, y + ny]); R.unshift([x - nx, y - ny]); }); g.globalAlpha = a * 0.94; poly(g, [...L, ...R]); g.fill(); for (const [x, y, h] of [run[0], run.at(-1)]) { g.beginPath(); g.arc(x, y, h * 0.42, 0, 6.283); g.fill(); } } run = []; };
  for (let i = 0; i < n; i++) {
    const t = i / Math.max(1, n - 1), [x, y] = q[i], o = wob * (Math.sin(i * 0.06 + f1) + 0.3 * Math.sin(i * 0.17 + f2)), z = q[Math.min(n - 1, i + 1)], b = q[Math.max(0, i - 1)], l = Math.hypot(z[0] - b[0], z[1] - b[1]) || 1, cur = [x - ((z[1] - b[1]) / l) * o, y + ((z[0] - b[0]) / l) * o];
    if (skip > 0) skip--; else if (n > 14 && rnd() < G * 0.12) { skip = Math.floor(rnd(1, 3.6)); show = calm && (Math.floor(f1 * 997) + i) % 6 !== 0; }
    if (prev && (!skip || show)) { const e = taper ? Math.min(1, 0.3 + t / taper, 0.3 + (1 - t) / taper) : 1; const h = Math.max(0.35, w * e * (0.76 + 0.36 * Math.sin(i * 0.13 + f3) + (skip ? 0 : rnd(-0.13, 0.13)))); if (!skip) rnd(); if (!run.length) run.push([...prev, h]); run.push([...cur, h]); } else lay();
    prev = cur;
  }
  lay(); g.restore();
}
/** Outline gone over twice, the second time not quite on the first. */
const sketch = (p, w = 2, o = {}) => { ink(p, w, o); let q = pts(p); const j = q.length > 24 ? 0.6 : 1.8, dx = gauss(1), dy = gauss(1); ink(q.map(([x, y]) => [x + dx + gauss(j), y + dy + gauss(j)]), w * 0.5, { ...o, a: 0.42, gap: 1 }); };
/** A straight line drawn without a ruler: one quick pull, a hair off true, past its ends, often gone over again faintly. Long ones take two pulls. */
function pull(A, B, w = 2, { again = 0.5, ...o } = {}) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 1) return; const u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], off = Math.min(1.3, l * 0.012), P = (d, e) => [A[0] + u[0] * d - u[1] * e, A[1] + u[1] * d + u[0] * e], past = () => rnd(-0.1, 1) * Math.min(6, l * 0.05), io = { wob: 0.12, over: 0, gap: 0.15, ...o, closed: false };
  const go = (d0, d1, e0, e1, W, q) => ink([P(d0, e0), P((d0 + d1) / 2, (e0 + e1) / 2 + gauss(off * 0.4)), P(d1, e1)], W, q);
  if (l > 330) { const m = l * rnd(0.4, 0.62), e = rnd(-off, off); go(-past(), m + rnd(2, 12), 0, e, w, io); go(m, l + past(), e + rnd(-0.8, 0.8), 0, w, io); } else go(-past(), l + past(), rnd(-off, off) * 0.5, rnd(-off, off) * 0.5, w, io);
  if (w > 1.3 && rnd() < again) { const a = rnd(0, 0.25) * l, b = rnd(0.7, 1.02) * l; go(a, b, rnd(-1, 1) * (0.8 + off), rnd(-1, 1) * (0.8 + off), w * 0.5, { ...io, a: 0.42, gap: 0.6 }); }
}
/** Straight-sided things: one pull per side. */
const sides = (p, w, o = {}) => { p = pts(p); p.forEach((A, i) => pull(A, p[(i + 1) % p.length], w, o)); };
/** Quick flat touch of colour for small repeated things. */
const dab = (p, c, a = 0.8) => { g.save(); g.globalAlpha = a; g.fillStyle = c; poly(g, curve(p, true, 5)); g.fill(); g.restore(); };
/** An object: solid underneath, colour put on loosely so it misses the line here and spills over it there, then the pen. */
function body(p, color, { base = '#fbf1de', a = 0.92, edge = 0.5, sharp = false, shade = [], inside, line = 2, lineC, gap = 0.12, ...o } = {}) {
  const c0 = sharp ? pts(p) : curve(p, true, 8), q = sharp ? c0.flatMap((v, i) => { const n = c0[(i + 1) % c0.length], m = Math.max(1, Math.round(Math.hypot(n[0] - v[0], n[1] - v[1]) / 16)); return Array.from({ length: m }, (_, j) => [v[0] + ((n[0] - v[0]) * j) / m, v[1] + ((n[1] - v[1]) * j) / m]); }) : c0;
  const xs = q.map(v => v[0]), ys = q.map(v => v[1]), size = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), k = Math.min(1, size / 60), e = deform(q, edge ? edge * 0.6 + 0.9 * k : 0.15, 1);
  g.save(); g.fillStyle = base; poly(g, e); g.fill(); g.restore(); wash(q, color, { raw: true, a, bleed: 0.8 + 1.9 * k, layers: 12, ...o });
  if (shade.length || inside) { g.save(); poly(g, e); g.clip(); for (const [s, c, r] of shade) wash(s, c, { a: 0.5, bleed: 5, pool: 0, layers: 10, bloom: 1, ...r }); if (inside) inside(); g.restore(); }
  if (!line) return; const dx = rnd(-1.3, 1.3) * k, dy = rnd(-1.3, 1.3) * k, L = pts(p).map(([x, y]) => [x + dx, y + dy]), io = { closed: true, gap, ...(lineC ? { c: lineC } : {}) };
  if (sharp && L.length < 9) sides(L, line, io); else (line > 1.5 ? sketch : ink)(sharp ? corners(L) : L, line, io);
}
/** Same outline, but the pen turns the corners instead of rounding them off. */
const corners = (p, d = 3) => { p = pts(p); return p.flatMap((b, i) => { const a = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length], t = (q, k) => { const l = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1, m = Math.min(k, l * 0.3); return [b[0] + ((q[0] - b[0]) / l) * m, b[1] + ((q[1] - b[1]) / l) * m]; }; return [t(a, d * 2), t(a, d * 0.5), t(c, d * 0.5), t(c, d * 2)]; }); };
/** Pen hatching inside a shape. */
function hatch(p, ang, step, { c = INK, w = 1, a = 0.32 } = {}) {
  const q = curve(p, true, 8), xs = q.map(v => v[0]), ys = q.map(v => v[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.hypot(Math.max(...xs) - cx, Math.max(...ys) - cy) + 4, u = [Math.cos(ang), Math.sin(ang)];
  g.save(); poly(g, q); g.clip(); for (let d = -r; d < r; d += step * rnd(0.8, 1.2)) ink([[cx - u[1] * d - u[0] * r, cy + u[0] * d - u[1] * r], [cx - u[1] * d + rnd(-1, 1), cy + u[0] * d + rnd(-1, 1)], [cx - u[1] * d + u[0] * r, cy + u[0] * d + u[1] * r]], w, { c, a, gap: 0.5, over: 0, wob: 0.5 }); g.restore();
}
/** Pencil shading: the side of the lead going back and forth, closer here, wider there, dying away on one side. */
function scrub(p, ang, { step = 5, w = 1, a = 0.34, c = '#5b4a3f', fade = 0.5 } = {}) {
  const q = pts(p), xs = q.map(v => v[0]), ys = q.map(v => v[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.hypot(Math.max(...xs) - cx, Math.max(...ys) - cy), u = [Math.cos(ang), Math.sin(ang)];
  g.save(); poly(g, q); g.clip();
  for (let d = -r * rnd(0.8, 1); d < r; d += step * rnd(0.5, 1.6) + (rnd() < 0.12 ? step * rnd(1, 3) : 0)) { const l = r * (1 - (fade * (d + r)) / (2 * r)) * rnd(0.5, 1.05), o = rnd(-0.3, 0.2) * r, s = t => [cx - u[1] * d + u[0] * (t + o), cy + u[0] * d + u[1] * (t + o)], m = s(0), k = rnd(-1.8, 1.8); ink([s(-l), [m[0] - u[1] * k, m[1] + u[0] * k], s(l)], w * rnd(0.7, 1.25), { c, a: a * rnd(0.55, 1.1), over: 0, wob: 0.3, lift: 0.1, taper: 0.3 }); }
  g.restore();
}
/** A twig: thick where it starts, thin where it ends. */
function twig(p, w0, w1, c = '#7a5640') {
  const q = curve(p, false, 5), n = q.length, L = [], R = []; q.forEach(([x, y], i) => { const A = q[Math.max(0, i - 1)], B = q[Math.min(n - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, h = (w0 + ((w1 - w0) * i) / (n - 1)) / 2 + rnd(-0.25, 0.25); L.push([x - ((B[1] - A[1]) / l) * h, y + ((B[0] - A[0]) / l) * h]); R.push([x + ((B[1] - A[1]) / l) * h, y - ((B[0] - A[0]) / l) * h]); });
  g.save(); g.fillStyle = c; poly(g, [...L, ...R.slice().reverse()]); g.fill(); g.restore(); const e = Math.max(0.8, w0 * 0.24); ink(L.filter((_, i) => i % 3 === 0 || i === n - 1), e, { over: 0, gap: 0 }); ink(R.filter((_, i) => i % 3 === 0 || i === n - 1), e * 0.8, { over: 0, gap: 0.2 });
}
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
function finish(clear) {
  g.save(); g.globalCompositeOperation = clear ? 'source-atop' : 'multiply'; g.globalAlpha = 0.07; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(paperGrain(), 'repeat'); g.fillRect(0, 0, cv.width, cv.height); g.restore();
}
/** Draw something at another size and place. */
function scaled(x, y, k, draw) { const b = [W, H, X0, Y0]; [W, H, X0, Y0] = [5000, 5000, -5000, -5000]; g.save(); g.translate(x, y); g.scale(k, k); draw(); g.restore(); [W, H, X0, Y0] = b; }
/** The name, drawn letter by letter with a pen. Every letter has a few ways it can come out, in hundredths of the letter height: [strokes, how far to move on, dot]. */
const LETTERS = {
  C: [[['60 -53, 56 -63, 45 -70, 30 -68, 15 -55, 8 -34, 13 -13, 28 0, 46 -2, 61 -15'], 66], [['56 -60, 46 -69, 31 -70, 14 -57, 6 -33, 9 -12, 24 2, 43 1, 57 -9'], 62], [['61 -56, 57 -65, 46 -71, 29 -67, 14 -51, 9 -29, 16 -8, 32 0, 49 -3, 62 -16'], 67], [['54 -55, 50 -66, 36 -71, 20 -62, 10 -42, 10 -20, 20 -4, 37 1, 54 -8'], 60]],
  i: [[['12 -45, 13 -30, 12 -10, 17 0, 25 -5'], 28, [13, -63]], [['15 -47, 13 -28, 13 -8, 15 1'], 25, [17, -65]], [['10 -42, 14 -45, 14 -25, 14 -7, 20 1, 27 -3'], 29, [12, -60]]],
  t: [[['17 -63, 15 -42, 14 -13, 20 0, 32 -6', '3 -44, 17 -45, 31 -47'], 34], [['19 -66, 17 -40, 16 -14, 18 1', '4 -41, 18 -44, 34 -44'], 32], [['15 -60, 15 -36, 15 -10, 23 1, 33 -3', '2 -45, 15 -45, 30 -47'], 35]],
  a: [[['39 -37, 31 -46, 18 -44, 8 -28, 9 -9, 19 0, 31 -7, 39 -23', '41 -46, 39 -25, 40 -7, 45 0, 52 -5'], 52], [['35 -41, 24 -47, 11 -38, 7 -20, 13 -3, 25 0, 35 -11, 38 -30', '38 -44, 38 -22, 40 1'], 46], [['41 -34, 35 -44, 21 -47, 9 -35, 6 -17, 14 -1, 28 -2, 38 -15, 42 -40, 41 -18, 45 -2, 54 -4'], 54], [['37 -39, 27 -44, 14 -40, 9 -24, 12 -6, 22 1, 34 -8, 38 -26', '40 -48, 39 -20, 43 -2, 49 -1'], 50]],
  s: [[['32 -38, 24 -46, 12 -42, 10 -32, 20 -25, 30 -17, 29 -5, 17 1, 5 -6'], 39], [['29 -43, 17 -45, 9 -36, 16 -26, 27 -19, 28 -7, 16 1, 6 -2'], 37], [['33 -39, 23 -46, 12 -41, 13 -30, 24 -23, 30 -13, 24 -1, 12 0, 5 -7'], 40]],
  f: [[['38 -64, 30 -72, 20 -66, 16 -48, 16 -25, 14 1', '4 -43, 17 -44, 32 -46'], 33], [['36 -68, 26 -71, 18 -59, 16 -34, 15 1', '4 -43, 17 -44, 31 -45'], 32], [['39 -63, 33 -71, 23 -69, 17 -53, 16 -27, 14 1', '4 -44, 18 -45, 33 -47'], 33]],
  e: [[['10 -23, 24 -25, 37 -30, 34 -42, 23 -46, 11 -38, 7 -22, 13 -5, 25 1, 41 -8'], 46], [['9 -21, 25 -21, 38 -24, 36 -39, 24 -47, 12 -40, 6 -22, 12 -3, 27 0, 38 -5'], 44], [['8 -26, 22 -30, 34 -36, 30 -46, 18 -45, 9 -33, 8 -15, 18 0, 32 -1, 43 -12'], 47]],
  ' ': [[[], 26]],
};
function handName(t, x, y, size, c, { a = 0.94, text = 'Citas Cafe', w = 8.6 } = {}) {
  // its own dice, thrown from where it stands: no two alike, and nothing else in the picture moves
  let d = (Math.abs(Math.round(x * 31 + y * 17 + size * 101)) % 90000) + 11; const r = (m, n) => { d = (d * 48271) % 2147483647; return m + ((n - m) * d) / 2147483647; }; for (let i = 0; i < 6; i++) r(0, 1);
  const last = {}, way = ch => { const n = LETTERS[ch].length; last[ch] = ch in last ? (last[ch] + 1 + Math.floor(r(0, n - 1.001))) % n : Math.floor(r(0, n - 0.001)); return LETTERS[ch][last[ch]]; }; // a letter that comes twice is never made the same way twice
  const word = [...text].map(ch => { const [strokes, adv, dot] = way(ch), wide = r(0.97, 1.04); return { strokes, dot, wide, tall: r(0.97, 1.03), lean: r(-0.06, -0.01), up: r(-0.9, 0.9), adv: adv * wide + r(-0.8, 0.8), press: r(0.94, 1.07) }; });
  const u = size / 100, total = word.reduce((s, l) => s + l.adv, 0), slope = r(-0.006, 0.006); let px = -total / 2;
  t.save(); t.translate(x, y); t.rotate(slope); t.scale(u, u); t.fillStyle = c; t.globalAlpha = a;
  for (const { strokes, dot, wide, tall, lean, up, adv, press } of word) {
    const put = ([p, q]) => [px + p * wide - q * lean, up + q * tall], heavy = w * press;
    strokes.forEach((s, k) => {
      const sx = k ? r(-0.7, 0.7) : 0, sy = k ? r(-0.8, 0.8) : 0, line = curve(pts(s).map(([p, q]) => put([p + sx + r(-0.75, 0.75), q + sy + r(-0.75, 0.75)])), false, 3), n = line.length, L = [], R = [], f = r(0, 6), g2 = r(0.12, 0.3), start = r(0.7, 0.95), end = r(0.4, 0.65);
      // the pen presses going down and lifts going across, lands heavier or lighter each time, and comes off thin
      line.forEach(([p, q], i) => { const A = line[Math.max(0, i - 2)], B = line[Math.min(n - 1, i + 2)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, e = i / (n - 1), h = (heavy / 2) * (0.58 + 0.52 * Math.abs((B[1] - A[1]) / l)) * (0.96 + 0.07 * Math.sin(i * g2 + f) + r(-0.025, 0.025)) * Math.min(1, start + e * 4, end + (1 - e) * 3.6), nx = -((B[1] - A[1]) / l) * h, ny = ((B[0] - A[0]) / l) * h; L.push([p + nx, q + ny]); R.unshift([p - nx, q - ny]); });
      poly(t, [...L, ...R]); t.fill(); for (const [p, h] of [[line[0], start * 0.34], [line[n - 1], end * 0.4]]) { t.beginPath(); t.arc(...p, heavy * h, 0, 6.283); t.fill(); }
    });
    if (dot) { const [p, q] = put([dot[0] + r(-1, 1.5), dot[1] + r(-1.5, 1)]); t.beginPath(); t.ellipse(p, q, heavy * r(0.6, 0.7), heavy * r(0.52, 0.6), r(-0.9, 0.5), 0, 6.283); t.fill(); }
    px += adv;
  }
  t.restore();
}
