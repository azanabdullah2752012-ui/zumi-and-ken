# Zumi & Ken — Technical Architecture Blueprint (Phase 0)

> **Status:** PLANNING & ARCHITECTURE ONLY — No source code, character implementations, backups, or assets were modified, generated, moved, deleted, or refactored.
> **Companion Documents:**
> - [ZUMI_PRESERVATION_MANIFEST.md](./ZUMI_PRESERVATION_MANIFEST.md)
> - [KEN_PRESERVATION_MANIFEST.md](./KEN_PRESERVATION_MANIFEST.md)
> - [CHARACTER_DEPENDENCY_AUDIT.md](./CHARACTER_DEPENDENCY_AUDIT.md)
> **Approval Gate:** Implementation MUST NOT begin until this blueprint is reviewed and approved.

---

## 1. Executive Summary

We are rebuilding **Zumi & Ken** from the ground up as a **stylised 3D virtual-pet living-world game**. Unlike the legacy prototypes (`meadow3d`, `room3d`, `sanctuary3d`), this rebuild is not a showcase, a menu-driven pet care dashboard, or a disconnected collection of minigames. It is a **persistent, inhabited sanctuary** where two distinct, autonomous characters—**Zumi** and **Ken**—live their own lives, respond to the environment, develop routines and shared memories, and maintain an evolving friendship even when the player does nothing.

The player enters the world as a **companion**: free to walk, explore, observe quietly from afar, approach, play, interact with objects, and leave gentle traces in the world without being forced into constant micromanagement.

### Core Architectural Principles
1. **Simulation First, React Second:** All world time, autonomous AI, needs, memory, relationship dynamics, navigation, collision, and persistence live in **pure TypeScript modules** outside React. React Three Fiber (R3F) is strictly a thin rendering and input shell subscribing to minimal snapshots and reading mutable simulation refs inside `useFrame`.
2. **Absolute Character Preservation:** The 37 verified production character files (`14` Zumi + `19` active Ken + `4` shared) are preserved as the immutable visual source of truth. **Ken's V6 skull geometry** (`kenSkullGeometry.ts`, `12,623 B`, MD5 `3d7d595b383f82035e06107cf7697547`) is cryptographically locked and verified against `backups/ken-skull-v6-locked/`.
3. **One Connected Living World:** Six distinct, seamlessly connected zones—**Cozy Home, Open Meadow, Pond, Garden, Woodland, and Scenic Lookout**—built on a single deterministic terrain heightfield with clear sightlines, landmarks, and future expansion hooks.
4. **Emergent, Non-Robotic Autonomy:** A **Utility AI + Hierarchical Task Execution** brain blended with personality weights, emotional inertia, cooldowns, boredom decay, interruption rules, and dyadic social triggers ensures Zumi and Ken never cycle through mechanical loops.
5. **Laptop-Ready Craft:** Target a smooth **60 fps** (or stable 45–60 fps on mid-range integrated GPUs) with instanced foliage, single directional shadow cascade, fixed-timestep simulation, and adaptive quality tiers.

---

## 2. Technical Stack Assessment

Current stack from `package.json`:

| Dependency | Current Version | Role in Rebuild | Verdict |
| :--- | :--- | :--- | :--- |
| `react` / `react-dom` | `^18.3.1` | UI chrome, R3F host | **Keep** |
| `typescript` | `^5.7.2` | Strict static typing across sim & rendering | **Keep** |
| `vite` | `^6.0.5` | Fast dev server & ES module bundling | **Keep** |
| `three` | `^0.170.0` | Core 3D renderer, math, procedural geometry, shaders | **Keep** |
| `@react-three/fiber` | `^8.17.10` | Declarative Three.js scene graph & `useFrame` loop | **Keep** |
| `@react-three/drei` | `^9.120.4` | Selective helpers (`Environment`, `Sky`, `Instances`, etc.) | **Keep (Selective)** |
| `lucide-react` | `^0.468.0` | Minimal HUD / interaction glyph icons | **Keep (Minimal)** |

### Evaluation: Is This Stack Still Suitable?
**Yes.** The approved Zumi & Ken characters are 100% procedural React Three Fiber components (`ZumiCharacter.tsx`, `KenCharacter.tsx`) with zero external `.glb`/`.fbx` dependencies. Moving to Godot, Unity, or raw non-React WebGL would force a full rewrite or fragile bake of 37 approved procedural files, risking visual drift on Ken's locked V6 skull and Zumi's sculpted plush silhouettes.

### Key Architectural Additions (Lightweight, No Bloat)
- **State Bridge:** A lightweight pub/sub store (`zustand` or a ~60-line zero-dependency typed emitter) for UI-relevant state (HUD prompts, camera mode, clock display, debug overlay). **Zero per-frame `setState` calls** for transforms, AI scores, or animations.
- **Audio:** Native **Web Audio API** procedural soundscape engine (building on lessons from `meadowAudio.ts`) with spatial attenuation, ambience layers, and soft foley—no heavy external audio middleware needed.
- **Testing:** `vitest` for fast headless unit/soak tests of the pure TypeScript simulation, navigation, Utility AI, and persistence layers; Playwright (or manual browser checklist) for WebGL visual and interaction verification.
- **Optional Post-Processing:** Keep **off** by default for laptop frame budgets; consider lightweight custom color grading / tone mapping (`ACESFilmicToneMapping` in Three.js) before adding `@react-three/postprocessing`.

---

## 3. Architecture Diagram

```mermaid
flowchart TB
  subgraph Input ["Input Layer"]
    KB["Keyboard / Mouse / Touch"]
    Ray["World Raycast & Proximity"]
  end

  subgraph CoreSim ["Headless Simulation Layer (Pure TS — Zero React)"]
    Clock["WorldClock (Fixed dt + Day/Night)"]
    Terrain["TerrainQuery & NavGrid"]
    WorldState["WorldState & Zone Registry"]
    InteractReg["Interaction Registry & Reservations"]
    SimLoop["SimulationEngine (20 Hz AI / 60 Hz Motion)"]

    subgraph Agents ["Autonomous Agents"]
      ZumiAI["Zumi Brain (Utility AI + Needs + Mood + Memory)"]
      KenAI["Ken Brain (Utility AI + Needs + Mood + Memory)"]
      RelSys["Relationship System (Dyadic Affinity & Routines)"]
    end

    PlayerSim["Player Companion Controller"]
    Weather["Weather & Ambience Director"]
    SaveMgr["PersistenceManager (Schema, Validate, Recover)"]
  end

  subgraph Bridge ["Sync Bridge (Mutable Refs + Throttled Snapshots)"]
    Refs["Transform / Anim / Mood Mutable State"]
    Store["UI Snapshot Store (≤10 Hz)"]
  end

  subgraph Render ["Presentation Layer (React Three Fiber)"]
    Scene["WorldScene (Lighting, Sky, Terrain, Water, Foliage)"]
    ZumiView["ZumiAdapter → Preserved ZumiCharacter"]
    KenView["KenAdapter → Preserved KenCharacter"]
    PlayerView["CompanionAvatar"]
    Cam["HybridCameraController (Mode A Follow / Mode B Free)"]
    Audio["SpatialAudioEngine (Web Audio API)"]
    HUD["Minimal Diegetic HUD & Context Prompts"]
  end

  KB --> PlayerSim
  KB --> Cam
  Ray --> InteractReg
  Clock --> Weather
  Clock --> SimLoop
  Terrain --> SimLoop
  Terrain --> PlayerSim
  Terrain --> Cam
  WorldState --> SimLoop
  InteractReg <--> ZumiAI
  InteractReg <--> KenAI
  InteractReg <--> PlayerSim
  ZumiAI <--> RelSys
  KenAI <--> RelSys
  SimLoop --> ZumiAI
  SimLoop --> KenAI
  SimLoop --> Refs
  SaveMgr <--> WorldState
  SaveMgr <--> ZumiAI
  SaveMgr <--> KenAI
  SaveMgr <--> RelSys
  Refs --> ZumiView
  Refs --> KenView
  Refs --> PlayerView
  Refs --> Cam
  Refs --> Scene
  Refs --> Audio
  SimLoop -.->|throttled| Store
  Store --> HUD
```

---

## 4. Module and Folder Structure

The rebuild lives cleanly alongside or replaces the legacy gameplay modules inside a strict feature-boundary structure. **Do not place simulation or world logic inside `src/characters/`.**

```text
src/
├── main.tsx                        # App entry point
├── App.tsx                         # Top-level mount (ErrorBoundary, Canvas, HUD)
│
├── characters/                     # IMMUTABLE APPROVED SOURCE OF TRUTH (37 unique files)
│   ├── shared/                     # characterTypes.ts, furTextures.ts, sculptUtils.ts, bodySculptUtils.ts
│   ├── zumi/                       # 14 active Zumi files (DO NOT redesign)
│   └── ken/                        # 19 active Ken files (kenSkullGeometry.ts LOCKED V6)
│                                   # Exclude unused KenFacialEyes.tsx & KenFacialNoseMouth.tsx
│
├── game/                           # Pure TypeScript — ZERO React/R3F imports allowed
│   ├── core/
│   │   ├── SimulationEngine.ts     # Fixed-timestep loop, lifecycle, pause/time-scale
│   │   ├── WorldClock.ts           # Continuous day/night time, seasons/phases
│   │   ├── EventBus.ts             # Typed domain events (greet, discover, interact, sleep)
│   │   ├── SeededRng.ts            # Deterministic PRNG for tests & natural variance
│   │   └── types.ts                # Shared headless contracts (Vec3, AgentId, ZoneId, etc.)
│   │
│   ├── world/
│   │   ├── TerrainHeightfield.ts   # Analytical height(x, z), normal(x, z), slope, waterDepth
│   │   ├── ZoneRegistry.ts         # 6 connected zones, bounds, discovery flags, ambience tags
│   │   ├── WorldLayout.ts          # Prop anchors, path splines, interactive stations, spawn points
│   │   ├── CollisionWorld.ts       # Static circle/AABB/capsule colliders & soft boundary force
│   │   ├── WeatherSystem.ts        # Clear, breezy, overcast, light rain, dusk fireflies
│   │   └── WorldStreaming.ts       # Lightweight zone-level LOD / visibility culling config
│   │
│   ├── navigation/
│   │   ├── NavGrid.ts              # 2D walkability + slope/water cost grid (A* pathfinding)
│   │   ├── PathSmoother.ts         # Line-of-sight string-pulling & corner beveling
│   │   ├── Steering.ts             # Arrive, wander, follow, avoid-obstacle, agent separation
│   │   └── LocomotionSolver.ts     # Speed, turn-rate, bank angle, terrain pitch alignment
│   │
│   ├── ai/
│   │   ├── CharacterPersonality.ts # Static trait profiles for Zumi & Ken
│   │   ├── NeedsSystem.ts          # Energy, comfort, curiosity, social, playfulness, hunger/snack
│   │   ├── EmotionSystem.ts        # Valence/arousal model + dominant mood + inertia decay
│   │   ├── MemorySystem.ts         # Episodic & spatial memories with salience & decay
│   │   ├── BehaviourRegistry.ts    # Atomic & composite behaviours (scores, cooldowns, tags)
│   │   ├── UtilityBrain.ts         # Scoring, hysteresis, interruption, fallback selection
│   │   └── CharacterAgent.ts       # Combines brain + steering + animation intent
│   │
│   ├── relationship/
│   │   ├── RelationshipSystem.ts   # Affinity, trust, shared mood contagion, routine bonding
│   │   ├── SocialDirector.ts       # Initiates/declines dyadic interactions (greet, play, nap)
│   │   └── RoutineMemory.ts        # Learns preferred times/spots together (e.g. pond at dusk)
│   │
│   ├── companion/
│   │   ├── PlayerController.ts     # Movement, sprint/walk, terrain grounding, interaction focus
│   │   └── PlayerPresence.ts       # Tracks player proximity, calm/active style, gift/call signals
│   │
│   ├── interaction/
│   │   ├── InteractionRegistry.ts  # All interactables (characters, objects, zones, activities)
│   │   ├── InteractionResolver.ts  # Preconditions, range, reservation locks, contextual verbs
│   │   └── activities/             # Extensible activity modules (fetch/ball, garden, pond, fire)
│   │
│   └── persistence/
│       ├── SaveSchema.ts           # Versioned JSON schema (v1) & TypeScript types
│       ├── SaveValidator.ts        # Strict runtime validation + NaN/bounds clamping
│       ├── SaveMigration.ts        # Sequential vN → vN+1 migration pipeline
│       └── PersistenceManager.ts   # Autosave, manual slot, atomic write, backup fallback
│
├── render/                         # React Three Fiber presentation layer
│   ├── WorldScene.tsx              # Canvas root, fog, lighting rig, Sky, post-grade
│   ├── terrain/                    # TerrainMesh, PondWater, PathDecals, GrassField (Instanced)
│   ├── zones/                      # CozyHome, MeadowProps, GardenBeds, WoodlandTrees, Lookout
│   ├── characters/
│   │   ├── CharacterAnimContract.ts# Unified anim state contract for Zumi & Ken
│   │   ├── ZumiAdapter.tsx         # Maps CharacterRenderState → ZumiCharacter + root motion
│   │   ├── KenAdapter.tsx          # Maps CharacterRenderState → KenCharacter + root motion
│   │   └── CompanionAvatar.tsx     # Stylised, minimal companion avatar (player presence)
│   ├── fx/                         # Particles (fireflies, rain, leaf drift, dust, soft emotes)
│   ├── camera/
│   │   └── HybridCamera.tsx        # Mode A (Follow) + Mode B (Free Observation) + smoothing
│   └── debug/
│       └── DebugOverlay.tsx        # Dev-only navgrid, AI scores, zones, collider gizmos
│
├── audio/
│   ├── SpatialAudioEngine.ts       # Web Audio graph, listener sync with active camera
│   ├── AmbienceBed.ts              # Zone-blended wind, water, birds, crickets, rain, hearth
│   └── FoleySynth.ts               # Footsteps, chime, chirp, purr, splash, interact pops
│
└── ui/
    ├── GameHUD.tsx                 # Minimal diegetic HUD (time icon, camera mode, context pill)
    ├── InteractionPrompt.tsx       # World-projected contextual prompt near target
    ├── PauseDrawer.tsx             # Save/load, audio, quality preset, controls legend
    └── JournalPanel.tsx            # Optional discovered locations & friendship memories
```

### Dependency Rule (Enforced by Code Review / ESLint)
- `src/game/**` → **MUST NOT** import `react`, `@react-three/*`, `three` (except lightweight math types if desired; prefer plain `{ x, y, z }` structs so Node/Vitest tests stay instantaneous).
- `src/characters/**` → **MUST NOT** import from `src/game/`, `src/render/`, `src/ui/`, or `src/audio/`.
- `src/render/**` → reads `src/game/` state via mutable refs and invokes controller methods only on user actions.
- `src/ui/**` → reads throttled snapshots only.

---

## 5. Character Preservation Strategy

### Verified Inventory (Confirmed Read-Only)
- **Zumi (`src/characters/zumi/`):** 14 active files + 4 shared supporting files (`characterTypes.ts`, `furTextures.ts`, `sculptUtils.ts`, `bodySculptUtils.ts`).
- **Ken (`src/characters/ken/`):** 19 active files + 2 shared supporting files (`characterTypes.ts`, `furTextures.ts`).
  - Excluded superseded files: `KenFacialEyes.tsx`, `KenFacialNoseMouth.tsx` (0 importers).
  - **Locked V6 Skull Verification:**
    - `src/characters/ken/kenSkullGeometry.ts`: **12,623 bytes**, MD5 **`3d7d595b383f82035e06107cf7697547`**
    - `backups/ken-skull-v6-locked/ken/kenSkullGeometry.ts`: **12,623 bytes**, MD5 **`3d7d595b383f82035e06107cf7697547`**
    - Status: **Exact byte-for-byte match.**

### Preservation Safeguards
1. **Immutable Zumi Backup (Pre-Implementation Gate — Correction #1):** Before any implementation, extraction, or character-related fix (including the `ZumiTail.tsx` hook fix), create a dedicated read-only snapshot at `backups/zumi-approved-locked/` covering all **14 active Zumi files** (`src/characters/zumi/**`) plus Zumi's **4 supporting shared files** (`src/characters/shared/types/characterTypes.ts`, `furTextures.ts`, `sculptUtils.ts`, `bodySculptUtils.ts`) and `public/studio-refs/zumi-reference.jpg`. Record exact byte counts and SHA-256 checksums in `backups/zumi-approved-locked/manifest.sha256`, mark the folder read-only (`chmod -R a-w`), and verify the manifest before beginning any code work.
2. **Automated Ken V6 Skull Integrity Check (Correction #2):** Add a read-only pre-build / CI verification script (`scripts/verify-ken-skull.mjs`, wired before `vite build` and in `vitest`) that asserts `src/characters/ken/kenSkullGeometry.ts` (and both locked backups) match **all three** verified fingerprints:
   - **Exact Byte Count:** `12,623` bytes
   - **SHA-256:** `a04b1a03376404b2ff8b7f54453f1814d8fe2f85f2b1b95699107c948c5e3348`
   - **MD5:** `3d7d595b383f82035e06107cf7697547`
   Any mismatch fails the build immediately. Never edit, format, or regenerate `kenSkullGeometry.ts` or its backups.
3. **Backup Freeze:** Never edit `backups/ken-skull-v6-locked/`, `backups/ken-head-approved/`, or (once created) `backups/zumi-approved-locked/`.
4. **Adapter Pattern:** `ZumiAdapter.tsx` and `KenAdapter.tsx` wrap `ZumiCharacter` and `KenCharacter` inside ground-aligned rig groups that handle:
   - World-space position, terrain-aligned ground offset (compensating for Zumi's internal `y = -1.28` seated offset and Ken's internal `y = 0.08` / rune ring `y = -1.68` offset).
   - World-to-local facing yaw, turn banking roll, and locomotion bounce/squash.
   - Mapping the unified `CharacterAnimState` (`mode`, `speedRatio`, `mood`, `lookTarget`, `forceEyesClosed`, `blinkSignal`) to each character's existing props.
5. **Non-Destructive Rule (Outside Locked Designs):**
   - Do **not** redesign Zumi, redesign Ken, modify Ken's V6 skull, or replace approved character geometry.
   - Fix `src/characters/zumi/body/ZumiTail.tsx` Rules of Hooks bug (`useMemo` called after `if (!visible) return null` at lines 79/84) only **after** `backups/zumi-approved-locked/` is verified and approved.
   - *Optional non-destructive polish later:* Soften specular sheen on `ZumiEyes.tsx` closed eyelids; any animation improvements must be strictly additive and non-destructive.

---

## 6. Living-World Simulation Design

The simulation advances on a **deterministic, decoupled fixed-timestep clock** inside `SimulationEngine.ts` (Correction #3):

### Deterministic Simulation Controls
- **Seeded RNG with Independent Streams (`SeededRng.ts`):** Uses a pure deterministic PRNG (e.g., Mulberry32) initialized from the world's `worldSeed`. Each subsystem receives its own **isolated substream** derived via hash-mixed seed labels:
  - `worldRng` (initial placement, props)
  - `zumiRng` (Zumi's utility AI tie-breaks, idle pauses, curiosity)
  - `kenRng` (Ken's utility AI tie-breaks, idle pauses, guarding/mischief)
  - `socialRng` (shared invites, play-tag/rest pairing)
  - `weatherRng` (weather cadence)
  Because Zumi and Ken consume **independent RNG streams**, evaluating or pausing one character can never shift the other character's random sequence, enabling reproducible debugging and deterministic headless soak tests.
- **Fixed Timestep & Max Catch-Up Limit:**
  - `FIXED_DT = 1 / 60` (`0.01667s`) simulation tick driven by an accumulator.
  - Raw frame delta clamped at `MAX_FRAME_DT = 0.05s`.
  - **`MAX_CATCHUP_STEPS = 4`** per render frame: if the browser stalls or lags, the accumulator drops excess overflow instead of spiraling into endless catch-up ticks.
  - Render interpolation factor `alpha = accumulator / FIXED_DT` provides smooth visual transforms between ticks.
- **Tab Visibility Pause / Resume (`visibilitychange`):**
  - When `document.hidden === true`: immediately pause `SimulationEngine`, clear transient held movement keys, and trigger a synchronous persistence flush (see Section 15).
  - When `document.hidden === false`: reset `lastFrameTimestamp = performance.now()` and zero `accumulator = 0` before resuming. Hidden tab duration is **never** fed into the physics/AI accumulator (preventing teleports, instant exhaustion, or massive catch-up bursts).

| Subsystem | Update Frequency | Reason |
| :--- | :--- | :--- |
| Player input & locomotion | **60 Hz fixed** (`FIXED_DT`, max 4 catch-up) | Crisp, deterministic companion feel |
| Character steering & obstacle avoidance | **60 Hz fixed** | Smooth turning, zero jitter |
| Character animation driver / procedural pivots | **Render rate** (`useFrame`, interpolated) | Silky secondary motion & breathing |
| Utility AI decision evaluation | **4–5 Hz** (staggered, independent RNG) | Cheap, organic reaction timing |
| Needs, emotion & memory decay | **2 Hz** | Low cost, smooth trends |
| Relationship & SocialDirector checks | **1–2 Hz** | Avoids frantic social ping-pong |
| Weather & WorldClock progression | **1 Hz** | Gradual atmospheric shifts |
| NavGrid A* path requests | **On-demand (throttled)** | Zero wasted pathfinding per frame |
| Persistence autosave | **Throttled (`≥ 10s` min gap, `60s` heartbeat) + `visibilitychange`** | Safe without blocking frames |

### Day/Night Cycle & Living Rhythm
- **Default pace:** 1 full in-game day ≈ **16–20 real minutes** (configurable later; starts in warm morning golden light so the first impression is inviting).
- **Phases:** `dawn` (05:30–08:00), `morning` (08:00–12:00), `afternoon` (12:00–16:30), `golden` (16:30–19:00), `dusk` (19:00–21:00), `night` (21:00–05:30).
- **Diegetic World Shifts:**
  - Dawn/morning: birdsong, soft dew mist near the pond, active curiosity.
  - Afternoon: warm dappled canopy shade in the Woodland, garden tending, playful meadow sprints.
  - Dusk: fireflies emerge around the Pond and Lookout, Cozy Home lantern glows warm amber, characters naturally drift toward comfort/rest.
  - Night: soft indigo moonlight (always readable—never pitch black), gentle wind/crickets, Ken's halo & violet eyes catch subtle luminescence, cozy napping near home or the willow bank.

---

## 7. AI Behaviour Architecture

### Design Goal
Zumi and Ken must feel like **living creatures with agency**, not state machines snapping through `idle → walk → eat → sleep`.

### Layered Decision Architecture: Personality + Needs + Emotion + Memory → Utility AI

#### A. Character Personality Profiles (Static Trait Multipliers)
Each trait is normalized `0..1` and biases utility scores, speeds, personal space, and social initiation:

| Trait | Zumi (Illustrative Profile) | Ken (Illustrative Profile) | Architectural Effect |
| :--- | :---: | :---: | :--- |
| `curiosity` | `0.80` | `0.60` | Pull toward unvisited objects, pond ripples, garden sprouts |
| `playfulness` | `0.72` | `0.78` | Likelihood to initiate chase, pounce, or toy play |
| `sociability` | `0.68` | `0.62` | Preference for staying near friend/player vs. solo wandering |
| `independence` | `0.55` | `0.74` | Comfort spending time alone at Lookout or Woodland |
| `calmness` | `0.64` | `0.72` | Rest preference, slow observation, reaction softness |
| `bravery` | `0.52` | `0.85` | Comfort with rain, twilight woodland, sudden player sprints |

#### B. Needs System (Continuous `0..100`, Soft Pulls—Never Punitive Fail States)
- `energy`: slowly drops when active/playing, rises when resting/napping.
- `comfort`: rises near Cozy Home, warm fire/lantern, sunny patches, or trusted friend; drops slowly in rain.
- `curiosity`: builds up over time while idle or in familiar zones; satisfied by exploring, sniffing, or inspecting objects.
- `social`: slowly drops when alone; satisfied by greeting, walking near, playing, or resting beside friend/player.
- `playfulness`: builds up when energy is healthy; satisfied by running, chasing, pouncing, or interactive toys.
- `appetite` *(lightweight, cozy)*: gently drifts down so snack bowls/berries feel natural without creating stressful "starving pet" chores.

#### C. Emotional State (2D Affect + Discrete Mood Label)
- Continuous **Valence** (`-1..+1`: uneasy → content → joyful) and **Arousal** (`0..1`: drowsy → calm → excited).
- Mapped with hysteresis to expressive mood labels: `calm`, `happy`, `curious`, `playful`, `cozy`, `sleepy`, `shy`, `startled`, `grumpy`.
- Emotional inertia prevents flickering (e.g., if startled by a sudden splash or player dash, arousal decays over 6–12 seconds instead of resetting on the next frame).

#### D. Memory System (Ring Buffer per Character)
Stores salient recent and long-term entries:
- **Spatial memories:** `{ zoneId, position, tag: 'cozy' | 'fun' | 'quiet' | 'wet', valence, timestamp }`
- **Event memories:** `{ actorId: 'player' | 'zumi' | 'ken', kind: 'petted' | 'played' | 'shared_nap' | 'ignored' | 'startled' | 'treat', valence, timestamp, weight }`
- Memories decay exponentially by salience (a shared sunset nap at the Lookout fades much slower than a routine sniff).

#### E. Behaviour Selection (Utility AI with Anti-Robot Safeguards)
Each registered behaviour defines:
```ts
interface BehaviourDef {
  id: string;
  tags: ('idle' | 'move' | 'social' | 'play' | 'rest' | 'explore' | 'react')[];
  canStart(ctx: AgentContext): boolean;
  score(ctx: AgentContext): number;        // Returns 0..1 weighted utility
  durationRange: [number, number];         // Min/max natural duration (seconds)
  cooldown: number;                        // Prevent immediate repetition
  priority: 'low' | 'normal' | 'high' | 'interrupt';
  interruptible: boolean;
  execute(ctx: AgentContext, dt: number): BehaviourStatus; // 'running' | 'done' | 'failed'
}
```
**Anti-Robot Mechanisms:**
1. **Commit Hysteresis:** The active behaviour gets a `+0.18` stickiness bonus until its `minDuration` elapses, preventing jittery oscillation.
2. **Weighted Softmax Pick (Top-K):** Instead of always picking the strict argmax, pick probabilistically among the top 2–3 behaviours within `0.15` of the leader using `SeededRng`.
3. **Cooldown & Fatigue:** Recently executed behaviours receive a decaying penalty so characters naturally vary their day.
4. **Interrupt Tiers:** High-priority triggers (player directly calls/pets, friend initiates play, sudden rainstorm, low energy collapse into sleepy trot) can cleanly interrupt `low`/`normal` actions after a brief reaction beat.
5. **Contextual Variety:** Even `idle` has sub-micro-behaviors (look at sky/butterflies, tilt head at player, ear flick, sit shift, gaze at pond, groom/stretch beat).

#### Initial Behaviour Catalogue
- **Solo Idle / Ambient:** `idle_breathe`, `idle_look_around`, `idle_watch_water`, `idle_sniff_breeze`, `idle_sit_observe`
- **Exploration / Movement:** `wander_zone`, `travel_to_favorite_zone`, `investigate_object`, `patrol_lookout_ridge`
- **Rest / Comfort:** `nap_in_sun`, `rest_at_home`, `shelter_from_rain`, `sleep_night`
- **Play / Energy:** `meadow_zoomies`, `pounce_butterflies`, `play_with_toy`, `splash_edge`
- **Player-Reactive:** `notice_player`, `approach_player_curious`, `receive_affection`, `follow_player_briefly`, `shy_watch`
- **Social (Dyadic):** `greet_friend`, `follow_friend`, `chase_play_together`, `rest_near_friend`, `investigate_together`, `mirror_mood`

---

## 8. Zumi & Ken Relationship System

Zumi and Ken are **friends first**. Their bond lives in `RelationshipSystem.ts` as a symmetric+asymmetric dyadic model:

| Metric | Range | Meaning |
| :--- | :---: | :--- |
| `affinity` | `0..100` | Overall warmth and fondness (starts around `60` — already friends, room to deepen) |
| `comfort` | `0..100` | Ease sharing quiet space / napping side by side |
| `playSync` | `0..100` | Frequency & enthusiasm of synchronized play |
| `recentSeparation` | seconds | Time spent out of visual range (gently boosts greeting likelihood) |
| `routineBond` | map | Learned `(zoneId, dayPhase)` pairs where they repeatedly spend time together |

### Natural Emergent Interactions (`SocialDirector.ts`)
1. **Greeting Each Other:** When closing distance after `recentSeparation > 45s`, both turn to face each other, pause at `1.8–2.5m`, perform a head-tilt/tail-wag beat, then resume or transition into a shared activity.
2. **Following Each Other:** With a soft probability scaled by `affinity` and the follower's `sociability`, one trails `2.5–4.0m` behind the other—stopping when the leader stops, sniffing things along the way.
3. **Playing Together:** If both have healthy `energy` and elevated `playfulness`, one issues a **play invitation** (pounce crouch / wing flare / hop). The other **may accept** (triggering gentle tag/chase arcs in the Meadow) **or decline** (if tired/shy/busy)—giving authentic personality.
4. **Resting Near Each Other:** When both are sleepy or dusk falls, the second arriving character searches for a clear spot `1.3–2.2m` from the first rather than overlapping inside the same bed/patch.
5. **Investigating Together:** When one discovers or stares at an interactive object (garden sprout, glowing stone, player-placed ball), a proximity curiosity ping draws the other over to inspect side by side.
6. **Emotional Contagion:** When one is joyful/playful near the other, valence gently nudges upward; when one is startled, the other looks toward the source and mirrors caution briefly.
7. **Occasionally Ignoring Each Other:** Deliberate cooldowns and `independence` checks ensure they don't act like magnets—sometimes Ken stares out from the Scenic Lookout while Zumi naps by the Pond.
8. **Familiar Routines:** Over time, `RoutineMemory` reinforces subtle preferences (e.g., visiting the Garden in morning or the Pond at dusk) with soft weight—never rigid schedule rails.

---

## 9. Player Companion System

The player is a **gentle companion inhabiting the world**, represented by a compact, stylised, non-distracting avatar (soft lantern/traveler silhouette with subtle ground contact shadow) so it never steals visual spotlight from Zumi and Ken.

### Core Capabilities
- **Movement:** `WASD` / Arrow keys (camera-relative), `Shift` for gentle jog, smooth acceleration/deceleration, automatic terrain height following, soft collision response.
- **Approach & Observe:** Walking calmly near Zumi or Ken lets you observe their current behaviour undisturbed; sprinting directly into them may trigger a playful hop or brief startled glance.
- **Interact:** Context-sensitive `E` (or click/tap on target) when within range of a character, object, or station (pet, offer snack, toss ball, water garden, light lantern, sit/rest on bench).
- **Gentle Call / Beckon:** `Q` or soft chime lets you call Zumi & Ken over—they **respond according to personality, mood, and current activity** (excited rush, curious glance, or sleepy ear twitch rather than robotic instant obedience).
- **World Influence:** Opening the Cozy Home lantern, tossing toys into the Pond/Meadow, watering Garden beds, placing treats—these alter world state and create opportunities for autonomous discovery.
- **Sit / Quiet Observation:** Sitting at a scenic spot (bench, Lookout stone, pond bank) lowers player arousal and invites nearby resting/cuddling behaviours.

---

## 10. Navigation and Movement

### Single Source of Truth: `TerrainHeightfield.ts`
A deterministic analytical height function `getHeight(x, z)`, `getNormal(x, z)`, `getSlope(x, z)`, and `isWater(x, z)` shared by:
- The Three.js terrain mesh generator.
- Static prop placement (`y = getHeight(x, z)` — zero floating trees/rocks).
- `NavGrid` walkability and cost baking.
- Player, Zumi, Ken, and camera grounding.

### Pathfinding & Steering Pipeline
1. **NavGrid (Static 2D Grid):**
   - World footprint: e.g., **96m × 96m** initial playable island/valley (easily expandable in ring chunks later), cell size `1.0m` (`96 × 96 = 9,216` cells — negligible memory, `< 1ms` A*).
   - Walkability derived automatically from `TerrainHeightfield` slope limit, deep Pond water mask, and `CollisionWorld` static obstacles (house walls, large boulders, thick tree trunks).
   - Weighted costs favor dirt/stone **pathways** slightly (`cost 0.75`) over open grass (`cost 1.0`) and Woodland underbrush (`cost 1.25`), creating natural path-following without forcing rails.
2. **A* + Line-of-Sight Smoothing:**
   - Computes waypoint path on request; `PathSmoother` strips redundant collinear nodes using a fast grid-DDA line-of-sight check.
3. **Continuous Steering (`Steering.ts`):**
   - Combines path-following seek, smooth **arrival deceleration** near destination, **obstacle avoidance** (soft repulsion from static radii), and **agent-to-agent separation** (keeps Zumi, Ken, and the player from clipping through each other).
4. **Interaction Positioning:**
   - Each interactable defines **typed interaction slots** (e.g., Pond edge stand points, Cozy Home cushion slots, Garden bed sides, `front_greet` offset relative to a character) so agents approach cleanly facing the subject and reserve slots to avoid pileups.
5. **Movement Blending & Grounding:**
   - Smooth acceleration/deceleration curve, turn-rate clamping (no instant 180° snaps), gentle yaw-rate banking roll, and pitch alignment to terrain normal (clamped gently for cuteness).
   - Character **never teleports** during normal simulation (only on explicit stuck-recovery fallback after `> 4s` zero progress, moving strictly to the nearest valid nav cell while out of close camera framing if possible).

---

## 11. Camera Architecture

The **Hybrid Camera** (`HybridCamera.tsx`) seamlessly unifies two modes through a single damped rig with zero cut frames.

### Mode A: Third-Person Follow Camera (Default)
- Follows the **Player Companion** with slight look-ahead offset in movement direction.
- Mouse drag / right-drag / optional pointer-lock or `Q/E`-free gentle orbit yaw & pitch around the player.
- Scroll wheel adjusts follow distance (`5.5m` close companion → `16m` scenic wide).
- **Framing bias:** Slightly elevated three-quarter angle (`pitch 18°–32°`) that showcases the world horizon and keeps Zumi & Ken clearly readable.
- **Soft Character Assist:** When paused briefly near a character, subtle optional framing nudge keeps both companion and pet nicely composed.

### Mode B: Freely Controlled Observation Camera
- Toggled via `Tab` / `C` (or HUD button).
- Smoothly detaches from the player with a **cubic eased transition** (`~0.6s`, keeping velocity continuous).
### Separate Non-Conflicting Input Mappings (Correction #5)
`InputRouter` enforces **strict mode isolation**: only the active camera mode's bindings fire. Switching modes via `Tab` / `C` immediately clears all held keys and active mouse-drag state so no input leaks or causes conflicting actions.

| Input | Mode A: Follow Camera (Default) | Mode B: Observation Camera | Conflict Rule |
| :--- | :--- | :--- | :--- |
| `WASD` / `Arrow Keys` | Move **Player Companion** on terrain | Pan **Observation Camera** horizontally | Mode-exclusive (player stops gently when entering Mode B) |
| `Shift` | Player jog/walk pace | Camera pan speed boost | Mode-exclusive |
| `Space` | Player hop | *Unused* (no jump in free-cam) | Never pans or hops in wrong mode |
| `Q` / `E` | `E` = Contextual interact (or click prop); `Q` = Call/Beckon nearest pet | *Disabled* (prevents accidental interactions while observing) | Observation mode is read-only toward gameplay actions |
| `R` / `F` | *Unused* | Raise (`R`) / Lower (`F`) camera altitude | Mode-exclusive |
| `1` / `2` / `3` | *Unused* | Focus & softly orbit **Zumi** (`1`), **Ken** (`2`), **Player** (`3`) | Mode-exclusive |
| `Left Click` | Interact with clicked character / object | Select focus target (no gameplay action) | Prevents unintended petting/feeding during observation |
| `Right Drag` (or `Middle Drag`) | Orbit camera around **Player** | Free-look / orbit around observation target | Consistent muscle memory |
| `Mouse Wheel` | Adjust follow distance (`5.5m–16m`) | Zoom / adjust altitude (`1.5m–28m`) | Mode-exclusive |
| `Tab` / `C` | Switch to **Observation Camera** | Return to **Follow Camera** | Global toggle; flushes held inputs |
| `Escape` | Close open drawer / menu | Close drawer; otherwise return to **Follow Camera** | Safe escape hierarchy |

### Collision Avoidance & Safety Limits
- **Terrain Floor Clamp:** Cast/query `TerrainHeightfield.getHeight(cam.x, cam.z) + 1.1m` minimum clearance.
- **Obstacle Pull-In:** In Mode A, raycast/sphere-check from player shoulder pivot to desired camera point against house walls, rock volumes, and thick trunks; smoothly spring in to avoid clipping and slowly ease back out.
- **Pitch & Distance Limits:** Follow pitch `[8°, 65°]`; Observation pitch `[-15°, 80°]`; world soft boundary clamp so camera never flies off into empty void.

---

## 12. Animation Architecture

All character animations remain **100% procedural**—preserving the charm and clean architecture of the approved character rigs.

### Unified Character Animation Contract (`CharacterAnimContract.ts`)
```ts
export type CharacterAnimMode =
  | 'idle'
  | 'walk'
  | 'run'
  | 'play'
  | 'eat'
  | 'sleep'
  | 'look'
  | 'interact'
  | 'sit';

export interface CharacterRenderState {
  position: { x: number; y: number; z: number };
  yaw: number;
  pitch: number;
  bankRoll: number;
  speed: number;            // m/s
  speedRatio: number;       // 0..1 normalized
  mode: CharacterAnimMode;
  mood: MoodLabel;
  energy: number;           // 0..1
  lookTarget: { x: number; y: number; z: number } | null;
  forceEyesClosed: boolean;
  blinkSignal: number;
}
```

### Reuse of Existing Procedural Systems vs. Identified Gaps

| Capability | Zumi Status | Ken Status | Plan in Rebuild |
| :--- | :--- | :--- | :--- |
| **Idle & Breathing** | Built-in (`ZumiCharacter.tsx`) | Built-in (`KenCharacter.tsx`, `KenLegs.tsx`) | Reuse directly via adapter |
| **Walking** | **GAP: No articulated leg cycle** (only root hop/bob in old Meadow) | Built-in 4-beat feline gait (`KenLegs.tsx`) | **Ken:** reuse. **Zumi:** add subtle root hop + squash/stretch in adapter initially; plan articulated leg pivots in a dedicated polish milestone (keeping exact approved paw/leg geometry) |
| **Running** | **GAP: No articulated leg cycle** | Built-in 4-beat run (`KenLegs.tsx`) | Same as walking |
| **Turning & Banking** | Adapter root yaw/roll | Adapter root yaw/roll | Drive from `LocomotionSolver` |
| **Looking / Eye Tracking** | Built-in (`ZumiHead.tsx` `lookX/Y`) | Built-in (`KenHead.tsx` `look`) | Feed world-space `lookTarget` projected to local head angle |
| **Blinking** | Built-in (`blinkSignal`, `eyelidOpen`) | Built-in (`blinkSignal`, `forceEyesClosed`) | Trigger organically + on mood/reactions |
| **Tail Movement** | Built-in multi-axis sway (`ZumiCharacter.tsx`) | Built-in S-curve flame tail (`KenTail.tsx`) | Scale sway speed by arousal/mood |
| **Ear Movement** | **GAP: Static ears** (`ZumiEars.tsx`) | Built-in ear flick (`KenHead.tsx` / `KenEars.tsx`) | **Ken:** reuse. **Zumi:** add non-destructive outer pivot wrapper for subtle ear twitch later (no geometry change) |
| **Wings** | N/A | Built-in 7-feather mode-matched flaps (`KenWings.tsx`) | Reuse directly |
| **Emotional Expressions** | Blink + look + subtle body posture | Blink + look + `:3` smile | Pair procedural posture (head tilt, bounce, crouch, tuck) with minimal soft diegetic particles (sparkles, musical note, gentle `zZz`—no noisy UI bubbles) |
| **Social Sync** | N/A (external) | N/A (external) | Synchronize `lookTarget` & start-beat timing via `SocialDirector` |

---

## 13. Interaction Framework

A single, extensible `InteractionRegistry` + `InteractionResolver` powers **every** interaction in the world:

```ts
export type InteractableKind = 'character' | 'object' | 'environment' | 'activity' | 'zone';

export interface InteractionOption {
  id: string;
  label: string;              // e.g. "Pet", "Offer Berry", "Toss Ball", "Light Lantern", "Sit"
  verb: string;
  range: number;              // Trigger distance in meters
  cooldown: number;
  actors: ('player' | 'zumi' | 'ken')[];
  canExecute(ctx: InteractionContext): boolean;
  execute(ctx: InteractionContext): void;
}

export interface InteractableEntity {
  id: string;
  kind: InteractableKind;
  zoneId: ZoneId;
  position: { x: number; y: number; z: number };
  slots: InteractionSlot[];   // Approach/stand anchors to avoid clipping
  reservedBy: string | null;  // Prevent competing reservations
  options: InteractionOption[];
}
```

### Key Features
- **Contextual & Uncluttered:** Only the single most relevant primary action appears near the reticle/target (with secondary options in a tiny radial/inline switcher only when needed).
- **Shared Player + AI Contract:** Both the player and autonomous AI query the **same** interactables and respect `reservedBy` locks (e.g., if Zumi is sniffing the Garden herb box, Ken walks to a neighboring slot or watches from the side).
- **Future Extensibility:** Adding a new activity (like fishing pebbles, placing wind chimes, or planting flowers) means registering a new module in `src/game/interaction/activities/` without modifying core AI or UI code.

---

## 14. World Architecture

### Connected Initial World (~96m × 96m Stylised Sanctuary Valley)
All six zones sit in **one continuous, seamlessly traversable landscape** with curved dirt/stone paths connecting them, gentle elevation changes, and strong visual landmarks visible from almost every vantage point.

```text
                    [ N: Scenic Lookout (Elevated Ridge, y ≈ +6.5m) ]
                                  /                \
                    [ NW: Woodland ]              [ NE: Garden ]
                     (Tall Canopy,                 (Raised Beds,
                      Dappled Light)                Trellis, Arch)
                           \                          /
                            \    [ Center: Open Meadow ]
                             \   (Soft Hills, Wildflowers,
                              \   Play Space, Big Sightlines)
                               \          |          /
                    [ SW: Pond ] ---------+--------- [ SE: Cozy Home ]
                     (Shallow Edge,                    (Warm Timber Cottage,
                      Lily Pads, Dock,                  Porch Lantern, Nook,
                      Willow Tree)                      Snack Bowl & Beds)
```

| Zone | Elevation | Visual Signature & Ambience | Primary Autonomous Uses |
| :--- | :---: | :--- | :--- |
| **Cozy Home** | `y ≈ 0.5m` | Warm timber cottage, porch overhang, glowing lantern, woven beds, snack bowls | Night sleep, rain shelter, comfort recovery, player spawn |
| **Open Meadow** | `y ≈ 0–1.5m` | Sweeping golden-green grass, curved paths, wildflowers, fluttering butterflies | Zoomies, tag/chase play, greeting hub, ball toss |
| **Pond** | `y ≈ -0.6m` water | Translucent stylised water, shallow stepping stones, wooden dock, lily pads, willow | Watching ripples, curiosity, dusk fireflies, quiet reflection |
| **Garden** | `y ≈ 1.0–1.6m` | Raised timber beds, berry/herb sprouts, stone border, watering can, arch | Sniffing, discovering growth, watering activity, gentle curiosity |
| **Woodland** | `y ≈ 1.2–3.5m` | Layered stylised pine/broadleaf canopy, mossy boulders, fallen logs, shafts of light | Exploring, shade naps, independence retreat, bird calls |
| **Scenic Lookout** | `y ≈ 6.0–7.0m` | Winding uphill path, stone ledge, wooden bench, wind banner, full valley panorama | Shared sunset gazing, solo quiet time, best observation camera vista |

### World Technical Systems
- **Coordinate System:** Right-handed Y-up (`+Y` up, `1 unit = 1 meter`), origin `(0, 0, 0)` in the Open Meadow near the central path junction.
- **Lighting:** One crisp directional sun/moon light with tinted bounce `hemisphereLight`, soft exponential fog (`fogExp2`) blending horizon into sky dome, warm local `pointLight`s only at key landmarks (Cozy Home porch, Lookout lantern) with tight attenuation.
- **Environment & Terrain:** Single subdivided vertex-colored + micro-noise stylized terrain mesh generated from `TerrainHeightfield.ts`, paired with custom lightweight grass blade **InstancedMesh** (wind vertex shader, zero CPU per-blade cost).
- **Stylised Water:** Shallow depth-tinted shader/material on a plane with gentle UV/normal ripple and soft shore blend.
- **World Boundaries:** Natural soft valley rim (gentle rising cliff walls, dense tree perimeter, low wooden fences where appropriate) paired with soft repulsion steering so neither players nor characters hit invisible flat walls awkwardly.
- **Expansion / Streaming Readiness:** Zone-grouped scene nodes (`<group name="zone-...">`) allow future expansion rings (e.g., Orchard, Creek, Ruins) via distance-based visibility/LOD toggles without rebuilding the core simulation. No heavy chunk streaming needed for the initial 96m × 96m valley.

---

## 15. Persistence Design

Persisted via `localStorage` (with clean storage adapter interface so IndexedDB or file export can plug in later without touching game code).

### Save Schema (`SaveDataV1`)
```ts
export interface SaveDataV1 {
  schemaVersion: 1;
  savedAt: string;                  // ISO timestamp
  playTimeSeconds: number;
  world: {
    dayCount: number;
    timeOfDay: number;              // 0..1 normalized (0.33 = morning)
    weather: WeatherState;
    discoveredZones: ZoneId[];
    lanternsLit: string[];
    gardenPlots: Record<string, { stage: number; wateredAt: number }>;
    unlockedActivities: string[];
  };
  characters: {
    zumi: SavedCharacterState;
    ken: SavedCharacterState;
  };
  relationship: {
    affinity: number;
    comfort: number;
    playSync: number;
    routineBond: Record<string, number>;
  };
  player: {
    position: { x: number; y: number; z: number };
    yaw: number;
    preferredCameraMode: 'follow' | 'observe';
  };
  settings: {
    masterVolume: number;
    qualityPreset: 'low' | 'medium' | 'high';
    reducedMotion: boolean;
  };
}
```

### Validation, Versioning, Reliability & Recovery (Correction #4)
1. **Strict Validation (`SaveValidator.ts`):** Every field is type-checked, finite-checked (rejecting `NaN`/`Infinity`), and clamped to legal ranges (e.g., positions verified inside world bounds and snapped to terrain height if outside). Each save includes a lightweight `checksum` (FNV-1a/SHA-256 slice) over the serialized payload to detect partial/torn writes.
2. **Version Migrations (`SaveMigration.ts`):** Sequential pure functions (`v1 → v2 → ...`) transform older saves deterministically before loading.
3. **Verified Backup Slot Rotation:** Before updating `zumi_ken_save_primary`, verify the *existing* primary passes schema + checksum validation; **only then** copy that verified payload into `zumi_ken_save_backup`. Never overwrite a valid backup with an unvalidated or corrupt primary.
4. **Graceful Recovery:** If primary JSON is corrupt, truncated, or fails validation/checksum, automatically fall back to `zumi_ken_save_backup`; if both fail, preserve the corrupt blob under a quarantine key (`zumi_ken_save_quarantine_<ts>`) and initialize a clean world with a non-intrusive notice.
5. **Throttled Autosaving & Safe Lifecycle Handling:**
   - **Throttled autosave:** Coalesces dirty events with a **minimum `10s` cooldown** between writes (plus a `60s` periodic heartbeat when dirty) so rapid actions never thrash `localStorage`.
   - **Primary tab-hide flush (`visibilitychange`):** Immediately perform a **synchronous** `localStorage.setItem` flush whenever `document.visibilityState === 'hidden'`.
   - **No reliance on async `beforeunload`:** Browsers may kill the page before asynchronous promises, IndexedDB transactions, or `fetch` calls resolve during `beforeunload`. Never use async work inside `beforeunload`; use it strictly as an optional synchronous best-effort backup trigger behind `visibilitychange` and throttled autosave.

---

## 16. Performance Strategy

Target: **60 fps on modern laptops (e.g., Apple M-series / mid-tier integrated GPUs)** with clean scaling down to older hardware.

- **Draw-Call Discipline:** Use `InstancedMesh` for grass tufts, wildflowers, pebbles, fence posts, and repeated foliage clusters. Share materials and procedural geometries aggressively. Target **< 120–160 draw calls** total per frame.
- **Character Render Cost:** Zumi and Ken's procedural geometries and `furMaps` are memoized once per mount (and disposed cleanly on unmount). Never re-allocate `THREE.Vector3`, `THREE.Geometry`, or `CanvasTexture` inside `useFrame`.
- **Shadow Optimisation:**
  - Single directional shadow-casting sun/moon light (`2048×2048` on High, `1024×1024` on Medium, soft blob contact shadows on Low).
  - Snap shadow frustum tightly around the active camera/player area (`~28–36m` half-extent) and disable shadows on tiny decorative grass/flowers.
- **Simulation Budget:** AI scoring runs staggered at `4–5 Hz`; A* runs only on-demand with capped node expansions; zero React state updates per animation frame.
- **DPR & Quality Presets:**

| Setting | Low | Medium (Default) | High |
| :--- | :---: | :---: | :---: |
| Pixel Ratio (`dpr`) | `1.0` | `min(dpr, 1.5)` | `min(dpr, 2.0)` |
| Shadow Map | Off (contact blobs) | `1024 × 1024` | `2048 × 2048` |
| Grass Instances | `~1,200` | `~3,500` | `~7,000` |
| Ambient Particles | Minimal | Standard | Full |
| Dynamic Point Lights | `0–1` | `2` | `3` |

- **Memory Hygiene:** Explicit `.dispose()` lifecycle hooks on all procedural geometries, textures, and audio nodes when unmounting scene zones.

---

## 17. Testing Strategy

### A. Headless Automated Tests (`vitest`, fast `< 2s` suite)
- **Preservation Integrity:** Verify `kenSkullGeometry.ts` byte count (`12,623 B`) and MD5 (`3d7d595b383f82035e06107cf7697547`).
- **Terrain & Collision:** Height continuity, slope bounds, pond water mask accuracy, zero NaN normals.
- **Navigation:** A* finds valid paths between all 6 zones, avoids water/obstacles, never freezes on unreachable targets, smooths cleanly.
- **Utility AI & Needs:** Soak-test 1,000 simulated game-hours headless—assert zero `NaN` needs, zero stuck loops, diverse behaviour distribution, distinct personality skew between Zumi & Ken.
- **Relationship System:** Verify greetings after separation, accepted & declined play invites, emotional contagion damping, and routine reinforcement.
- **Persistence:** Round-trip save/load, corrupted JSON recovery, backup fallback, schema migration pipeline, out-of-bounds position clamping.

### B. Integration & Build Checks
- `npx tsc --noEmit` (zero TypeScript errors).
- `npm run build` (clean Vite production bundle).
- Dependency boundary check ensuring `src/game/` has zero React/R3F imports.

### C. Manual Browser Verification Checklist
- Open desktop (`1440×900`) and narrow laptop/mobile viewports.
- Confirm Zumi & Ken render identically to approved designs (head silhouettes, eyes, Ken's V6 skull & halo, wings, Zumi's horns/star/ruff/tail).
- Verify 10+ minutes of **hands-off observation**: both characters wander, pause, look around, approach/greet/ignore each other, and respond to day/night.
- Test Mode A ↔ Mode B camera transitions, collision avoidance, zoom/pitch limits, and character focus shortcuts.
- Test frame rate, WebGL console cleanliness (zero shader warnings/errors), and save/reload persistence.

---

## 18. Development Milestones

### Milestone 1 — Core Playable Living Slice *(Tightly Scoped First Playable — Correction #6)*
- **Scope Rule:** Prove the **playable living-world core first** with clean, minimal blockout terrain and simple placeholder landmarks. **Do NOT invest heavily in detailed foliage, complex water shaders, weather FX, spatial audio, or prop dressing in Milestone 1** — all heavy environmental artistry belongs in Milestone 2+.
- **Objectives:** Establish the clean decoupled architecture, connected blockout valley, both approved characters alive in the world, deterministic simulation clock, player movement, non-conflicting hybrid camera, autonomous wandering, basic animations, and 2 contextual interactions.
- **Required Systems:** `SeededRng` (independent streams for world/Zumi/Ken/social/weather), `SimulationEngine` (`FIXED_DT = 1/60`, `MAX_CATCHUP_STEPS = 4`, `visibilitychange` pause/resume), `WorldClock` (basic time value), `TerrainHeightfield`, `ZoneRegistry` (6 simple blockout ground regions + minimal landmarks), `CollisionWorld`, `NavGrid` + A* + `Steering`, basic `UtilityBrain` (`wander`, `idle`, `look`, `notice player`, `greet`), `PlayerController`, `HybridCamera` + `InputRouter` (separate Follow & Observation bindings), `ZumiAdapter`, `KenAdapter`, `InteractionRegistry` (`Pet`, `Call/Beckon`), `backups/zumi-approved-locked/` snapshot + `scripts/verify-ken-skull.mjs` (SHA-256 + MD5 + byte check).
- **Explicitly Deferred to Milestone 2+:** High-detail trees/grass/flowers, pond water shader, campfire/lantern lighting polish, dynamic weather, spatial audio bed, deep memory/relationship simulation, and full journal/settings UI.
- **Dependencies:** Final approval of this revised Phase 0 Blueprint; verified immutable backup of `src/characters/zumi/`.
- **Deliverables:** Playable vertical slice booting straight into the clean blockout valley with approved Zumi & Ken wandering independently via seeded RNG, player companion movement, Follow/Observation cameras with non-conflicting controls, and `Pet` / `Call` interactions.
- **Acceptance Criteria:**
  - `backups/zumi-approved-locked/manifest.sha256` verified and read-only.
  - `scripts/verify-ken-skull.mjs` passes (`12,623 B`, SHA-256 `a04b1a03376404b2ff8b7f54453f1814d8fe2f85f2b1b95699107c948c5e3348`, MD5 `3d7d595b383f82035e06107cf7697547`).
  - Both approved characters match reference design (no redesign, zero geometry changes).
  - Player walks smoothly across all 6 blockout zones without falling through terrain or clipping.
  - Mode A ↔ Mode B transitions are smooth with zero input conflicts or leaked held keys.
  - Tabbing away and back (`visibilitychange`) pauses cleanly and resumes without teleporting or catch-up spikes.
  - With zero player input for 3 minutes, both characters autonomously move, pause, look around, and occasionally notice each other using independent RNG streams.
  - Both contextual interactions (`Pet`, `Call/Beckon`) work cleanly.
- **Automated Tests:** Skull hash check (SHA-256 + MD5 + bytes), Zumi backup manifest check, `SeededRng` determinism/stream-isolation test, fixed-timestep catch-up clamp test, Terrain/NavGrid connectivity test, headless 10-minute AI soak test, `tsc --noEmit`, `npm run build`.
- **Manual Browser Tests:** Visual parity check of Zumi & Ken, camera mode input isolation check, tab-switch pause/resume check, 3-minute autonomous watch test, console error check, fps check.

### Milestone 2 — Living Environment, Atmosphere & Day/Night
- **Objectives:** Bring all 6 zones (Cozy Home, Open Meadow, Pond, Garden, Woodland, Scenic Lookout) to cohesive stylised visual craft with atmosphere and sound.
- **Required Systems:** Full zone props, instanced grass/flowers, stylised Pond water, dynamic sky/lighting day/night cycle, `WeatherSystem` (clear, breeze, light rain, dusk fireflies), `SpatialAudioEngine` + `AmbienceBed`.
- **Dependencies:** Milestone 1.
- **Deliverables:** Atmospheric 6-zone valley with shifting light, weather, and subtle spatial soundscape.
- **Acceptance Criteria:** All 6 zones feel distinct yet cohesive; dusk/night remain clearly readable; ambient audio blends smoothly across zone boundaries; target frame rate holds on Medium preset.
- **Automated Tests:** Weather state transitions, clock wraparound, draw-call/instance count sanity checks.
- **Manual Browser Tests:** Full day/night cycle walkthrough (or debug time scrub), rain/firefly visual check, audio panning/fade check.

### Milestone 3 — Deep Autonomy, Memory & Friendship
- **Objectives:** Transform basic wandering into rich, non-robotic living characters with evolving friendship.
- **Required Systems:** Full `NeedsSystem`, `EmotionSystem`, `MemorySystem`, full `BehaviourRegistry`, `RelationshipSystem`, `SocialDirector`, `RoutineMemory`.
- **Dependencies:** Milestone 2.
- **Deliverables:** Zumi and Ken exhibit greetings, following, play-tag, resting near each other, investigating objects together, emotional contagion, occasional independence, and learned favorite spots.
- **Acceptance Criteria:** Hands-off 15-minute observation reveals varied, non-repetitive routines; characters accept and occasionally decline social/play invites; personalities feel clearly distinct.
- **Automated Tests:** 1,000-hour headless simulation soak test measuring behaviour entropy, mood bounds, affinity drift, and zero deadlocks.
- **Manual Browser Tests:** Uninterrupted 15-minute watch test via Mode B observation camera; verify play invites, shared rests, and player-call variability.

### Milestone 4 — Companion Activities & Unified World Interactions
- **Objectives:** Deepen meaningful player participation without turning the game into a chore checklist.
- **Required Systems:** `InteractionRegistry` activities (toss ball/fetch, offer snack, water garden beds, light lanterns, sit at Lookout/pond bank), subtle diegetic feedback FX & foley.
- **Dependencies:** Milestone 3.
- **Deliverables:** Extensible activity modules that both the player and autonomous characters can discover and use.
- **Acceptance Criteria:** Tossing a toy or watering a garden bed triggers natural autonomous reactions from Zumi/Ken; zero UI modal clutter; every interaction respects reservation locks.
- **Automated Tests:** Reservation lock contention tests, activity precondition/cooldown tests.
- **Manual Browser Tests:** Full interaction pass across every zone and activity, verifying clean positioning and no clipping.

### Milestone 5 — Persistence, Polish & Animation Craft
- **Objectives:** Lock in long-term save reliability, polish visual/animation gaps, and tune performance/UX.
- **Required Systems:** `PersistenceManager` (schema v1, validation, backup recovery, autosave), `JournalPanel` (optional discovered zones & memories), `PauseDrawer` (settings/quality presets/audio), non-destructive Zumi `ZumiTail.tsx` hook fix, optional Zumi locomotion polish (without changing approved designs), reduced-motion & focus/contrast polish.
- **Dependencies:** Milestone 4.
- **Deliverables:** Complete, persistent, polished living-world build with quality presets and graceful save recovery.
- **Acceptance Criteria:** Save/reload restores day/time, positions, weather, discovered zones, garden state, memories, and relationship bond accurately; corrupt save recovers gracefully; stable fps across Low/Medium/High.
- **Automated Tests:** Full persistence round-trip, corruption fallback, migration tests, `tsc --noEmit`, `npm run build`.
- **Manual Browser Tests:** Reload/persistence test, Low/Medium/High quality preset check, keyboard/accessibility check, final visual sign-off on Zumi & Ken.

---

## 19. Technical Risks & Mitigations

| Risk | Severity | Mitigation |
| :--- | :---: | :--- |
| **Accidental modification of approved characters / Ken V6 skull** | **Critical** | Automated byte + SHA-256 + MD5 pre-build check (`12,623 B`, `a04b1a033764...`, `3d7d595b383f...`), read-only boundary rule, adapter pattern, immutable `backups/zumi-approved-locked/` snapshot with `manifest.sha256` before any code work. |
| **Zumi lacks articulated walk/run leg cycles** | **Medium** | Ken's `KenLegs` already has a 4-beat gait; Zumi initially uses expressive squash/hop root motion in `ZumiAdapter.tsx`, keeping the geometry untouched. Plan non-destructive leg pivot articulation as a later polish task. |
| **`ZumiTail.tsx` Rules of Hooks bug (L79/84)** | **Low–Med** | Fix strictly once approved by moving `useMemo` above `if (!visible) return null;`. |
| **Simulation tightly coupled to React causing frame drops** | **High** | Enforce pure TS `src/game/` with zero React imports; pass mutable refs to `useFrame`; throttle UI snapshots to ≤10 Hz. |
| **Characters feeling robotic or repetitive** | **High** | Softmax top-K choice, commit hysteresis, cooldown decay, personality skew, episodic memory, deliberate occasional independence. |
| **Overlapping/clipping during shared interactions** | **Medium** | Agent-to-agent separation steering + `InteractionSlot` reservations on all objects and rest spots. |
| **Laptop GPU overload (shadows / grass / draw calls)** | **Medium** | `InstancedMesh` foliage, single directional shadow map, DPR cap, explicit quality presets, zero post-processing by default. |
| **Save corruption losing relationship progress** | **Medium** | Runtime validation, range clamping, atomic write + backup rotation, quarantine on unrecoverable data. |

---

## 20. Recommended Implementation Order

Execute strictly in this order **after Phase 0 blueprint approval**:

1. **Freeze & Safety Net:** Create and verify the immutable `backups/zumi-approved-locked/` snapshot (`manifest.sha256`, `chmod -R a-w`) and add the automated Ken V6 skull integrity check script (`scripts/verify-ken-skull.mjs` — SHA-256 + MD5 + byte count).
2. **Headless Core (`src/game/core/` + `world/TerrainHeightfield.ts`):** Implement `SimulationEngine`, `WorldClock`, `SeededRng`, `TerrainHeightfield`, `ZoneRegistry`, and `CollisionWorld` with unit tests.
3. **Navigation & Motion (`src/game/navigation/`):** Implement `NavGrid`, A*, `PathSmoother`, `Steering`, and `LocomotionSolver`.
4. **Character Adapters (`src/render/characters/`):** Mount preserved `ZumiCharacter` and `KenCharacter` inside `ZumiAdapter` and `KenAdapter` with unified `CharacterAnimContract` and terrain grounding.
5. **Player & Hybrid Camera:** Build `PlayerController`, `CompanionAvatar`, and `HybridCamera` (Mode A Follow + Mode B Free Observation + collision safety).
6. **Basic Living AI & Interaction Slice:** Add starter `UtilityBrain` (wander, idle, look, notice player) and `InteractionRegistry` (Pet, Call/Beckon) → **Verify Milestone 1 Playable Build**.
7. **Full Environment, Atmosphere & Audio:** Dress all 6 connected zones, instanced grass, Pond water, day/night lighting, weather, and Web Audio ambience → **Verify Milestone 2**.
8. **Deep Autonomy, Memory & Relationship:** Complete `NeedsSystem`, `EmotionSystem`, `MemorySystem`, `RelationshipSystem`, `SocialDirector`, and `RoutineMemory` → **Verify Milestone 3**.
9. **Activities & World Influence:** Add extensible companion activities (toys, snacks, garden, lanterns, seating) → **Verify Milestone 4**.
10. **Persistence, UI Polish & Hardening:** Wire `PersistenceManager`, minimal diegetic HUD, `PauseDrawer` (quality/audio), `ZumiTail` hook fix, and full automated + manual verification → **Verify Milestone 5**.

---

*End of Phase 0 Technical Architecture Blueprint. Awaiting explicit approval before beginning Milestone 1 implementation.*
