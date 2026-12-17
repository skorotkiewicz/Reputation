import { db } from './db.js';
import { parseVoteDay, utcDay } from './vote-day.js';

/** @param {string} slug */
export async function findBadge(slug) {
  if (!/^[a-z0-9-]{3,30}$/.test(slug)) return null;
  const record = await db().badge.findUnique({
    where: { slug },
    select: {
      id: true,
      ownerId: true,
      slug: true,
      displayName: true,
      bio: true,
      backgroundImageUrl: true,
      avatarImageUrl: true,
      owner: {
        select: {
          emailVerified: true,
          _count: { select: { accounts: { where: { providerId: { in: ['github', 'google'] } } } } },
        },
      },
    },
  });
  if (!record) return null;
  const { owner, ...badge } = record;
  return { ...badge, verified: owner.emailVerified && owner._count.accounts > 0 };
}

/** @param {string} badgeId */
export async function badgeStats(badgeId) {
  const [{ plus, minus, people }] =
    await /** @type {Promise<{ plus: bigint, minus: bigint, people: bigint }[]>} */ (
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
 * @param {unknown} direction
 * @param {unknown} value
 */
export async function writeVote(badge, voterId, direction, value) {
  const today = utcDay();
  const votingDay = today.toISOString().slice(0, 10);
  if (badge.ownerId === voterId) {
    return {
      ok: false,
      status: 403,
      code: 'self_vote',
      message: 'You can’t vote on your own badge.',
    };
  }
  if (direction !== 'PLUS' && direction !== 'MINUS') {
    return {
      ok: false,
      status: 400,
      code: 'invalid_direction',
      message: 'Choose a plus or minus vote.',
    };
  }
  if (typeof value !== 'string' || !parseVoteDay(value)) {
    return {
      ok: false,
      status: 400,
      code: 'invalid_day',
      message: 'Send a valid UTC voting day (YYYY-MM-DD).',
    };
  }
  if (value !== votingDay) {
    return {
      ok: false,
      status: 409,
      code: 'not_current_day',
      message: 'You can only cast or change a vote for today.',
      votingDay,
    };
  }
  // The composite key makes retries and simultaneous taps share a single vote.
  const key = { badgeId: badge.id, voterId, day: today };
  await db().vote.upsert({
    where: { badgeId_voterId_day: key },
    create: { ...key, direction },
    update: { direction },
  });
  return { ok: true, votingDay };
}
