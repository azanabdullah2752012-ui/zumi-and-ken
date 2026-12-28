# Zumi & Ken — World Rebuild Roadmap

> **Status:** Planning Roadmap — **do not execute until explicitly approved.**
> **Golden Rule:** Never modify `src/characters/zumi/*`, `src/characters/ken/*`, `kenSkullGeometry.ts` (SHA-256 `a04b1a03...`), or any locked backup. Verify both `scripts/verify-ken-skull.mjs` and `backups/zumi-approved-locked/manifest.sha256` at the end of every phase.

---

## Phased Execution Order & Dependencies

```mermaid
flowchart TD
  R1["Phase R1: Controls, Camera-Relative Move & Reliable Calling"] --> R2["Phase R2: Articulated Player Companion"]
  R2 --> R3["Phase R3: Terrain, Paths, Bridge & Stylized Foliage"]
  R3 --> R4["Phase R4: 4 Explorable Buildings & Interiors"]
  R4 --> R5["Phase R5: Meaningful Activities, Shards & Duo Moments"]
  R5 --> R6["Phase R6: Persistence, Audio Foley & Final Polish"]
```

| Phase | Priority | Deliverables | Dependencies | Key Verification |
| :--- | :---: | :--- | :--- | :--- |
| **R1 — Controls & Calling Reliability** | **P0** | Camera-relative `WASD` in Mode A, toggleable Camera Lock (`V`), fix all 4 calling bugs (priority lock, live re-path, walkable goal projection, same-cell greet), tap `Q` / hold `Q` call-both, soft calling ripple FX. | Existing Milestone 2 | Headless calling tests (far, near, moving player, obstacle-edge) + live camera-orbit movement test. |
| **R2 — Player Companion Redesign** | **P0** | Replace capsule placeholder with full articulated `PlayerCompanion.tsx` (sculpted head, hair, tunic, capelet, arms/elbows, legs/knees, boots, satchel, hip lantern, idle/walk/run/jump/pet/call animations). | User choice on hair/palette & headwear | Visual side-by-side parity check next to Zumi & Ken across front/side/rear/3-quarter views. |
| **R3 — Cohesive Valley Terrain & Vegetation** | **P1** | Apply [NEW_ART_DIRECTION.md](./NEW_ART_DIRECTION.md): valley bowl hills, winding cobblestone paths, curved pond footbridge, rounded river boulders, multi-cluster fluffy tree canopies, crossed instanced grass tufts, lavender/hydrangea bushes, hanging wisteria. | R2 | Zero pop/clipping, draw-call budget check, Day/Golden/Night lighting check (confirm deep indigo night sky + stars!). |
| **R4 — 4 Explorable Structures & Interiors** | **P1** | Upgrade `NavGrid` to `1.0m` cells + doorway portals; build real hollow interiors with furniture, doors, lighting & collision for: **Cozy Home**, **Woodland Cottage**, **Garden Shelter**, **Scenic Lookout**. | R3 | Walk player + call Zumi & Ken smoothly through every doorway; zero wall clipping; camera pull-in check indoors. |
| **R5 — Meaningful Gameplay & Duo Moments** | **P1** | Contextual `[E]` prompt pill, **Tea Brewing**, **Garden Watering/Growth**, **Lantern Lighting**, **Lookout Telescope & Sit Together**, **Story Desk**, **12 Hidden Star Shards**, **Ball Fetch**, **Rain Shelter AI** (pets trot inside during rain!). | R4 | Full gameplay playthrough + 15-min autonomous observation verifying rain shelter & shared spots. |
| **R6 — Persistence, Foley & Polish** | **P2** | Reliable throttled `localStorage` autosave + `visibilitychange` flush + verified backup rotation (per Blueprint Section 15), indoor muffled ambience, footsteps & door creaks, optional Journal/Shard tracker, full QA & build check. | R5 | Round-trip reload test, corrupt-save fallback test, `tsc -b && vite build`, `0` console errors, Ken V6 + Zumi backup pass. |

---

## Non-Negotiable Acceptance Gates (Every Phase)
1. `node scripts/verify-ken-skull.mjs` → **PASS** (`12,623 B`, SHA-256 `a04b1a03376404b2ff8b7f54453f1814d8fe2f85f2b1b95699107c948c5e3348`).
2. `shasum -a 256 -c backups/zumi-approved-locked/manifest.sha256` → **19 / 19 `OK`**.
3. `npx tsc --noEmit && npm run build` → **exit code `0`**.
4. Live browser check at `http://localhost:5180/?world=1` → **0 `ConsoleErrors`**.

---

## Decisions Needed Before Starting Phase R1/R2
1. **Player Companion Look:** Warm chestnut hair + cream tunic + wisteria capelet *(recommended)*, or silver-lavender hair + navy cloak?
2. **Player Headwear:** Bare layered hair *(recommended)*, or rounded traveler beret/hood?
3. **Approval to start:** Begin **Phase R1 (Controls & Reliable Calling)** and **Phase R2 (Player Companion)** first?
