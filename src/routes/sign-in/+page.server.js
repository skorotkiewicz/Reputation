import { fail, redirect } from '@sveltejs/kit';
import { getAuth } from '$lib/server/auth';
import { isSocialProviderEnabled } from '$lib/server/social-providers';
import { APIError } from 'better-auth/api';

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
    google: isSocialProviderEnabled('google'),
    github: isSocialProviderEnabled('github'),
    oauthError: url.searchParams.has('oauthError'),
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

  if (register && data.get('passwordConfirmation') !== password) {
    return fail(400, { message: 'Passwords do not match.', email, register });
  }

  try {
    const auth = getAuth();
    const headers = event.request.headers;
    if (register) {
      await auth.api.signUpEmail({ body: { email, password, name: 'Reputation user' }, headers });
    } else {
      await auth.api.signInEmail({ body: { email, password }, headers });
    }
  } catch (error) {
    if (error instanceof APIError) {
      if (register && error.body?.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL') {
        return fail(409, {
          message: 'That email is already registered. Try signing in.',
          email,
          register,
        });
      }
      if (!register && error.body?.code === 'INVALID_EMAIL_OR_PASSWORD') {
        return fail(400, { message: 'Email or password is incorrect.', email, register });
      }
    }
    throw error;
  }
  redirect(303, returnTo(event.url));
}

/** @type {import('./$types').Actions} */
export const actions = {
  login: (event) => authenticate(event, false),
  register: (event) => authenticate(event, true),
  social: async (event) => {
    if (event.locals.user) redirect(303, returnTo(event.url));
    const fields = await event.request.formData();
    const provider = fields.get('provider');
    if (provider !== 'google' && provider !== 'github')
      return fail(400, { message: 'Unknown sign-in provider.' });
    if (!isSocialProviderEnabled(provider))
      return fail(400, { message: 'That sign-in provider is not configured.' });

    const callbackURL = returnTo(event.url);
    const errorCallbackURL = `/sign-in?${new URLSearchParams({ oauthError: '1', next: callbackURL })}`;
    try {
      const result = await getAuth().api.signInSocial({
        body: { provider, callbackURL, errorCallbackURL, disableRedirect: true },
        headers: event.request.headers,
      });
      if (!result.url) return fail(400, { message: 'Could not start sign-in. Please try again.' });
      redirect(303, result.url);
    } catch (error) {
      if (error instanceof APIError)
        return fail(400, { message: 'Could not start sign-in. Please try again.' });
      throw error;
    }
  },
};
