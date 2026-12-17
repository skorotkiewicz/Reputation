import { error } from '@sveltejs/kit';
import { getAuth } from '$lib/server/auth';
import { isSocialProviderEnabled } from '$lib/server/social-providers';

/** @type {import('./$types').RequestHandler} */
export function GET({ request, params }) {
  if (!isSocialProviderEnabled(params.provider)) error(404, 'Sign-in provider not found');
  return getAuth().handler(request);
}
