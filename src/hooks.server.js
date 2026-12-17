import { readSession } from '$lib/server/auth';

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
  event.locals.user = await readSession(event.cookies);
  const response = await resolve(event);
  // Pages may include session state or the viewer's own vote history.
  if (
    event.isDataRequest ||
    event.route.id === '/account/api-keys' ||
    response.headers.get('content-type')?.includes('text/html')
  ) {
    response.headers.set('cache-control', 'private, no-store');
  }
  return response;
}
