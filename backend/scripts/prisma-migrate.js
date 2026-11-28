#!/usr/bin/env node
'use strict';

/**
 * Applies Prisma migrations during deploy.
 *
 * Background: an earlier runtime bootstrap (ensureGallerySchema) created the
 * `gallery_venues` table directly via raw SQL, so a database could be
 * non-empty while having no migration history. Prisma then refuses to run
 * `migrate deploy` with error P3005 ("The database schema is not empty").
 *
 * This wrapper handles that one-time condition by baselining the existing
 * table as the migration that owns it, then re-running the deploy. On a
 * normal database it is a transparent passthrough to `prisma migrate deploy`.
 */

const { spawnSync } = require('node:child_process');

const BASELINE_MIGRATION = '20260613120000_add_gallery_venues';

function prisma(args, { capture = false } = {}) {
  return spawnSync('npx', ['prisma', ...args], {
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
  });
}

function deploy({ capture = false } = {}) {
  return prisma(['migrate', 'deploy'], { capture });
}

function main() {
  let result = deploy({ capture: true });
  const output = `${result.stdout || ''}${result.stderr || ''}`;

  if (result.status === 0) {
    process.stdout.write(output);
    console.log('✅ Database migrations applied');
    return;
  }

  if (!output.includes('P3005')) {
    process.stdout.write(output);
    process.exit(result.status || 1);
  }

  console.log('⚠️  P3005: database schema is not empty but has no migration history.');
  console.log(`▶ Baselining existing tables as "${BASELINE_MIGRATION}" and retrying…`);

  const resolve = prisma(['migrate', 'resolve', '--applied', BASELINE_MIGRATION]);
  if (resolve.status !== 0) {
    process.exit(resolve.status || 1);
  }

  result = deploy();
  if (result.status !== 0) {
    process.exit(result.status || 1);
  }

  console.log('✅ Database migrations applied after baseline');
}

main();
