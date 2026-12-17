import { getRequestEvent } from '$app/server';
import { env } from '$env/dynamic/private';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { db } from './db.js';
import { socialProviders } from './social-providers.js';

function createAuth() {
  const secret = env.BETTER_AUTH_SECRET;
  const baseURL = env.BETTER_AUTH_URL;
  if (!secret || secret.length < 32) {
    throw new Error('Set BETTER_AUTH_SECRET to a random secret of at least 32 characters.');
  }
  if (!baseURL) throw new Error('Set BETTER_AUTH_URL to the site origin. See .env.example.');

  return betterAuth({
    secret,
    baseURL,
    socialProviders: socialProviders(),
    // Password registrations are not email-verified; do not merge accounts by email.
    account: { accountLinking: { enabled: false }, encryptOAuthTokens: true },
    onAPIError: { errorURL: new URL('/sign-in?oauthError=1', baseURL).href },
    database: prismaAdapter(db(), { provider: 'postgresql', transaction: true }),
    advanced: { database: { generateId: 'uuid' } },
    session: { modelName: 'authSession', expiresIn: 30 * 24 * 60 * 60 },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
    },
    plugins: [sveltekitCookies(getRequestEvent)],
  });
}

/** @type {ReturnType<typeof createAuth> | undefined} */
let auth;

export function getAuth() {
  return (auth ??= createAuth());
}
