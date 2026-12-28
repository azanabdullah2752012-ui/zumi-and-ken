# Zumi & Ken's Little World

A cozy browser-based virtual pet home where **Zumi** (Fluffy Lumori) and **Ken** (Void Lumori) live, play, nap, and interact together across animated 2D and lazy-loaded Three.js 3D worlds.

## Features

- **Two expressive companions**: Zumi and Ken have distinct personalities, 9 moods (`happy`, `playful`, `curious`, `sleepy`, `hungry`, `grumpy`, `affectionate`, `mischievous`, `magical`), blinking, idle wandering, and spontaneous duo events (`chase`, `mischief`, `cuddle`, `magic`, `box`).
- **3D Meadow (Default View)**:
  - Three switchable sub-worlds: **Earth** (picnic blanket, campfire, pier, butterflies/fireflies), **Void** (Ken's obsidian sanctuary with shadow wisps, `Slash`, and `Pulse`), and **Space** (Zumi's celestial deck with bouncy moon pads, cosmic orbs, `Beam`, and `Float`).
  - Interactive ball fetch physics, soap bubbles, tossable treats, pet clicking/rubbing, chase zoomies, cuddle, and nap.
- **3D Room & Classic 2D Home**:
  - Three rooms (**Bedroom**, **Play Area**, **Garden**) with interactive objects (`lamp`, `plushie`, `box`, `yarn`, `watering_can`, `flowers`, `fountain`, `music_box`, `pillow`, `plant`), morning/day/sunset/twilight phases, feeding, toys, and Stardust-unlockable room decor.
  - Classic 2D home uses articulated SVG rigs (`ZumiRig` / `KenRig`) with 11 animation states (`idle`, `walk`, `run`, `jump`, `sleep`, `eat`, `play`, `happy`, `sad`, `curious`, `interact`).
- **3D Sanctuary Island (`?sanctuary=1`)**:
  - Floating island with **Star Rush** (30s falling star catcher), **Sky Course** (25s platforming time trial), **Star Hoop** ball game, collectible shards, and saved high scores (`Twilight`, `Day`, `Night` moods).
- **2D & 3D Character Studios**: Inspect rigs, procedural 3D meshes, part visibility toggles, lighting presets, and animation previews.
- **Persistence & Audio**: Progress saves automatically to `localStorage` with capped offline decay (`180` min). Sound effects are synthesized via Web Audio (`src/utils/sound.ts`) with no external audio files.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## View Modes (URL Query Params)

| Query Param | View Loaded |
| :--- | :--- |
| *(default)* | **Meadow 3D** (`Earth`, `Void`, `Space`) |
| `?room3d=1` | **3D Room** (Bedroom, Play Area, Garden) |
| `?legacy2d=1` | **Classic 2D Home** (articulated SVG rigs) |
| `?sanctuary=1` | **3D Sanctuary** (`Star Rush`, `Sky Course`, `Star Hoop`) |
| `?studio=1` | **2D Character Studio** |
| `?studio3d=1` | **3D Character Studio** |

> Note: Character Studios and Sanctuary are also accessible from **Settings → Zumi & Ken**. Switching between Meadow 3D, 3D Room, and Classic 2D Home currently uses URL query params (plus the 2D/3D toggle inside the room view).

## Known Limitations

- `App.tsx`'s background simulation interval runs concurrently with `MeadowWorld.tsx`, and `MeadowWorld.tsx` tracks its own local sleep state.
- **3D Zumi** currently uses torso breathing, chest ruff/tail sway, and hopping rather than an articulated walk/run leg cycle (unlike **3D Ken**).
- Legacy/unused Sanctuary files (`Sanctuary3D.tsx`, `SanctuaryIslandProps.tsx`, `useSanctuaryGame.ts`, `sanctuaryTypes.ts`) contain unmounted quest and 3D decor shop prototypes.
- Stardust is currently spendable only in the **3D Room / Classic 2D** Decor drawer.

## Project Structure

```text
src/
├── App.tsx                 # Main state, care actions, duo events, room simulation loop, view routing
├── main.tsx                # React entry point
├── styles.css              # Global styles
├── data/
│   └── catalog.ts          # Pet profiles, moods, foods, toys, decor, rooms, time phases
├── types/
│   └── pet.ts              # Shared TypeScript interfaces
├── utils/
│   ├── sound.ts            # Web Audio sound effects
│   └── storage.ts          # localStorage save/load with capped offline decay
├── components/             # HUD, TopBar, ActionDock, MoodStrip, RoomScene, SettingsModal, Studios, SVG Rigs
├── characters/             # Procedural 3D Zumi, Ken, and shared geometry/material modules
├── meadow3d/               # Default 3D Meadow world (Earth, Void, Space)
├── room3d/                 # 3D Room environment
├── sanctuary3d/            # Live SanctuaryGame.tsx (+ unmounted legacy Sanctuary3D prototype files)
└── studio3d/               # 3D Character Studio viewer & controls
public/
├── characters/             # 2D reference PNG poses for Zumi and Ken (unused in live SVG room rigs)
├── models/                 # Empty (all 3D models are procedural)
└── studio-refs/            # Reference images for character studio
world-guide/                # Lore, appearance, behavior, and habitat guides
```

## Tech Stack

- **React 18** + **TypeScript 5.7** + **Vite 6**
- **Three.js 0.170** (`@react-three/fiber`, `@react-three/drei`) for lazy-loaded 3D worlds and character models
- **Lucide React** for UI icons
