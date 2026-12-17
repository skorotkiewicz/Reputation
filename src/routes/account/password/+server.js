import { redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import { isFreshAccountSession, loginMethods } from '$lib/server/account-security';
import { getAuth } from '$lib/server/auth';

/** @param {string} status @returns {never} */
function back(status) {
  redirect(303, `/account?password=${status}#password-settings`);
}

/** @type {import('./$types').RequestHandler} */
export async function POST({ locals, request }) {
  if (!locals.user) redirect(303, '/sign-in');
  const form = await request.formData();
  const newPassword = form.get('newPassword');
  const confirmation = form.get('passwordConfirmation');
  if (typeof newPassword !== 'string' || newPassword.length < 12 || newPassword.length > 128) {
    back('invalid_length');
  }
  if (confirmation !== newPassword) back('mismatch');

  const hasPassword = (await loginMethods(locals.user.id)).some(
    ({ providerId }) => providerId === 'credential',
  );
  try {
    const auth = getAuth();
    if (hasPassword) {
      const currentPassword = form.get('currentPassword');
      if (typeof currentPassword !== 'string' || !currentPassword || currentPassword.length > 128) {
        back('invalid_current');
      }
      await auth.api.changePassword({
        headers: request.headers,
        body: { currentPassword, newPassword, revokeOtherSessions: true },
      });
    } else {
      if (!isFreshAccountSession(locals.user.sessionCreatedAt)) back('fresh_session');
      await auth.api.setPassword({ headers: request.headers, body: { newPassword } });
    }
  } catch (error) {
    if (error instanceof APIError) {
      back(error.body?.code === 'INVALID_PASSWORD' ? 'invalid_current' : 'error');
    }
    throw error;
  }
  back(hasPassword ? 'changed' : 'set');
}
