#!/usr/bin/env node
/**
 * Read-only integrity check for Ken's APPROVED & LOCKED V6 skull geometry.
 * Run independently: node scripts/verify-ken-skull.mjs
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const EXPECTED = {
  bytes: 12623,
  sha256: 'a04b1a03376404b2ff8b7f54453f1814d8fe2f85f2b1b95699107c948c5e3348',
  md5: '3d7d595b383f82035e06107cf7697547',
};

const TARGETS = [
  'src/characters/ken/kenSkullGeometry.ts',
  'backups/ken-skull-v6-locked/ken/kenSkullGeometry.ts',
  'backups/ken-head-approved/ken/kenSkullGeometry.ts',
];

let failed = false;

for (const rel of TARGETS) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    console.error(`[FAIL] MISSING: ${rel}`);
    failed = true;
    continue;
  }
  const buf = fs.readFileSync(full);
  const bytes = buf.length;
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const md5 = crypto.createHash('md5').update(buf).digest('hex');

  const okBytes = bytes === EXPECTED.bytes;
  const okSha = sha256 === EXPECTED.sha256;
  const okMd5 = md5 === EXPECTED.md5;

  if (okBytes && okSha && okMd5) {
    console.log(`[PASS] ${rel} | ${bytes} bytes | sha256=${sha256} | md5=${md5}`);
  } else {
    console.error(`[FAIL] ${rel}`);
    if (!okBytes) console.error(`  bytes : got ${bytes}, expected ${EXPECTED.bytes}`);
    if (!okSha) console.error(`  sha256: got ${sha256}, expected ${EXPECTED.sha256}`);
    if (!okMd5) console.error(`  md5   : got ${md5}, expected ${EXPECTED.md5}`);
    failed = true;
  }
}

if (failed) {
  console.error('\nKen V6 skull integrity verification FAILED.');
  process.exit(1);
}
console.log('\nKen V6 skull integrity verification PASSED (all 3 files match).');
