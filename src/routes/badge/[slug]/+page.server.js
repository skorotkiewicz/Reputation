import { error, fail, redirect } from '@sveltejs/kit';
import { makeBadgeQr } from '$lib/server/badge-qr';
import { badgeStats, findBadge, writeVote } from '$lib/server/badges';
import { db } from '$lib/server/db';
import { utcDay } from '$lib/server/vote-day';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params, locals, url }) {
  const record = await findBadge(params.slug);
  if (!record) error(404, 'Badge not found');
  const { id, ownerId, ...badge } = record;
  const isOwner = locals.user?.id === ownerId;
  const voterAccount = isOwner ? null : (locals.user?.id ?? null);
  const today = utcDay().toISOString().slice(0, 10);
  const [stats, ownVotes, qr] = await Promise.all([
    badgeStats(id),
    // The badge link is public and deliberately omits request query parameters.
    voterAccount
      ? db().vote.findMany({
          where: { badgeId: id, voterId: voterAccount },
          select: { day: true, direction: true },
          orderBy: { day: 'desc' },
        })
      : [],
    makeBadgeQr(url),
  ]);
  const votes = ownVotes.map(({ day, direction }) => ({
    day: day.toISOString().slice(0, 10),
    direction,
  }));
  return {
    badge,
    stats,
    qr,
    isOwner,
    voterAccount,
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
    // The session identifies the voter. The form value only catches stale tabs after an account switch.
    if (form.get('voterAccount') !== locals.user.id) {
      return fail(409, {
        message: 'This voting form is out of date. Refresh the page before voting.',
      });
    }
    const result = await writeVote(badge, locals.user.id, form.get('intent'), form.get('day'));
    if (!result.ok) return fail(result.status ?? 400, { message: result.message });
    redirect(303, url.pathname);
  },
};
