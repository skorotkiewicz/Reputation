import { redirect } from '@sveltejs/kit';
import { disconnectProvider, isFreshAccountSession } from '$lib/server/account-security';

/** @type {import('./$types').RequestHandler} */
export async function POST({ locals, request }) {
  if (!locals.user) redirect(303, '/sign-in');
  const form = await request.formData();
  const provider = form.get('provider');
  if (provider !== 'github' && provider !== 'google') {
    redirect(303, '/account?disconnectError=not_connected#connected-accounts');
  }
  if (!isFreshAccountSession(locals.user.sessionCreatedAt)) {
    redirect(303, '/account?disconnectError=fresh_session#connected-accounts');
  }
  const result = await disconnectProvider(locals.user.id, provider);
  if (result === 'disconnected') {
    redirect(303, `/account?disconnected=${provider}#connected-accounts`);
  }
  redirect(303, `/account?disconnectError=${result}#connected-accounts`);
}
