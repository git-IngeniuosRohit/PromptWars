import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const ALLOWED_API_ROUTES = new Set(['tutor', 'universal-tutor', 'health']);
const MAX_LOCAL_BODY_BYTES = 32768;

function localApiPlugin() {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          return next();
        }

        const routeName = req.url.split('?')[0].replace(/^\/api\//, '').replace(/\/$/, '');
        if (!ALLOWED_API_ROUTES.has(routeName)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: 'API route not found' }));
          return;
        }

        let rawBody = '';
        let tooLarge = false;
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          rawBody = await new Promise((resolve) => {
            let data = '';
            req.on('data', (chunk) => {
              if (data.length + chunk.length > MAX_LOCAL_BODY_BYTES) {
                tooLarge = true;
                return;
              }
              data += chunk;
            });
            req.on('end', () => resolve(data));
          });
        }

        if (tooLarge) {
          res.statusCode = 413;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: 'Request payload is too large.' }));
          return;
        }

        try {
          req.body = rawBody ? JSON.parse(rawBody) : {};
        } catch {
          req.body = rawBody;
        }

        res.status = (code) => {
          res.statusCode = code;
          return res;
        };
        res.json = (payload) => {
          if (!res.getHeader('Content-Type')) {
            res.setHeader('Content-Type', 'application/json');
          }
          res.end(JSON.stringify(payload));
          return res;
        };

        try {
          const mod = await server.ssrLoadModule(path.posix.join('/api', `${routeName}.js`));
          await mod.default(req, res);
        } catch (err) {
          console.error('[local-api] Error:', err?.message || 'Unknown error');
          if (!res.writableEnded) {
            res.status(500).json({ ok: false, error: 'Internal server error' });
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
});
