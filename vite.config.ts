import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

import { createApiApp } from './src/api/app.ts';

function gymbroApiDevPlugin(): Plugin {
  const api = createApiApp();

  return {
    name: 'gymbro-api-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url ?? '/';
        const pathname = rawUrl.split('?')[0] ?? '/';
        const shouldHandle =
          pathname.startsWith('/api/') ||
          pathname === '/calculator' ||
          pathname.startsWith('/calculator/');

        if (!shouldHandle) {
          next();
          return;
        }

        const chunks: Buffer[] = [];
        for await (const chunk of req) {
          chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
        }

        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers)) {
          if (Array.isArray(value)) {
            value.forEach((v) => headers.append(key, v));
          } else if (value !== undefined) {
            headers.set(key, value);
          }
        }

        const origin = `http://${req.headers.host ?? 'localhost:5173'}`;
        const method = req.method ?? 'GET';
        const request = new Request(`${origin}${rawUrl}`, {
          method,
          headers,
          body: method === 'GET' || method === 'HEAD' ? undefined : Buffer.concat(chunks),
        });

        const response = await api.fetch(request);
        res.statusCode = response.status;
        response.headers.forEach((value, key) => res.setHeader(key, value));
        const arrayBuf = await response.arrayBuffer();
        res.end(Buffer.from(arrayBuf));
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), gymbroApiDevPlugin()],
  build: {
    outDir: 'dist/client',
    emptyOutDir: true,
  },
});
