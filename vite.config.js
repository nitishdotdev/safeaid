import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv';
import analyzeHandler from './api/analyze.js';
import translateHandler from './api/translate.js';

dotenv.config();

// Vite plugin to simulate Vercel serverless functions in local development
function vercelDevApiPlugin() {
  return {
    name: 'vercel-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if ((req.url === '/api/analyze' || req.url === '/api/translate') && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => {
            body += chunk.toString();
          });
          req.on('end', async () => {
            try {
              const parsedBody = body ? JSON.parse(body) : {};
              const mockReq = {
                method: req.method,
                body: parsedBody,
                headers: req.headers
              };

              const mockRes = {
                status(code) {
                  this.statusCode = code;
                  return this;
                },
                json(data) {
                  res.statusCode = this.statusCode || 200;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify(data));
                }
              };

              if (req.url === '/api/analyze') {
                await analyzeHandler(mockReq, mockRes);
              } else if (req.url === '/api/translate') {
                await translateHandler(mockReq, mockRes);
              }
            } catch (err) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message || 'Server error' }));
            }
          });
        } else {
          next();
        }
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), vercelDevApiPlugin()],
  server: {
    port: 5173,
    open: false
  }
});
