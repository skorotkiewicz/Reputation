<p align="center">
  <img src="static/mark.svg" width="64" height="64" alt="Reputation logo" />
</p>

<h1 align="center">Reputation</h1>

<p align="center">
  <a href="https://svelte.dev/docs/kit"><img src="https://img.shields.io/badge/SvelteKit-B8320E?style=flat-square&amp;logo=svelte&amp;logoColor=white" alt="SvelteKit" /></a>
  <a href="https://www.better-auth.com/"><img src="https://img.shields.io/badge/Better%20Auth-000000?style=flat-square&amp;logo=betterauth&amp;logoColor=white" alt="Better Auth" /></a>
  <a href="https://www.prisma.io/orm"><img src="https://img.shields.io/badge/Prisma-2D3748?style=flat-square&amp;logo=prisma&amp;logoColor=white" alt="Prisma" /></a>
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&amp;logo=postgresql&amp;logoColor=white" alt="PostgreSQL" /></a>
  <a href="https://bun.sh/"><img src="https://img.shields.io/badge/Bun-2D2926?style=flat-square&amp;logo=bun&amp;logoColor=white" alt="Bun" /></a>
</p>

Create a public badge, share its link or QR code, and let people give you a **+** or **−**. Anyone can view your badge; only signed-in users can vote.

<p align="center">
  <img src="docs/screenshots/public-badge.webp" width="420" alt="A public Reputation badge with vote totals and a QR code" />
</p>

## Quick start

1. **Create an account** and open **My badge**.
2. **Publish your badge** with a name and a URL slug. You can also add a bio, an avatar, and a background image.
3. **Share the link or QR code.** Each account can vote on your badge once per UTC day and change its own vote until midnight UTC.

### Run locally

You’ll need Bun, Node.js LTS, and a running PostgreSQL server.

```sh
bun install
cp -n .env.example .env
# Set DATABASE_URL (keep ?schema=reputation) and BETTER_AUTH_SECRET in .env.
bun run db:deploy
bun run db:generate
bun run dev
```

Open [http://localhost:5173](http://localhost:5173) to create your badge.

For API examples, database migrations, and deployment notes, see the [developer guide](README-dev.md). You can also [view the landing page screenshot](docs/screenshots/home.webp).
