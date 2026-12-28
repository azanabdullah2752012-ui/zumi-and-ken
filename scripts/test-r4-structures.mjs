import assert from 'node:assert/strict';
import esbuild from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'r4-test-'));
const entry = path.join(process.cwd(), 'src/game/core/SimulationEngine.ts');
const outFile = path.join(tmpDir, 'sim.mjs');
const structEntry = path.join(process.cwd(), 'src/game/world/StructureRegistry.ts');
const structOut = path.join(tmpDir, 'struct.mjs');

await esbuild.build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', outfile: outFile });
await esbuild.build({ entryPoints: [structEntry], bundle: true, platform: 'node', format: 'esm', outfile: structOut });

const { SimulationEngine } = await import(pathToFileURL(outFile).href);
const { STRUCTURES, resolveStructureWalls, getStructureAt } = await import(pathToFileURL(structOut).href);

const sim = new SimulationEngine(4242);

// 1. NavGrid resolution is 1.0m
assert.equal(sim.navGrid.cellSize, 1.0, 'NavGrid should use 1.0m cells in Phase R4');

// 2. Every structure interiorCenter and doorOutside must be walkable, and A* finds a real path inside
for (const s of STRUCTURES) {
  const [ox, oz] = s.doorOutside;
  const [ix, iz] = s.interiorCenter;
  const path = sim.navGrid.findPath(ox, oz, ix, iz);
  assert.ok(path.length >= 1, `${s.name}: A* should route from doorway into interior`);
  const last = path[path.length - 1];
  assert.ok(Math.hypot(last[0] - ix, last[1] - iz) <= 1.2, `${s.name}: path should reach interior (${last} vs ${ix},${iz})`);
  assert.equal(getStructureAt(ix, iz)?.id, s.id, `${s.name}: getStructureAt detects interior`);
  console.log(`[PASS] ${s.name}: doorway->interior A* path (${path.length} waypoints)`);
}

// 3. Solid back wall blocks player, open south doorway allows passage
const home = STRUCTURES[0];
const [bx, bz] = resolveStructureWalls(home.cx, home.cz - home.depth * 0.5, 0.7);
assert.ok(Math.abs(bz - (home.cz - home.depth * 0.5)) >= 0.4, 'Cozy Home back wall should push player out');

const [dx, dz] = resolveStructureWalls(home.cx, home.cz + home.depth * 0.5, 0.7);
assert.ok(Math.hypot(dx - home.cx, dz - (home.cz + home.depth * 0.5)) < 0.01, 'Cozy Home open south doorway must not block player');

console.log('[PASS] Structure wall collision & open doorway checks');
console.log('ALL PHASE R4 STRUCTURE TESTS PASSED');
fs.rmSync(tmpDir, { recursive: true, force: true });
