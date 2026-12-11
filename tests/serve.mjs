// Minimal static file server for local preview and the browser tests.
// Usage: node tests/serve.mjs [port]   (serves the repo root)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const TYPES = {
  '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.md': 'text/markdown',
};

export function startServer(port = 0) {
  const server = createServer(async (req, res) => {
    try {
      // Serve under /science-around-us/ too, like GitHub Pages does.
      let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/science-around-us/, '') || '/';
      if (pathname.endsWith('/')) pathname += 'index.html';
      const path = resolve(root, `.${pathname}`);
      if (!path.startsWith(`${root}/`)) { res.writeHead(403).end(); return; }
      const body = await readFile(path);
      res.setHeader('Content-Type', TYPES[extname(path)] || 'application/octet-stream');
      res.setHeader('Cache-Control', 'no-store');
      res.end(body);
    } catch {
      res.writeHead(404).end('Not found');
    }
  });
  return new Promise((done) => server.listen(port, '127.0.0.1', () => done(server)));
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const server = await startServer(Number(process.argv[2]) || 8080);
  console.log(`Serving on http://127.0.0.1:${server.address().port}/science-around-us/`);
}
