/** @type {import('./$types').LayoutServerLoad} */
export function load({ locals }) {
  return { signedIn: !!locals.user };
}
