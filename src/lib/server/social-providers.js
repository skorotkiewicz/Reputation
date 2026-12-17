import { env } from '$env/dynamic/private';

/** @param {string | undefined} id @param {string | undefined} secret */
function credentials(id, secret) {
  const clientId = id?.trim();
  const clientSecret = secret?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : undefined;
}

export function socialProviders() {
  const google = credentials(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET);
  const github = credentials(env.GITHUB_CLIENT_ID, env.GITHUB_CLIENT_SECRET);
  return { ...(google ? { google } : {}), ...(github ? { github } : {}) };
}

/** @param {unknown} provider */
export function isSocialProviderEnabled(provider) {
  return (provider === 'google' || provider === 'github') && !!socialProviders()[provider];
}
