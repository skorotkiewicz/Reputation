import { fail, redirect } from '@sveltejs/kit';
import { endSession, hashPassword, startSession, verifyPassword } from '$lib/server/auth';
import { db } from '$lib/server/db';

/** @param {URL} url */
function returnTo(url) {
  const next = url.searchParams.get('next');
  if (next === '/account/activity') return next;
  return next && /^\/badge\/[a-z0-9-]{3,30}$/.test(next) ? next : '/account';
}

/** @type {import('./$types').PageServerLoad} */
export function load({ locals, url }) {
  if (locals.user) redirect(303, returnTo(url));
  return {
    register: url.searchParams.get('mode') === 'register',
    next: url.searchParams.get('next') ? returnTo(url) : null,
  };
}

/** @param {import('@sveltejs/kit').RequestEvent} event @param {boolean} register */
async function authenticate(event, register) {
  const data = await event.request.formData();
  const email = String(data.get('email') ?? '')
    .trim()
    .toLowerCase();
  const password = String(data.get('password') ?? '');
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail(400, { message: 'Enter a valid email address.', email, register });
  }
  if (password.length < 12 || password.length > 128) {
    return fail(400, { message: 'Use a password between 12 and 128 characters.', email, register });
  }

  let user;
  if (register) {
    if (data.get('passwordConfirmation') !== password) {
      return fail(400, { message: 'Passwords do not match.', email, register });
    }
    try {
      user = await db().user.create({
        data: { email, passwordHash: await hashPassword(password) },
        select: { id: true },
      });
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
        return fail(409, {
          message: 'That email is already registered. Try signing in.',
          email,
          register,
        });
      }
      throw error;
    }
  } else {
    user = await db().user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });
    const valid = await verifyPassword(password, user?.passwordHash);
    if (!valid || !user)
      return fail(400, { message: 'Email or password is incorrect.', email, register });
  }
  await endSession(event.cookies);
  await startSession(event, user.id);
  redirect(303, returnTo(event.url));
}

/** @type {import('./$types').Actions} */
export const actions = {
  login: (event) => authenticate(event, false),
  register: (event) => authenticate(event, true),
};
