import { env } from '$env/dynamic/private';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client';

/** @type {typeof globalThis & { reputationDb?: PrismaClient }} */
const global = globalThis;

export function db() {
  if (!global.reputationDb) {
    const connectionString = env.DATABASE_URL;
    if (!connectionString) throw new Error('DATABASE_URL is not set. See .env.example.');

    global.reputationDb = new PrismaClient({
      adapter: new PrismaPg({ connectionString }, { schema: 'reputation' }),
    });
  }
  return global.reputationDb;
}
