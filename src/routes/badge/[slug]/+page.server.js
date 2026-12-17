import { error, fail, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { parseVoteDay, utcDay } from '$lib/server/vote-day';

/** @param {string} slug */
async function findBadge(slug) {
  if (!/^[a-z0-9-]{3,30}$/.test(slug)) error(404, 'Badge not found');
  const badge = await db().badge.findUnique({
    where: { slug }, select: { id: true, ownerId: true, slug: true, displayName: true, bio: true },
  });
  if (!badge) error(404, 'Badge not found');
  return badge;
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ params, locals }) {
  const { id, ownerId, ...badge } = await findBadge(params.slug);
  const today = utcDay().toISOString().slice(0, 10);
  const [results, ownVotes] = await Promise.all([
    /** @type {Promise<{ plus: bigint, minus: bigint, people: bigint }[]>} */ (
      db().$queryRaw`
        SELECT COUNT(*) FILTER (WHERE "direction" = 'PLUS') AS plus,
               COUNT(*) FILTER (WHERE "direction" = 'MINUS') AS minus,
               COUNT(DISTINCT "voterId") AS people
        FROM "reputation"."Vote"
        WHERE "badgeId" = ${id}::uuid`
    ),
    locals.user && locals.user.id !== ownerId
      ? db().vote.findMany({
          where: { badgeId: id, voterId: locals.user.id },
          select: { day: true, direction: true }, orderBy: { day: 'desc' },
        })
      : [],
  ]);
  const { plus, minus, people } = results[0];
  const votes = ownVotes.map(({ day, direction }) => ({ day: day.toISOString().slice(0, 10), direction }));
  return {
    badge,
    stats: { plus: Number(plus), minus: Number(minus), people: Number(people) },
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
    if (badge.ownerId === locals.user.id) return fail(403, { message: 'You can’t vote on your own badge.' });

    const form = await request.formData();
    const intent = form.get('intent');
    const today = utcDay();
    const identity = { badgeId: badge.id, voterId: locals.user.id };
    if (intent === 'withdraw') {
      const day = parseVoteDay(String(form.get('day') ?? ''));
      if (!day || day > today) return fail(400, { message: 'That vote date is invalid.' });
      await db().vote.deleteMany({ where: { ...identity, day } });
    } else if (intent === 'PLUS' || intent === 'MINUS') {
      if (form.get('day') !== today.toISOString().slice(0, 10)) {
        return fail(409, { message: 'A new voting day has started. Tap again to vote for today.' });
      }
      // A native upsert makes even simultaneous taps share a single vote.
      const key = { ...identity, day: today };
      await db().vote.upsert({
        where: { badgeId_voterId_day: key }, create: { ...key, direction: intent }, update: { direction: intent },
      });
    } else {
      return fail(400, { message: 'Choose a plus or minus vote.' });
    }
    redirect(303, url.pathname);
  },
};
