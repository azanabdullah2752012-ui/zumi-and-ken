/**
 * Single source of truth for valley terrain height, exact lake basin math, and soft bounds.
 * Pure TypeScript — shared by SimulationEngine, NavGrid, CrystalLake, LivingValley, and HybridCamera.
 */
export const WORLD_HALF_SIZE = 96;
export const WORLD_PLAY_RADIUS = 88;

// Exact shared lake geometry constants — guarantees water NEVER floods dry banks!
export const LAKE_CENTER_X = 15.5;
export const LAKE_CENTER_Z = 9.5;
export const LAKE_WATER_Y = -0.35;
export const LAKE_SHORE_RADIUS = 9.8; // Bank crosses WATER_Y inside this radius
export const LAKE_BED_Y = -1.65;
export const LAKE_BOAT_MAX_R = 7.4;   // Strictly inside open water (zero rowing on land!)

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function getTerrainHeight(x: number, z: number): number {
  // Subtle gentle rolling valley meadow + slightly raised scenic lookout ridge in the north
  const gentle = Math.sin(x * 0.085) * Math.cos(z * 0.085) * 0.55;
  const micro = Math.sin(x * 0.21 + 1.2) * Math.sin(z * 0.19 - 0.5) * 0.14;
  const lookoutDist = Math.hypot(x - 0, z + 21);
  const lookoutHill = Math.max(0, 1 - lookoutDist / 12) ** 2 * 2.4;

  // Flat clearing around Cozy Home (-14, -9) and central Open Meadow (0, 0)
  const homeFlat = Math.max(0, 1 - Math.hypot(x + 14, z + 9) / 8.5);
  const meadowFlat = Math.max(0, 1 - Math.hypot(x, z) / 8.0);
  const cocoaFlat = Math.max(0, 1 - Math.hypot(x + 34, z - 24) / 11.0);
  const crystalFlat = Math.max(0, 1 - Math.hypot(x - 35, z + 26) / 11.0);
  const orchardFlat = Math.max(0, 1 - Math.hypot(x + 28, z + 32) / 11.0);
  const wellFlat = Math.max(0, 1 - Math.hypot(x + 6, z - 22) / 6.0);
  const cloudberryFlat = Math.max(0, 1 - Math.hypot(x - 60, z - 26) / 14.0);
  const waterfallFlat = Math.max(0, 1 - Math.hypot(x + 58, z + 14) / 13.0);
  const blossomFlat = Math.max(0, 1 - Math.hypot(x - 10, z - 62) / 14.0);
  const ridgeDist = Math.hypot(x, z + 68);
  const ridgeLift = Math.max(0, 1 - ridgeDist / 20) ** 2 * 5.2;
  const flatten = Math.max(homeFlat, meadowFlat, cocoaFlat, crystalFlat, orchardFlat, wellFlat, cloudberryFlat, waterfallFlat, blossomFlat);
  const distCenter = Math.hypot(x, z);
  const outerLift = Math.max(0, (distCenter - 58) / 30) ** 1.5 * 1.45;
  const landH = (gentle + micro) * (1 - flatten * 0.82) + lookoutHill + ridgeLift + outerLift * (1 - flatten * 0.85);

  // Mathematically exact lake bowl:
  //   r >= 12.0 -> normal rolling valley land
  //   r 9.8..12.0 -> gently levels to dry sandy bank (>= +0.08, strictly ABOVE LAKE_WATER_Y = -0.35!)
  //   r 7.2..9.8 -> smooth carve down into submerged pebble bed
  //   r <= 7.2 -> flat deep lake bed (-1.65)
  const lakeD = Math.hypot(x - LAKE_CENTER_X, z - LAKE_CENTER_Z);
  if (lakeD >= 12.8) return landH;

  const bankMask = 1 - smoothstep(10.0, 12.8, lakeD);
  const leveledBank = Math.max(0.14, landH) * (1 - bankMask) + 0.14 * bankMask;
  const bowl = 1 - smoothstep(7.0, 9.9, lakeD);
  return leveledBank * (1 - bowl) + LAKE_BED_Y * bowl;
}

export function isInsidePlayBounds(x: number, z: number): boolean {
  return Math.hypot(x, z) <= WORLD_PLAY_RADIUS;
}

export function clampToPlayBounds(x: number, z: number): [number, number] {
  const d = Math.hypot(x, z);
  if (d <= WORLD_PLAY_RADIUS || d === 0) return [x, z];
  const s = WORLD_PLAY_RADIUS / d;
  return [x * s, z * s];
}
