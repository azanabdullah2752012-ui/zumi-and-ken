# Zumi — Preservation Manifest

> **Status:** STRICTLY READ-ONLY DOCUMENTATION. No character files were modified, copied, moved, or refactored.
> **Purpose:** Defines the **exact minimum set of files** required to preserve and extract the approved 3D **Zumi** character cleanly into a new React + TypeScript + Three.js game — completely independent of the old world, UI, and gameplay code.

---

## 1. Essential Files (18 Code Files + 1 Canonical Reference)

Every file below is **directly or transitively imported** by `ZumiCharacter.tsx` and has **zero dependencies** on `src/meadow3d/`, `src/room3d/`, `src/sanctuary3d/`, `src/studio3d/`, `src/types/pet.ts`, or `src/utils/*`.

### Character Root & Head (9 files)
| # | Relative Path | Size | Lines | MD5 (prefix) | Role |
| :-: | :--- | ---: | ---: | :--- | :--- |
| 1 | `src/characters/zumi/ZumiCharacter.tsx` | 5,769 B | 152 | `7ef9b99670dd` | Root 3D assembly, breathing/ruff/tail sway pivots |
| 2 | `src/characters/zumi/ZumiHead.tsx` | 7,305 B | 216 | `65129f6153e5` | Approved Milestone 1 head assembly, blink & look-around |
| 3 | `src/characters/zumi/head/ZumiCheekTufts.tsx` | 4,477 B | 188 | `78770210cc89` | Jagged cheek tufts |
| 4 | `src/characters/zumi/head/ZumiCrownFur.tsx` | 4,673 B | 214 | `d4aee9af6b04` | Layered lavender crown fur |
| 5 | `src/characters/zumi/head/ZumiEars.tsx` | 3,924 B | 159 | `d40913e08421` | Sculpted ears |
| 6 | `src/characters/zumi/head/ZumiEyes.tsx` | 6,283 B | 185 | `1d4bf37a6811` | Eyeballs, iris, pupil, highlights, eyelids |
| 7 | `src/characters/zumi/head/ZumiForeheadStar.tsx` | 1,029 B | 43 | `b3d7f04603bd` | Centered 4-point white forehead star |
| 8 | `src/characters/zumi/head/ZumiHorns.tsx` | 2,251 B | 81 | `56cc0df54567` | Curved dusky-violet crystalline horns |
| 9 | `src/characters/zumi/head/ZumiMuzzle.tsx` | 2,556 B | 83 | `93497015eed3` | Rounded facial muzzle |

### Body & Accessories (5 files)
| # | Relative Path | Size | Lines | MD5 (prefix) | Role |
| :-: | :--- | ---: | ---: | :--- | :--- |
| 10 | `src/characters/zumi/body/ZumiBody.tsx` | 1,228 B | 51 | `2d44de6c5260` | Compact seated pear torso |
| 11 | `src/characters/zumi/body/ZumiChestRuff.tsx` | 5,578 B | 119 | `4c0462e5490c` | Multi-layered lavender chest ruff |
| 12 | `src/characters/zumi/body/ZumiCollar.tsx` | 2,098 B | 65 | `b3c6a5e63c58` | Gold collar band, jump ring & 5-point star pendant |
| 13 | `src/characters/zumi/body/ZumiLegs.tsx` | 6,397 B | 216 | `82aa846301a9` | 4 short legs, dark front / lilac back paws + toe-beans |
| 14 | `src/characters/zumi/body/ZumiTail.tsx` | 6,592 B | 180 | `073b06fa9f81` | Curved plume tail, lilac crescent plumes & 5-point stars |

### Required Supporting Utilities & Shared Modules (4 files)
| # | Relative Path | Size | Lines | MD5 (prefix) | Exports Used by Zumi |
| :-: | :--- | ---: | ---: | :--- | :--- |
| 15 | `src/characters/shared/types/characterTypes.ts` | 3,535 B | 173 | `cef9f718d578` | `StudioPreviewAnim`, `ZumiPartVisibility`, `ZumiHeadPartVisibility`, `ZumiHeadAdjustments`, defaults |
| 16 | `src/characters/shared/materials/furTextures.ts` | 8,287 B | 245 | `3b0efe40d6bb` | `createPlushFurMaps`, `createZumiEyeTexture`, `createCrystalBumpMap` |
| 17 | `src/characters/shared/geometry/sculptUtils.ts` | 18,348 B | 503 | `fe241be9d5c7` | `createZumiCraniumGeometry`, `createFurTuftGeometry`, `createZumiHornGeometry`, `createFourPointStarGeometry`, `createSculptedEarGeometry`, `createEarBackVolumeGeometry`, `createEyelidShellGeometry`, `createUpperLashGeometry` |
| 18 | `src/characters/shared/geometry/bodySculptUtils.ts` | 11,182 B | 318 | `14dcc1d92e18` | `createZumiTorsoGeometry`, `createZumiLegGeometry`, `createZumiPawGeometry`, `createFivePointStarGeometry`, `createZumiTailCoreGeometry` |

> **Important Note:** Although `sculptUtils.ts` and `bodySculptUtils.ts` live under `src/characters/shared/geometry/`, **only Zumi imports them** (Ken does not).

### Canonical Reference Image (1 file)
- `public/studio-refs/zumi-reference.jpg` (`262,061` B, `1312×1199`, `md5=659f74a5d3`)

### Optional Legacy 2D Archive (NOT required for 3D rebuild)
- `src/components/rig/ZumiRig.tsx` (`18,252` B, 458 lines) + `useRigPose.ts` + `characterRigTypes.ts` + `src/types/pet.ts`
- `public/characters/zumi-{curious,grumpy,happy,idle,sleep}.png` (5 sprites for legacy 2D / UI portraits)

---

## 2. External Build Requirements

Exact packages required (from `package.json`):
- `react`: `^18.3.1`
- `react-dom`: `^18.3.1`
- `three`: `^0.170.0`
- `@react-three/fiber`: `^8.17.10`
- `@types/react`: `^18.3.18`
- `@types/three`: `^0.170.0`
- `typescript`: `^5.7.2`

*(No `@react-three/drei`, no `lucide-react`, no external textures, no GLB files, no audio files needed!)*

---

## 3. Existing Animation & Known Preservation Warnings

- **Built-in procedural animations (kept inside `ZumiCharacter.tsx` + `ZumiHead.tsx`):**
  - Torso breathing scale (`sin(t * 1.9)`)
  - Phase-shifted chest ruff sway
  - Multi-axis curved tail sway (faster in `lookAround`)
  - Synchronized head breathing bob
  - Head idle sway / look-around / manual + periodic blink
- **Known code bug to fix *after* extraction (DO NOT edit here):**
  - `src/characters/zumi/body/ZumiTail.tsx` calls `useMemo` at line 84 **after** `if (!visible) return null;` at line 79 (React Rules of Hooks violation if `tail` visibility is toggled off/on).
- **Known polish item:**
  - `ZumiEyes.tsx` closed eyelids catch a slight specular sheen when shut.
  - `ZumiLegs.tsx` currently has **no articulated walk/run leg cycle** (only seated poses; Meadow bounces the root group).
- **Verified Immutable Backup Location:** `backups/zumi-approved-locked/` (`chmod -R a-w`, read-only)
  - Contains all **14 active Zumi files** + **4 supporting shared files** + `public/studio-refs/zumi-reference.jpg` (**19 files total**)
  - Checksum manifest: `backups/zumi-approved-locked/manifest.sha256` (19/19 verified `OK` against originals; exact set match)
  - Other snapshots: `backups/pre-milestone-2/` & `backups/pre-milestone-3/` (Studio snapshots)
  - `painterly-edition/src/characters/zumi/` contains **exact duplicates** of all 14 active `src/characters/zumi/` files.

### Verified Full SHA-256 Checksums (`backups/zumi-approved-locked/manifest.sha256`)
| Original Path | Backup Path | SHA-256 |
| :--- | :--- | :--- |
| `public/studio-refs/zumi-reference.jpg` | `backups/zumi-approved-locked/public/studio-refs/zumi-reference.jpg` | `29e20f8effcf32b5dd08714021b375f42f7cf77cd3c68d18c47e7671ffc7e1dc` |
| `src/characters/shared/geometry/bodySculptUtils.ts` | `backups/zumi-approved-locked/src/characters/shared/geometry/bodySculptUtils.ts` | `35e46425f0820857077f58ec5d1dc090fe082cf0260197f059f8c23280211bbf` |
| `src/characters/shared/geometry/sculptUtils.ts` | `backups/zumi-approved-locked/src/characters/shared/geometry/sculptUtils.ts` | `5e5afd122c52a34be87ed93fad3c2099277ffcda799744769f4f32ccea43830b` |
| `src/characters/shared/materials/furTextures.ts` | `backups/zumi-approved-locked/src/characters/shared/materials/furTextures.ts` | `e3474a6c98bd0568300b3258bc6c339f5978c17275abb6192bf489101eb1349b` |
| `src/characters/shared/types/characterTypes.ts` | `backups/zumi-approved-locked/src/characters/shared/types/characterTypes.ts` | `2cc93e9e6b2f6373260c8955811c029ca7ad82ad117657a4e0de251fd1e1cbe4` |
| `src/characters/zumi/ZumiCharacter.tsx` | `backups/zumi-approved-locked/src/characters/zumi/ZumiCharacter.tsx` | `b849eed631b72277d7791830452cede339ec64f819472a6c5f3ad618a7ac4c6a` |
| `src/characters/zumi/ZumiHead.tsx` | `backups/zumi-approved-locked/src/characters/zumi/ZumiHead.tsx` | `26e3d36b94e6d70a07f8c883e28bb7d0bb19b182fa4bb58a96e65cfa550c705c` |
| `src/characters/zumi/body/ZumiBody.tsx` | `backups/zumi-approved-locked/src/characters/zumi/body/ZumiBody.tsx` | `97deecfbbec6cdb03ec6dad06398f9a63ef5b72ed94bc77eb4b7db960bbf1284` |
| `src/characters/zumi/body/ZumiChestRuff.tsx` | `backups/zumi-approved-locked/src/characters/zumi/body/ZumiChestRuff.tsx` | `5e111ab74949284fc8c9312939ce6c7820ff8d93382314396ce55905364283bd` |
| `src/characters/zumi/body/ZumiCollar.tsx` | `backups/zumi-approved-locked/src/characters/zumi/body/ZumiCollar.tsx` | `c52ef7d062a3a606fc35abd28632d19056b7fed9c4981321b316570154d6fe76` |
| `src/characters/zumi/body/ZumiLegs.tsx` | `backups/zumi-approved-locked/src/characters/zumi/body/ZumiLegs.tsx` | `4ef6d3e87c5a600401a2d868bafd98fc28d275d9414c55b8e50a2117cdaf890a` |
| `src/characters/zumi/body/ZumiTail.tsx` | `backups/zumi-approved-locked/src/characters/zumi/body/ZumiTail.tsx` | `fa97bb6459919af5cc397869ef2d82759b3a12ace74abed999b7e6bb49d08d01` |
| `src/characters/zumi/head/ZumiCheekTufts.tsx` | `backups/zumi-approved-locked/src/characters/zumi/head/ZumiCheekTufts.tsx` | `ea7f9c6c217a5d5f01662e79d16257b7c205a00b5ca1a397cafe956a86bfb7e3` |
| `src/characters/zumi/head/ZumiCrownFur.tsx` | `backups/zumi-approved-locked/src/characters/zumi/head/ZumiCrownFur.tsx` | `9a0055086748dcdff6c701a613b7dfbe6298919067afe61e5ea10bc521f01b71` |
| `src/characters/zumi/head/ZumiEars.tsx` | `backups/zumi-approved-locked/src/characters/zumi/head/ZumiEars.tsx` | `963c7d2e29aafe2a9cc18f7aff996082c13e980ea5dea6707fe9cbdd9f29b3b2` |
| `src/characters/zumi/head/ZumiEyes.tsx` | `backups/zumi-approved-locked/src/characters/zumi/head/ZumiEyes.tsx` | `d45291ad6c0b202a7d3c8b6aa6911261090146d8faf712b088d2297cb4bf08ed` |
| `src/characters/zumi/head/ZumiForeheadStar.tsx` | `backups/zumi-approved-locked/src/characters/zumi/head/ZumiForeheadStar.tsx` | `6c02723ceb7ad3aea5672187438dbdc153084e7eabbcbfe7fad72b8aa46e6931` |
| `src/characters/zumi/head/ZumiHorns.tsx` | `backups/zumi-approved-locked/src/characters/zumi/head/ZumiHorns.tsx` | `0ab840809d077b622aec4e12347f867b9c82ebba44faeabec96aa5d1693b6cab` |
| `src/characters/zumi/head/ZumiMuzzle.tsx` | `backups/zumi-approved-locked/src/characters/zumi/head/ZumiMuzzle.tsx` | `c50c01ae796db6bab741840fa8da39effce0eac243ad995f072710558aadd129` |

### Recovery Instructions
```bash
# Verify originals against locked backup (from project root):
shasum -a 256 -c backups/zumi-approved-locked/manifest.sha256

# Restore a single file if ever accidentally modified (read-only backup stays intact):
cp backups/zumi-approved-locked/src/characters/zumi/ZumiHead.tsx src/characters/zumi/ZumiHead.tsx
```
