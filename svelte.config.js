import node from '@sveltejs/adapter-node';
import vercel from '@sveltejs/adapter-vercel';

/** @type {import('@sveltejs/kit').Config} */
export default {
  kit: { adapter: process.env.VERCEL === '1' ? vercel() : node() },
};
