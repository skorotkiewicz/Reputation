import { redirect } from '@sveltejs/kit';
import { getAuth } from '$lib/server/auth';

/** @type {import('./$types').RequestHandler} */
export async function POST({ locals, request }) {
  if (locals.user) await getAuth().api.signOut({ headers: request.headers });
  redirect(303, '/');
}
