import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from "vite-tsconfig-paths";
import { traeBadgePlugin } from 'vite-plugin-trae-solo-badge';

function aiProxyPlugin(): Plugin {
  return {
    name: 'ai-proxy',
    configureServer(server) {
      server.middlewares.use('/ai-proxy', async (req, res) => {
        try {
          const requestUrl = new URL(req.url || '', 'http://127.0.0.1');
          const target = requestUrl.searchParams.get('url');
          if (!target || !/^https?:\/\//.test(target)) {
            res.statusCode = 400;
            res.end('Missing or invalid url');
            return;
          }

          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }

          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (!value) continue;
            const lower = key.toLowerCase();
            if (['host', 'connection', 'content-length', 'accept-encoding'].includes(lower)) continue;
            headers.set(key, Array.isArray(value) ? value.join(',') : value);
          }

          headers.set('accept-encoding', 'identity');

          const upstream = await fetch(target, {
            method: req.method,
            headers,
            body: chunks.length ? Buffer.concat(chunks) : undefined,
          });

          res.statusCode = upstream.status;
          upstream.headers.forEach((value, key) => {
            if (!['content-encoding', 'transfer-encoding', 'connection'].includes(key.toLowerCase())) {
              res.setHeader(key, value);
            }
          });
          res.end(Buffer.from(await upstream.arrayBuffer()));
        } catch (error) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({
            error: 'AI_PROXY_FAILED',
            message: error instanceof Error ? error.message : 'AI proxy failed',
          }));
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  // 使用相对资源路径，保证构建后的 dist 可直接压缩为 Zip 并离线打开体验。
  base: './',
  build: {
    sourcemap: 'hidden',
  },
  plugins: [
    react({
      babel: {
        plugins: [
          'react-dev-locator',
        ],
      },
    }),
    traeBadgePlugin({
      variant: 'dark',
      position: 'bottom-right',
      prodOnly: true,
      clickable: true,
      clickUrl: 'https://www.trae.ai/solo?showJoin=1',
      autoTheme: true,
      autoThemeTarget: '#root'
    }),
    aiProxyPlugin(),
    tsconfigPaths()
  ],
})
