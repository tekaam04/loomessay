// Written with Claude Code
/// <reference types="vitest/config" />
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';

/**
 * `npm run dev` only: serves api/<path>.ts like Vercel does, calling the
 * file's exported GET/POST with a web Request. Server-only variables from
 * .env.local go into this Node process's env, never into the browser bundle
 * (the browser only sees VITE_ variables).
 */
function apiInDev(): Plugin {
  return {
    name: 'loom-api-dev',
    apply: 'serve',
    configureServer(server) {
      if (process.env.VITEST) return;
      const env = loadEnv(server.config.mode, process.cwd(), '');
      for (const [k, v] of Object.entries(env)) process.env[k] ??= v;

      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? '';
        if (!url.startsWith('/api/')) return next();
        const route = url.split('?')[0]!.replace(/\/$/, '');
        const file = resolve(process.cwd(), `.${route}.ts`);
        if (route.includes('/_') || !existsSync(file)) {
          res.statusCode = 404;
          return res.end('Not found');
        }
        try {
          const mod = await server.ssrLoadModule(file);
          const handler = mod[req.method ?? 'GET'];
          if (typeof handler !== 'function') {
            res.statusCode = 405;
            return res.end('Method not allowed');
          }
          const chunks: Buffer[] = [];
          for await (const c of req) chunks.push(c as Buffer);
          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers))
            if (typeof v === 'string') headers.set(k, v);
          const request = new Request(`http://${req.headers.host}${url}`, {
            method: req.method,
            headers,
            body: chunks.length && req.method !== 'GET' ? Buffer.concat(chunks) : undefined,
          });
          const response: Response = await handler(request);
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (e) {
          server.ssrFixStacktrace(e as Error);
          console.error(e);
          res.statusCode = 500;
          res.end('Server error');
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), apiInDev()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5173 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    include: [
      'src/**/*.test.{ts,tsx}',
      'api/**/*.test.ts',
      'emails/**/*.test.ts',
      'supabase/**/*.test.ts',
    ],
    // Tests never talk to the real project.
    env: { VITE_SUPABASE_URL: '', VITE_SUPABASE_ANON_KEY: '' },
  },
});
