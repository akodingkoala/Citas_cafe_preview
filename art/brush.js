// A small paint box for canvas. Washes are built from many thin, uneven layers; lines come from a nib that
// presses, skips and overshoots. Shapes are lists of points placed by eye.
const PAPER = '#fbf5ea', INK = '#4b3327';
let cv, g, W, H, K, seed = 7;
const rnd = (a = 0, b = 1) => { seed = (seed * 48271) % 2147483647; return a + ((b - a) * seed) / 2147483647; };
const gauss = s => s * Math.sqrt(-2 * Math.log(rnd(1e-6, 1))) * Math.cos(6.2832 * rnd());
const pts = s => (typeof s === 'string' ? s.trim().split(/\s*,\s*/).map(p => p.split(/\s+/).map(Number)) : s);
const at = (s, x, y, k = 1, rot = 0) => { const c = Math.cos(rot) * k, n = Math.sin(rot) * k; return pts(s).map(([a, b]) => [x + a * c - b * n, y + a * n + b * c]); };

function setup(w, h, k, s, paper) {
  cv = document.querySelector('canvas'); cv.width = w * k; cv.height = h * k; W = w; H = h; K = k; seed = s;
  g = cv.getContext('2d'); g.scale(k, k); if (paper) { g.fillStyle = paper; g.fillRect(0, 0, w, h); }
}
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
  const x0 = Math.max(0, Math.min(...xs) - bleed * 6 - 6), y0 = Math.max(0, Math.min(...ys) - bleed * 6 - 6), x1 = Math.min(W, Math.max(...xs) + bleed * 6 + 6), y1 = Math.min(H, Math.max(...ys) + bleed * 6 + 6);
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
/** Pen line. */
function ink(p, w = 2, { a = 0.85, c = INK, wob = 0.9, gap = 0.1, closed = false, taper = 0.12, over = 3 } = {}) {
  let q = curve(p, closed, 5);
  if (closed) q = q.concat(q.slice(0, Math.min(q.length, 4 + Math.floor(rnd(0, 6)))).map(([x, y]) => [x + gauss(1.2), y + gauss(1.2)]));
  else if (over && q.length > 3) { const [e, f] = [q[q.length - 3], q[q.length - 1]], l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; q.push([f[0] + ((f[0] - e[0]) / l) * rnd(0, over), f[1] + ((f[1] - e[1]) / l) * rnd(0, over)]); }
  const n = q.length, f1 = rnd(0, 9), f2 = rnd(0, 9), f3 = rnd(0, 9); let skip = 0;
  g.save(); g.strokeStyle = c; g.lineCap = 'round';
  let prev = null;
  for (let i = 0; i < n; i++) {
    const t = i / Math.max(1, n - 1), [x, y] = q[i], o = wob * (Math.sin(i * 0.21 + f1) + 0.6 * Math.sin(i * 0.53 + f2)), z = q[Math.min(n - 1, i + 1)], b = q[Math.max(0, i - 1)], l = Math.hypot(z[0] - b[0], z[1] - b[1]) || 1;
    const cur = [x - ((z[1] - b[1]) / l) * o, y + ((z[0] - b[0]) / l) * o];
    if (skip > 0) skip--; else if (n > 14 && rnd() < gap * 0.12) skip = Math.floor(rnd(1, 4));
    if (prev && !skip) { const e = taper ? Math.min(1, 0.3 + t / taper, 0.3 + (1 - t) / taper) : 1; g.lineWidth = Math.max(0.35, w * e * (0.78 + 0.34 * Math.sin(i * 0.13 + f3) + rnd(-0.12, 0.12))); g.globalAlpha = a * rnd(0.8, 1); g.beginPath(); g.moveTo(...prev); g.lineTo(...cur); g.stroke(); }
    prev = cur;
  }
  g.restore();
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
function finish(clear) { g.save(); g.globalCompositeOperation = clear ? 'source-atop' : 'multiply'; g.globalAlpha = 0.07; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(paperGrain(), 'repeat'); g.fillRect(0, 0, cv.width, cv.height); g.restore(); }
