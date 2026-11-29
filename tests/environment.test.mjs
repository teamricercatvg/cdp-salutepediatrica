import assert from 'node:assert/strict';
import test from 'node:test';
import { validateBackend } from '../lib/backend-environment.mjs';

test('La preview rifiuta produzione, loopback e configurazioni miste', () => {
  const staging = 'https://supabase.salutepediatricaglobale.it/cdp-collaudo';
  const env = { SUPABASE_URL: staging, NEXT_PUBLIC_SUPABASE_URL: staging,
    SUPABASE_ANON_KEY: 'fake-anon', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'fake-anon',
    SUPABASE_SERVICE_ROLE_KEY: 'fake-service' };
  assert.throws(() => validateBackend(env), /chiavi/);
  for (const url of ['https://supabase.salutepediatricaglobale.it', 'http://127.0.0.1:55321', undefined]) {
    assert.throws(() => validateBackend({ ...env, SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_URL: url }));
  }
  assert.throws(() => validateBackend({ ...env, SUPABASE_SERVICE_ROLE_KEY: '' }));
  assert.throws(() => validateBackend({ ...env, NEXT_PUBLIC_SUPABASE_URL: '' }));
});
