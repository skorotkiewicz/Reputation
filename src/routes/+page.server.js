import { makeBadgeQr } from '$lib/server/badge-qr';

/** @type {import('./$types').PageServerLoad} */
export async function load({ url }) {
  return { demoQr: await makeBadgeQr(url) };
}
