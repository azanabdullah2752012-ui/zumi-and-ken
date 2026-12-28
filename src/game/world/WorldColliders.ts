import type { CircleObstacle } from '../navigation/NavGrid';
import type { RectObstacle } from './StructureRegistry';

/**
 * Complete physical hitboxes matching every visible solid prop in LivingValley.tsx
 * and ExplorableStructures.tsx. Keeps all doorways, cobblestone paths, and bridge
 * walkways cleanly open so players and pets smoothly slide around objects instead
 * of walking through them.
 */
export const WORLD_CIRCLE_COLLIDERS: readonly CircleObstacle[] = [
  // ── All 15 Storybook Trees (trunk collision) ──
  { x: 14.5,  z: -11.0, radius: 0.55 },
  { x: 21.5,  z: -8.5,  radius: 0.50 },
  { x: 11.2,  z: -16.8, radius: 0.52 },
  { x: 22.8,  z: -17.0, radius: 0.56 },
  { x: 23.2,  z: -13.0, radius: 0.48 },
  { x: 9.4,   z: -18.5, radius: 0.50 },
  { x: -22.0, z: -16.0, radius: 0.55 },
  { x: -25.0, z: -8.0,  radius: 0.50 },
  { x: -21.5, z: 2.5,   radius: 0.48 },
  { x: -19.0, z: 16.0,  radius: 0.52 },
  { x: 24.0,  z: 14.0,  radius: 0.54 },
  { x: 22.5,  z: 2.0,   radius: 0.48 },
  { x: -8.5,  z: -24.0, radius: 0.54 },
  { x: 8.5,   z: -24.0, radius: 0.54 },
  { x: -16.5, z: -5.5,  radius: 0.44 },

  // ── All 7 Path Lantern Posts + Crossroads Signpost ──
  { x: -5.1, z: -6.1,  radius: 0.22 },
  { x: -8.7, z: -3.5,  radius: 0.22 },
  { x: 5.5,  z: 1.3,   radius: 0.22 },
  { x: -2.9, z: 5.7,   radius: 0.22 },
  { x: -7.0, z: 3.6,   radius: 0.22 },
  { x: -2.3, z: -13.0, radius: 0.22 },
  { x: 2.3,  z: -16.8, radius: 0.22 },
  { x: 2.6,  z: -2.8,  radius: 0.26 }, // Crossroads signpost

  // ── Pond River Boulders ──
  { x: 6.8,  z: 7.6,  radius: 0.62 },
  { x: 7.3,  z: 9.2,  radius: 0.48 },
  { x: 18.8, z: 6.8,  radius: 0.72 },
  { x: 17.4, z: 12.2, radius: 0.56 },
  { x: 10.4, z: 13.6, radius: 0.60 },

  // ── Scattered Meadow & Woodland Boulders ──
  { x: 12.4,  z: -10.4, radius: 0.68 },
  { x: 18.4,  z: -10.6, radius: 0.80 },
  { x: -18.2, z: 8.4,   radius: 0.72 },
  { x: -5.6,  z: 16.8,  radius: 0.62 },
  { x: 3.6,   z: 16.2,  radius: 0.75 },
  { x: 16.8,  z: 17.8,  radius: 0.70 },
  { x: -8.2,  z: -18.5, radius: 0.66 },
  { x: 8.8,   z: -19.2, radius: 0.78 },
  { x: 19.8,  z: -1.5,  radius: 0.58 },

  // ── Fallen Woodland Log (3 segments matching rotation 0.65 at 15.2, -11.4) ──
  { x: 14.4, z: -12.0, radius: 0.36 },
  { x: 15.2, z: -11.4, radius: 0.36 },
  { x: 16.0, z: -10.8, radius: 0.36 },

  // ── Cozy Home Interior Furniture ──
  { x: -15.4, z: -11.6, radius: 0.72 }, // Tea table

  // ── Woodland Cottage Interior Furniture ──
  { x: 18.15, z: -14.75, radius: 0.52 }, // Mushroom lamp table

  // ── Scenic Lookout Interior Fixtures ──
  { x: -1.4, z: -24.0,  radius: 0.44 }, // Beacon pedestal
  { x: 1.1,  z: -23.85, radius: 0.32 }, // Brass telescope tripod
];

/** Solid box colliders for Garden beds, fences, hearth, shelves & benches. */
export const WORLD_RECT_COLLIDERS: readonly RectObstacle[] = [
  // ── 2 Raised Garden Beds (-11, 10) ± 2.1 ──
  { x: -13.1, z: 10.0, halfW: 1.6, halfD: 0.9 },
  { x: -8.9,  z: 10.0, halfW: 1.6, halfD: 0.9 },
  // ── Garden Back Rustic Fence (-11, 7.9) ──
  { x: -11.0, z: 7.9, halfW: 4.3, halfD: 0.14 },

  // ── Cozy Home Interior Back Hearth & West Bookshelf ──
  { x: -14.0, z: -14.05, halfW: 1.08, halfD: 0.42 },
  { x: -17.2, z: -12.1,  halfW: 0.28, halfD: 0.96 },

  // ── Woodland Cottage North Herb Shelf ──
  { x: 15.6, z: -15.6, halfW: 1.12, halfD: 0.28 },
];
