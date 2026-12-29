/**
 * Single source of truth for valley terrain height and soft bounds.
 * Pure TypeScript — shared by SimulationEngine, NavGrid, BlockoutValley, and HybridCamera.
 */
export const WORLD_HALF_SIZE = 36;
export const WORLD_PLAY_RADIUS = 31;

export function getTerrainHeight(x: number, z: number): number {
  // Subtle gentle rolling valley meadow + slightly raised scenic lookout ridge in the north
  const gentle = Math.sin(x * 0.085) * Math.cos(z * 0.085) * 0.55;
  const micro = Math.sin(x * 0.21 + 1.2) * Math.sin(z * 0.19 - 0.5) * 0.14;
  const lookoutDist = Math.hypot(x - 0, z + 21);
  const lookoutHill = Math.max(0, 1 - lookoutDist / 12) ** 2 * 2.4;
  // Carved tranquil valley lake in the east-south quadrant (dry bank at r >= 9.3m, submerged inside r < 8.8m)
  const pondDist = Math.hypot(x - 15.5, z - 9.5);
  const t = Math.max(0, Math.min(1, (9.8 - pondDist) / 2.2));
  const pondDip = t * t * (3 - 2 * t) * 1.45;
  // Flat clearing around Cozy Home (-14, -9) and central Open Meadow (0, 0)
  const homeFlat = Math.max(0, 1 - Math.hypot(x + 14, z + 9) / 8.5);
  const meadowFlat = Math.max(0, 1 - Math.hypot(x, z) / 8.0);
  const flatten = Math.max(homeFlat, meadowFlat);
  return (gentle + micro) * (1 - flatten * 0.8) + lookoutHill - pondDip;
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
