import { randomBytes } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { preview, snapshot } from './preview.mjs';

const host = process.argv[2];
const local = '127.0.0.1';
const port = 5198;
const files = snapshot();
const servers = [];

/** Pin each listener to one interface and close both if either setup step fails. */
async function listen(address, ticket, qr) {
  const server = preview(files, address, ticket, qr);
  servers.push(server);
  server.listen(port, address);
  await once(server, 'listening');
}

/** Stop accepting new requests and close any idle preview connections. */
function stop() {
  for (const server of servers) server.close();
}

try {
  let qr;
  if (host) {
    const connected = Object.values(networkInterfaces())
      .flat()
      .some((item) => item.address === host && item.family === 'IPv4');
    if (!connected || !/^(?:192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(host)) {
      throw new Error('Bitte eine private IPv4-Adresse dieses Rechners angeben.');
    }
    const ticket = randomBytes(18).toString('base64url');
    const link = `http://${host}:${port}/einladung/${ticket}`;
    qr = execFileSync('qrencode', ['-l', 'M', '-s', '10', '-m', '4', '-o', '-'], { input: link });
    await listen(host, ticket);
    console.log(link);
  }
  await listen(local, '', qr);
  console.log(`http://${local}:${port}/spieltest`);
  console.log(
    'Die lokale Vorschau endet um ' +
      new Date(Date.now() + 7200000).toLocaleTimeString('de-DE', { timeZone: 'Europe/Berlin' }) +
      ' Uhr (Berlin).',
  );
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  setTimeout(stop, 7200000).unref();
} catch (error) {
  stop();
  throw error;
}
