# Zumi & Ken — Complete Read-Only Asset Inventory Audit

> **Audit Status:** STRICTLY READ-ONLY. No existing project files were modified, deleted, moved, renamed, generated, downloaded, or replaced. Only this requested report file (`ASSET_INVENTORY_AUDIT.md`) was created.
> **Scan Date:** 2026-12-27
> **Root Scanned:** `/Users/azanabdullah/Downloads/zumi-and-ken`
> **Excluded Directories:** `node_modules/`, `dist/`, `.git/` (no `.git` directory exists), `.DS_Store`.

---

## Counting Methodology

To avoid inflating numbers or double-counting:
1. **Physical Assets** are counted strictly as binary/media asset files on disk (`.glb`, `.gltf`, `.fbx`, `.obj`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.hdr`, `.exr`, `.wav`, `.mp3`, `.ogg`, `.ttf`, `.otf`, `.woff`, `.woff2`, `.glsl`, `.vert`, `.frag`, `.bvh`, `.anim`, `.mp4`, `.webm`, etc.).
2. **Procedural Source Code Systems** (`.ts`, `.tsx`, `.css`, `.json`) are **NOT** counted as physical 3D models, textures, audio files, or animation binaries. They are tracked separately as **Procedural Code Modules** because Zumi & Ken is currently built almost entirely from runtime Three.js procedural geometry, Canvas textures, and Web Audio synthesis.
3. **Deduplication** uses exact **MD5 checksums** on every physical asset file and every `.ts`/`.tsx`/`.css` file in `backups/` and `painterly-edition/`.
4. **Image dimensions** were verified directly on macOS via `sips -g pixelWidth -g pixelHeight`.
5. **What could not be inspected:** There is no `.git` repository (no commit log history), and `node_modules/` / `dist/` were intentionally excluded from asset counts. Triangle/polygon counts of procedural `BufferGeometry` meshes were not executed in a headless WebGL dump and are noted qualitatively where applicable.

---

## 1. Exact Numerical Summary

| Metric | Exact Count | Notes |
| :--- | ---: | :--- |
| **Total files scanned** (excl. `node_modules/`, `dist/`) | **244** | `src`: 78 · `backups`: 75 · `painterly-edition`: 67 · `public`: 12 · docs/config: 12 |
| **Source/Config/Doc files** (not physical assets) | **222** | `.tsx`: 149 · `.ts`: 46 · `.css`: 9 · `.json`: 8 · `.md`: 6 · `.html`: 2 · `.tsbuildinfo`: 2 |
| **Total physical asset files** | **22** | **18 PNG + 4 JPG** across `public/` (12) and `painterly-edition/public/` (10) |
| **Physical 3D model files** (`.glb`, `.gltf`, `.fbx`, `.obj`) | **0** | `public/models/` exists but is completely empty (`0` files) |
| **Physical texture/material image files** | **0** | Zero PBR albedo/normal/roughness/HDR/EXR files on disk (all fur/iris maps are procedural `CanvasTexture`) |
| **Physical audio files** (`.wav`, `.mp3`, `.ogg`) | **0** | All sound/ambience is procedural Web Audio API synthesis |
| **Physical animation/skeletal binaries** (`.bvh`, `.anim`) | **0** | All animations are runtime `useFrame` code |
| **Physical font files** (`.ttf`, `.otf`, `.woff`, `.woff2`) | **0** | `index.html` loads `Fredoka` & `Nunito` from Google Fonts CDN |
| **Physical shader files** (`.glsl`, `.vert`, `.frag`, `.wgsl`) | **0** | Uses built-in Three.js `meshPhysicalMaterial`, `meshStandardMaterial`, `meshBasicMaterial` |
| **2D character sprite PNGs** | **18** | 10 active in `public/characters/` + 8 painterly alternates in `painterly-edition/public/characters/` |
| **Reference images** | **4** | 2 active in `public/studio-refs/` + 2 exact MD5 duplicates in `painterly-edition/public/studio-refs/` |
| **Physical environment / skybox / UI image assets** | **0** | All environments, skyboxes, and UI icons use procedural primitives + `lucide-react` |
| **Total physical asset storage size** | **6,234,408 bytes (5.95 MiB)** | `public/` = 2,665,163 bytes (2.54 MiB) · `painterly-edition/public/` = 3,569,245 bytes (3.40 MiB) |
| **Duplicate physical asset groups (MD5)** | **2** | Both `ken-reference.jpg` and `zumi-reference.jpg` duplicated verbatim (`622,321` wasted bytes) |
| **Unique physical assets** | **20** | 10 active sprites + 8 painterly sprites + 2 unique studio reference images |
| **Code files in `backups/` or `painterly-edition/` identical to `src/`** | **43** | Verified by MD5 hash comparison |
| **Physical assets suitable for immediate reuse** | **12** | 2 unique reference JPGs + 10 active 2D sprites (legacy/UI portraits; **not** 3D models) |

---

## 2. Complete Physical Asset Inventory

### 2.1 Active `public/` Assets (12 files — 2,665,163 bytes)

| Path | Category | Format | Size (Bytes) | Dimensions | MD5 (prefix) | Active? | Rebuild Suitability |
| :--- | :--- | :--- | ---: | :--- | :--- | :--- | :--- |
| `public/characters/ken-curious.png` | 2D Sprite | `.png` | 212,822 | 368×467 | `788d60bf41` | Yes (legacy 2D & profiles) | Reuse for UI portrait / legacy 2D |
| `public/characters/ken-happy.png` | 2D Sprite | `.png` | 194,789 | 329×465 | `b6c1158220` | Yes (legacy 2D & profiles) | Reuse for UI portrait / legacy 2D |
| `public/characters/ken-idle.png` | 2D Sprite | `.png` | 179,875 | 313×411 | `4621983e2b` | Yes (legacy 2D & profiles) | Reuse for UI portrait / legacy 2D |
| `public/characters/ken-magic.png` | 2D Sprite | `.png` | 240,820 | 437×414 | `0b021776b2` | Yes (legacy 2D & profiles) | Reuse for UI portrait / legacy 2D |
| `public/characters/ken-sleep.png` | 2D Sprite | `.png` | 160,383 | 433×312 | `e46e827369` | Yes (legacy 2D & profiles) | Reuse for UI portrait / legacy 2D |
| `public/characters/zumi-curious.png` | 2D Sprite | `.png` | 214,368 | 376×450 | `814bc246b8` | Yes (legacy 2D & profiles) | Reuse for UI portrait / legacy 2D |
| `public/characters/zumi-grumpy.png` | 2D Sprite | `.png` | 198,576 | 475×359 | `125e2bee42` | Yes (legacy 2D & profiles) | Reuse for UI portrait / legacy 2D |
| `public/characters/zumi-happy.png` | 2D Sprite | `.png` | 207,517 | 391×444 | `2523b0cb0f` | Yes (legacy 2D & profiles) | Reuse for UI portrait / legacy 2D |
| `public/characters/zumi-idle.png` | 2D Sprite | `.png` | 204,314 | 404×412 | `43e8b3ed30` | Yes (legacy 2D & profiles) | Reuse for UI portrait / legacy 2D |
| `public/characters/zumi-sleep.png` | 2D Sprite | `.png` | 224,538 | 467×426 | `295490876b` | Yes (legacy 2D & profiles) | Reuse for UI portrait / legacy 2D |
| `public/studio-refs/ken-reference.jpg` | Reference | `.jpg` | 360,260 | 1312×1199 | `d7626cc959` | Yes (2D/3D studio ref) | **KEEP** — canonical design ref |
| `public/studio-refs/zumi-reference.jpg` | Reference | `.jpg` | 262,061 | 1312×1199 | `659f74a5d3` | Yes (2D/3D studio ref) | **KEEP** — canonical design ref |

### 2.2 Separate Sub-Project `painterly-edition/public/` Assets (10 files — 3,569,245 bytes)

| Path | Category | Format | Size (Bytes) | Dimensions | MD5 (prefix) | Active? | Duplicate? |
| :--- | :--- | :--- | ---: | :--- | :--- | :--- | :--- |
| `painterly-edition/public/characters/ken-idle.png` | 2D Sprite (alt) | `.png` | 395,981 | 571×575 | `6c34cbbc33` | No (separate app) | No (unique art) |
| `painterly-edition/public/characters/ken-magic.png` | 2D Sprite (alt) | `.png` | 445,742 | 580×570 | `0d8023d444` | No (separate app) | No (unique art) |
| `painterly-edition/public/characters/ken-sleep.png` | 2D Sprite (alt) | `.png` | 315,909 | 583×462 | `8b8e43bc04` | No (separate app) | No (unique art) |
| `painterly-edition/public/characters/ken-walk.png` | 2D Sprite (alt) | `.png` | 264,906 | 558×415 | `68ae9e1b2b` | No (separate app) | No (unique art) |
| `painterly-edition/public/characters/zumi-happy.png` | 2D Sprite (alt) | `.png` | 407,124 | 564×542 | `1437e45444` | No (separate app) | No (unique art) |
| `painterly-edition/public/characters/zumi-idle.png` | 2D Sprite (alt) | `.png` | 413,827 | 570×535 | `1739345d8c` | No (separate app) | No (unique art) |
| `painterly-edition/public/characters/zumi-sleep.png` | 2D Sprite (alt) | `.png` | 307,024 | 573×439 | `6351b9fa5b` | No (separate app) | No (unique art) |
| `painterly-edition/public/characters/zumi-walk.png` | 2D Sprite (alt) | `.png` | 401,251 | 564×524 | `10e9452908` | No (separate app) | No (unique art) |
| `painterly-edition/public/studio-refs/ken-reference.jpg` | Reference | `.jpg` | 360,260 | 1312×1199 | `d7626cc959` | No | **EXACT DUPLICATE** of `public/studio-refs/ken-reference.jpg` |
| `painterly-edition/public/studio-refs/zumi-reference.jpg` | Reference | `.jpg` | 262,061 | 1312×1199 | `659f74a5d3` | No | **EXACT DUPLICATE** of `public/studio-refs/zumi-reference.jpg` |

### 2.3 Empty Asset Directory
- `public/models/` — **0 files** (`total 0`).

---

## 3. Zumi Procedural 3D Modules & Assets

All 3D Zumi geometry is **procedural TypeScript/Three.js** (not `.glb`/`.fbx` files).

| Relative Path | Size (Bytes) | Lines | Purpose | Active? | Rebuild Status |
| :--- | ---: | ---: | :--- | :--- | :--- |
| `src/characters/zumi/ZumiCharacter.tsx` | 5,769 | 152 | Full seated assembly, breathing/ruff/tail sway pivots | Yes | **KEEP** |
| `src/characters/zumi/ZumiHead.tsx` | 7,305 | 216 | Approved Milestone 1 head assembly, blink & look | Yes | **KEEP** |
| `src/characters/zumi/head/ZumiCheekTufts.tsx` | 4,477 | 188 | Jagged cheek tufts | Yes | **KEEP** |
| `src/characters/zumi/head/ZumiCrownFur.tsx` | 4,673 | 214 | Layered lavender crown fur | Yes | **KEEP** |
| `src/characters/zumi/head/ZumiEars.tsx` | 3,924 | 159 | Sculpted ears | Yes | **KEEP** |
| `src/characters/zumi/head/ZumiEyes.tsx` | 6,283 | 185 | Eyeballs, iris, pupil, highlights, eyelids | Yes | **REUSE WITH MODIFICATIONS** (lower closed-lid specular sheen) |
| `src/characters/zumi/head/ZumiForeheadStar.tsx` | 1,029 | 43 | Centered 4-point white forehead star | Yes | **KEEP** |
| `src/characters/zumi/head/ZumiHorns.tsx` | 2,251 | 81 | Short curved dusky-violet crystalline horns | Yes | **KEEP** |
| `src/characters/zumi/head/ZumiMuzzle.tsx` | 2,556 | 83 | Rounded facial muzzle | Yes | **KEEP** |
| `src/characters/zumi/body/ZumiBody.tsx` | 1,228 | 51 | Compact seated pear torso | Yes | **KEEP** |
| `src/characters/zumi/body/ZumiChestRuff.tsx` | 5,578 | 119 | Multi-layered lavender chest ruff | Yes | **KEEP** |
| `src/characters/zumi/body/ZumiCollar.tsx` | 2,098 | 65 | Gold collar band, jump ring, 5-point star pendant | Yes | **KEEP** |
| `src/characters/zumi/body/ZumiLegs.tsx` | 6,397 | 216 | 4 short legs, dark front / lilac back paws + toe-beans | Yes | **REUSE WITH MODIFICATIONS** (add articulated walk/run pivots) |
| `src/characters/zumi/body/ZumiTail.tsx` | 6,592 | 180 | Curved plume tail, lilac crescent plumes, 5-point stars | Yes | **REUSE WITH MODIFICATIONS** (fix `useMemo` after early return at line 79/84) |
| `src/characters/shared/geometry/sculptUtils.ts` | 18,348 | 503 | Cranium & fur tuft geometry builders | Yes | **KEEP** |
| `src/characters/shared/geometry/bodySculptUtils.ts` | 11,182 | 318 | Leg, paw, tail core, star geometry builders | Yes | **KEEP** |
| `src/characters/shared/materials/furTextures.ts` | 8,287 | 245 | Procedural `CanvasTexture` plush fur bump/roughness singleton | Yes | **KEEP** |
| `src/characters/shared/types/characterTypes.ts` | 3,535 | 173 | Visibility, adjustments, preview anim types | Yes | **KEEP** |
| `src/components/rig/ZumiRig.tsx` | 18,252 | 458 | Legacy 2D SVG articulated Zumi rig | `?legacy2d=1` | **KEEP** (legacy archive) |

---

## 4. Ken Procedural 3D Modules & Assets

### CRITICAL: V6 Skull Lock Verification
| Path | Size (Bytes) | MD5 | Status |
| :--- | ---: | :--- | :--- |
| `src/characters/ken/kenSkullGeometry.ts` | 12,623 | `3d7d595b383f` | **ACTIVE — APPROVED & LOCKED** |
| `backups/ken-skull-v6-locked/ken/kenSkullGeometry.ts` | 12,623 | `3d7d595b383f` | **VERIFIED EXACT MATCH** |
| `backups/ken-head-approved/ken/kenSkullGeometry.ts` | 12,623 | `3d7d595b383f` | **VERIFIED EXACT MATCH** |
| `backups/ken-fresh-v4/ken/kenGeometry.ts` | 15,764 | `95f9a32728c0` | Superseded V4 prototype (do not confuse with V6) |
| `painterly-edition/src/characters/ken/kenGeometry.ts` | 15,764 | `95f9a32728c0` | Duplicate of superseded V4 prototype |

### Active Ken 3D Modules (`src/characters/ken/`)
| Relative Path | Size (Bytes) | Lines | Purpose | Active? | Rebuild Status |
| :--- | ---: | ---: | :--- | :--- | :--- |
| `src/characters/ken/KenCharacter.tsx` | 4,011 | 120 | Full standing assembly + ground rune ring | Yes | **KEEP** |
| `src/characters/ken/KenHead.tsx` | 6,715 | 190 | Cohesive V6 head assembly, blink, look, ear flick | Yes | **KEEP** |
| `src/characters/ken/kenSkullGeometry.ts` | 12,623 | 291 | **Locked V6 lion-tiger cub skull** | Yes | **KEEP (LOCKED)** |
| `src/characters/ken/features/KenCheekRuffs.tsx` | 3,093 | 101 | Horizontal swept feline cheek ruffs | Yes | **KEEP** |
| `src/characters/ken/features/KenEars.tsx` | 8,056 | 263 | Long swept-back lynx/fennec ears + silver plumes | Yes | **KEEP** |
| `src/characters/ken/features/KenEyes.tsx` | 5,960 | 192 | Solid electric-violet eyes + fitted eyelid shells | Yes | **KEEP** |
| `src/characters/ken/features/KenForeheadFur.tsx` | 4,992 | 114 | Messy spiky obsidian forehead bangs | Yes | **KEEP** |
| `src/characters/ken/features/KenHalo.tsx` | 2,997 | 99 | Dual tilted halo ring + 4 orbiting diamond stars | Yes | **KEEP** |
| `src/characters/ken/features/KenMouth.tsx` | 2,987 | 80 | `:3` cat smile (pushed slightly forward vs backup) | Yes | **KEEP** |
| `src/characters/ken/features/KenMuzzle.tsx` | 3,051 | 98 | Whisker pads & outer arched whiskers | Yes | **KEEP** |
| `src/characters/ken/features/KenNose.tsx` | 2,367 | 79 | Sculpted feline nose | Yes | **KEEP** |
| `src/characters/ken/features/KenStarMarkings.tsx` | 4,537 | 159 | Facial silver-lavender 4-point star markings | Yes | **KEEP** |
| `src/characters/ken/features/kenFurUtils.ts` | 5,719 | 188 | Curved fur lock / feather geometry builder | Yes | **KEEP** |
| `src/characters/ken/features/kenIrisTexture.ts` | 4,031 | 120 | Procedural iris `CanvasTexture` generator | Yes | **KEEP** |
| `src/characters/ken/body/KenBody.tsx` | 6,069 | 184 | Heroic muscular torso + 13-lock royal mane | Yes | **REUSE WITH MODIFICATIONS** (soften toward baby-cub proportions if desired) |
| `src/characters/ken/body/KenBodyMarkings.tsx` | 5,279 | 171 | Shoulder, flank & haunch star markings | Yes | **KEEP** |
| `src/characters/ken/body/KenLegs.tsx` | 9,025 | 302 | Articulated 4-beat feline legs (shoulder/elbow/hip/hock) | Yes | **KEEP** |
| `src/characters/ken/body/KenTail.tsx` | 5,274 | 179 | Soaring S-curved tail + violet flame plume | Yes | **KEEP** |
| `src/characters/ken/body/KenWings.tsx` | 5,027 | 135 | 7-feather violet energy wings + mode-based flaps | Yes | **KEEP** |
| `src/characters/ken/features/KenFacialEyes.tsx` | 5,212 | 163 | Superseded eye module | **NO** | **Unused / dead code** |
| `src/characters/ken/features/KenFacialNoseMouth.tsx` | 4,181 | 118 | Superseded nose/mouth module | **NO** | **Unused / dead code** |
| `src/components/rig/KenRig.tsx` | 15,374 | 340 | Legacy 2D SVG articulated Ken rig | `?legacy2d=1` | **KEEP** (legacy archive) |

---

## 5. Environment Assets (Procedural Only — 0 Physical Files)

| Module Path | Size (Bytes) | Lines | Scope | Rebuild Status |
| :--- | ---: | ---: | :--- | :--- |
| `src/meadow3d/MeadowEnvironments.tsx` | 33,177 | 817 | Earth Meadow (terrain, water, pines, blossoms, picnic, campfire, pier, tent, fairy lights, lily pads, tea set), Void Sanctuary (obsidian disc, rune ring, cushion, braziers, gong, obelisks, halo lanterns), Space Room (star deck, crescent nest, ringed planet, moon, moon pads, aurora arch, Saturn mobile, star lanterns, sky constellation) | **REBUILD / UPGRADE** (flat primitives clash with sculpted pets; fix `<Html>` z-index) |
| `src/meadow3d/MeadowFX.tsx` | 5,062 | 170 | 3D bursts, pulse rings, power beams, fetch target ring, speech bubbles | **REUSE WITH MODIFICATIONS** (add actual `Zzz` sleeping mesh & richer particles) |
| `src/room3d/Room3DScene.tsx` | 28,053 | 787 | 3D indoor Bedroom, Play Area, Garden (`?room3d=1`) | **REUSE WITH MODIFICATIONS** (alternate mode) |
| `src/sanctuary3d/SanctuaryGame.tsx` | 46,003 | 1,295 | Floating island 5-platform obstacle course (`?sanctuary=1`) | **REUSE WITH MODIFICATIONS** (alternate mode) |
| `src/sanctuary3d/Sanctuary3D.tsx` | 28,849 | 921 | Unmounted earlier Sanctuary prototype | **Unused / abandoned** |
| `src/sanctuary3d/SanctuaryIslandProps.tsx` | 10,961 | 327 | Unmounted earlier Sanctuary prop kit | **Unused / abandoned** |

**Missing environment assets for a connected living world:**
- Zero `.glb`/`.gltf` foliage, stylized rocks, buildings, furniture, terrain meshes, water shaders, skybox HDRIs/EXRs, or weather systems (rain/snow/wind ribbons).

---

## 6. Audio Inventory

- **Physical audio files on disk (`.wav`, `.mp3`, `.ogg`, `.m4a`, `.flac`):** **0**
- **Procedural Web Audio engines (code):**
  - `src/meadow3d/meadowAudio.ts` (`12,399` bytes, `362` lines) — **Active** in `MeadowWorld`: stereo velvet convolution reverb impulse generator, warm filtered analog chord pads, pink-noise breeze, per-world generative chimes (Earth / Void / Space), purrs, brush sparkles, splash/fish catch, roast pop, void slash/pulse, camera shutter, duet fanfare. (**KEEP**)
  - `src/utils/sound.ts` (`2,956` bytes, `102` lines) — **Active** in legacy room / Sanctuary views: simple sine/triangle UI & pet tones. (**REUSE WITH MODIFICATIONS** / unify into `meadowAudio.ts`)

---

## 7. Animations Inventory

- **Physical animation files (`.bvh`, `.anim`, `.fbx`):** **0**
- **Procedural runtime animations (`useFrame`):**
  - **Zumi 3D:** Idle breathing, chest-ruff sway, multi-axis tail sway, blink, look-around, Meadow bounce/squash/wiggle, Zero-G float. (**Missing:** articulated 4-leg walk/run/sit/sleep cycles.)
  - **Ken 3D:** Idle, 4-beat diagonal **walk/run** with elbow/hock secondary joints, play pounce, eat bob, sleep tuck, wing flaps matched to mode, ear flick, blink (`forceEyesClosed`), tail sway, ground rune rotation.
  - **2D SVG Rigs (`src/components/rig/`):** `useRigPose.ts` (`15,184` bytes, `437` lines) drives full 2D pose sets (`idle`, `walk`, `run`, `jump`, `sleep`, `eat`, `play`, `happy`, `sad`, `curious`, `interact`).

---

## 8. Duplicates, Backups & Unused Files

### Duplicate Physical Assets (MD5 verified)
1. `public/studio-refs/ken-reference.jpg` == `painterly-edition/public/studio-refs/ken-reference.jpg` (`360,260` bytes)
2. `public/studio-refs/zumi-reference.jpg` == `painterly-edition/public/studio-refs/zumi-reference.jpg` (`262,061` bytes)

### Backup Folders (`backups/`, 75 files total)
- `backups/ken-skull-v6-locked/` (approved V6 lock — **KEEP**)
- `backups/ken-head-approved/` (approved head snapshot — **KEEP**)
- `backups/ken-fresh-v4/` (superseded V4)
- `backups/ken-rejected-v3/` (rejected V3)
- `backups/ken-v1/` (rejected V1)
- `backups/ken-v2/` (rejected V2)
- `backups/pre-3d-studio/`, `backups/pre-milestone-2/`, `backups/pre-milestone-3/`, `backups/pre-3d-game-integration/` (historical snapshots)

### Unused / Unmounted Code in `src/`
- `src/characters/ken/features/KenFacialEyes.tsx` (1 ref)
- `src/characters/ken/features/KenFacialNoseMouth.tsx` (1 ref)
- `src/components/Pet3DViewport.tsx` (1 ref)
- `src/sanctuary3d/useSanctuaryGame.ts` (2 refs, unmounted by `App.tsx`)
- `src/sanctuary3d/Sanctuary3D.tsx` (3 refs, unmounted by `App.tsx`)
- `src/sanctuary3d/SanctuaryIslandProps.tsx` (2 refs, unmounted by `App.tsx`)
- `src/sanctuary3d/sanctuaryTypes.ts` (3 refs, unmounted by `App.tsx`)

### Minor Dependency / Font Note
- `meadow.css` declares `font-family: 'Plus Jakarta Sans', ...`, which is **not loaded** in `index.html` (falls back to system sans-serif). `index.html` only loads `Fredoka` and `Nunito` from Google Fonts CDN.

---

## 9. Rebuild Readiness Classification

| Domain | KEEP | REUSE WITH MODIFICATIONS | REBUILD | MISSING |
| :--- | :--- | :--- | :--- | :--- |
| **Zumi** | Head, horns, star, collar, ruff, body, fur maps, `zumi-reference.jpg`, 2D sprites | `ZumiLegs.tsx` (add walk/run gait), `ZumiTail.tsx` (fix Rules of Hooks), `ZumiEyes.tsx` (lid sheen) | None required | Articulated 3D walk/run/curl-up animations; optional baked `.glb` export |
| **Ken** | **Locked V6 skull**, eyes, ears, bangs, cheek ruffs, star markings, halo, tail, wings, legs, `ken-reference.jpg`, 2D sprites | `KenBody.tsx` (optional baby-vs-prince softening) | None required | Optional baked `.glb` export; remove 2 unused legacy facial files |
| **Environment** | World layout concepts (`Earth`, `Void`, `Space`) | `MeadowFX.tsx`, `Room3DScene.tsx`, `SanctuaryGame.tsx` | `MeadowEnvironments.tsx` low-poly trees/rocks/wisps (upgrade to match pet sculpt quality) | `.glb` foliage/rocks/props/buildings, PBR ground/water/crystal textures, HDRI skyboxes, weather FX, connected world transitions |
| **Audio** | `meadowAudio.ts` (procedural stereo reverb soundscapes & SFX) | Merge `src/utils/sound.ts` into `meadowAudio.ts` | None required | Optional real recorded foley/footsteps/voice purrs (`.ogg`/`.wav`) if desired |
| **Animation** | Ken 4-beat feline gait, wing flap modes, blink/look systems | `ZumiCharacter.tsx` motion rig | Meadow idle/chase coupling | Articulated Zumi leg gait, sit/curl/cuddle poses, shared animation state machine |
| **UI** | Mood bars, 4-button dock concept, `lucide-react` icons | `meadow.css` (fix font loading + `<Html>` z-index) | Unify scattered view navigation (`Meadow`, `Room3D`, `2D`, `Sanctuary`, `Studio`) | Collectible codex UI, Inventory screen, Settings wiring for `reducedMotion` & `autonomyLevel` |
| **Gameplay Resources** | `catalog.ts`, `meadowData.ts`, `storage.ts` schema | Move Polaroids out of `localStorage` to IndexedDB; make Daily Quests actually rotate | Shop prop toggle on/off & obstacle collision | Real audio/icon assets for collectibles, fish/star badges, secrets, automated tests (Vitest + Playwright) |

---

## 10. Bottom Line Before Rebuilding

- **Physical assets on disk:** Only **22 image files** (`5.95 MiB` total — `18` 2D sprites + `4` JPG refs, with `2` exact duplicates). **Zero** `.glb`/`.fbx` models, **zero** PBR textures, **zero** audio files, **zero** local fonts, **zero** shaders, and **zero** animation binaries.
- **Real value already built:** The project's strength lives inside **procedural TypeScript/Three.js modules** — specifically **Ken's locked V6 skull + articulated body/wings/halo**, **Zumi's approved sculpted head + full body**, and **`meadowAudio.ts`**. Those should be **preserved directly** (and optionally baked to `.glb` later) rather than thrown away in a scratch rebuild.
- **Highest-priority pre-rebuild action:** Initialize a Git repository so the approved Zumi/Ken modules and `backups/ken-skull-v6-locked/` are permanently version-controlled.
