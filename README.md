# Reputation

An opt-in, shareable +/− badge built with SvelteKit, Prisma and PostgreSQL. Your badge is public at `/badge/<name>`. Registration and sign-in use email and password locally; Prisma runs only on the server.

## Run locally

Requires Bun (package manager), a current Node.js LTS, and PostgreSQL. The example uses PostgreSQL 17 on port 5432.

```sh
bun install
cp -n .env.example .env
# Edit .env to set DATABASE_URL with your local PostgreSQL password.
bun run db:deploy
bun run db:generate
bun run dev
```

The `reputation` database **schema** and its own migration history are isolated from existing tables in `public`. Preserve `?schema=reputation` in `DATABASE_URL`; URL-encode special characters in the password. Never commit `.env`.

## How voting works

- Anyone can see a published badge and its plus, minus, and distinct voter totals. Voter identities and vote histories aren’t public.
- A signed-in account can vote once per badge per UTC calendar day, except on its own badge. The database enforces that rule with the composite key in `prisma/schema.prisma`.
- You can change or withdraw today's vote. You can withdraw older votes, but not change or re-cast them.

## Prisma workflow

Edit `prisma/schema.prisma`, then use `bun run db:migrate --name describe_your_change` to create and apply a migration in development. Run `bun run db:generate` after schema changes, or `bun run db:studio` to inspect the data. Use a disposable development database when experimenting with migrations; do not reset a shared database.

Run `bun run check` for type checks and `bun run build` for a production build. Before exposing this local prototype publicly, add verified sign-in, abuse controls (including rate limits), and badge removal/reporting. A signed-in account is not proof of a unique person.

## Badge API (v1)

Any signed-in user can create a named key under **API keys** (`/account/api-keys`), even without a badge. Copy it when it’s created; only a hash is stored. Keys can only vote as their account, expire after 90 days, and can be revoked at any time. Use HTTPS for any deployed API, and keep keys out of URLs, logs, and client-side bundles.

| Method | Path | Access |
| --- | --- | --- |
| `GET` | `/api/v1/badges/:slug` | Public: returns badge details, totals (`plus`, `minus`, `people`), and the current UTC `votingDay`. |
| `PUT` | `/api/v1/badges/:slug/vote` | Bearer key: set today's vote with JSON `{"day":"YYYY-MM-DD","direction":"plus"}` (or `"minus"`). |
| `DELETE` | `/api/v1/badges/:slug/vote?day=YYYY-MM-DD` | Bearer key: withdraw a current or past vote. Returns `204` even if it was already gone. |

Use the date from `GET` when voting. Repeating a vote doesn't stack, switching direction updates the same vote, and an out-of-date day returns `409` with the current `votingDay`. The website and API count votes against the same account and daily limit.

```sh
# Public (can be called by a display that just shows badge counts):
curl http://localhost:5173/api/v1/badges/morning-coffee

# Set REPUTATION_API_KEY and use the votingDay returned by GET:
curl -X PUT http://localhost:5173/api/v1/badges/morning-coffee/vote \
  -H "Authorization: Bearer $REPUTATION_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"day":"YYYY-MM-DD","direction":"plus"}'
```

A QR code or NFC tag on a physical badge can open its public page. A device carrying an API key acts as the account that paired it, not whoever presses its buttons. Never program a badge owner’s secret into a badge intended for other people to vote on that owner.
