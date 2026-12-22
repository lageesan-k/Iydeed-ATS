import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import { DEVELOPMENT_ORGANIZATION_ID } from '../modules/jobs/jobs.constants';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is required to seed development data.');

// Fake data only on a developer laptop; same default as env.validation.ts.
if ((process.env.NODE_ENV ?? 'development') !== 'development') {
  throw new Error('The development seed only runs when NODE_ENV=development.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

async function seedDevelopmentOrganization() {
  await prisma.organization.upsert({
    where: { id: DEVELOPMENT_ORGANIZATION_ID },
    create: {
      id: DEVELOPMENT_ORGANIZATION_ID,
      legalName: 'Iydeed Development Organization',
      displayName: 'Iydeed Demo Organization',
      registrationStatus: 'APPROVED',
    },
    update: {},
  });
}

seedDevelopmentOrganization()
  .catch((error: unknown) => {
    console.error('Failed to seed development organization:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
