// Minimal static file server for local preview and the browser tests.
// Usage: node tests/serve.mjs [port]          serves the repository, building each page on the fly
//        SITE_DIR=_site node tests/serve.mjs  serves a built site (node scripts/site.mjs) as GitHub Pages would
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { renderRoute, render404 } from '../scripts/site.mjs';

const repoRoot = resolve(new URL('..', import.meta.url).pathname);
const TYPES = {
  '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.bin': 'application/octet-stream', '.md': 'text/markdown',
  '.xml': 'application/xml', '.txt': 'text/plain',
};

export function startServer(port = 0, { siteDir = process.env.SITE_DIR } = {}) {
  const root = siteDir ? resolve(repoRoot, siteDir) : repoRoot;
  const send = (res, status, type, body) => {
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(body);
  };
  const server = createServer(async (req, res) => {
    // Serve under /science-around-us/ too, like GitHub Pages does.
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/science-around-us/, '') || '/';
    try {
      if (!siteDir && pathname.endsWith('/')) {
        // Development: build the page for this address now (topic text is read when the server starts).
        const html = await renderRoute(pathname.slice(1, -1));
        if (html) send(res, 200, 'text/html', html);
        else send(res, 404, 'text/html', await render404());
        return;
      }
      // Like GitHub Pages: an address without its last slash moves to the one with it.
      if (!pathname.endsWith('/') && !extname(pathname)) { res.writeHead(301, { Location: `${new URL(req.url, 'http://localhost').pathname}/` }).end(); return; }
      let path = resolve(root, `.${pathname}`);
      if (path !== root && !path.startsWith(`${root}/`)) { res.writeHead(403).end(); return; }
      if ((await stat(path).catch(() => null))?.isDirectory()) path = resolve(path, 'index.html');
      send(res, 200, TYPES[extname(path)] || 'application/octet-stream', await readFile(path));
    } catch {
      const notFound = siteDir ? await readFile(resolve(root, '404.html')).catch(() => 'Not found') : 'Not found';
      send(res, 404, 'text/html', notFound);
    }
  });
  return new Promise((done) => server.listen(port, '127.0.0.1', () => done(server)));
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const server = await startServer(Number(process.argv[2]) || 8080);
  console.log(`Serving on http://127.0.0.1:${server.address().port}/science-around-us/`);
}
