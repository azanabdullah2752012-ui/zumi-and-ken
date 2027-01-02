# ZUMI & KEN — VISUAL UPGRADE ROADMAP

**Target Hardware:** MacBook Air M4 (16 GB Unified Memory, Metal WebGL2 TBDR GPU)  
**Performance Target:** Solid 60 FPS at native Retina `dpr` (`1.5–2.0`) with zero shader stutters or pop-in.  
**Status:** Proposal Only — **Awaiting Explicit User Approval Before Implementation.**

---

## Performance Strategy for Apple Silicon M4

MacBook Air M4 handles high fragment shader quality, instancing, and `HalfFloatType` MSAA very efficiently, provided draw calls and overdraw stay disciplined:

1. **Instancing Over Cloning:** Convert repeated trees, bushes, rocks, stepping stones, grass, and flowers to `THREE.InstancedMesh` (reduces hundreds of draw calls down to ~15–25).
2. **2-Ring Grass Density + Distance Culling:** Render dense curved blades in a `0–28m` near ring (`~12,000` blades) + sparser `28–65m` mid ring (`~6,000` blades), using shader-based height shrink to fade cleanly into the textured terrain beyond `65m`.
3. **Player-Following Shadow Map (`2048×2048`):** Tight `[-24m, +24m]` frustum snapped to shadow texel grid follows the player everywhere — **2.2× sharper shadows** with zero acne/banding and zero extra GPU cost over the current `1536×1536`.
4. **Adaptive Quality Preset (`Auto / High / Eco`):** Default `High` on desktop M4 (`dpr=[1, 2]`, `MSAA 4x`, `2048²` shadows, `18k` grass); `Eco` automatically caps `dpr=1.25`, `1024²` shadows, `6k` grass on mobile/low-power.
5. **Texture Atlas Discipline:** 512px–1024px compressed KTX2 / WebP stylized textures (tiny unified memory footprint, ~4–12 MB total vs bloated 4K PNGs).

---

## Phased Upgrade Roadmap (Ordered by Visual ROI & Dependencies)

### Phase 1 — Fix the Rendering Pipeline (Highest Immediate Impact, Zero Asset Work)
**Dependencies:** None  
**Goal:** Eliminate jagged edges, shadow acne, flat exposure, and broken bloom immediately.

1. Raise `<Canvas dpr={[1, 2]}>` (adaptive for M4 Retina clarity).
2. Replace raw 8-bit `EffectComposer` with `HalfFloatType` + `samples: 4` MSAA (or `@react-three/postprocessing` `<EffectComposer multisampling={4}>`). This instantly fixes stair-stepping everywhere **and** enables true HDR emissive bloom.
3. Implement texel-snapped, player-following `2048×2048` directional shadow map (`[-24, +24]`, tuned `shadow-bias` / `shadow-normalBias`) to completely eliminate diagonal terrain striping.
4. Tune tone mapping exposure (`0.9` → `1.08–1.14`) and swap `RoomEnvironment` for a sky-matched procedural outdoor PMREM IBL (`environmentIntensity: 0.65–0.85`).
5. Pull atmospheric fog closer (`FogExp2` or linear `34m → 165m`) synced to `SkyDomeShader` horizon color for genuine depth layering.

*Expected visual jump:* Instantly moves the game out of 1998 sharpness/aliasing/acne territory into crisp modern clarity.

---

### Phase 2 — De-Conflict & Simplify the World (Stop Overlapping Meshes)
**Dependencies:** Phase 1  
**Goal:** Remove the duplicate overlapping structures and primitive clutter introduced by the previous redesign.

1. Resolve all exact coordinate collisions:
   - Keep **one** Wishing Well (`(-6, 22)`), **one** Windmill (`(60, 26)`), **one** Blossom Gazebo/Arch (`(10, 62)`), and **one** Campfire (`(-4.6, -15.6)`).
2. Clear the central picnic meadow so stepping stones and `RoamingDeer` paths never cut through the blanket.
3. Uncrowd the Crystal Lake pier: relocate/shrink the overhanging `Willow_1.glb`, clear the bench/boulder jam at the pier entrance.
4. Retire redundant hidden JSX blocks (`visible={false}` legacy groups still mounted in `LivingValley.tsx` and `ValleyRichness.tsx`).

---

### Phase 3 — Ground, Grass, Water & Foliage Overhaul (The "Ghibli Leap")
**Dependencies:** Phases 1 & 2  
**Goal:** Transform the flat green floor and murky grey pond into a lush, living, sunlit meadow.

1. **Terrain Material:** Add tileable stylized albedo/normal/roughness splatting (grass, clover, wildflowers, sandy shore, warm dirt path) with proper vertex blending.
2. **Dense Wind-Swept Grass Field:** Upgrade `StylizedGrassField.tsx` from `1,350` sparse blades to `15,000–20,000` curved instanced blades in 2 LOD rings with root-to-tip AO, warm sunlit tips, and gentle moving wind-wave shadows.
3. **Crystal Lake Shader Fix:** Rebalance `CrystalLake.tsx` Fresnel reflection (drop washed-out Golden Hour `#FFCF9E` cap), add real turquoise-to-sapphire depth gradient, crisp dual-scroll animated ripples, shoreline foam, and remove clearcoat from shoreline boulders (dry matte mossy stone).
4. **Unified Stylized Trees:** Replace mixed faceted GLBs + 200 dodecahedron lollipop trees with one cohesive fluffy painted-foliage tree system using sphericalized normals (eliminating murky black undersides).

---

### Phase 4 — Replace Primitive Hero Props, Structures & Player Model
**Dependencies:** Phase 3  
**Goal:** Eliminate every remaining "box/cylinder" placeholder while leaving Zumi and Ken untouched.

1. Replace the boxy `CrystalLake` rowboat with a sculpted curved clinker wooden boat hull.
2. Upgrade the boxy `ExplorableStructures` (or pair clean stylized exteriors with furnished interiors) and cohesive stepping stones with organic irregular silhouettes.
3. Replace flat-rectangle butterflies/birds and shooting-star bars with animated curved wing silhouettes and glowing tapered trail shaders.
4. Upgrade `PlayerCompanion.tsx` with a sculpted, soft-shaded stylized avatar mesh/textures matching the warmth of Zumi and Ken.
5. **Do NOT touch Zumi or Ken** (re-run both integrity verifications as a gate after every phase).

---

### Phase 5 — Atmosphere, Lighting Polish & Minimalist HUD
**Dependencies:** Phases 3 & 4  
**Goal:** Add cinema-grade warmth and serenity without hurting 60 FPS on M4.

1. Replace smooth sphere-blob clouds with soft painted sky-cloud layers / volumetric billboards.
2. Add subtle golden-hour pollen/light shafts, gentle ambient occlusion (lightweight N8AO or vertex AO), and subtle color grading.
3. Simplify the HUD into clean, collapsed translucent glass controls so the valley breathes like an interactive postcard.
4. Run final M4 profiling pass (frame time `< 16.6ms`, draw calls `< 120`, zero console warnings).

---

## Priority Matrix

| Phase | Effort | Visual Impact | FPS Cost on M4 | Risk to Zumi/Ken |
|---|---|---|---|---|
| **1. Rendering Pipeline** | Low–Medium | **Massive** | Neutral / Faster | Zero |
| **2. De-Conflict World** | Low | **High** | **Faster** | Zero |
| **3. Grass, Terrain, Water, Trees** | Medium–High | **Transformative** | Low (Instanced) | Zero |
| **4. Hero Props & Player Avatar** | High | **High** | Neutral / Faster | Zero |
| **5. Atmosphere & Minimal HUD** | Low–Medium | **Medium–High** | Low | Zero |

---

## Verification Gate (Mandatory After Every Future Phase)
1. `node scripts/verify-ken-skull.mjs` → must report `PASS` (3/3 match).
2. SHA-256 verification against `backups/zumi-approved-locked/manifest.sha256` → must report `19/19 PASS`.
3. `npm run build` → zero TypeScript or Vite errors.
4. Live browser screenshot check (Morning, Day, Golden Hour, Night) verifying AA, shadows, grass density, water clarity, and 0 collisions.

---

**STOP CONDITION HONORED:** No source files, assets, rendering configs, or characters were modified during this audit. Awaiting your approval to begin Phase 1.
