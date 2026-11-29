import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { validateBackend } from './lib/backend-environment.mjs';

export default function config(phase) {
  if (phase === PHASE_DEVELOPMENT_SERVER || ['preview', 'development'].includes(process.env.VERCEL_ENV)) {
    validateBackend(process.env);
  }
  return {};
}
