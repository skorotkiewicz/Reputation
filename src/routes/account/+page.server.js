import { fail, redirect } from '@sveltejs/kit';
import { isUsableLogin, loginMethods } from '$lib/server/account-security';
import { maxBadgeImageUrlLength, parseBadgeImageUrl } from '$lib/server/badge-image-url';
import { db } from '$lib/server/db';
import { isSocialProviderEnabled } from '$lib/server/social-providers';

/** @param {FormDataEntryValue | null} value */
function imageInputValue(value) {
  return typeof value === 'string' ? value.trim().slice(0, maxBadgeImageUrlLength) : '';
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, url }) {
  if (!locals.user) redirect(303, '/sign-in');
  const userId = locals.user.id;
  const [badge, methods] = await Promise.all([
    db().badge.findUnique({
      where: { ownerId: userId },
      select: {
        slug: true,
        displayName: true,
        bio: true,
        backgroundImageUrl: true,
        avatarImageUrl: true,
      },
    }),
    loginMethods(userId),
  ]);
  const providerStates = [
    { id: 'github', name: 'GitHub' },
    { id: 'google', name: 'Google' },
  ].map((provider) => ({
    ...provider,
    available: isSocialProviderEnabled(provider.id),
    connected: methods.some(({ providerId }) => providerId === provider.id),
    canDisconnect: methods.some(
      ({ providerId }) => providerId !== provider.id && isUsableLogin(providerId),
    ),
  }));
  const providers = providerStates.filter(({ available, connected }) => available || connected);
  const requested = url.searchParams.get('connected');
  const disconnected = url.searchParams.get('disconnected');
  return {
    badge,
    email: locals.user.email,
    hasPassword: methods.some(({ providerId }) => providerId === 'credential'),
    passwordStatus: url.searchParams.get('password'),
    providers,
    connectedProvider:
      providers.find(({ id, connected }) => connected && id === requested)?.name ?? null,
    disconnectedProvider:
      providerStates.find(({ id, connected }) => !connected && id === disconnected)?.name ?? null,
    disconnectError: url.searchParams.get('disconnectError'),
    connectionError: url.searchParams.has('connectError'),
  };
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
          message: 'That badge URL is taken. Choose another one.',
        });
      }
      throw error;
    }
    redirect(303, `/badge/${slug}`);
  },
};
