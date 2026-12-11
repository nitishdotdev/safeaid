import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv';
import { readFileSync } from 'node:fs';
import deployment from './vercel.json' with { type: 'json' };
import analyzeHandler from './api/analyze.js';
import translateHandler from './api/translate.js';
import healthHandler from './api/health.js';

dotenv.config();

const handlers = new Map([
  ['/api/analyze', analyzeHandler],
  ['/api/translate', translateHandler],
  ['/api/health', healthHandler]
]);

function mountApi(server) {
  server.middlewares.use((req, res, next) => {
    const handler = handlers.get(req.url.split('?')[0]);
    if (!handler) return next();
    res.status = (status) => {
      res.statusCode = status;
      return res;
    };
    res.json = (data) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(data));
    };
    return handler(req, res);
  });
}

function mountFallback(server) {
  return () => server.middlewares.use((req, res, next) => {
    if (req.url.split('?')[0] === '/index.html') return next();
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(readFileSync(new URL('./public/404.html', import.meta.url)));
  });
}

function mountPreview(server) {
  server.middlewares.use((_req, res, next) => {
    for (const { key, value } of deployment.headers[0].headers) res.setHeader(key, value);
    next();
  });
  mountApi(server);
  return mountFallback(server);
}

export default defineConfig({
  appType: 'mpa',
  build: { assetsInlineLimit: 0 },
  plugins: [react(), { name: 'local-api', configureServer(server) { mountApi(server); return mountFallback(server); }, configurePreviewServer: mountPreview }],
  server: { port: 5173, strictPort: true }
});
