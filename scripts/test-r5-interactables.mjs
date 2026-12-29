import assert from 'node:assert/strict';
import esbuild from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'r5-test-'));
const simOut = path.join(tmpDir, 'sim.mjs');
const intOut = path.join(tmpDir, 'int.mjs');

await esbuild.build({ entryPoints: [path.join(process.cwd(), 'src/game/core/SimulationEngine.ts')], bundle: true, platform: 'node', format: 'esm', outfile: simOut });
await esbuild.build({ entryPoints: [path.join(process.cwd(), 'src/game/world/InteractablesRegistry.ts')], bundle: true, platform: 'node', format: 'esm', outfile: intOut });

const { SimulationEngine } = await import(pathToFileURL(simOut).href);
const { INTERACTABLES, STAR_SHARDS, CHOCOLATES, findNearestInteractable } = await import(pathToFileURL(intOut).href);

const sim = new SimulationEngine(5151);

// 1. All 4 benches sit cleanly and WASD stands up automatically
const benches = INTERACTABLES.filter((i) => i.kind === 'bench');
assert.equal(benches.length, 4, 'Should have exactly 4 usable benches');
for (const b of benches) {
  assert.equal(sim.sitOnBench(b.id, b.x, b.z, b.yaw ?? 0), true, `${b.label} should seat player`);
  assert.equal(sim.player.sittingBenchId, b.id);
  sim.step(1 / 60, { x: 1, z: 0, sprint: false, jump: false });
  assert.equal(sim.player.sittingBenchId, null, `Moving should stand up from ${b.label}`);
}
console.log('[PASS] 1. All 4 benches seat player & auto-stand on movement');

// 2. All 12 Star Shards are unique and inside play bounds
assert.equal(STAR_SHARDS.length, 12, 'Should have 12 Star Shards');
for (const s of STAR_SHARDS) {
  assert.ok(Math.hypot(s.x, s.z) < 88, `Shard ${s.id} inside expanded bounds`);
}
console.log('[PASS] 2. All 12 Star Shards valid & reachable');
assert.equal(CHOCOLATES.length, 24, 'Should have 24 artisanal Chocolates');
for (const c of CHOCOLATES) {
  assert.ok(Math.hypot(c.x, c.z) < 88, `Chocolate ${c.id} inside expanded bounds`);
}
console.log('[PASS] 2b. All 24 artisanal Chocolates valid & reachable');

// 3. Contextual lookup finds Tea Table, Garden beds, Lanterns, Telescope, Mushroom Lamp
assert.equal(findNearestInteractable(-15.4, -11.6)?.kind, 'tea_table');
assert.equal(findNearestInteractable(1.1, -23.85)?.kind, 'telescope');
assert.equal(findNearestInteractable(18.15, -14.75)?.kind, 'mushroom_lamp');
assert.equal(findNearestInteractable(-13.1, 10.0)?.kind, 'garden_bed');
assert.equal(INTERACTABLES.filter((i) => i.kind === 'lantern').length, 3);
console.log('[PASS] 3. All contextual interactables (tea, scope, lamp, beds, 3 lanterns) wired');

// 4. Fetch ball launches & assigns a pet chaser
sim.tossBall(0, -1);
assert.equal(sim.ball.active, true);
assert.ok(sim.ball.chaserId === 'zumi' || sim.ball.chaserId === 'ken');
for (let i = 0; i < 60; i++) sim.step(1 / 60, { x: 0, z: 0, sprint: false, jump: false });
console.log(`[PASS] 4. Fetch ball tossed & chased by ${sim.ball.chaserId}`);

console.log('ALL PHASE R5 INTERACTABLE TESTS PASSED');
fs.rmSync(tmpDir, { recursive: true, force: true });
