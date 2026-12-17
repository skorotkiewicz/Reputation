# Reputation

An opt-in, shareable +/− badge built with SvelteKit, Prisma and PostgreSQL. Your badge is public at `/badge/<name>`. Registration and sign-in use email and password locally; Prisma runs only on the server. Each badge includes a QR code that opens its public page.

## Run locally

Requires Bun (package manager), a current Node.js LTS, and PostgreSQL. The example uses PostgreSQL 17 on port 5432.

```sh
bun install
cp -n .env.example .env
# Edit .env to set DATABASE_URL and BETTER_AUTH_SECRET (openssl rand -base64 32).
bun run db:deploy
bun run db:generate
bun run dev
```

The `reputation` database **schema** and its own migration history are isolated from existing tables in `public`. Preserve `?schema=reputation` in `DATABASE_URL`; URL-encode special characters in the password. Never commit `.env`.

## Deploy on Vercel

- Use the **SvelteKit** framework preset. Leave the **Output Directory** override disabled: the Vercel adapter produces `.vercel/output`, which includes server functions, not a static `public` directory.
- Keep **Automatically expose System Environment Variables** enabled so `VERCEL=1` selects the Vercel adapter. Local builds still use the Node adapter.
- Set `DATABASE_URL` in the Vercel environment for the deployment you’re targeting. It must point to a PostgreSQL host that Vercel can reach, include `?schema=reputation` (or `&schema=reputation` if other query parameters are present), and stay server-only. Do not prefix it with `PUBLIC_` or `VITE_`.
- If the database uses a private CA and the app reports `self-signed certificate in certificate chain`, add a server-only `DATABASE_CA_CERT` environment variable in Vercel. Paste the provider’s full CA certificate PEM, including the `BEGIN CERTIFICATE` and `END CERTIFICATE` lines, and redeploy. The app uses that CA and still verifies the database hostname. With this variable set, the app’s TLS options take precedence over `sslmode` in `DATABASE_URL`; don’t include `sslrootcert`, `sslcert`, or `sslkey` in that URL.
- Apply migrations separately with `bun run db:deploy`, using a migration connection for the hosted database. A successful build only generates Prisma Client; it does not apply migrations. `DATABASE_CA_CERT` configures the app’s Postgres driver, not the Prisma migration CLI; use your database provider’s Prisma migration connection instructions for CLI TLS.

## Authentication

Better Auth handles email/password registration and sessions. Set `BETTER_AUTH_SECRET` to a persistent random secret (`openssl rand -base64 32`) and `BETTER_AUTH_URL` to the site origin, such as `http://localhost:5173` or your public HTTPS URL on Vercel. Use the same origin when opening the app in your browser. Keep the secret server-only.

### Optional Google and GitHub sign-in

Set both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for Google, or both `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` for GitHub. Each provider appears on the sign-in page only when both of its values are set. Keep secrets server-only and restart the local server or redeploy after changing them.

Register these redirect URLs with the corresponding OAuth provider, replacing the example origin with your exact `BETTER_AUTH_URL` (no trailing slash):

- Google authorized redirect URI: `https://your-site.example/api/auth/callback/google`
- GitHub authorization callback URL: `https://your-site.example/api/auth/callback/github`

For local testing, use `http://localhost:5173` as the origin and configure the provider to allow that callback. Automatic linking requires the same email to be verified on both accounts. If you registered with email and password and your Reputation email isn’t verified yet, sign in with your password first, then use **Connect GitHub** or **Connect Google** under **Connected accounts** on `/account`. The provider must return the same verified email.

On `/account`, you can see your private sign-in email, set or change a password, or disconnect Google or GitHub. Disconnecting is allowed only if another configured provider or a password remains. Setting a first password and disconnecting require a recent sign-in; changing a password requires the current password and signs out other sessions. With automatic linking enabled, signing in again with a disconnected provider can reconnect it if both accounts have verified the same email.

**Existing deployments:** The Better Auth migration starts Reputation fresh. It deletes existing Reputation accounts, badges, votes, sessions, and API keys from the `reputation` schema. Other schemas aren’t touched. Back up the database, then run `bun run db:deploy` against the intended database before switching to the new app. Existing users will need to register again.

## Customize and share your badge

In **My badge**, you can set optional avatar and background images with direct HTTPS URLs. Visitors’ browsers load the images directly from their hosts. If you leave a URL blank or an image fails to load, the badge shows your initials for the avatar or the default landscape for the background.

The QR code encodes the public badge URL. For a deployed site behind a proxy, set SvelteKit’s `ORIGIN` environment variable to the public site URL. A QR code generated on `localhost` won’t reach your dev server from another device.

## How voting works

- Anyone can see a published badge and its plus and minus totals. The public API also returns a distinct voter count. Voter identities and vote histories aren’t public.
- A signed-in account can vote once per badge per UTC calendar day, except on its own badge. The database enforces that rule with the composite key in `prisma/schema.prisma`.
- You can switch today’s vote between plus and minus, but you can’t remove it. After midnight UTC it’s locked, and a new voting day starts.
- **My activity** is private. It shows votes you gave (with their badge links) and anonymous daily plus/minus totals for votes your badge received, 20 entries per page.

## Prisma workflow

Edit `prisma/schema.prisma`, then use `bun run db:migrate --name describe_your_change` to create and apply a migration in development. Run `bun run db:generate` after schema changes, or `bun run db:studio` to inspect the data. Use a disposable development database when experimenting with migrations; do not reset a shared database.

Run `bun run format` to format with Oxfmt, `bun run lint` to lint with Oxlint, `bun run check` for Svelte and type checks, and `bun run build` for a production build. Before exposing this local prototype publicly, add verified sign-in, abuse controls (including rate limits), and badge removal/reporting. A signed-in account is not proof of a unique person.

## Badge API (v1)

Any signed-in user can create a named key under **API keys** (`/account/api-keys`), even without a badge. Copy it when it’s created; only a hash is stored. Keys can only vote as their account. New keys expire after 90 days by default; check **Never expires** when creating a key to opt out. All keys can be revoked at any time, including non-expiring keys for lost devices. Use HTTPS for any deployed API, and keep keys out of URLs, logs, and client-side bundles.

| Method | Path                        | Access                                                                                                                     |
| ------ | --------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `GET`  | `/api/v1/badges/:slug`      | Public: returns badge details, totals (`plus`, `minus`, `people`), and the current UTC `votingDay`.                        |
| `PUT`  | `/api/v1/badges/:slug/vote` | Bearer key: set today’s vote with JSON `{"day":"YYYY-MM-DD","direction":"plus"}` (or `"minus"`). Both fields are required. |

### Required UTC voting day

Every `PUT` vote must include `day` as a `YYYY-MM-DD` string matching the server’s current UTC date. Copy `votingDay` from the badge’s `GET` response; don’t use your local calendar date or omit the field.

- **`400 invalid_day`**: `day` is missing or isn’t a valid date in `YYYY-MM-DD` format.
- **`409 not_current_day`**: `day` is valid but isn’t the current UTC day. The response includes the current `votingDay`.

Keep the original `day` when retrying the same vote so a retry after midnight can’t cast a new one. Repeating a vote on the same day doesn’t stack, and web and API votes share the same limit.

```sh
# Public: assumes someone has published a badge with the slug alice.
curl http://localhost:5173/api/v1/badges/alice

# Set REPUTATION_API_KEY and replace YYYY-MM-DD with the returned votingDay:
curl -X PUT http://localhost:5173/api/v1/badges/alice/vote \
  -H "Authorization: Bearer $REPUTATION_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"day":"YYYY-MM-DD","direction":"plus"}'
```

A QR code or NFC tag on a physical badge can open its public page. A device carrying an API key acts as the account that paired it, not whoever presses its buttons. Never program a badge owner’s secret into a badge intended for other people to vote on that owner.
