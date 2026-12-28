# Product Specification: Zumi & Ken's Little World

## Overview

**Zumi & Ken's Little World** is a cozy, browser-based virtual companion experience built around two original Lumori creatures: **Zumi** and **Ken**. It prioritizes warm atmosphere, gentle pacing, and spontaneous companionship over punishing survival mechanics.

## Target Audience

- Players who enjoy low-stress virtual pets, cozy life sims, and expressive animated companions.
- Casual returning users who drop in for 2–5 minute sessions without wanting pets to suffer from harsh neglect penalties.

## Core Characters

| Character | Species | Personality | Signature Abilities |
| :--- | :--- | :--- | :--- |
| **Zumi** | Fluffy Lumori | Cheerful, affectionate, curious, playful | Night Glow, short float bursts, Mood Magic; **Space** `Beam` & `Float` |
| **Ken** | Void Lumori | Mischievous, curious, loyal, protective | Void Manipulation, floating halo, energy wings; **Void** `Slash` & `Pulse` |

## Live Gameplay Loops

### 1. Default Experience — 3D Meadow (`MeadowWorld.tsx`)
- **Earth** (both pets): Picnic blanket, campfire, pier, butterflies/fireflies, ball fetch, soap bubbles, tossable treats, pet rubbing/clicking, chase zoomies, cuddle, and nap.
- **Void** (Ken solo): Obsidian crystal sanctuary with spawning shadow wisps cleared via `Slash` or AoE `Pulse`.
- **Space** (Zumi solo): Star deck with bouncy moon pads and collectible cosmic orbs using `Beam` and `Float`.

### 2. Home View — 3D Room (`?room3d=1`) & Classic 2D Home (`?legacy2d=1`)
- Care loop across **Bedroom**, **Play Area**, and **Garden**: pet, feed 6 themed snacks (`Star Milk`, `Void Macaron`, `Moon Cookie`, `Berry Tart`, `Honey Fish`, `Dream Cupcake`), play with 5 toys (`Yarn Ball`, `Mystery Box`, `Soap Bubbles`, `Void Feather`, `Star Mobile`), trigger 5 duo events (`chase`, `mischief`, `cuddle`, `magic`, `box`), toggle sleep/wake, and interact with room props.
- Spend **Stardust** on room decor (`Fairy Lights`, `Lavender Star Rug`, `Ken's Cozy Box`, `Sprout Planter`, `Crescent Pillow`, `Cloud Cushions`, `Chime Music Box`, `Picnic Blanket`, `Moon Lanterns`).

### 3. Floating Island — 3D Sanctuary (`?sanctuary=1`, `SanctuaryGame.tsx`)
- WASD / Arrow movement + Space double-jump across 5 elevated platforms.
- **Star Rush** (30s falling star catcher with combo multiplier and saved best score).
- **Sky Course** (25s platforming time trial to the golden shard with saved best time).
- **Star Hoop** ball scoring shot and collectible island shards.
- Switch active playable pet (`Tab`), cuddle (`F`), Star Milk (`E`), Void Macaron (`Q`), Ball Hoop (`R`), nap (`Z`).

### 4. Memories & Progression
- Interactions earn **Stardust** and **Bond XP** (`60 + (bondLevel - 1) * 30` per level in `App.tsx`).
- Notable events are recorded in a rolling diary log (latest **30** memories) inside **Settings → Diary**.

## Non-Punishing Design Principles

- Offline hunger/energy decay is capped at **180 minutes** with welcoming floors (`15` on load).
- Auto day/night cycle is optional; players can manually cycle Morning, Day, Sunset, and Twilight.
- Includes `soundEnabled`, `autonomyLevel`, and `reducedMotion` settings (note: `autonomyLevel` and `reducedMotion` are currently applied in the room views, not yet wired into `MeadowWorld` or `SanctuaryGame`).

## Technical Architecture

- **Lazy-loaded 3D**: Core HUD/state load immediately while `MeadowWorld`, `Room3DScene`, `SanctuaryGame`, and `CharacterStudio3D` are code-split via `React.lazy`.
- **Client-side persistence (`localStorage`)**:
  - Core game state: `zumi_ken_little_world_v1`
  - Sanctuary high scores: `zumi_ken_best_star_rush_v1`, `zumi_ken_best_sky_course_v1`
- **No backend required**: Runs entirely as a static Vite build.

## Unmounted / Prototype Features (Not Live)

The following files exist in `src/sanctuary3d/` but are **not imported** by `App.tsx` or `SanctuaryGame.tsx`:
- `useSanctuaryGame.ts`, `sanctuaryTypes.ts`, `Sanctuary3D.tsx`, `SanctuaryIslandProps.tsx`
- Contain earlier prototypes for rotating Sanctuary quests (`pet`, `ball`, `feed`, `star_catch`), fetch streak tracking, and 3D island decor unlocks (`Cloud Bed`, `Fairy Lanterns`, `Moon Arch`, `Crystal Shrine`), using `localStorage["zumi_ken_sanctuary3d_meta_v1"]`.

## Priority Roadmap

1. **Unify simulation & state**: Stop `App.tsx`'s background interval when `MeadowWorld` / `SanctuaryGame` is active, sync sleep state, and guard `useFrame` pickups against double-firing.
2. **Unified in-app navigation**: Add a clean switcher for Meadow 3D, 3D Room, Classic 2D Home, Sanctuary, and Studios; fix the `← 2D Room` back button label inside `SanctuaryGame.tsx`.
3. **Persistence hardening**: Throttle `localStorage` writes, exclude transient animation/bubble fields, add schema versioning, unify XP curve, and clear high-score keys on reset.
4. **Resolve dead code**: Either integrate the unmounted Sanctuary quest/decor prototype or remove the orphaned files.
5. **3D Zumi locomotion & utility AI**: Add articulated walk/run leg cycles to 3D Zumi and upgrade timer-based wandering to needs-driven behavior with obstacle avoidance.
6. **Stardust sinks & testing**: Make Stardust spendable in Meadow/Sanctuary and add Vitest + Playwright smoke tests.
