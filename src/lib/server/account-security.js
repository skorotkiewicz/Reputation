import { db } from './db.js';
import { isSocialProviderEnabled } from './social-providers.js';

const freshAgeMs = 15 * 60 * 1000;

/** @param {Date} sessionCreatedAt */
export function isFreshAccountSession(sessionCreatedAt) {
  return Date.now() - sessionCreatedAt.getTime() < freshAgeMs;
}

/** @param {string} userId @param {import('./generated/prisma/client').Prisma.TransactionClient} [client] */
export function loginMethods(userId, client = db()) {
  return client.account.findMany({
    where: {
      userId,
      OR: [
        { providerId: 'credential', password: { not: null, notIn: [''] } },
        { providerId: { in: ['github', 'google'] } },
      ],
    },
    select: { providerId: true },
  });
}

/** @param {string} provider */
export function isUsableLogin(provider) {
  return provider === 'credential' || isSocialProviderEnabled(provider);
}

/** @param {string} userId @param {'google' | 'github'} provider */
export async function disconnectProvider(userId, provider) {
  return db().$transaction(async (tx) => {
    // Serialize disconnects for this user, then re-read the methods under the lock.
    await tx.$queryRaw`SELECT id FROM "reputation"."User" WHERE id = ${userId}::uuid FOR UPDATE`;
    const methods = await loginMethods(userId, tx);
    if (!methods.some(({ providerId }) => providerId === provider)) return 'not_connected';
    if (!methods.some(({ providerId }) => providerId !== provider && isUsableLogin(providerId))) {
      return 'last_method';
    }
    await tx.account.deleteMany({ where: { userId, providerId: provider } });
    return 'disconnected';
  });
}
