#!/usr/bin/env node
/**
 * Automated Milestone 2 Verification Suite:
 * - All 8 Day/Night phases reachable & smooth cyclic lighting (no jumps)
 * - All 4 Weather states transition smoothly inside [0, 1]
 * - Zero interference between weather & character separation
 */
import assert from 'node:assert/strict';
import esbuild from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP_OUT = path.join(os.tmpdir(), 'zumi-m2-world-test.mjs');

await esbuild.build({
  entryPoints: [path.join(ROOT, 'src/game/core/SimulationEngine.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: TMP_OUT,
});

const { SimulationEngine, FIXED_DT } = await import(pathToFileURL(TMP_OUT).href + `?t=${Date.now()}`);

const sim = new SimulationEngine(20261228);

// 1. Verify all 8 Day/Night phases & smooth lighting (no jumps across midnight wrap!)
const phasesSeen = new Set();
let maxSkyJump = 0;
let prevSky = null;
for (let i = 0; i <= 1000; i++) {
  sim.clock.setTimeOfDay((i / 1000) % 1);
  phasesSeen.add(sim.clock.phaseId);
  const L = sim.clock.sampleLighting();
  for (const ch of ['r', 'g', 'b']) {
    assert.ok(L.sky[ch] >= 0 && L.sky[ch] <= 1, 'sky RGB out of [0,1]');
  }
  assert.ok(Number.isFinite(L.sunIntensity) && Number.isFinite(L.hemiIntensity), 'NaN light intensity');
  if (prevSky) {
    const jump = Math.max(
      Math.abs(L.sky.r - prevSky.r),
      Math.abs(L.sky.g - prevSky.g),
      Math.abs(L.sky.b - prevSky.b)
    );
    if (jump > maxSkyJump) maxSkyJump = jump;
  }
  prevSky = L.sky;
}
for (const p of ['dawn', 'morning', 'day', 'afternoon', 'golden', 'sunset', 'twilight', 'night']) {
  assert.ok(phasesSeen.has(p), `Missing day/night phase: ${p}`);
}
assert.ok(maxSkyJump < 0.03, `Lighting jump too sharp: ${maxSkyJump}`);
console.log(`[PASS] 1. Day/Night 8 phases & smooth cyclic lighting (maxJump=${maxSkyJump.toFixed(4)})`);

// 2. Verify all 4 Weather states transition smoothly
for (const w of ['cloudy', 'rain', 'windy', 'clear']) {
  sim.weather.setTarget(w, 600);
  for (let s = 0; s < 1200; s++) {
    sim.weather.advance(FIXED_DT, sim.rngBank.weatherRng);
    const st = sim.weather.state;
    assert.ok(st.cloudCover >= 0 && st.cloudCover <= 1, 'cloudCover bounds');
    assert.ok(st.rainIntensity >= 0 && st.rainIntensity <= 1, 'rainIntensity bounds');
    assert.ok(st.windStrength >= 0 && st.windStrength <= 1, 'windStrength bounds');
  }
  assert.equal(sim.weather.state.current, w, `Weather failed to settle into ${w}`);
}
console.log('[PASS] 2. All 4 Weather states transition smoothly & settle cleanly');

// 3. Weather does not perturb Zumi/Ken RNG streams
const sA = new SimulationEngine(555);
const sB = new SimulationEngine(555);
sA.weather.setTarget('rain', 1);
for (let i = 0; i < 180; i++) sA.weather.advance(FIXED_DT, sA.rngBank.weatherRng);
assert.equal(sA.rngBank.zumiRng.next(), sB.rngBank.zumiRng.next(), 'Weather must not perturb zumiRng');
assert.equal(sA.rngBank.kenRng.next(), sB.rngBank.kenRng.next(), 'Weather must not perturb kenRng');
console.log('[PASS] 3. Weather stream strictly isolated from Zumi & Ken AI');

fs.unlinkSync(TMP_OUT);
console.log('\nALL MILESTONE 2 WORLD TESTS PASSED.');
