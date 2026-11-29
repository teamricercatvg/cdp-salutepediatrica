import { createHash } from 'node:crypto';

const staging = 'https://supabase.salutepediatricaglobale.it/cdp-collaudo';

export function validateBackend(env) {
  if (env.SUPABASE_URL !== staging || env.NEXT_PUBLIC_SUPABASE_URL !== env.SUPABASE_URL) {
    throw Error('Configurare entrambi gli URL Supabase per il collaudo CDP.');
  }
  if (!env.SUPABASE_SERVICE_ROLE_KEY || !env.SUPABASE_ANON_KEY ||
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== env.SUPABASE_ANON_KEY ||
      env.SUPABASE_ANON_KEY === env.SUPABASE_SERVICE_ROLE_KEY) {
    throw Error('Configurazione chiavi di collaudo incompleta.');
  }
  const fingerprint = value => createHash('sha256').update(value).digest('hex');
  if (fingerprint(env.SUPABASE_ANON_KEY) !== '498ecb475bf2a890aedc3f8ebb808e1304b4267ffbbbf01d83e2351eb1755992' ||
      fingerprint(env.SUPABASE_SERVICE_ROLE_KEY) !== '599ee9ca16656529e274ec52e2f7eab5e490bf89e42ab8f43a83ff3acf9f25fc') {
    throw Error('Le chiavi non corrispondono al backend di collaudo CDP.');
  }
}
