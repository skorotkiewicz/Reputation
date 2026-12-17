import { readApiKey } from '$lib/server/api-keys';
import { apiError, apiJson } from '$lib/server/api-responses';
import { findBadge, writeVote } from '$lib/server/badges';

/** @type {import('./$types').RequestHandler} */
export async function PUT({ request, params: { slug } }) {
  const credential = await readApiKey(request);
  if (!credential) {
    return apiJson(
      { error: 'unauthorized', message: 'Send a valid API key as a Bearer token.' },
      401,
      {
        'www-authenticate': 'Bearer realm="Reputation API"',
      },
    );
  }
  const badge = await findBadge(slug);
  if (!badge) return apiError(404, 'badge_not_found', 'Badge not found.');

  if (
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json'
  ) {
    return apiError(415, 'unsupported_media_type', 'Send the vote as application/json.');
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return apiError(400, 'invalid_json', 'Send a JSON object with direction and day.');
  }
  if (body.direction !== 'plus' && body.direction !== 'minus') {
    return apiError(400, 'invalid_direction', 'Direction must be plus or minus.');
  }

  const direction = body.direction === 'plus' ? 'PLUS' : 'MINUS';
  const result = await writeVote(badge, credential.userId, direction, body.day);
  if (!result.ok) {
    return apiJson(
      { error: result.code, message: result.message, votingDay: result.votingDay },
      result.status,
    );
  }
  return apiJson({ slug, day: result.votingDay, direction: body.direction });
}
