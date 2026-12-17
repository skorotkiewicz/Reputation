import { fail, redirect } from '@sveltejs/kit';
import { maxBadgeImageUrlLength, parseBadgeImageUrl } from '$lib/server/badge-image-url';
import { db } from '$lib/server/db';

/** @param {FormDataEntryValue | null} value */
function imageInputValue(value) {
  return typeof value === 'string' ? value.trim().slice(0, maxBadgeImageUrlLength) : '';
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  if (!locals.user) redirect(303, '/sign-in');
  const badge = await db().badge.findUnique({
    where: { ownerId: locals.user.id },
    select: {
      slug: true,
      displayName: true,
      bio: true,
      backgroundImageUrl: true,
      avatarImageUrl: true,
    },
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
    const slug = String(fields.get('slug') ?? '')
      .trim()
      .toLowerCase();
    const rawBackgroundUrl = fields.get('backgroundImageUrl');
    const rawAvatarUrl = fields.get('avatarImageUrl');
    const backgroundImageUrl = parseBadgeImageUrl(rawBackgroundUrl);
    const avatarImageUrl = parseBadgeImageUrl(rawAvatarUrl);
    const input = {
      displayName,
      bio,
      slug,
      backgroundImageUrl: imageInputValue(rawBackgroundUrl),
      avatarImageUrl: imageInputValue(rawAvatarUrl),
    };

    if (!displayName || displayName.length > 60 || bio.length > 280) {
      return fail(400, {
        ...input,
        message: 'Enter a name up to 60 characters and a bio up to 280.',
      });
    }

    if (backgroundImageUrl === undefined) {
      return fail(400, {
        ...input,
        message: 'Enter a public HTTPS image URL for the background, or leave it blank.',
      });
    }

    if (avatarImageUrl === undefined) {
      return fail(400, {
        ...input,
        message: 'Enter a public HTTPS image URL for the avatar, or leave it blank.',
      });
    }

    const existing = await db().badge.findUnique({
      where: { ownerId: locals.user.id },
      select: { slug: true },
    });
    if (existing) {
      await db().badge.update({
        where: { ownerId: locals.user.id },
        data: { displayName, bio, backgroundImageUrl, avatarImageUrl },
      });
      redirect(303, `/badge/${existing.slug}`);
    }
    if (slug.length < 3 || slug.length > 30 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return fail(400, {
        ...input,
        message: 'Use 3–30 letters, numbers, or single hyphens for your badge URL.',
      });
    }
    try {
      await db().badge.create({
        data: {
          displayName,
          bio,
          slug,
          backgroundImageUrl,
          avatarImageUrl,
          ownerId: locals.user.id,
        },
      });
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
        return fail(409, {
          ...input,
          message: 'That badge URL is taken, or you just created a badge in another tab.',
        });
      }
      throw error;
    }
    redirect(303, `/badge/${slug}`);
  },
};
