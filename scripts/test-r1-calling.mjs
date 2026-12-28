#!/usr/bin/env node
/**
 * Automated Phase R1 Calling & Controls Reliability Tests
 * Verifies all 4 calling bug fixes:
 *  1. 'come' is protected from idle timeout even on a long cross-valley walk (>10s)
 *  2. Same-cell / close call greets immediately (no 10s deadlock!)
 *  3. Live re-pathing follows a moving player
 *  4. Calling next to an obstacle projects onto a walkable cell & arrives cleanly
 *  5. Call Both brings BOTH Zumi & Ken safely while preserving MIN_PET_SEP
 */
import assert from 'node:assert/strict';
import esbuild from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP_OUT = path.join(os.tmpdir(), 'zumi-r1-call-test.mjs');

await esbuild.build({
  entryPoints: [path.join(ROOT, 'src/game/core/SimulationEngine.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: TMP_OUT,
});

const { SimulationEngine, FIXED_DT, MIN_PET_SEP } = await import(pathToFileURL(TMP_OUT).href + `?t=${Date.now()}`);

// Test 1: Same-cell / close call greets immediately (no freeze!)
{
  const sim = new SimulationEngine(1);
  sim.player.x = 0; sim.player.z = 0;
  sim.agents.zumi.x = -0.8; sim.agents.zumi.z = 0.5;
  sim.interactCall('zumi');
  sim.step(FIXED_DT, { x: 0, z: 0, sprint: false, jump: false });
  assert.equal(sim.agents.zumi.behavior, 'greet', 'Close pet should greet immediately!');
  console.log('[PASS] 1. Same-cell / close call greets immediately (zero deadlock)');
}

// Test 2: Far cross-valley call (>10s journey) NEVER times out mid-walk!
{
  const sim = new SimulationEngine(2);
  sim.player.x = 0; sim.player.z = -20;
  sim.agents.zumi.x = 0; sim.agents.zumi.z = 26; // ~46m away!
  sim.interactCall('zumi');
  let arrived = false;
  for (let i = 0; i < 60 * 18; i++) {
    sim.step(FIXED_DT, { x: 0, z: 0, sprint: false, jump: false });
    if (sim.agents.zumi.behavior === 'greet') { arrived = true; break; }
    assert.equal(sim.agents.zumi.behavior, 'come', `Must stay in 'come' until arrival (tick ${i})`);
  }
  assert.ok(arrived, 'Zumi must arrive across the entire valley without timing out');
  console.log('[PASS] 2. Far cross-valley call (>10s) completes without mid-walk timeout');
}

// Test 3: Live re-pathing tracks a moving player
{
  const sim = new SimulationEngine(3);
  sim.player.x = 0; sim.player.z = 0;
  sim.agents.ken.x = -12; sim.agents.ken.z = 0;
  sim.interactCall('ken');
  let arrived = false;
  for (let i = 0; i < 60 * 12; i++) {
    // Player walks away to (10, 6) during the first 3 seconds!
    const move = i < 180 ? { x: 0.7, z: 0.4, sprint: false, jump: false } : { x: 0, z: 0, sprint: false, jump: false };
    sim.step(FIXED_DT, move);
    if (sim.agents.ken.behavior === 'greet') { arrived = true; break; }
  }
  assert.ok(arrived, 'Ken must track and greet a moving player');
  const d = Math.hypot(sim.agents.ken.x - sim.player.x, sim.agents.ken.z - sim.player.z);
  assert.ok(d < 4.5, `Ken should finish close to the moved player (dist=${d.toFixed(2)})`);
  console.log(`[PASS] 3. Live re-pathing tracks moving player (final dist=${d.toFixed(2)}m)`);
}

// Test 4: Calling right beside Cozy Home obstacle projects onto walkable cell
{
  const sim = new SimulationEngine(4);
  sim.player.x = -14; sim.player.z = -8.6; // right against Cozy Home (-14, -11.5)
  sim.agents.zumi.x = 6; sim.agents.zumi.z = 4;
  sim.interactCall('zumi');
  const [gx, gz] = sim.navGrid.worldToGrid(sim.agents.zumi.callGoalX, sim.agents.zumi.callGoalZ);
  assert.ok(sim.navGrid.isWalkable(gx, gz), 'Projected call goal must be walkable');
  let arrived = false;
  for (let i = 0; i < 60 * 12; i++) {
    sim.step(FIXED_DT, { x: 0, z: 0, sprint: false, jump: false });
    if (sim.agents.zumi.behavior === 'greet') { arrived = true; break; }
  }
  assert.ok(arrived, 'Zumi must reach player standing beside Cozy Home obstacle');
  console.log('[PASS] 4. Obstacle-edge call projects cleanly to walkable cell & arrives');
}

// Test 5: Call Both brings BOTH pets cleanly with MIN_PET_SEP preserved
{
  const sim = new SimulationEngine(5);
  sim.player.x = 2; sim.player.z = 6;
  sim.agents.zumi.x = -15; sim.agents.zumi.z = -4;
  sim.agents.ken.x = 16; sim.agents.ken.z = -6;
  sim.interactCallBoth();
  let zOk = false, kOk = false;
  let minSep = Infinity;
  for (let i = 0; i < 60 * 12; i++) {
    sim.step(FIXED_DT, { x: 0, z: 0, sprint: false, jump: false });
    if (sim.agents.zumi.behavior === 'greet') zOk = true;
    if (sim.agents.ken.behavior === 'greet') kOk = true;
    const d = Math.hypot(sim.agents.ken.x - sim.agents.zumi.x, sim.agents.ken.z - sim.agents.zumi.z);
    if (d < minSep) minSep = d;
    if (zOk && kOk) break;
  }
  assert.ok(zOk && kOk, 'Both Zumi and Ken must arrive on Call Both');
  assert.ok(minSep >= MIN_PET_SEP - 0.001, `MIN_PET_SEP violated: ${minSep}`);
  console.log(`[PASS] 5. Call Both brings both pets safely (minSep=${minSep.toFixed(2)}m)`);
}

fs.unlinkSync(TMP_OUT);
console.log('\nALL PHASE R1 CALLING TESTS PASSED.');
