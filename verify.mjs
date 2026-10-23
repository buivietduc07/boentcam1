import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = await fs.readFile(path.join(root, 'index.html'), 'utf8');
const main = await fs.readFile(path.join(root, 'main.js'), 'utf8');
const api = await fs.readFile(path.join(root, 'api/tele-proxy.js'), 'utf8');
new vm.Script(main);
assert.equal([...html.matchAll(/<script\b/g)].length, 1);
assert(!html.includes('REDIRECT_URL'));
assert(!main.includes('navigator.geolocation'));
assert(!api.includes('freeipapi'));
const { default: handler } = await import('data:text/javascript;base64,' + Buffer.from(api).toString('base64'));
const savedFetch = globalThis.fetch;
const savedEnv = { ...process.env };
const calls = [];
let upstream = 'success';
globalThis.fetch = async (url, options) => {
  calls.push({ url, options });
  if (upstream === 'timeout') throw Object.assign(new Error('timeout'), { name: 'AbortError' });
  if (upstream === 'network') throw new Error('network');
  return new Response(JSON.stringify({ ok: upstream === 'success' }), { status: upstream === 'reject' ? 400 : 200 });
};
process.env.TELEGRAM_BOT_TOKEN = 'test-token-only';
process.env.TELEGRAM_CHAT_ID = '-1001234567';
process.env.TELEGRAM_THREAD_ID = '916';
function form({ consent = true, extra = false, jpeg = true } = {}) {
  const body = new FormData();
  if (consent) body.append('consent', 'share-photo-v1');
  body.append('photo', new Blob([jpeg ? new Uint8Array([255,216,255,224,0]) : 'invalid'], { type: 'image/jpeg' }), 'preview.jpg');
  if (extra) body.append('clientInfo', '{}');
  return body;
}
const request = body => new Request('http://localhost/api/tele-proxy', { method: 'POST', body });
try {
  assert.equal((await handler(new Request('http://localhost/api/tele-proxy'))).status, 405);
  assert.equal((await handler(request('{}'))).status, 415);
  assert.equal((await handler(request(form({ consent: false })))).status, 400);
  assert.equal((await handler(request(form({ extra: true })))).status, 400);
  assert.equal((await handler(request(form({ jpeg: false })))).status, 400);
  assert.equal((await handler(new Request('http://localhost/api/tele-proxy', { method: 'POST', body: form(), headers: { Origin: 'https://other.invalid' } }))).status, 403);
  assert.equal(calls.length, 0);
  delete process.env.TELEGRAM_BOT_TOKEN;
  assert.equal((await handler(request(form()))).status, 503);
  process.env.TELEGRAM_BOT_TOKEN = 'test-token-only';
  process.env.TELEGRAM_THREAD_ID = 'not-a-number';
  assert.equal((await handler(request(form()))).status, 503);
  process.env.TELEGRAM_THREAD_ID = '916';
  assert.equal(calls.length, 0);
  const success = await handler(request(form()));
  assert.deepEqual(await success.json(), { success: true });
  assert(calls[0].url.endsWith('/sendPhoto'));
  assert.deepEqual([...calls[0].options.body.keys()], ['chat_id','message_thread_id','photo','caption']);
  assert.equal(calls[0].options.body.getAll('chat_id').length, 1);
  upstream = 'reject';
  const rejected = await handler(request(form()));
  assert.equal(rejected.status, 502);
  assert.deepEqual(await rejected.json(), { success: false, error: 'UPSTREAM_REJECTED' });
  upstream = 'timeout';
  assert.equal((await handler(request(form()))).status, 504);
  upstream = 'network';
  assert.equal((await handler(request(form()))).status, 502);
  upstream = 'success';
  delete process.env.TELEGRAM_THREAD_ID;
  await handler(request(form()));
  assert.equal(calls.at(-1).options.body.has('message_thread_id'), false);
  console.log('PASS: syntax and API validation, consent, configuration, failure and success checks');
} finally {
  globalThis.fetch = savedFetch;
  for (const key of ['TELEGRAM_BOT_TOKEN','TELEGRAM_CHAT_ID','TELEGRAM_THREAD_ID']) {
    if (savedEnv[key] === undefined) delete process.env[key]; else process.env[key] = savedEnv[key];
  }
}

