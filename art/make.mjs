// Paints every picture on the site: npm run art [-- name ...]. Needs Chrome (or set CHROME_PATH).
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
const here = fileURLToPath(new URL('.', import.meta.url)), out = join(here, '../public/art');
mkdirSync(out, { recursive: true });
const font = pathToFileURL(join(here, '../node_modules/@fontsource/gilda-display/files/gilda-display-latin-400-normal.woff2'));
const code = ['brush.js', 'pictures.js', 'first.js', 'rooms.js', 'layers.js'].map(f => { try { return readFileSync(join(here, f), 'utf8'); } catch { return ''; } }).join('\n');
const PICS = new Function('PAPER', code.replace(/^const PAPER = .*?, INK/m, 'const INK') + '\nreturn PICS;')('#fbf5ea');
const want = process.argv.slice(2), names = Object.keys(PICS).filter(n => !want.length || want.includes(n));
const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tmp = mkdtempSync(join(tmpdir(), 'citas-art-')), run = promisify(execFile);
let next = 0;
await Promise.all(Array.from({ length: 4 }, async (_, w) => {
  while (next < names.length) {
    const name = names[next++], { w: W, h: H, k } = PICS[name], html = join(tmp, name + '.html'), png = join(tmp, name + '.png');
    writeFileSync(html, `<!doctype html><meta charset=utf-8><style>@font-face{font-family:Gilda;src:url(${font})}body{margin:0;overflow:hidden;font-family:Gilda}canvas{display:block}</style><canvas></canvas><script>${code}
document.fonts.load('20px Gilda').then(()=>{const p=PICS[${JSON.stringify(name)}];setup(p.w,p.h,p.k,p.seed,p.paper);p.draw();seed=p.seed*7919;finish(!p.paper);});</script>`);
    // several Chromes starting at once can trip over each other, so give each picture a few goes
    for (let go = 1; ; go++) try { await run(chrome, ['--headless=new', '--hide-scrollbars', '--default-background-color=00000000', '--allow-file-access-from-files', `--user-data-dir=${join(tmp, 'p' + w)}`, `--window-size=${Math.round(W * k)},${Math.round(H * k)}`, '--virtual-time-budget=20000', `--screenshot=${png}`, String(pathToFileURL(html))], { timeout: 110000 }); break; } catch (e) { if (go === 4) throw e; await new Promise(r => setTimeout(r, 400 * go)); }
    const i = await sharp(png).webp({ quality: 82 }).toFile(join(out, name + '.webp'));
    console.log(name, i.width, i.height, Math.round(i.size / 1024) + 'KB');
  }
}));
rmSync(tmp, { recursive: true, force: true });
