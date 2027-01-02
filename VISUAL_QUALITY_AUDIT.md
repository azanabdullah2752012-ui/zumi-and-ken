# ZUMI & KEN — VISUAL QUALITY AUDIT

**Phase:** Read-Only Diagnostic Audit  
**Date:** 2027-01-02  
**Status:** Complete — No Source Files Modified  
**Live Screenshot Evidence:** [`final_step_10.png`](file:///Users/azanabdullah/.gemini/antigravity/brain/52f6a206-fab7-40dd-8265-67ac7fa3406a/browser_evidence/33adf6d2-b45b-4efc-9308-61fee8e5ed92/final_step_10.png)

---

## Executive Summary

Zumi and Ken are visually charming, expressive, and intact. **The world around them looks like a late-1990s / early-2000s 3D game** because of **seven compounding architectural failures**, not because of a lack of props:

1. **`EffectComposer` silently destroys MSAA antialiasing and clamps HDR bloom to 8-bit LDR** ([`SelectiveBloomRig.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/SelectiveBloomRig.tsx)). Every thin silhouette (bridge rails, lanterns, willow fronds, player boots, character ears/whiskers) shows jagged stair-stepping.
2. **Severe terrain shadow banding / acne** caused by `1536×1536` soft shadow map stretched across a `68×68m` frustum with low `shadow-normalBias={0.03}` and `shadow-bias={-0.0003}`, visibly streaking diagonal green stripes across the meadow in [`final_step_10.png`](file:///Users/azanabdullah/.gemini/antigravity/brain/52f6a206-fab7-40dd-8265-67ac7fa3406a/browser_evidence/33adf6d2-b45b-4efc-9308-61fee8e5ed92/final_step_10.png).
3. **Flat, untextured meadow floor + catastrophic grass sparsity**: `1,350` tiny blades scattered across an `80m`-radius circle (`~20,106 m²`) yields **~0.067 blades/m²**. In the live screenshot, the meadow looks like a flat matte green plastic sheet with ~6 lonely ribbons poking out.
4. **272 primitive Three.js geometries mixed with flat-shaded CC0 GLB models**: `src/render/world/` contains 272 raw boxes, spheres, cylinders, cones, dodecahedrons, and octahedrons. Simultaneously, `GlbWorldLayer.tsx` drops in Quaternius low-poly faceted GLB assets (`Willow_1.glb`, `House_1.glb`, `Deer.glb`, etc.) with **incompatible polygon density, shading normals, and palettes**.
5. **Exact coordinate collisions & visual clipping**: Four major landmarks exist *twice* in the same world coordinates (procedural primitives + `.glb` models overlapping), and props clip into each other (willow hanging into pier water, bench wedged into oversized glossy rocks, deer walking across the picnic mat, stepping stones under the picnic mat).
6. **Zero real PBR texture maps (`normalMap`, `aoMap`, `metalnessMap`, `emissiveMap`)**: All 201 `meshStandardMaterial` and 32 `meshPhysicalMaterial` instances in `src/render/world/` rely on either flat solid hex colors or 5 tiny procedural `CanvasTexture` images (`128×128` to `256×256`).
7. **Washed-out water & cluttered, oversized HUD**: The lake shader blends up to 62% warm beige Fresnel reflection over muted teal, producing flat grey-beige dishwater in Golden Hour. Meanwhile, 12+ opaque white pill buttons crowd the top and bottom edges of the viewport.

---

## Character Preservation Verification (PASS)

Zero character files were touched or modified. Both requested integrity checks passed cleanly:

| Check | Result | Evidence |
|---|---|---|
| **Ken V6 Skull Integrity** (`node scripts/verify-ken-skull.mjs`) | **PASS (3/3 match)** | `sha256=a04b1a03376404b2ff8b7f54453f1814d8fe2f85f2b1b95699107c948c5e3348` across live `src/characters/ken/kenSkullGeometry.ts`, `backups/ken-skull-v6-locked/`, and `backups/ken-head-approved/`. |
| **Zumi Immutable Backup** (`backups/zumi-approved-locked/manifest.sha256`) | **PASS (19/19 match)** | Every file in `manifest.sha256` matches both live `src/`/`public/` and `backups/zumi-approved-locked/` byte-for-byte. |

> **Character Presentation Observation (Read-Only):** Zumi and Ken read far better than the environment, though Zumi's silhouette shows subtle aliasing from `EffectComposer` disabling MSAA, and Ken's deep dark palette loses rim separation against dark shadow zones like the murky `Willow_1.glb` canopy. This should be solved **strictly via world lighting/rim-light and AA fixes**, never by modifying Zumi or Ken.

---

## 1. Geometry & Model Quality Audit

Static scan of `src/render/world/` reveals:
- **272 primitive geometries** (`boxGeometry`, `sphereGeometry`, `cylinderGeometry`, `coneGeometry`, `dodecahedronGeometry`, `octahedronGeometry`, `torusGeometry`, `circleGeometry`, `planeGeometry`, `ringGeometry`).
- **22 GLB models** in `public/models/` totaling ~3.3 MB, all loading with HTTP 200 (zero 404s).

### Critical Geometry & Proportion Failures

| Asset / Area | File & Lines | Problem | Visual Impact |
|---|---|---|---|
| **Terrain Mesh** | [`LivingValley.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/LivingValley.tsx#L83-L124) | `PlaneGeometry(size, size, 128, 128)` with sine-wave vertex coloring and no detail splatting or sculpted banks | Reads as a smooth, plastic green mat with fuzzy stretched brown dirt blobs. |
| **Rowboat** | [`CrystalLake.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/CrystalLake.tsx#L417-L530) | Built entirely from 11 rectangular `boxGeometry` slabs + 2 cylinder oar handles | Literal dark brown shoebox floating in water (visible in `final_step_10.png`). |
| **Player Companion** | [`PlayerCompanion.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/player/PlayerCompanion.tsx#L43-L57) | Built from raw `CylinderGeometry`, `SphereGeometry`, `CapsuleGeometry`, `ConeGeometry` hair spikes, and rectangular `BoxGeometry` boots | Flat wooden-peg-doll silhouette with zero fabric folds, texture, or sculpted hair flow (clearly visible center-frame in `final_step_10.png`). |
| **Foliage / Trees (Mixed Styles)** | [`GlbWorldLayer.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/GlbWorldLayer.tsx#L17-L40), [`ValleyLifeLayer.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/ValleyLifeLayer.tsx#L396-L410), [`ValleyRichness.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/ValleyRichness.tsx#L219-L259), [`GrandOuterZones.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/GrandOuterZones.tsx#L288-L309), [`CocoaMagic.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/CocoaMagic.tsx#L160-L176) | **Two completely clashing tree languages:** 21 Quaternius flat-shaded faceted GLB trees (including massive murky `Willow_1.glb`) mixed with **~200 primitive `dodecahedronGeometry` lollipop trees** on trunks made of 7–8-sided cylinders | Inconsistent silhouette language; midground/background looks like faceted polygonal blobs from 1998. |
| **Buildings (Box Architecture)** | [`ExplorableStructures.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/ExplorableStructures.tsx#L146-L502) | All 4 explorable buildings use flat `boxGeometry` walls and `coneGeometry(..., 4)` pyramid roofs with zero eaves, trim, shingles, or bevels | Contrast harshly with `House_1.glb` / `House_2.glb` nearby. |
| **Clouds** | [`LivingValley.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/LivingValley.tsx#L597-L607) | 4 overlapping smooth spheres per cloud using `meshStandardMaterial` | Matte floating snowballs with hard shading seams rather than soft atmospheric clouds. |
| **Butterflies & Birds** | [`ValleyLifeLayer.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/ValleyLifeLayer.tsx#L426-L441) | Literally flat `<boxGeometry args={[1, 1, 1]} />` stretched into thin rectangles | Floating colored rectangles / white planks in the air. |
| **Shooting Stars** | [`EnchantedLandmarks.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/EnchantedLandmarks.tsx#L229-L235) | Solid unshaded `boxGeometry args={[3.6, 0.14, 0.14]}` | Flying white rectangular bars across the night sky. |
| **Stepping Stones** | [`LivingValley.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/LivingValley.tsx#L619-L630) | Extruded `cylinderGeometry(0.7, 0.76, 1, 9)` flattened into thick octagonal discs | Identical flat cookie/coaster discs repeated across every trail (`final_step_10.png` bottom edge). |

### Duplicate / Overlapping World Layers (Root Cause of Complexity)

The previous world redesign layered `GlbWorldLayer.tsx` on top of existing procedural files **without removing the overlapping procedural structures**:

| Coordinate | Procedural Object | GLB Object in `GlbWorldLayer.tsx` |
|---|---|---|
| `(-6, 22)` | Wishing Well (`EnchantedLandmarks.tsx`) | `Well.glb` |
| `(60, 26)` | Sky Windmill (`GrandOuterZones.tsx`) | `Mill.glb` |
| `(10, 62)` | Blossom Grove Arch/Boardwalk (`GrandOuterZones.tsx`) | `Gazebo.glb` |
| `(-4.6, -15.6)` | Campfire Circle (`ValleyRichness.tsx`) | `Bonfire_Lit.glb` |
| `(15.2, -11.4)` | Fallen log (hidden with `visible={false}` but still mounted) | `WoodLog_Moss.glb` |
| `(10.6, 15.8)` / pier | Dock, bench, and shoreline boulders (`CrystalLake.tsx`) | `Willow_1.glb` draping straight into dock + `Bench_1.glb` jammed behind boulders (`final_step_10.png`) |
| `(0, 0)` | Central picnic blanket + stepping stones | `RoamingDeer` path and stepping stones visibly run underneath/across the picnic area |

---

## 2. Materials & Textures Audit

Static scan of `src/render/world/`:
- **`meshStandardMaterial`:** 201 instances
- **`meshPhysicalMaterial`:** 32 instances
- **`meshBasicMaterial`:** 27 instances
- **`normalMap` / `aoMap` / `metalnessMap` / `emissiveMap` / `useTexture`:** **0 instances**
- **Procedural `CanvasTexture` sets ([`pbrTextures.ts`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/world/pbrTextures.ts)):** Only 5 tiny maps (`walnut` 256², `cedar` 256², `stone` 256², `meadow` 256² bump/rough only, `bark` 128² bump/rough only).

### Material Defects Identified

1. **Plastic / Greasy River Boulders (`CrystalLake.tsx:266-277`)**
   - Uses `meshPhysicalMaterial` with `roughness={0.56}`, `clearcoat={0.22}`, `clearcoatRoughness={0.38}` and a blotchy 256×256 procedural stone map.
   - In `final_step_10.png`, the shoreline rocks in front of the pier look like **shiny wet chocolate eggs / smooth brown plastic**.
2. **Flat Vertex-Colored Terrain (`LivingValley.tsx:610-618`)**
   - Terrain has **no albedo texture map**, only vertex colors interpolated across a 128×128 grid (`~1.4m` per vertex!).
   - The `bumpMap` (`meadow.bumpMap`, `bumpScale={0.045}`) is far too subtle to break up the flat plastic shading at gameplay camera distance.
3. **Flat Untextured Surfaces on Structures, Props & Player**
   - Walls, roofs, flower beds, garden beds, mushrooms, crystals, and the entire player avatar use flat single-hex `meshStandardMaterial` colors with zero subtle wear, gradient, normal detail, or AO darkening in creases.
4. **Over-broad `roughness` uniformity**
   - Almost every organic prop (`dodecahedronGeometry` foliage, hills, trunks, walls, fabrics) clusters between `roughness={0.82}` and `roughness={0.96}`, creating a dusty clay/matte plastic uniformity with no specular/sheen storytelling.
5. **No Custom Foliage Shading / Translucency**
   - Tree canopies (`Willow_1.glb`, `CommonTree_*.glb`, and all 200+ procedural dodecahedrons) receive harsh Lambert-style dark shadows on their undersides. Notice how murky and near-black the underside of the weeping willow looks in `final_step_10.png`.

---

## 3. Environmental Quality Audit

| Element | Current State | Why It Feels Dated / Artificial |
|---|---|---|
| **Terrain** | Uniform green sine-wave plane with stretched vertex-color dirt paths | No macro height silhouette variation, no cliff ledges, no grass-to-soil edge breakup, no meadow color patches. |
| **Grass** | `1,350` thin blades across `80m` radius (~0.067/m²) + hidden legacy tufts | Practically invisible at gameplay distance; isolated blades look like rendering glitches (`final_step_10.png`). |
| **Flowers** | `140` + `360` `dodecahedronGeometry` colored pebbles scattered randomly | Look like dropped pastel marbles/confetti rather than organic flower clusters with stems & petals. |
| **Trees & Forest Density** | Mixed faceted GLB trees + primitive dodecahedron blobs | Flat shading, dark muddy olive albedo, no wind-sway foliage cards, no layered depth or golden backlit rim. |
| **Water (`CrystalLake.tsx`)** | Circular flat disc with procedural sine waves & heavy Fresnel | Appears milky grey-beige in Golden Hour (`final_step_10.png`), lacks real depth absorption, shoreline refraction/transparency onto pebbled bed, and crisp water ripples. |
| **Paths** | Identical thick octagonal stepping-stone cylinders | Look artificially stamped in straight lines; even intersect beneath the central picnic mat. |
| **Sky & Clouds** | Clean 3-stop GLSL `SkyDomeShader` + sphere-blob clouds | The sky shader is actually the *strongest* asset in the repo, but the lumpy sphere clouds undercut it completely. |
| **Weather** | 220 vertical `cylinderGeometry` rain streaks; 14 dot fireflies | Minimal atmospheric payoff; no soft distance mist, sunbeams/god rays, or wind-swept dust motes that catch golden light. |

---

## 4. Camera, Framing & UI Presentation Audit

Inspecting [`HybridCamera.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/camera/HybridCamera.tsx) and [`LivingWorldApp.tsx`](file:///Users/azanabdullah/Downloads/zumi-and-ken/src/render/LivingWorldApp.tsx):

- **FOV (`44°`)**: Good base choice for cozy stylized games, avoiding fisheye distortion.
- **Third-Person Distance & Pitch (`dist = 9.0`, `pitch = 0.36 rad` ≈ 20.6°)**: Comfortable for exploration, **but** tilts too steeply down at the empty flat green floor (`final_step_10.png` is ~55% empty matte green ground).
- **Camera Smoothing**: Frame-rate-independent exponential smoothing (`1 - Math.pow(0.012, dt)`) is well implemented.
- **Fog (`fog args={['#D6EEFF', 56, 230]}`)**: Far too distant (`near = 56`, `far = 230`)! Because the entire valley radius is only `~88m`, atmospheric depth barely registers—background trees and horizon hills appear almost as sharp and contrasty as foreground props, flattening depth perception.
- **UI Chrome Overload (`final_step_10.png`)**: Two full rows of chunky white pill buttons occupy the entire top of the screen, plus a long bottom bar—covering ~22% of the viewport and competing directly with the peaceful world.

---

## 5. Browser Console & Network Verification

- **HTTP / Asset Load:** 29/29 requests returned HTTP 200 (0 errors, 0 404s). All 22 `.glb` models loaded successfully.
- **Console Errors:** 0 runtime errors reported.

---

## Next Step

This audit is read-only. See companion documents:
- [`RENDERING_PIPELINE_AUDIT.md`](file:///Users/azanabdullah/Downloads/zumi-and-ken/RENDERING_PIPELINE_AUDIT.md) — Exact WebGL / R3F / post-processing root causes.
- [`MODERN_ART_DIRECTION.md`](file:///Users/azanabdullah/Downloads/zumi-and-ken/MODERN_ART_DIRECTION.md) — Target premium stylized art bible & visual benchmarks.
- [`VISUAL_UPGRADE_ROADMAP.md`](file:///Users/azanabdullah/Downloads/zumi-and-ken/VISUAL_UPGRADE_ROADMAP.md) — Phased implementation plan tuned for MacBook Air M4 (16 GB).
