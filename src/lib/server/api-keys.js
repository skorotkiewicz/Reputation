import { createHash, randomBytes } from 'node:crypto';
import { db } from './db.js';

const tokenPattern = /^Bearer (rep_[a-f0-9]{64})$/i;
const keyLifetime = 90 * 24 * 60 * 60 * 1000;

/** @param {string} token */
function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

/** @param {string} userId @param {string} label */
export async function createApiKey(userId, label) {
  const key = `rep_${randomBytes(32).toString('hex')}`;
  const expiresAt = new Date(Date.now() + keyLifetime);
  await db().deviceToken.create({ data: { userId, label, expiresAt, tokenHash: hashToken(key) } });
  return { key, expiresAt: expiresAt.toISOString() };
}

/** @param {Request} request */
export async function readApiKey(request) {
  const token = request.headers.get('authorization')?.match(tokenPattern)?.[1];
  if (!token) return null;
  return db().deviceToken.findUnique({
    where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
    select: { userId: true },
  });
}
