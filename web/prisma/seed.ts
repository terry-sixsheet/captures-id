/** `npm run db:seed` — fills the database with the sample story (see src/server/seed-data.ts). Safe to run again. */
import { PrismaClient } from '@prisma/client';
import { seedAll } from '../src/server/seed-data';

const db = new PrismaClient();
seedAll(db)
  .then(async (best) => { console.log(`seeded · Best = ${best.memberCode}`); await db.$disconnect(); })
  .catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
