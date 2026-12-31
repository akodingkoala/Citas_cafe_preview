import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// @ts-ignore plain JS module
import { createApi, openStore } from './server/reservations.mjs';

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // the simple copy is a preview: keep it out of search results and drop the business listing data
    mode === 'simple' && {
      name: 'preview-copy',
      transformIndexHtml: (html: string) => html
        .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
        .replace('</title>', '</title>\n    <meta name="robots" content="noindex, nofollow" />')
    },
    {
      name: 'reservations-api',
      configureServer(server) {
        const api = createApi(openStore('data/reservations.db'));
        server.middlewares.use(async (req, res, next) => { if (!(await api(req, res))) next(); });
      }
    }
  ],
  server: { port: 5200, strictPort: true, watch: { ignored: ['**/data/**', '**/art/**'] } },
  build: { chunkSizeWarningLimit: 900, outDir: mode === 'simple' ? 'citas-cafe-online' : 'dist' }
}));
