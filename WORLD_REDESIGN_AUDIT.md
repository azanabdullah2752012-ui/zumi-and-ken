# Zumi & Ken — World Redesign & Gameplay Audit

> **Status:** STRICTLY READ-ONLY AUDIT & PLANNING PHASE. Zero existing files, assets, characters, or backups were modified.
> **Scope Audited:** `http://localhost:5180/?world=1` (Milestones 1 & 2: `src/game/`, `src/render/`).
> **Companion Docs:** [NEW_ART_DIRECTION.md](./NEW_ART_DIRECTION.md) · [PLAYER_CHARACTER_DESIGN.md](./PLAYER_CHARACTER_DESIGN.md) · [EXPLORATION_AND_GAMEPLAY_PLAN.md](./EXPLORATION_AND_GAMEPLAY_PLAN.md) · [WORLD_REBUILD_ROADMAP.md](./WORLD_REBUILD_ROADMAP.md)

---

## 1. Honest World Design Audit

The current Milestone 2 valley technically runs cleanly (`0` console errors, passing tests, passing build), **but visually and experientially it does not yet meet the standard of Zumi and Ken.**

### What Currently Looks Wrong
| Area | Exact Problem Found | Severity |
| :--- | :--- | :---: |
| **Visual Coherence** | **4 clashing art styles on screen at once:** high-craft sculpted plush 3D pets (`Zumi` & `Ken`) standing beside primitive cone trees, a solid box-and-cone house, a capsule-and-sphere player pawn, and raw `dodecahedron` flowers. | **Critical** |
| **Terrain & Landscape** | `PlaneGeometry(72, 72)` with vertex-blended pastel circles looks like a painted boardgame mat rather than a living valley with layered cliffs, winding footpaths, banks, stone walls, and natural horizon framing. | **High** |
| **Buildings & Structures** | Cozy Home is a **solid closed box** (`boxGeometry + coneGeometry`) with a flat glowing rectangle window. No door opening, no porch, no interior, no Woodland Cottage, no Garden Shelter. | **Critical** |
| **Vegetation** | Grass is uniform single-cone spikes (`coneGeometry(0.07, 0.42, 4)`) floating loosely across a huge flat floor; trees are stacked raw cones/dodecahedrons with no bark variation, roots, branching, or fallen leaves. | **High** |
| **Lighting & Atmosphere** | Day/Night colour transitions are smooth (`maxJump=0.0165`), and the `THREE.SRGBColorSpace` night-sky fix is in place, **but** lighting lacks directional warmth/cool shadow contrast, volumetric horizon depth, and warm interior-to-exterior light pools. | **Medium** |
| **Proportions & Scale** | The valley feels oversized and sparse (`WORLD_PLAY_RADIUS = 31m`), so walking between zones feels like crossing empty green space between isolated islands of geometry. | **High** |
| **Zone Transitions** | Hard flat colour shifts + faint ring markers make zones read as abstract circles instead of organic connected places (stone arches, wooden bridges, hedges, lantern trails, slope changes). | **High** |
| **Player Character** | Literally a white `capsuleGeometry`, a sphere head, and a floating purple `boxGeometry` rectangle (`LivingWorldApp.tsx` lines 34–54). No arms, legs, face, clothing, or walk/run animation. | **Critical** |
| **Pond** | Flat `circleGeometry` tilted beneath the terrain with 3 tiny flat lily discs that are barely visible from shallow angles. | **Medium** |

---

## 2. Root-Cause Audit: Why Calling (`Q`) Fails

Code inspection of [SimulationEngine.ts](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/game/core/SimulationEngine.ts) (lines 232–361) uncovered **4 verified technical bugs** in the calling system:

1. **Timeout overwrites `'come'` mid-journey:** `interactCall()` sets `a.timer = 10.0`. If the pet is across the valley (at `3.8 m/s`, `38m` takes >10s, plus A* detours), `a.timer <= 0` fires **mid-walk** and replaces `behavior = 'come'` with random `wander` or `idle`!
2. **Zero-length path deadlocks `'come'`:** If the pet is already inside the same `NavGrid` cell as the goal (`a.path.length === 0`), line 274 checks `if ((a.behavior === 'wander' || a.behavior === 'come') && a.path.length > 0)` — so the pet **stands completely still for 10 seconds** instead of greeting the player!
3. **Static goal ignores player movement:** `interactCall()` computes one path to `(player.x ± 1.8, player.z + 1.8)` once. If the player moves while the pet is trotting over, the pet greets empty space behind them.
4. **Unvalidated target cell & no obstacle fallback:** The call target `(player.x ± 1.8, player.z + 1.8)` is never checked against `BLOCKOUT_OBSTACLES` or `navGrid.isWalkable()` — if you call next to the Cozy Home, the pet targets inside the house wall.

### Proposed Reliable Solution
- Give `'come'` a **protected AI priority** (never interrupted by idle `timer`; only cleared on arrival, explicit cancel, or a `25s` stuck watchdog).
- Add **live target re-pathing** every `0.6s` if the player moved `> 1.5m`.
- Add **arrival check by direct distance** (`distToGoal < 2.2m`) even when `a.path.length === 0`.
- Project call destination onto the **nearest walkable `NavGrid` cell** clear of obstacles and the other pet (`MIN_PET_SEP`).
- Add a visual **calling ripple + soft whistle chime** and a short `1.0s` debounce so spamming `Q` never resets progress.

---

## 3. Root-Cause Audit: Controls & Camera Conflicts

Code inspection of [HybridCamera.tsx](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/camera/HybridCamera.tsx) and [InputRouter.ts](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/input/InputRouter.ts) found:

1. **Follow Camera (`Mode A`) movement is NOT camera-relative:** `WASD` applies world-space `(±x, ±z)` regardless of camera yaw. When the user right-drag orbits the camera behind or beside the player, `W` walks sideways or toward the screen instead of forward!
2. **No toggleable Camera Lock / Pointer-Look option:** Players expect either smooth free orbit OR a locked chase camera behind their shoulder.
3. **Missing clear Sprint/Interact indicators:** No diegetic prompt (`[E] Pet Zumi`) near objects/pets and no sprint stamina/pace feel.
4. **Key separation works well in `InputRouter.ts`** (already flushes keys on `Tab`/`C`), **retain that pattern** while upgrading `sampleFollow()` to transform inputs by `cameraYaw`.

---

## 4. Technical Audit (Retain vs. Modify vs. Replace)

| System | Verdict | Rationale |
| :--- | :---: | :--- |
| `src/characters/zumi/*` & `src/characters/ken/*` | **RETAIN LOCKED** | Approved high-craft characters. Verified intact (see Section 5). |
| `src/game/core/SeededRng.ts` | **RETAIN** | Clean, deterministic, isolated RNG substreams. |
| `src/game/core/WorldClock.ts` | **RETAIN** | Smooth 8-phase cyclic lighting (`maxJump=0.0165`). |
| `src/game/world/WeatherSystem.ts` | **RETAIN** | Smooth deterministic weather isolated from AI. |
| `src/render/input/InputRouter.ts` | **MODIFY** | Keep mode isolation; add camera-lock toggle (`V`/`L`), click-to-interact consistency, sprint toggle option. |
| `src/game/core/SimulationEngine.ts` | **MODIFY** | Fix all 4 calling bugs, add building interior/door collision, expand activities & companion state. |
| `src/game/navigation/NavGrid.ts` | **MODIFY** | Upgrade resolution (`1.0m` cells) to route smoothly through **building doorways** into real interiors. |
| `src/render/camera/HybridCamera.tsx` | **MODIFY** | Fix camera-relative `WASD` in Mode A, add toggleable camera lock + wall/ceiling interior pull-in. |
| `src/render/audio/WorldAmbience.ts` | **RETAIN / EXPAND** | Add indoor muffled ambience, wooden footsteps, door creak, chimes & foley. |
| `src/render/world/LivingValley.tsx` | **REPLACE** | Primitive blockout look does not meet target art quality; rebuild around unified art direction & explorable structures. |
| `PlayerAvatar` in `LivingWorldApp.tsx` | **REPLACE** | Unacceptable capsule-and-sphere placeholder; replace with full articulated stylised companion (see `PLAYER_CHARACTER_DESIGN.md`). |

### Performance Observations
- Instancing approach (`InstancedMesh` + reusable `Object3D`) is solid and should be kept in the rebuild.
- Watch draw calls inside explorable interiors: use **distance-based interior prop visibility / simple single-room culling** when camera is far outside.
- `ZumiCharacter` chunk remains `~911 kB` (shared Three/procedural geometry) — fine for local/cached load, keep lazy-loaded.

---

## 5. Character Preservation Verification (Verified This Audit)

- **`node scripts/verify-ken-skull.mjs`:** **PASS** — all 3 copies match **`12,623` bytes**, SHA-256 **`a04b1a03376404b2ff8b7f54453f1814d8fe2f85f2b1b95699107c948c5e3348`**, MD5 **`3d7d595b383f82035e06107cf7697547`**.
- **`shasum -a 256 -c backups/zumi-approved-locked/manifest.sha256`:** **19 / 19 `OK`**.
- **Zero character files modified.**

---

## 6. Reference Visual Observations (Latest Verified Milestone 2 Build)
- *Verified in Milestone 2 live browser audit (`http://localhost:5180/?world=1`):*
  - `steps 780` (Morning): clear grass cones, flowers, pines, lookout, Zumi & Ken crisp, player capsule pawn stands out awkwardly.
  - `steps 802` (Night): Cozy Home window & lantern glow warmly, fireflies float, player pawn still reads like a white bowling pin.
  - `steps 810–814` (Pond): flat blue disc with reeds along edge; pond banks feel abrupt.
  - `steps 796` (Rain): vertical rain streaks work smoothly.
  - *(Note: post-audit `THREE.SRGBColorSpace` night-sky fix is in code and type-checked, awaiting visual screenshot after the next build.)*
