// Serves the built site and the reservation API: npm run build && npm start
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApi, openStore } from './reservations.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const api = createApi(openStore(process.env.RESERVATIONS_DB ?? join(root, 'data', 'reservations.db')));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff' };

createServer(async (req, res) => {
  if (await api(req, res)) return;
  try {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://local').pathname));
    const file = join(dist, path.endsWith(sep) ? join(path, 'index.html') : path);
    if (!file.startsWith(dist + sep) || !statSync(file).isFile()) throw new Error('missing');
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'x-content-type-options': 'nosniff' });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('Not found');
  }
}).listen(process.env.PORT ?? 4173, () => console.log(`Citas Cafe is up on http://localhost:${process.env.PORT ?? 4173}`));
