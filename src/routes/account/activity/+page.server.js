import { redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';

const pageSize = 20;

/** @param {string | null} value */
function pageNumber(value) {
  return value && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1;
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, url, setHeaders }) {
  if (!locals.user) redirect(303, '/sign-in?next=%2Faccount%2Factivity');
  setHeaders({ 'cache-control': 'private, no-store' });

  const page = pageNumber(url.searchParams.get('page'));
  const offset = (page - 1) * pageSize;
  const userId = locals.user.id;

  if (url.searchParams.get('view') === 'received') {
    const badge = await db().badge.findUnique({ where: { ownerId: userId }, select: { id: true } });
    const rows = badge
      ? await /** @type {Promise<{ day: Date, plus: bigint, minus: bigint }[]>} */ (
          db().$queryRaw`
            SELECT "day",
              COUNT(*) FILTER (WHERE "direction" = 'PLUS') AS plus,
              COUNT(*) FILTER (WHERE "direction" = 'MINUS') AS minus
            FROM "reputation"."Vote"
            WHERE "badgeId" = ${badge.id}::uuid
            GROUP BY "day"
            ORDER BY "day" DESC
            LIMIT ${pageSize + 1} OFFSET ${offset}
          `
        )
      : [];

    return {
      view: /** @type {const} */ ('received'),
      page,
      hasMore: rows.length > pageSize,
      hasBadge: !!badge,
      rows: rows.slice(0, pageSize).map(({ day, plus, minus }) => ({
        day: day.toISOString().slice(0, 10),
        plus: Number(plus),
        minus: Number(minus),
      })),
    };
  }

  const rows = await db().vote.findMany({
    where: { voterId: userId },
    orderBy: [{ day: 'desc' }, { createdAt: 'desc' }, { badgeId: 'desc' }],
    skip: offset,
    take: pageSize + 1,
    select: {
      day: true,
      direction: true,
      badge: { select: { slug: true, displayName: true } },
    },
  });
  return {
    view: /** @type {const} */ ('given'),
    page,
    hasMore: rows.length > pageSize,
    rows: rows.slice(0, pageSize).map(({ day, direction, badge }) => ({
      day: day.toISOString().slice(0, 10),
      direction,
      badge,
    })),
  };
}
