# Zumi & Ken — Character Preservation & Code-Dependency Audit

> **Status:** STRICTLY READ-ONLY AUDIT. No source files, character implementations, or backups were modified, deleted, moved, renamed, or refactored.
> **Companion Manifests:** [ZUMI_PRESERVATION_MANIFEST.md](./ZUMI_PRESERVATION_MANIFEST.md) · [KEN_PRESERVATION_MANIFEST.md](./KEN_PRESERVATION_MANIFEST.md)

---

## 1. Executive File Counts (Verified)

| Category | Exact Verified Count | Notes |
| :--- | ---: | :--- |
| **Active Zumi 3D files** (`src/characters/zumi/`) | **14** | 1 root, 1 head, 7 head features, 5 body/accessory modules |
| **Active Ken 3D files** (`src/characters/ken/`) | **19** | 1 root, 1 head, 1 locked V6 skull, 11 active features/utils, 5 body/accessory modules |
| **Unused/experimental Ken files** (`src/characters/ken/features/`) | **2** | `KenFacialEyes.tsx`, `KenFacialNoseMouth.tsx` (0 importers in `src/`) |
| **Shared character files** (`src/characters/shared/`) | **4** | `characterTypes.ts`, `furTextures.ts` (both), `sculptUtils.ts` & `bodySculptUtils.ts` (Zumi only) |
| **Legacy 2D rig files** (`src/components/rig/`) | **4** | `ZumiRig.tsx`, `KenRig.tsx`, `useRigPose.ts`, `characterRigTypes.ts` |
| **Unused 3D wrapper** (`src/components/Pet3DViewport.tsx`) | **1** | Never imported by `App.tsx` or any view |
| **Files essential to preserve Zumi 3D** | **18** | 14 Zumi + 4 shared (+1 canonical JPG ref) |
| **Files essential to preserve Ken 3D** | **21** | 19 active Ken + 2 shared (+1 canonical JPG ref) |
| **Combined minimum unique files for BOTH 3D characters** | **37** | `14 + 19 + 4` (no duplication of shared files) |
| **Missing / broken internal imports in `src/characters/`** | **0** | Verified via static import resolution + `npx tsc --noEmit` |

---

## 2. Complete Character Dependency Graph

```mermaid
flowchart TD
  %% External Callers (Old Game / Tools)
  Meadow["src/meadow3d/MeadowSimulation.tsx"] --> ZC
  Meadow --> KC
  Meadow --> KL
  Room3D["src/room3d/Room3DScene.tsx"] --> ZC
  Room3D --> KC
  Room3D --> KL
  Sanc["src/sanctuary3d/SanctuaryGame.tsx"] --> ZC
  Sanc --> KC
  Sanc --> KL
  Studio["src/studio3d/CharacterViewer3D.tsx"] --> ZC
  Studio --> KC
  VP["src/components/Pet3DViewport.tsx (unused)"] --> ZC
  VP --> KC

  %% Zumi Subtree
  ZC["ZumiCharacter.tsx"] --> ZH["ZumiHead.tsx"]
  ZC --> ZB["ZumiBody.tsx"]
  ZC --> ZCR["ZumiChestRuff.tsx"]
  ZC --> ZCo["ZumiCollar.tsx"]
  ZC --> ZL["ZumiLegs.tsx"]
  ZC --> ZT["ZumiTail.tsx (Hooks bug L79/84)"]
  ZH --> ZHeadFeats["ZumiCheekTufts, ZumiCrownFur, ZumiEars, ZumiEyes, ZumiForeheadStar, ZumiHorns, ZumiMuzzle"]

  %% Ken Subtree
  KC["KenCharacter.tsx"] --> KH["KenHead.tsx"]
  KC --> KB["KenBody.tsx"]
  KC --> KBM["KenBodyMarkings.tsx"]
  KC --> KL["KenLegs.tsx (4-beat gait)"]
  KC --> KT["KenTail.tsx"]
  KC --> KW["KenWings.tsx (7-feather flaps)"]
  KH --> KSkull["kenSkullGeometry.ts (LOCKED V6: 3d7d595b383f)"]
  KH --> KHeadFeats["KenCheekRuffs, KenEars, KenEyes, KenForeheadFur, KenHalo, KenMouth, KenMuzzle, KenNose, KenStarMarkings"]

  %% Shared Layer
  ZC --> FT["shared/materials/furTextures.ts"]
  KC --> FT
  ZH --> FT
  KH --> FT
  ZC --> CT["shared/types/characterTypes.ts"]
  KC --> CT
  ZH --> CT
  KH --> CT

  %% Character-Specific Geometry Utilities
  ZH --> SU["shared/geometry/sculptUtils.ts (Zumi only)"]
  ZCR --> SU
  ZT --> SU
  ZHeadFeats --> SU
  ZB --> BSU["shared/geometry/bodySculptUtils.ts (Zumi only)"]
  ZCo --> BSU
  ZL --> BSU
  ZT --> BSU
  KHeadFeats --> KFU["ken/features/kenFurUtils.ts"]
  KB --> KFU
  KBM --> KFU
  KT --> KFU
  KW --> KFU
  KHeadFeats --> KIT["ken/features/kenIrisTexture.ts"]
```

### Key Architectural Discovery
- **Zero reverse dependencies:** Nothing inside `src/characters/` imports from `src/meadow3d/`, `src/room3d/`, `src/sanctuary3d/`, `src/studio3d/`, `src/components/`, `src/data/`, `src/types/pet.ts`, or `src/utils/`.
- **External package dependencies for BOTH 3D characters:** Strictly `react`, `@react-three/fiber`, and `three`. No `@react-three/drei`, no `lucide-react`, no external asset loaders.

---

## 3. Character Asset Classification

### APPROVED (Current Production 3D Design)
- **Zumi (14):** `ZumiCharacter.tsx`, `ZumiHead.tsx`, `ZumiCheekTufts.tsx`, `ZumiCrownFur.tsx`, `ZumiEars.tsx`, `ZumiEyes.tsx`, `ZumiForeheadStar.tsx`, `ZumiHorns.tsx`, `ZumiMuzzle.tsx`, `ZumiBody.tsx`, `ZumiChestRuff.tsx`, `ZumiCollar.tsx`, `ZumiLegs.tsx`, `ZumiTail.tsx` *(preserve design; fix Rules of Hooks bug when extracting)*.
- **Ken (19):** `KenCharacter.tsx`, `KenHead.tsx`, **`kenSkullGeometry.ts` (LOCKED V6 — `12,623 B`, `md5=3d7d595b383f`)**, `KenCheekRuffs.tsx`, `KenEars.tsx`, `KenEyes.tsx`, `KenForeheadFur.tsx`, `KenHalo.tsx`, `KenMouth.tsx`, `KenMuzzle.tsx`, `KenNose.tsx`, `KenStarMarkings.tsx`, `kenFurUtils.ts`, `kenIrisTexture.ts`, `KenBody.tsx`, `KenBodyMarkings.tsx`, `KenLegs.tsx`, `KenTail.tsx`, `KenWings.tsx`.
- **Reference Images (2):** `public/studio-refs/zumi-reference.jpg`, `public/studio-refs/ken-reference.jpg`.

### SHARED (4)
- Used by **both** Zumi & Ken: `src/characters/shared/types/characterTypes.ts`, `src/characters/shared/materials/furTextures.ts`.
- Stored in `shared/` but **actually Zumi-only**: `src/characters/shared/geometry/sculptUtils.ts`, `src/characters/shared/geometry/bodySculptUtils.ts`.

### EXPERIMENTAL / UNUSED (3)
- `src/characters/ken/features/KenFacialEyes.tsx` (superseded earlier V6 eye experiment, 0 importers)
- `src/characters/ken/features/KenFacialNoseMouth.tsx` (superseded earlier V6 nose/mouth experiment, 0 importers)
- `src/components/Pet3DViewport.tsx` (unused 3D viewport wrapper, 0 importers)

### REJECTED (Historical Backups — Do Not Reuse)
- `backups/ken-v1/`
- `backups/ken-v2/`
- `backups/ken-rejected-v3/`
- `backups/ken-fresh-v4/` (and its copy in `painterly-edition/src/characters/ken/kenGeometry.ts`, `15,764 B`, `md5=95f9a32728c0`)

### BACKUP (Preserved Snapshots — Do Not Modify)
- **`backups/zumi-approved-locked/`** — **Immutable read-only Zumi baseline** (`chmod -R a-w`, `manifest.sha256`, **19/19 files verified OK**: 14 Zumi + 4 shared + `zumi-reference.jpg`)
- **`backups/ken-skull-v6-locked/`** — **LOCKED V6 skull** (`12,623 B`, SHA-256 `a04b1a03376404b2ff8b7f54453f1814d8fe2f85f2b1b95699107c948c5e3348`, MD5 `3d7d595b383f82035e06107cf7697547`)
- **`backups/ken-head-approved/`** — **Approved head snapshot** (exact V6 skull match)
- **Automated check:** `node scripts/verify-ken-skull.mjs` (PASS — all 3 Ken V6 skull copies verified)
- `backups/pre-3d-studio/`, `backups/pre-milestone-2/`, `backups/pre-milestone-3/`, `backups/pre-3d-game-integration/`
- `painterly-edition/src/characters/` (separate duplicate sub-project: Zumi files are exact MD5 matches to `src/`, Ken is outdated V4)

### LEGACY 2D RIG (Preserved — Separate from 3D)
- `src/components/rig/ZumiRig.tsx`, `KenRig.tsx`, `useRigPose.ts`, `characterRigTypes.ts` (used only by `?legacy2d=1`).

---

## 4. Character Animation Audit

Every animation in the project is **100% procedural** (`useFrame` / React hooks) — there are **0** keyframe clip files (`.glb` animations, `.bvh`, `.anim`).

| Animation | Zumi 3D | Ken 3D | File Location | Works? | Reusable in New Game? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Idle / Breathing** | Torso scale + ruff sway + head bob | Subtle leg weight shift + head bob + rune spin | `ZumiCharacter.tsx`, `KenCharacter.tsx`, `KenLegs.tsx` | Yes | **Yes** |
| **Walking** | Root hop/bob only (*no leg cycle*) | **Articulated 4-beat feline gait** (shoulder/elbow + hip/hock) | `KenLegs.tsx` (`MeadowSimulation.tsx` for root bob) | Ken: **Yes** / Zumi: **Partial** | Ken: **Yes** / Zumi: Needs gait |
| **Running** | Faster root hop/bob only | **Articulated 4-beat run** (`speed 9.8, amp 0.52`) | `KenLegs.tsx` | Ken: **Yes** / Zumi: **Partial** | Ken: **Yes** / Zumi: Needs gait |
| **Turning / Banking** | Root yaw + roll bank | Root yaw + roll bank | `MeadowSimulation.tsx` (external) | Yes | Port to new controller |
| **Looking Around** | Head yaw/pitch + eye lookX/Y | Head yaw/pitch + eye lookX/Y | `ZumiHead.tsx`, `KenHead.tsx` | Yes | **Yes** |
| **Blinking** | Periodic + manual `blinkSignal` + `eyelidOpen` | Periodic + manual `blinkSignal` + `forceEyesClosed` | `ZumiHead.tsx`, `KenHead.tsx` | Yes | **Yes** |
| **Ear Movement** | Static sculpted ears | Periodic ear flick | `KenHead.tsx` / `KenEars.tsx` | Ken: Yes / Zumi: Missing | **Yes** |
| **Tail Movement** | Multi-axis curved plume sway | Soaring S-curve tail + flame plume sway | `ZumiCharacter.tsx`, `KenTail.tsx` | Yes | **Yes** |
| **Chest Ruff / Mane** | Phase-shifted ruff sway | Static royal mane locks | `ZumiCharacter.tsx`, `KenBody.tsx` | Zumi: Yes / Ken: Static | **Yes** |
| **Wing Movement** | N/A | Mode-matched 7-feather flaps (`idle`/`walk`/`run`/`play`/`eat`/`sleep`) | `KenWings.tsx` | Yes | **Yes** |
| **Sleeping** | Closed lids + low root Y | Closed lids (`forceEyesClosed`) + tucked legs | `KenLegs.tsx`, `KenHead.tsx`, `MeadowSimulation.tsx` | Yes | **Yes** |
| **Playing / Eating** | Root hop/squash only | Dedicated `play` pounce & `eat` bob poses | `KenLegs.tsx` | Ken: Yes / Zumi: Partial | **Yes** |
| **Facial Expressions** | Blink + look + grumpy sprite in 2D only | Blink + look + `:3` smile | `ZumiHead.tsx`, `KenHead.tsx`, `KenMouth.tsx` | Limited (no morph targets) | Extend later |
| **Emotional Reactions** | External wiggle + hearts/speech in Meadow | External wiggle + hearts/speech in Meadow | `MeadowSimulation.tsx` | Yes | Port into new AI controller |

---

## 5. Rebuild Compatibility Assessment

- **Portability Score: VERY HIGH (9/10).**
  - Both `ZumiCharacter` and `KenCharacter` are **already cleanly decoupled** from the old world (`MeadowWorld`), old UI, `localStorage`, and `src/types/pet.ts`.
  - They can be copied straight into a brand-new React + TypeScript + R3F project with just `react`, `three`, and `@react-three/fiber`.
- **Minor coupling / cleanup needed during extraction:**
  1. Unify prop interface (`animMode`: `idle | walk | run | play | eat | sleep | look`, `forceEyesClosed`, `blinkSignal`, `visibility`) so Zumi and Ken share one clean autonomous-agent contract.
  2. Fix the `ZumiTail.tsx` Rules of Hooks bug (`useMemo` after early return at line 79/84).
  3. Add articulated walk/run leg pivots to `ZumiLegs.tsx` so Zumi stops bouncing like a rigid plushie beside Ken's smooth 4-beat gait.
  4. Replace `MeadowWorld`'s external `useFrame` position/bobbing hacks with a dedicated autonomous-behavior + IK/locomotion controller driven by each character's needs, mood, and hybrid camera.
  5. Leave out `KenFacialEyes.tsx`, `KenFacialNoseMouth.tsx`, and all rejected backups (`ken-v1`, `ken-v2`, `ken-rejected-v3`, `ken-fresh-v4`).
