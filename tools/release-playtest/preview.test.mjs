import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { once } from 'node:events';
import { preview, snapshot } from './preview.mjs';

const files = snapshot();
const host = '127.0.0.1';

/** Exercise the same handlers on a temporary loopback port, without joining a LAN. */
async function open(t, ticket = '') {
  const server = preview(files, host, ticket, Buffer.from('test QR'));
  server.listen(0, host);
  await once(server, 'listening');
  t.after(() => server.close());
  const url = `http://${host}:${server.address().port}`;
  return (path, options = {}) => fetch(url + path, { redirect: 'manual', ...options });
}

test('keeps the game and checklist separate and exposes only the intended files', async (t) => {
  const get = await open(t);
  const html = await (await get('/spieltest')).text();
  assert.match(html, /check\/qr.png/);
  assert.match(html, /href="\/"/);
  assert.equal(await (await get('/')).text(), files.get('/index.html').toString());
  assert.equal((await get('/package.json')).status, 404);
  assert.equal((await get('/spieltest', { method: 'POST' })).status, 404);
});

test('requires an invitation for the LAN guide and assets and keeps the QR on the host', async (t) => {
  const get = await open(t, 'example');
  for (const path of ['/', '/spieltest', '/check/m4-partie.mp3', '/einladung/invalid']) {
    assert.equal((await get(path)).status, 404);
  }
  const redirect = await get('/einladung/example');
  assert.equal(redirect.status, 303);
  assert.equal(redirect.headers.get('location'), '/spieltest');
  const headers = { cookie: redirect.headers.get('set-cookie').split(';')[0] };
  assert.doesNotMatch(await (await get('/spieltest', { headers })).text(), /qr.png/);
  assert.equal((await get('/check/qr.png', { headers })).status, 404);
  const game = await get('/', { headers });
  assert.equal(game.status, 200);
  assert.equal(await game.text(), files.get('/index.html').toString());
});

test('supports short audio reads for mobile players', async (t) => {
  const get = await open(t);
  const url = '/check/m5-mit-steinmotiven.mp3';
  const audio = await get(url, { headers: { Range: 'bytes=0-1' } });
  assert.equal(audio.status, 206);
  assert.equal(audio.headers.get('content-range'), 'bytes 0-1/' + files.get(url).length);
  assert.deepEqual(Buffer.from(await audio.arrayBuffer()), files.get(url).subarray(0, 2));
  assert.equal((await get(url, { headers: { Range: 'bytes=9999999-' } })).status, 416);
});
