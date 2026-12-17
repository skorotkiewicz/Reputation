import { fail, redirect } from '@sveltejs/kit';
import { activeApiKeyFilter, createApiKey } from '$lib/server/api-keys';
import { db } from '$lib/server/db';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, setHeaders }) {
  if (!locals.user) redirect(303, '/sign-in');
  setHeaders({ 'cache-control': 'private, no-store' });
  const keys = await db().deviceToken.findMany({
    where: { userId: locals.user.id, ...activeApiKeyFilter() },
    select: { id: true, label: true, expiresAt: true },
    orderBy: { createdAt: 'desc' },
  });
  return {
    keys: keys.map((key) => ({
      ...key,
      expiresAt: key.expiresAt?.toISOString().slice(0, 10) ?? null,
    })),
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  create: async ({ request, locals }) => {
    if (!locals.user) redirect(303, '/sign-in');
    const fields = await request.formData();
    const label = String(fields.get('label') ?? '').trim();
    if (!label || label.length > 60)
      return fail(400, { message: 'Enter a key name between 1 and 60 characters.' });
    return await createApiKey(locals.user.id, label, fields.get('neverExpires') === 'yes');
  },
  revoke: async ({ request, locals }) => {
    if (!locals.user) redirect(303, '/sign-in');
    const fields = await request.formData();
    const id = String(fields.get('id') ?? '');
    if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id))
      return fail(400, { message: 'Invalid key.' });
    await db().deviceToken.deleteMany({ where: { id, userId: locals.user.id } });
    return { revoked: true };
  },
};
