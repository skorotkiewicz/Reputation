import { error, fail, redirect } from '@sveltejs/kit';
import { badgeStats, findBadge, writeVote } from '$lib/server/badges';
import { db } from '$lib/server/db';
import { utcDay } from '$lib/server/vote-day';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params, locals }) {
  const record = await findBadge(params.slug);
  if (!record) error(404, 'Badge not found');
  const { id, ownerId, ...badge } = record;
  const today = utcDay().toISOString().slice(0, 10);
  const [stats, ownVotes] = await Promise.all([
    badgeStats(id),
    locals.user && locals.user.id !== ownerId
      ? db().vote.findMany({
          where: { badgeId: id, voterId: locals.user.id },
          select: { day: true, direction: true }, orderBy: { day: 'desc' },
        })
      : [],
  ]);
  const votes = ownVotes.map(({ day, direction }) => ({ day: day.toISOString().slice(0, 10), direction }));
  return {
    badge,
    stats,
    isOwner: locals.user?.id === ownerId,
    today,
    currentVote: votes.find((vote) => vote.day === today)?.direction ?? null,
    history: votes.filter((vote) => vote.day < today),
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  default: async ({ params, locals, request, url }) => {
    if (!locals.user) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname)}`);
    const badge = await findBadge(params.slug);
    if (!badge) error(404, 'Badge not found');
    const form = await request.formData();
    const result = await writeVote(badge, locals.user.id, form.get('intent'), form.get('day'));
    if (!result.ok) return fail(result.status ?? 400, { message: result.message });
    redirect(303, url.pathname);
  },
};
