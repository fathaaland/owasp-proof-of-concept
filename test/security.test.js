import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

const target = process.env.APP ?? 'fixed';
const { createApp } = await import(`../app/${target}.js`);

const logs = [];
let server;
let base;

before(async () => {
  server = createApp({ log: (entry) => logs.push(entry) });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

async function get(path, who) {
  const headers = who ? { authorization: `Bearer demo-token-${who}` } : {};
  const res = await fetch(base + path, { headers });
  return { status: res.status, body: await res.json() };
}

// Pozitivní scénáře: oprava nesmí rozbít běžné použití.
test('funkce: uživatel vidí vlastní fakturu', async () => {
  const res = await get('/api/invoices/1', 'alice');
  assert.equal(res.status, 200);
  assert.equal(res.body.tenant, 'firma-a');
});

test('funkce: vyhledávání najde vlastní fakturu', async () => {
  const res = await get('/api/invoices?q=Host', 'alice');
  assert.deepEqual(res.body.map((r) => r.id), [1]);
});

test('funkce: admin může exportovat jen data své firmy', async () => {
  const res = await get('/api/export', 'bob');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.map((r) => r.id), [3]);
});

// Negativní scénáře.
test('A07: bez tokenu je odpověď 401', async () => {
  assert.equal((await get('/api/invoices/1')).status, 401);
});

test('A01: uživatel firmy A nedostane fakturu firmy B', async () => {
  const res = await get('/api/invoices/3', 'alice');
  assert.ok([403, 404].includes(res.status), `status ${res.status}`);
});

test('A05: SQL injection nevrátí cizí data', async () => {
  const q = encodeURIComponent("' OR 1=1 --");
  const res = await get(`/api/invoices?q=${q}`, 'alice');
  assert.equal(res.status, 200);
  assert.ok(res.body.every((r) => r.tenant === 'firma-a'), 'vrátila se cizí data');
});

test('A10: neznámá role nesmí exportovat', async () => {
  assert.equal((await get('/api/export', 'eve')).status, 403);
});

test('A09: odmítnutý export se zaloguje bez tokenu', async () => {
  logs.length = 0;
  await get('/api/export', 'alice');
  assert.ok(logs.some((l) => l.event === 'access_denied' && l.user === 'alice'), 'chybí záznam');
  assert.ok(!JSON.stringify(logs).includes('demo-token'), 'token v logu');
});

test('A10: chybová odpověď neprozradí interní detail', async () => {
  const res = await get("/api/invoices?q='", 'alice');
  // Povolená je jen běžná odpověď, nebo přesně obecná chyba. Hledání zakázaných slov by část hlášek minulo.
  if (res.status === 200) assert.ok(Array.isArray(res.body));
  else assert.deepEqual(res.body, { error: 'internal error' });
});
