#!/usr/bin/env node
/**
 * Headless Milestone 1 Core Verification Suite
 * Runs via Node + TypeScript build output (no Vitest install needed!).
 * Tests:
 *  1. SeededRng determinism & independent stream isolation
 *  2. Fixed timestep catch-up step limit (MAX_CATCHUP_STEPS = 4)
 *  3. Pause/resume behavior (visibilitychange safety)
 *  4. 6-zone NavGrid connectivity
 *  5. 10-minute headless AI soak test (36,000 ticks @ 1/60s)
 */
import assert from 'node:assert/strict';
import esbuild from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP_OUT = path.join(os.tmpdir(), 'zumi-m1-core-test.mjs');

await esbuild.build({
  entryPoints: [
    path.join(ROOT, 'src/game/core/SimulationEngine.ts'),
  ],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: TMP_OUT,
});

const simMod = await import(pathToFileURL(TMP_OUT).href + `?t=${Date.now()}`);
const { SimulationEngine, FIXED_DT, MAX_CATCHUP_STEPS, MIN_PET_SEP } = simMod;

// 1. SeededRng determinism & stream isolation
const a = new SimulationEngine(424242);
const b = new SimulationEngine(424242);
const firstKenA = a.rngBank.kenRng.next();
// Advance zumiRng 50 times on `a` ONLY — kenRng must stay completely identical!
for (let i = 0; i < 50; i++) a.rngBank.zumiRng.next();
const secondKenA = a.rngBank.kenRng.next();
assert.equal(firstKenA, b.rngBank.kenRng.next(), 'Seeded kenRng must be deterministic');
assert.equal(secondKenA, b.rngBank.kenRng.next(), 'zumiRng advances must NOT perturb kenRng');
console.log('[PASS] 1. SeededRng determinism & independent stream isolation');

// 2. Fixed timestep catch-up clamp
const c = new SimulationEngine(100);
const steps = c.advanceFrame(10.0, { x: 0, z: 0, sprint: false, jump: false });
assert.ok(steps <= MAX_CATCHUP_STEPS, `Expected steps <= ${MAX_CATCHUP_STEPS}, got ${steps}`);
assert.equal(c.accumulator, 0, 'Accumulator overflow should be dropped cleanly');
console.log(`[PASS] 2. Fixed timestep catch-up clamp (steps=${steps} <= ${MAX_CATCHUP_STEPS})`);

// 3. Pause / resume behavior
c.setPaused(true);
const pausedSteps = c.advanceFrame(0.05, { x: 1, z: 0, sprint: false, jump: false });
assert.equal(pausedSteps, 0, 'Paused engine must advance 0 ticks');
assert.equal(c.accumulator, 0, 'Paused engine must keep accumulator at 0');
c.setPaused(false);
const resumedSteps = c.advanceFrame(FIXED_DT, { x: 0, z: 0, sprint: false, jump: false });
assert.equal(resumedSteps, 1, 'Resumed engine should advance 1 tick cleanly');
console.log('[PASS] 3. visibilitychange pause/resume safety');

// 4. 6-zone NavGrid connectivity
const nav = c.navGrid;
const zoneCenters = [
  [0, 0], [-14, -9], [13, 8], [-11, 10], [14, -11], [0, -21],
];
for (const [tx, tz] of zoneCenters) {
  const p = nav.findPath(-6, 5, tx, tz);
  assert.ok(p.length > 0, `Path from (-6, 5) to (${tx}, ${tz}) must exist`);
  const last = p[p.length - 1];
  assert.ok(Math.hypot(last[0] - tx, last[1] - tz) < 3.0, `Path should reach near (${tx}, ${tz})`);
}
console.log('[PASS] 4. All 6 zones connected on NavGrid via A*');

// 5. 10-minute headless AI soak test (36,000 ticks @ 1/60s)
const soak = new SimulationEngine(99999);
const zBehaviors = new Set();
const kBehaviors = new Set();
let minSepObserved = Infinity;
for (let i = 0; i < 36000; i++) {
  soak.step(FIXED_DT, { x: 0, z: 0, sprint: false, jump: false });
  const z = soak.agents.zumi;
  const k = soak.agents.ken;
  assert.ok(Number.isFinite(z.x) && Number.isFinite(z.y) && Number.isFinite(z.z), 'Zumi NaN check');
  assert.ok(Number.isFinite(k.x) && Number.isFinite(k.y) && Number.isFinite(k.z), 'Ken NaN check');
  const d = Math.hypot(k.x - z.x, k.z - z.z);
  if (d < minSepObserved) minSepObserved = d;
  zBehaviors.add(z.behavior);
  kBehaviors.add(k.behavior);
}
assert.ok(minSepObserved >= MIN_PET_SEP - 0.001, `Separation violated: ${minSepObserved}`);
assert.ok(zBehaviors.size >= 3, `Zumi visited too few behaviors: ${[...zBehaviors]}`);
assert.ok(kBehaviors.size >= 3, `Ken visited too few behaviors: ${[...kBehaviors]}`);
console.log(`[PASS] 5. 10-min headless soak (36,000 ticks) | minSep=${minSepObserved.toFixed(2)} | zumi=${[...zBehaviors].join(',')} | ken=${[...kBehaviors].join(',')}`);

fs.unlinkSync(TMP_OUT);
console.log('\nALL MILESTONE 1 CORE TESTS PASSED.');
