#!/usr/bin/env node
'use strict';

/**
 * Applies Prisma migrations during deploy, recovering from the one-time states
 * this project can hit on a freshly created production database.
 *
 * Background:
 *  - An earlier runtime bootstrap (ensureGallerySchema) created the
 *    `gallery_venues` table via raw SQL, so the database could be non-empty
 *    while having no migration history. Prisma then refuses to run
 *    `migrate deploy` with P3005 ("The database schema is not empty").
 *  - A bootstrap (_init) migration can also fail part-way (P3018). MySQL DDL
 *    auto-commits, so the database is left with a partial schema; the next
 *    deploy then reports P3009 ("found failed migrations").
 *
 * Recovery:
 *  - P3005 → baseline the out-of-band table as the migration that owns it,
 *    then retry.
 *  - P3018/P3009 on a bootstrap (_init) migration → the schema is necessarily
 *    incomplete (init migrations only ever run against a fresh database), so
 *    the database is wiped and rebuilt from migrations. Any other failure is
 *    reported and the deploy is aborted, which also guards against resetting a
 *    database that holds real data.
 *
 * On a healthy database this is a transparent passthrough to `migrate deploy`.
 *
 * After migrations succeed, the script also makes sure the database has starter
 * content: when the database is empty (or FORCE_SEED=true) it runs the Prisma
 * seed. This is best-effort and never fails the deploy, so a database that has
 * already been seeded - or edited later in the admin panel - is left untouched.
 */

const { spawnSync } = require('node:child_process');

const BASELINE_MIGRATION = '20260613120000_add_gallery_venues';
const BOOTSTRAP_MIGRATIONS = ['20260318021916_init', '20260322035556_init'];

function prisma(args, { capture = false } = {}) {
  return spawnSync('npx', ['prisma', ...args], {
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
  });
}

function deploy({ capture = false } = {}) {
  return prisma(['migrate', 'deploy'], { capture });
}

function outputOf(result) {
  return `${result.stdout || ''}${result.stderr || ''}`;
}

/**
 * Drops every table in the current schema so the migrations can be replayed.
 * Uses `DROP TABLE` rather than `DROP DATABASE` because managed MySQL
 * providers (e.g. Aiven) commonly grant table privileges but not database
 * create/drop privileges.
 */
async function wipeSchema() {
  const { PrismaClient } = require('@prisma/client');
  const client = new PrismaClient();

  try {
    await client.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0');

    const tables = await client.$queryRawUnsafe(
      'SELECT table_name AS name FROM information_schema.tables WHERE table_schema = DATABASE() AND table_type = \'BASE TABLE\''
    );

    for (const { name } of tables) {
      await client.$executeRawUnsafe(`DROP TABLE IF EXISTS \`${name}\``);
    }

    await client.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1');
    console.log(`   dropped ${tables.length} table(s)`);
  } finally {
    await client.$disconnect();
  }
}

async function applyMigrations() {
  let result = deploy({ capture: true });

  if (result.status === 0) {
    process.stdout.write(outputOf(result));
    console.log('✅ Database migrations applied');
    return;
  }

  let output = outputOf(result);

  if (output.includes('P3005')) {
    process.stdout.write(output);
    console.log('⚠️  P3005: database schema is not empty but has no migration history.');
    console.log(`▶ Baselining existing tables as "${BASELINE_MIGRATION}" and retrying…`);

    const resolve = prisma(['migrate', 'resolve', '--applied', BASELINE_MIGRATION]);
    if (resolve.status !== 0) {
      process.exit(resolve.status || 1);
    }

    result = deploy({ capture: true });
    if (result.status === 0) {
      process.stdout.write(outputOf(result));
      console.log('✅ Database migrations applied after baseline');
      return;
    }
    output = outputOf(result);
  }

  const failedMigration = output.includes('P3018') || output.includes('P3009');
  const failedBootstrap = BOOTSTRAP_MIGRATIONS.find((name) => output.includes(name));

  if (failedMigration && failedBootstrap) {
    process.stdout.write(output);
    console.log(`⚠️  Bootstrap migration "${failedBootstrap}" did not apply cleanly.`);
    console.log('▶ Wiping the partial schema and replaying all migrations…');

    await wipeSchema();

    result = deploy({ capture: true });
    process.stdout.write(outputOf(result));
    if (result.status !== 0) {
      process.exit(result.status || 1);
    }
    console.log('✅ Database rebuilt and migrations applied');
    return;
  }

  process.stdout.write(output);
  process.exit(result.status || 1);
}

/**
 * Seeds starter content when the database is empty (or FORCE_SEED=true).
 * Best-effort: any failure is logged and the deploy is allowed to continue.
 */
async function seedIfNeeded() {
  const force = process.env.FORCE_SEED === 'true';
  let empty;

  try {
    const { PrismaClient } = require('@prisma/client');
    const client = new PrismaClient();
    try {
      // `room` is a core content table; rows present means the DB is seeded.
      empty = (await client.room.count()) === 0;
    } finally {
      await client.$disconnect();
    }
  } catch (error) {
    console.log(`ℹ️  Skipping seed check (${error.message}).`);
    return;
  }

  if (!force && !empty) {
    console.log('ℹ️  Database already has content — skipping seed.');
    return;
  }

  console.log('▶ Seeding initial content…');
  const result = spawnSync('npx', ['tsx', 'prisma/seed.ts'], { stdio: 'inherit' });
  if (result.status === 0) {
    console.log('✅ Seed complete');
  } else {
    console.log('⚠️  Seed step failed; continuing so the deploy is not blocked.');
  }
}

async function main() {
  await applyMigrations();
  await seedIfNeeded();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
