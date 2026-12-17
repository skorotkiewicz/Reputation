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
