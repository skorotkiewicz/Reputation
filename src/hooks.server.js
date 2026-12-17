import { getAuth } from '$lib/server/auth';

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
  const session = await getAuth().api.getSession({ headers: event.request.headers });
  event.locals.user = session
    ? {
        id: session.user.id,
        email: session.user.email,
        sessionCreatedAt: session.session.createdAt,
      }
    : null;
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
