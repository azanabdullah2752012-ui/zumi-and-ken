# Ken — Preservation Manifest

> **Status:** STRICTLY READ-ONLY DOCUMENTATION. No character files or backups were modified, copied, moved, or refactored.
> **Purpose:** Defines the **exact minimum set of files** required to preserve and extract the approved 3D **Ken** character cleanly into a new React + TypeScript + Three.js game — completely independent of the old world, UI, and gameplay code.

---

## 1. CRITICAL — LOCKED V6 SKULL VERIFICATION

| File Path | Exact Size | Exact MD5 (prefix) | Status |
| :--- | ---: | :--- | :--- |
| `src/characters/ken/kenSkullGeometry.ts` | **12,623 B** | **`3d7d595b383f`** | **ACTIVE — APPROVED & LOCKED** |
| `backups/ken-skull-v6-locked/ken/kenSkullGeometry.ts` | **12,623 B** | **`3d7d595b383f`** | **VERIFIED EXACT MATCH** |
| `backups/ken-head-approved/ken/kenSkullGeometry.ts` | **12,623 B** | **`3d7d595b383f`** | **VERIFIED EXACT MATCH** |

- **Direct importers of `kenSkullGeometry.ts` in active `src/`:** **1 file only** — `src/characters/ken/KenHead.tsx`.
- **Does any other active file duplicate or modify the V6 skull?** **No.** (`backups/ken-fresh-v4/ken/kenGeometry.ts` and `painterly-edition/src/characters/ken/kenGeometry.ts` are an older, superseded V4 mesh: `15,764 B`, `md5=95f9a32728c0` — **do NOT use them**.)
- **Changes made after `backups/ken-head-approved/` (outside V6 skull):**
  - `KenMouth.tsx` (`628e03cbfea3`) — pushed `:3` smile curve slightly forward (`z: 0.026–0.036`) to stay cleanly in front of muzzle pads.
  - `KenMuzzle.tsx` (`b981322550ae`) — moved outer whiskers from `x: 0.08` to `x: 0.20` so they clear the mouth cleanly.

---

## 2. Essential Files (21 Code Files + 1 Canonical Reference)

Every file below is **directly or transitively imported** by `KenCharacter.tsx` and has **zero dependencies** on `src/meadow3d/`, `src/room3d/`, `src/sanctuary3d/`, `src/studio3d/`, `src/types/pet.ts`, or `src/utils/*`.

### Character Root & Skull (3 files)
| # | Relative Path | Size | Lines | MD5 (prefix) | Role |
| :-: | :--- | ---: | ---: | :--- | :--- |
| 1 | `src/characters/ken/KenCharacter.tsx` | 4,011 B | 120 | `13db25587f7c` | Full standing assembly + ground rune halo ring |
| 2 | `src/characters/ken/KenHead.tsx` | 6,715 B | 190 | `ef313322d9d0` | Cohesive V6 head assembly, blink, look, ear flick |
| 3 | `src/characters/ken/kenSkullGeometry.ts` | 12,623 B | 291 | **`3d7d595b383f`** | **LOCKED V6 lion-tiger cub skull geometry** |

### Head Features & Ken Utilities (11 files)
| # | Relative Path | Size | Lines | MD5 (prefix) | Role |
| :-: | :--- | ---: | ---: | :--- | :--- |
| 4 | `src/characters/ken/features/KenCheekRuffs.tsx` | 3,093 B | 101 | `a604d502fc0c` | Horizontal swept feline cheek ruffs |
| 5 | `src/characters/ken/features/KenEars.tsx` | 8,056 B | 263 | `5f8778e21904` | Extra-long swept-back lynx/fennec ears + silver plumes |
| 6 | `src/characters/ken/features/KenEyes.tsx` | 5,960 B | 192 | `e701a00166ba` | Electric-violet eyes + fitted obsidian eyelid shells |
| 7 | `src/characters/ken/features/KenForeheadFur.tsx` | 4,992 B | 114 | `2517b2952737` | Messy spiky obsidian forehead bangs |
| 8 | `src/characters/ken/features/KenHalo.tsx` | 2,997 B | 99 | `a97efff75ceb` | Dual tilted silver-white / violet halo + 4 orbiting stars |
| 9 | `src/characters/ken/features/KenMouth.tsx` | 2,987 B | 80 | `628e03cbfea3` | `:3` cat smile (forward-cleared) |
| 10 | `src/characters/ken/features/KenMuzzle.tsx` | 3,051 B | 98 | `b981322550ae` | Whisker pads + outer arched whiskers |
| 11 | `src/characters/ken/features/KenNose.tsx` | 2,367 B | 79 | `078f4132aaef` | Sculpted feline nose |
| 12 | `src/characters/ken/features/KenStarMarkings.tsx` | 4,537 B | 159 | `78e3b60b191e` | Facial silver-lavender 4-point star markings |
| 13 | `src/characters/ken/features/kenFurUtils.ts` | 5,719 B | 188 | `bb3b9462d665` | `createCurvedFurLockGeometry`, `createFourPointStarGeometry`, `createKenEyelidShellGeometry` |
| 14 | `src/characters/ken/features/kenIrisTexture.ts` | 4,031 B | 120 | `bd3524fe2156` | `createKenV1IrisTexture` procedural CanvasTexture |

### Body, Markings, Tail, Wings & Articulated Legs (5 files)
| # | Relative Path | Size | Lines | MD5 (prefix) | Role |
| :-: | :--- | ---: | ---: | :--- | :--- |
| 15 | `src/characters/ken/body/KenBody.tsx` | 6,069 B | 184 | `3aaaed9c4d42` | Standing torso (chest/waist/pelvis/neck) + 13-lock royal mane |
| 16 | `src/characters/ken/body/KenBodyMarkings.tsx` | 5,279 B | 171 | `c950d6891c14` | Shoulder, flank & haunch star markings |
| 17 | `src/characters/ken/body/KenLegs.tsx` | 9,025 B | 302 | `097cf2bf2ad7` | **Articulated 4-beat feline gait** (shoulder/elbow + hip/hock) |
| 18 | `src/characters/ken/body/KenTail.tsx` | 5,274 B | 179 | `10b37f82acb6` | High S-curved tail + electric-violet flame plume |
| 19 | `src/characters/ken/body/KenWings.tsx` | 5,027 B | 135 | `a76e94ac387f` | 7-feather layered angelic violet wings + mode-based flaps |

### Required Shared Modules (2 files)
| # | Relative Path | Size | Lines | MD5 (prefix) | Exports Used by Ken |
| :-: | :--- | ---: | ---: | :--- | :--- |
| 20 | `src/characters/shared/types/characterTypes.ts` | 3,535 B | 173 | `cef9f718d578` | `DEFAULT_KEN_VISIBILITY`, `KenHeadPartVisibility`, `StudioPreviewAnim` |
| 21 | `src/characters/shared/materials/furTextures.ts` | 8,287 B | 245 | `3b0efe40d6bb` | `createPlushFurMaps` |

*(Note: Ken does **NOT** need `sculptUtils.ts` or `bodySculptUtils.ts`.)*

### EXCLUDE From Extraction (2 Unused Superseded Files)
- `src/characters/ken/features/KenFacialEyes.tsx` (`5,212 B`, never imported)
- `src/characters/ken/features/KenFacialNoseMouth.tsx` (`4,181 B`, never imported)

### Canonical Reference Image (1 file)
- `public/studio-refs/ken-reference.jpg` (`360,260 B`, `1312×1199`, `md5=d7626cc959`)

### Optional Legacy 2D Archive (NOT required for 3D rebuild)
- `src/components/rig/KenRig.tsx` (`15,374 B`, 340 lines) + `useRigPose.ts` + `characterRigTypes.ts` + `src/types/pet.ts`
- `public/characters/ken-{curious,happy,idle,magic,sleep}.png`

---

## 3. External Build Requirements

Exact packages required (from `package.json`):
- `react`: `^18.3.1`
- `react-dom`: `^18.3.1`
- `three`: `^0.170.0`
- `@react-three/fiber`: `^8.17.10`
- `@types/react`: `^18.3.18`
- `@types/three`: `^0.170.0`
- `typescript`: `^5.7.2`

*(Zero `@react-three/drei`, zero `lucide-react`, zero external models/textures/audio needed!)*

---

## 4. Verified Backup Locations & Automated Check (DO NOT MODIFY)
- **Automated Verification Script:** `node scripts/verify-ken-skull.mjs` (verifies exact byte count `12,623`, SHA-256 `a04b1a03376404b2ff8b7f54453f1814d8fe2f85f2b1b95699107c948c5e3348`, and MD5 `3d7d595b383f82035e06107cf7697547` across all 3 locked paths — **PASS**).
- `backups/ken-skull-v6-locked/` — **Approved V6 skull lock** (`12,623 B`, SHA-256 `a04b1a03376404b2ff8b7f54453f1814d8fe2f85f2b1b95699107c948c5e3348`, MD5 `3d7d595b383f82035e06107cf7697547`)
- `backups/ken-head-approved/` — **Approved full head snapshot** (exact V6 skull match)
- Shared modules (`characterTypes.ts`, `furTextures.ts`) also preserved read-only inside `backups/zumi-approved-locked/src/characters/shared/`
- Rejected / superseded (historical only): `backups/ken-v1/`, `backups/ken-v2/`, `backups/ken-rejected-v3/`, `backups/ken-fresh-v4/`

### Verified Active Ken SHA-256 Checksums
| Path | SHA-256 | Classification |
| :--- | :--- | :--- |
| `public/studio-refs/ken-reference.jpg` | `9633cf37f0a04834b344a9a50ccdcca665389dc76d25823305d7176aff8bef44` | APPROVED (Ref) |
| `src/characters/ken/kenSkullGeometry.ts` | `a04b1a03376404b2ff8b7f54453f1814d8fe2f85f2b1b95699107c948c5e3348` | **LOCKED V6** |
| `src/characters/ken/KenCharacter.tsx` | `1bae1115094a1cdff2fb429ad5eab265d75b124fe0b312c76220a939ede9b34a` | APPROVED |
| `src/characters/ken/KenHead.tsx` | `0a9e1dd8e02125d90aedb773254d7d094a1a8da8f0bbb9124958ee95d7e9ae4e` | APPROVED |
| `src/characters/ken/body/KenBody.tsx` | `11ff93df151b0f7505b8adb75d84c06e9c32e6a73bbcd06b90d3008dd217ae85` | APPROVED |
| `src/characters/ken/body/KenBodyMarkings.tsx` | `0c05e27c005cc4e18f0b463990ce7f19402b6b05ba39e2cf403b35587c23763a` | APPROVED |
| `src/characters/ken/body/KenLegs.tsx` | `7d6f6b383a1c969a1c9751135772ded2d706bc137f4f99fd691e974f0e3d15ad` | APPROVED |
| `src/characters/ken/body/KenTail.tsx` | `9c2509520d3a77f3b27d944c14f2b64ba342af2f9199bdafe9db0abc8530ee1c` | APPROVED |
| `src/characters/ken/body/KenWings.tsx` | `eff271d5bc9312836a0e69a74bd786079013c3487f05e626e8b6fd3b39a8120c` | APPROVED |
| `src/characters/ken/features/KenCheekRuffs.tsx` | `26e38e3d26792f7a08ba1f165c6e92e69c7f9e7f5b804fe4184882c21dc9f3ec` | APPROVED |
| `src/characters/ken/features/KenEars.tsx` | `915eb7f351e3c9b8352240afaada500e600f4721a0a8dac3e1c6ee81b626db2a` | APPROVED |
| `src/characters/ken/features/KenEyes.tsx` | `9699d3c7415f062f35da848b5c396e06a602a0fb2c8b606b2e1cd68244ebfd43` | APPROVED |
| `src/characters/ken/features/KenForeheadFur.tsx` | `4a90d0f349b2ecc259913f3f311787b13ca97b735a067daf38e144fcc0d81985` | APPROVED |
| `src/characters/ken/features/KenHalo.tsx` | `4c69eb26bf08f91daecda458c479d70ef4792254735ceba3b7a08ed32d4fa8db` | APPROVED |
| `src/characters/ken/features/KenMouth.tsx` | `f7c28e465299ea2753a64c0119fc831dc6728615418089b174fabd1933f9170a` | APPROVED |
| `src/characters/ken/features/KenMuzzle.tsx` | `a7f01019c6744e651154ff0f88ebc5324bb7b7f2ffee1c2c08e067fe96dbca9c` | APPROVED |
| `src/characters/ken/features/KenNose.tsx` | `5343fcbe8121ef1ac6b5859437f4144c0a179652b4d6c0bebdb9ed9c3ef4eda9` | APPROVED |
| `src/characters/ken/features/KenStarMarkings.tsx` | `1b34ff17c28d64c74fea0569a3c8f7d5f15cd02f66b5b57266875bae454e35a2` | APPROVED |
| `src/characters/ken/features/kenFurUtils.ts` | `6de33082c66aa661ade514590f5fb7c7c83b76c3e30023d1ea678690834ea709` | APPROVED |
| `src/characters/ken/features/kenIrisTexture.ts` | `93fc66b6fef041c0ecbfc6d4d45bc180cdb43f50ec4866030266948ab77e6b87` | APPROVED |
| `src/characters/ken/features/KenFacialEyes.tsx` | `ab5fcff0873299e4a0d06af217a66a216e75ebdf264d13c0c09766e5881d0cce` | EXPERIMENTAL (unused) |
| `src/characters/ken/features/KenFacialNoseMouth.tsx` | `8e837caae1564873e435f6e8bb1e1c7a7d61aecbdf6fd10f1ae24b70d3e9fdc7` | EXPERIMENTAL (unused) |

### Recovery Instructions
```bash
# Run automated Ken V6 skull check anytime:
node scripts/verify-ken-skull.mjs

# Restore locked V6 skull if ever accidentally altered:
cp backups/ken-skull-v6-locked/ken/kenSkullGeometry.ts src/characters/ken/kenSkullGeometry.ts
```

---

## 5. Rebuild Notes (Non-Destructive)
- **Proportion note:** `KenHead` uses the locked V6 **baby lion-tiger cub skull**, whereas `KenBody.tsx` is sculpted as a slightly older *"heroic standing muscular lion-tiger torso"*. If the rebuild wants stronger baby-cub cohesion, adjust only `KenBody.tsx` scale/waist — **never modify `kenSkullGeometry.ts`**.
- **Strength to preserve:** `KenLegs.tsx` (`KenLegAnimMode`: `idle | walk | run | play | eat | sleep | look`) and `KenWings.tsx` mode-matched flaps are already decoupled, smooth, and immediately reusable in the new autonomous world.
