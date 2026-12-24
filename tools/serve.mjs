// Serves dist under /doodle-fun/, the same sub-path as the live site.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
export function serve(port = 0, dir = 'dist') {
  const s = createServer(async (q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (!p.startsWith('/doodle-fun/')) { r.writeHead(404).end(); return; }
    p = normalize(p.slice(12) || 'index.html'); if (p.endsWith('/')) p += 'index.html';
    if (p.startsWith('..')) { r.writeHead(403).end(); return; }
    try { const b = await readFile(join(dir, p)); r.writeHead(200, { 'content-type': types[extname(p)] || 'text/plain' }).end(b); }
    catch { r.writeHead(404, { 'content-type': 'text/html' }).end(await readFile(join(dir, '404.html'))); }
  });
  return new Promise((ok) => s.listen(port, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/doodle-fun/`, close: () => s.close() })));
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log((await serve(4173)).url);
