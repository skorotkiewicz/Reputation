import { fail, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  if (!locals.user) redirect(303, '/sign-in');
  const badge = await db().badge.findUnique({
    where: { ownerId: locals.user.id }, select: { slug: true, displayName: true, bio: true },
  });
  return { badge };
}

/** @type {import('./$types').Actions} */
export const actions = {
  default: async ({ request, locals }) => {
    if (!locals.user) redirect(303, '/sign-in');
    const fields = await request.formData();
    const displayName = String(fields.get('displayName') ?? '').trim();
    const bio = String(fields.get('bio') ?? '').trim();
    const slug = String(fields.get('slug') ?? '').trim().toLowerCase();
    const input = { displayName, bio, slug };

    if (!displayName || displayName.length > 60 || bio.length > 280) {
      return fail(400, { ...input, message: 'Enter a name up to 60 characters and a bio up to 280.' });
    }

    const existing = await db().badge.findUnique({ where: { ownerId: locals.user.id }, select: { slug: true } });
    if (existing) {
      await db().badge.update({ where: { ownerId: locals.user.id }, data: { displayName, bio } });
      redirect(303, `/badge/${existing.slug}`);
    }
    if (slug.length < 3 || slug.length > 30 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return fail(400, { ...input, message: 'Use 3–30 letters, numbers, or single hyphens for your badge URL.' });
    }
    try {
      await db().badge.create({ data: { ...input, ownerId: locals.user.id } });
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
        return fail(409, { ...input, message: 'That badge URL is taken, or you just created a badge in another tab.' });
      }
      throw error;
    }
    redirect(303, `/badge/${slug}`);
  },
};
