import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { validateBackend } from '../../lib/backend-environment.mjs';

validateBackend(process.env);
const base = process.env.SUPABASE_URL;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anon = process.env.SUPABASE_ANON_KEY;
const bucket = `m1-${randomUUID()}`;
const file = `/storage/v1/object/${bucket}/fixture.txt`;
async function request(path, key, init = {}) {
  return fetch(base + path, { ...init, headers: {
    apikey: key, authorization: `Bearer ${key}`, ...init.headers,
  } });
}
async function success(path, init) {
  const response = await request(path, service, init);
  assert.ok(response.ok, `${init?.method ?? 'GET'} ${path}: ${response.status}`);
  return response;
}
await success('/auth/v1/health');
await success('/rest/v1/');
await success('/storage/v1/bucket', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ id: bucket, name: bucket, public: false }),
});
try {
  await success(file, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: 'CDP M1' });
  assert.equal(await (await success(file)).text(), 'CDP M1');
  assert.ok(!(await request(file, anon)).ok);
} finally {
  await success(`/storage/v1/bucket/${bucket}/empty`, { method: 'POST' });
  await success(`/storage/v1/bucket/${bucket}`, { method: 'DELETE' });
}
console.log('Auth, REST, scrittura e lettura Storage, diniego anonimo e pulizia verificati.');
