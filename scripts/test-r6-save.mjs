import assert from 'node:assert/strict';
import esbuild from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'r6-test-'));
const simOut = path.join(tmpDir, 'sim.mjs');
const saveOut = path.join(tmpDir, 'save.mjs');

await esbuild.build({ entryPoints: [path.join(process.cwd(), 'src/game/core/SimulationEngine.ts')], bundle: true, platform: 'node', format: 'esm', outfile: simOut });
await esbuild.build({ entryPoints: [path.join(process.cwd(), 'src/game/core/SaveStore.ts')], bundle: true, platform: 'node', format: 'esm', outfile: saveOut });

const { SimulationEngine } = await import(pathToFileURL(simOut).href);
const { saveWorld, loadWorld, SAVE_KEY } = await import(pathToFileURL(saveOut).href);

const mem = new Map();
const store = {
  getItem: (k) => mem.get(k) ?? null,
  setItem: (k, v) => mem.set(k, v),
};

// 1. Save & round-trip load from primary
const a = new SimulationEngine(101);
a.player.x = -12.5;
a.player.z = 9.0;
a.collectedShards.add(2);
a.collectedShards.add(5);
a.collectedChocolates.add(0);
a.collectedChocolates.add(7);
a.gardenGrowth = [3, 2];
a.lanternsOn[0] = false;
a.mushroomLampOn = false;
a.storyIndex = 2;
assert.equal(saveWorld(a, store), true);

const b = new SimulationEngine(101);
assert.equal(loadWorld(b, store), 'primary');
assert.equal(b.collectedShards.size, 2);
assert.equal(b.collectedChocolates.size, 2);
assert.deepEqual(b.gardenGrowth, [3, 2]);
assert.equal(b.lanternsOn[0], false);
assert.equal(b.mushroomLampOn, false);
assert.equal(b.storyIndex, 2);
console.log('[PASS] 1. Round-trip primary save/load');

// 2. Second save rotates verified primary into backup; corrupt primary falls back cleanly
a.collectedShards.add(9);
saveWorld(a, store);
store.setItem(SAVE_KEY, '{not valid json!!!');

const c = new SimulationEngine(101);
assert.equal(loadWorld(c, store), 'backup');
assert.equal(c.collectedShards.size, 2, 'Should restore verified backup cleanly');
console.log('[PASS] 2. Corrupt primary save falls back cleanly to verified backup');

console.log('ALL PHASE R6 PERSISTENCE TESTS PASSED');
fs.rmSync(tmpDir, { recursive: true, force: true });
