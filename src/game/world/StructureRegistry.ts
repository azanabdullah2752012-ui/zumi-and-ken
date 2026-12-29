import { getTerrainHeight } from './TerrainHeightfield';

/**
 * Single source of truth for the 4 explorable Phase R4 structures:
 * Cozy Home, Woodland Cottage, Garden Shelter, and Scenic Lookout.
 *
 * Pure TypeScript — shared by NavGrid (1.0m cells), SimulationEngine collision,
 * and ExplorableStructures.tsx rendering (including automatic roof cutaway indoors).
 */
export interface RectObstacle {
  x: number;
  z: number;
  halfW: number;
  halfD: number;
}

export type StructureId = 'cozy_home' | 'woodland_cottage' | 'garden_shelter' | 'scenic_lookout';

export interface StructureDef {
  id: StructureId;
  name: string;
  cx: number;
  cz: number;
  width: number;
  depth: number;
  wallThick: number;
  wallHeight: number;
  doorWidth: number;
  doorSide: 'south' | 'north';
  /** World-space point directly in front of the doorway (outside). */
  doorOutside: [number, number];
  /** World-space point comfortably inside the structure. */
  interiorCenter: [number, number];
  walls: RectObstacle[];
}

function buildHollowRectWalls(
  cx: number,
  cz: number,
  width: number,
  depth: number,
  t: number,
  doorWidth: number,
  doorSide: 'south' | 'north',
  includeSideWalls = true
): RectObstacle[] {
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const ht = t * 0.5;
  const walls: RectObstacle[] = [];

  if (doorSide === 'south') {
    // Solid north back wall
    walls.push({ x: cx, z: cz - hd + ht, halfW: hw, halfD: ht });
    // South front wall split around centered doorway
    const segW = (width - doorWidth) * 0.5;
    if (segW > 0.05) {
      walls.push({ x: cx - hw + segW * 0.5, z: cz + hd - ht, halfW: segW * 0.5, halfD: ht });
      walls.push({ x: cx + hw - segW * 0.5, z: cz + hd - ht, halfW: segW * 0.5, halfD: ht });
    }
  } else {
    // Solid south back wall
    walls.push({ x: cx, z: cz + hd - ht, halfW: hw, halfD: ht });
    // North front wall split around centered doorway
    const segW = (width - doorWidth) * 0.5;
    if (segW > 0.05) {
      walls.push({ x: cx - hw + segW * 0.5, z: cz - hd + ht, halfW: segW * 0.5, halfD: ht });
      walls.push({ x: cx + hw - segW * 0.5, z: cz - hd + ht, halfW: segW * 0.5, halfD: ht });
    }
  }

  if (includeSideWalls) {
    walls.push({ x: cx - hw + ht, z: cz, halfW: ht, halfD: hd - t });
    walls.push({ x: cx + hw - ht, z: cz, halfW: ht, halfD: hd - t });
  }
  return walls;
}

export const STRUCTURES: readonly StructureDef[] = [
  {
    id: 'cozy_home',
    name: 'Cozy Home',
    cx: -14,
    cz: -11.5,
    width: 7.4,
    depth: 6.2,
    wallThick: 0.34,
    wallHeight: 3.1,
    doorWidth: 2.6,
    doorSide: 'south',
    doorOutside: [-14, -7.2],
    interiorCenter: [-14, -11.5],
    walls: buildHollowRectWalls(-14, -11.5, 7.4, 6.2, 0.34, 2.6, 'south', true),
  },
  {
    id: 'woodland_cottage',
    name: 'Woodland Cottage',
    cx: 16.5,
    cz: -13.5,
    width: 6.0,
    depth: 5.2,
    wallThick: 0.32,
    wallHeight: 2.85,
    doorWidth: 2.4,
    doorSide: 'south',
    doorOutside: [16.5, -9.8],
    interiorCenter: [16.5, -13.5],
    walls: buildHollowRectWalls(16.5, -13.5, 6.0, 5.2, 0.32, 2.4, 'south', true),
  },
  {
    id: 'garden_shelter',
    name: 'Garden Shelter',
    cx: -11.2,
    cz: 14.0,
    width: 5.8,
    depth: 4.4,
    wallThick: 0.26,
    wallHeight: 2.7,
    doorWidth: 5.0,
    doorSide: 'north',
    doorOutside: [-11.2, 10.6],
    interiorCenter: [-11.2, 14.0],
    // Open-air pergola: solid back lattice wall + open front/sides
    walls: [
      { x: -11.2, z: 14.0 + 2.2 - 0.13, halfW: 2.9, halfD: 0.13 },
    ],
  },
  {
    id: 'scenic_lookout',
    name: 'Scenic Lookout',
    cx: 0,
    cz: -22.5,
    width: 6.8,
    depth: 5.8,
    wallThick: 0.24,
    wallHeight: 3.1,
    doorWidth: 4.2,
    doorSide: 'south',
    doorOutside: [0, -18.5],
    interiorCenter: [0, -22.5],
    // Open pavilion with low back railing & side rails (wide open front facing the valley)
    walls: [
      { x: 0, z: -22.5 - 2.9 + 0.12, halfW: 3.4, halfD: 0.12 },
      { x: -3.4 + 0.12, z: -22.5, halfW: 0.12, halfD: 2.7 },
      { x: 3.4 - 0.12, z: -22.5, halfW: 0.12, halfD: 2.7 },
    ],
  },
];

/** Flat list of every solid wall box across all 4 structures. */
export const STRUCTURE_WALLS: readonly RectObstacle[] = STRUCTURES.flatMap((s) => s.walls);

/** Resolves circle-vs-AABB sliding collision against all structure walls. */
export function resolveStructureWalls(x: number, z: number, radius: number): [number, number] {
  let rx = x;
  let rz = z;
  for (const w of STRUCTURE_WALLS) {
    const closestX = Math.max(w.x - w.halfW, Math.min(w.x + w.halfW, rx));
    const closestZ = Math.max(w.z - w.halfD, Math.min(w.z + w.halfD, rz));
    const dx = rx - closestX;
    const dz = rz - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq < radius * radius) {
      if (distSq > 0.00001) {
        const d = Math.sqrt(distSq);
        const push = radius - d;
        rx += (dx / d) * push;
        rz += (dz / d) * push;
      } else {
        // Point inside AABB: eject along shallowest axis
        const penX = w.halfW + radius - Math.abs(rx - w.x);
        const penZ = w.halfD + radius - Math.abs(rz - w.z);
        if (penX < penZ) {
          rx = w.x + (rx < w.x ? -(w.halfW + radius) : w.halfW + radius);
        } else {
          rz = w.z + (rz < w.z ? -(w.halfD + radius) : w.halfD + radius);
        }
      }
    }
  }
  return [rx, rz];
}

/** Returns the structure containing (x, z) if inside (with optional margin for roof fade). */
export function getStructureAt(x: number, z: number, pad = 0.6): StructureDef | null {
  for (const s of STRUCTURES) {
    if (Math.abs(x - s.cx) <= s.width * 0.5 + pad && Math.abs(z - s.cz) <= s.depth * 0.5 + pad) {
      return s;
    }
  }
  return null;
}

/**
 * Returns the exact walkable floor surface height at (x, z), accounting for
 * raised wood floors & stone terraces inside all 4 structures so players and
 * pets NEVER sink or walk through floors.
 */
export function getWalkableFloorHeight(x: number, z: number): number {
  const ground = getTerrainHeight(x, z);
  // 1. Cozy Home raised wood floor (top = homeY + 0.08)
  if (Math.abs(x + 14) <= 3.7 && Math.abs(z + 11.5) <= 3.1) {
    return Math.max(ground, getTerrainHeight(-14, -11.5) + 0.08);
  }
  // 2. Woodland Cottage raised wood floor (top = cottageY + 0.08)
  if (Math.abs(x - 16.5) <= 3.0 && Math.abs(z + 13.5) <= 2.6) {
    return Math.max(ground, getTerrainHeight(16.5, -13.5) + 0.08);
  }
  // 3. Garden Shelter stone floor (top = shelterY + 0.05)
  if (Math.abs(x + 11.2) <= 2.9 && Math.abs(z - 14.0) <= 2.2) {
    return Math.max(ground, getTerrainHeight(-11.2, 14.0) + 0.05);
  }
  // 4. Scenic Lookout octagonal stone terrace (cylinder y=0.08, height=0.56 -> top = lookoutY + 0.36)
  if (Math.hypot(x - 0, z + 22.5) <= 4.15) {
    return Math.max(ground, getTerrainHeight(0, -22.5) + 0.36);
  }
  // 5. Pond Curved Wooden Arch Bridge (center 7.4, 5.2, yaw -0.58)
  const bdx = x - 7.4;
  const bdz = z - 5.2;
  const bc = Math.cos(0.58);
  const bs = Math.sin(0.58);
  const blx = bdx * bc - bdz * bs;
  const blz = bdx * bs + bdz * bc;
  if (Math.abs(blx) <= 1.85 && Math.abs(blz) <= 1.0) {
    const archY = 0.28 + Math.cos((blx / 1.8) * Math.PI * 0.45) * 0.44;
    return Math.max(ground, archY);
  }
  // 6. Lake Wooden Pier deck (center 11.2, 12.1, top = 0.28)
  if (Math.hypot(x - 11.2, z - 12.1) <= 1.65) {
    return Math.max(ground, 0.28);
  }
  return ground;
}
