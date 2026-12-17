import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';

const sessionCookie = 'reputation_session';
const sessionTtl = 30 * 24 * 60 * 60;
const tokenFormat = /^[a-f0-9]{64}$/;
const dummyHash = `${'0'.repeat(32)}:${'0'.repeat(128)}`;

/** @param {string} password @param {string} salt */
function deriveKey(password, salt) {
  /** @type {Promise<Buffer>} */
  const key = new Promise((resolve, reject) => {
    scrypt(password, salt, 64, (err, derived) => (err ? reject(err) : resolve(derived)));
  });
  return key;
}

/** @param {string} password */
export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${(await deriveKey(password, salt)).toString('hex')}`;
}

/** @param {string} password @param {string | undefined} storedHash */
export async function verifyPassword(password, storedHash) {
  const [salt, hex] = (storedHash ?? dummyHash).split(':');
  const expected = Buffer.from(hex, 'hex');
  const actual = await deriveKey(password, salt);
  return timingSafeEqual(expected, actual) && !!storedHash;
}

/** @param {string} token */
function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

/** @param {import('@sveltejs/kit').Cookies} cookies */
export async function readSession(cookies) {
  const token = cookies.get(sessionCookie);
  if (!token || !tokenFormat.test(token)) return null;
  const session = await db().session.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { expiresAt: true, user: { select: { id: true } } },
  });
  if (!session || session.expiresAt <= new Date()) {
    cookies.delete(sessionCookie, { path: '/' });
    return null;
  }
  return session.user;
}

/** @param {import('@sveltejs/kit').RequestEvent} event @param {string} userId */
export async function startSession({ cookies, url }, userId) {
  const token = randomBytes(32).toString('hex');
  await db().session.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      expiresAt: new Date(Date.now() + sessionTtl * 1000),
    },
  });
  cookies.set(sessionCookie, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: url.protocol === 'https:',
    maxAge: sessionTtl,
  });
}

/** @param {import('@sveltejs/kit').Cookies} cookies */
export async function endSession(cookies) {
  const token = cookies.get(sessionCookie);
  if (token && tokenFormat.test(token)) {
    await db().session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  cookies.delete(sessionCookie, { path: '/' });
}
