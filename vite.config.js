import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

function localApiPlugin() {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          return next();
        }

        const routeName = req.url.split('?')[0].replace(/^\/api\//, '').replace(/\/$/, '');
        const handlerPath = path.resolve(process.cwd(), 'api', `${routeName}.js`);

        if (!fs.existsSync(handlerPath)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'API route not found' }));
          return;
        }

        // Parse JSON body for POST/PUT/PATCH requests
        let rawBody = '';
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          rawBody = await new Promise((resolve) => {
            let data = '';
            req.on('data', (chunk) => {
              data += chunk;
            });
            req.on('end', () => resolve(data));
          });
        }

        try {
          req.body = rawBody ? JSON.parse(rawBody) : {};
        } catch {
          req.body = rawBody;
        }

        // Add Vercel-compatible res.status() and res.json() helpers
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
          const mod = await server.ssrLoadModule(`/api/${routeName}.js`);
          await mod.default(req, res);
        } catch (err) {
          console.error('[local-api] Error:', err);
          if (!res.writableEnded) {
            res.status(500).json({ error: 'Internal server error' });
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
});
