import { redirect } from '@sveltejs/kit';
import { endSession } from '$lib/server/auth';

/** @type {import('./$types').RequestHandler} */
export async function POST({ cookies }) {
  await endSession(cookies);
  redirect(303, '/');
}
