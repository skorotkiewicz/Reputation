import { db } from './db.js';
import { parseVoteDay, utcDay } from './vote-day.js';

/** @param {string} slug */
export function findBadge(slug) {
  if (!/^[a-z0-9-]{3,30}$/.test(slug)) return null;
  return db().badge.findUnique({
    where: { slug }, select: { id: true, ownerId: true, slug: true, displayName: true, bio: true },
  });
}

/** @param {string} badgeId */
export async function badgeStats(badgeId) {
  const [{ plus, minus, people }] = await /** @type {Promise<{ plus: bigint, minus: bigint, people: bigint }[]>} */ (
    db().$queryRaw`
      SELECT COUNT(*) FILTER (WHERE "direction" = 'PLUS') AS plus,
             COUNT(*) FILTER (WHERE "direction" = 'MINUS') AS minus,
             COUNT(DISTINCT "voterId") AS people
      FROM "reputation"."Vote"
      WHERE "badgeId" = ${badgeId}::uuid`
  );
  return { plus: Number(plus), minus: Number(minus), people: Number(people) };
}

/**
 * @param {{ id: string, ownerId: string }} badge
 * @param {string} voterId
 * @param {unknown} intent
 * @param {unknown} value
 */
export async function writeVote(badge, voterId, intent, value) {
  const today = utcDay();
  const votingDay = today.toISOString().slice(0, 10);
  if (badge.ownerId === voterId) {
    return { ok: false, status: 403, code: 'self_vote', message: 'You can’t vote on your own badge.' };
  }
  const identity = { badgeId: badge.id, voterId };
  if (intent === 'withdraw') {
    const day = typeof value === 'string' ? parseVoteDay(value) : null;
    if (!day || day > today) {
      return { ok: false, status: 400, code: 'invalid_day', message: 'That vote date is invalid.' };
    }
    await db().vote.deleteMany({ where: { ...identity, day } });
  } else if (intent === 'PLUS' || intent === 'MINUS') {
    if (typeof value !== 'string' || !parseVoteDay(value)) {
      return { ok: false, status: 400, code: 'invalid_day', message: 'Send a valid UTC voting day (YYYY-MM-DD).' };
    }
    if (value !== votingDay) {
      return { ok: false, status: 409, code: 'not_current_day', message: 'You can only cast or change a vote for today.', votingDay };
    }
    // The composite key makes retries and simultaneous taps share a single vote.
    const key = { ...identity, day: today };
    await db().vote.upsert({
      where: { badgeId_voterId_day: key }, create: { ...key, direction: intent }, update: { direction: intent },
    });
  } else {
    return { ok: false, status: 400, code: 'invalid_direction', message: 'Choose a plus or minus vote.' };
  }
  return { ok: true, votingDay };
}
