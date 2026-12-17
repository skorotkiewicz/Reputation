import { apiError, apiJson } from '$lib/server/api-responses';
import { badgeStats, findBadge } from '$lib/server/badges';
import { utcDay } from '$lib/server/vote-day';

/** @type {import('./$types').RequestHandler} */
export async function GET({ params }) {
  const badge = await findBadge(params.slug);
  if (!badge) return apiError(404, 'badge_not_found', 'Badge not found.');
  const { id, slug, displayName, bio } = badge;
  return apiJson({
    slug,
    displayName,
    bio,
    stats: await badgeStats(id),
    votingDay: utcDay().toISOString().slice(0, 10),
  });
}
