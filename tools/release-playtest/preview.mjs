import { createHash, randomBytes } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';

const root = fileURLToPath(new URL('../../', import.meta.url));
const approved = '5b7c7279e68195653a3a2c0dc1c9a953c41ad86995784441ba08e2b21c64b863';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.flac': 'audio/flac',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8',
};

/** Freeze the exact bytes that passed M6. Later local builds cannot alter a running session. */
export function snapshot() {
  const dist = join(root, 'packages/web/dist');
  const files = new Map();
  const sum = createHash('sha256');
  const names = readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) =>
      join(entry.parentPath, entry.name)
        .slice(dist.length + 1)
        .replaceAll('\\', '/'),
    )
    .sort();
  for (const name of names) {
    const data = readFileSync(join(dist, name));
    sum.update(createHash('sha256').update(data).digest('hex') + '  ./' + name + '\n');
    files.set('/' + name, data);
  }
  if (sum.digest('hex') !== approved)
    throw new Error(
      'Der Web-Build weicht vom geprüften M6-Stand ab. Bitte vor dem Test abgleichen.',
    );
  for (const name of ['guide.html', 'guide.css', 'compact.css', 'guide.js']) {
    files.set('/check/' + name, readFileSync(new URL(name, import.meta.url)));
  }
  for (const name of [
    'm4-partie.mp3',
    'm5-mit-steinmotiven.mp3',
    'm5-ohne-steinmotive.mp3',
    'm5-dach.png',
  ]) {
    files.set('/check/' + name, readFileSync(join(root, 'docs/product/nachweise', name)));
  }
  return files;
}

/** Serve a single byte range so the phone can seek directly to the second motif. */
function send(req, res, name, data) {
  res.setHeader('Content-Type', types[extname(name)] ?? 'application/octet-stream');
  res.setHeader('Accept-Ranges', 'bytes');
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
  if (range) {
    const from = Number(range[1]);
    const to = range[2] ? Math.min(Number(range[2]), data.length - 1) : data.length - 1;
    if (from > to) return res.writeHead(416, { 'Content-Range': 'bytes */' + data.length }).end();
    res.statusCode = 206;
    res.setHeader('Content-Range', `bytes ${from}-${to}/${data.length}`);
    data = data.subarray(from, to + 1);
  }
  res.setHeader('Content-Length', data.length);
  res.end(req.method === 'HEAD' ? undefined : data);
}

/** Only the local computer can see the QR code. LAN browsers enter via a private invitation. */
export function preview(files, address, invitation = '', qr) {
  const cookie = 'release_m6=' + randomBytes(24).toString('hex');
  return createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    const deny = () => res.writeHead(404).end();
    if (
      req.headers.host !== address + ':' + req.socket.localPort ||
      !['GET', 'HEAD'].includes(req.method)
    )
      return deny();
    const path = req.url.split('?')[0];
    if (invitation) {
      if (path === '/einladung/' + invitation) {
        return res
          .writeHead(303, {
            'Set-Cookie': cookie + '; HttpOnly; SameSite=Lax; Path=/; Max-Age=7200',
            Location: '/spieltest',
          })
          .end();
      }
      if (!(req.headers.cookie ?? '').split(/;\s*/).includes(cookie)) return deny();
    }
    const name = path === '/' ? '/index.html' : path === '/spieltest' ? '/check/guide.html' : path;
    if (name === '/check/qr.png' && qr && !invitation) return send(req, res, name, qr);
    const data = files.get(name);
    if (!data) return deny();
    if (name === '/check/guide.html' && qr && !invitation) {
      return send(
        req,
        res,
        name,
        Buffer.from(
          data
            .toString()
            .replace(
              '<!-- phone -->',
              '<figure><img alt="Einladung für das Smartphone im selben WLAN" width="136" height="136" src="/check/qr.png"><figcaption>Im WLAN scannen</figcaption></figure>',
            ),
        ),
      );
    }
    send(req, res, name, data);
  });
}
