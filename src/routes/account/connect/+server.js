import { redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import { getAuth } from '$lib/server/auth';
import { db } from '$lib/server/db';
import { isSocialProviderEnabled } from '$lib/server/social-providers';

const backOnError = '/account?connectError=1#connected-accounts';

/** @type {import('./$types').RequestHandler} */
export async function POST({ locals, request }) {
  if (!locals.user) redirect(303, '/sign-in');
  const form = await request.formData();
  const provider = form.get('provider');
  if ((provider !== 'google' && provider !== 'github') || !isSocialProviderEnabled(provider)) {
    redirect(303, backOnError);
  }

  const callbackURL = `/account?connected=${provider}#connected-accounts`;
  const existing = await db().account.findFirst({
    where: { userId: locals.user.id, providerId: provider },
    select: { id: true },
  });
  if (existing) redirect(303, callbackURL);

  try {
    const result = await getAuth().api.linkSocialAccount({
      headers: request.headers,
      body: { provider, callbackURL, errorCallbackURL: backOnError, disableRedirect: true },
    });
    if (!result.url) redirect(303, backOnError);
    redirect(303, result.url);
  } catch (error) {
    if (error instanceof APIError) redirect(303, backOnError);
    throw error;
  }
}
