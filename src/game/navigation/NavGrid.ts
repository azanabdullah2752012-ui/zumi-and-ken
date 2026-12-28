import { WORLD_HALF_SIZE, isInsidePlayBounds } from '../world/TerrainHeightfield';
import type { RectObstacle } from '../world/StructureRegistry';

export interface CircleObstacle {
  x: number;
  z: number;
  radius: number;
}

/**
 * Lightweight 2D NavGrid + A* pathfinder.
 * Pure TypeScript — zero React/Three dependencies.
 * Phase R4 supports 1.0m cell resolution and hollow RectObstacle walls with open doorways.
 */
export class NavGrid {
  public readonly cellSize: number;
  public readonly cols: number;
  public readonly origin: number;
  private blocked: Uint8Array;

  constructor(obstacles: CircleObstacle[] = [], cellSize = 1.0, rectObstacles: readonly RectObstacle[] = []) {
    this.cellSize = cellSize;
    this.origin = -WORLD_HALF_SIZE;
    this.cols = Math.ceil((WORLD_HALF_SIZE * 2) / cellSize);
    this.blocked = new Uint8Array(this.cols * this.cols);

    const wallPad = Math.min(0.45, cellSize * 0.35);

    for (let gz = 0; gz < this.cols; gz++) {
      for (let gx = 0; gx < this.cols; gx++) {
        const [wx, wz] = this.gridToWorld(gx, gz);
        if (!isInsidePlayBounds(wx, wz)) {
          this.blocked[gz * this.cols + gx] = 1;
          continue;
        }
        let hit = false;
        for (const ob of obstacles) {
          if (Math.hypot(wx - ob.x, wz - ob.z) < ob.radius + 0.55) {
            hit = true;
            break;
          }
        }
        if (!hit) {
          for (const r of rectObstacles) {
            if (Math.abs(wx - r.x) < r.halfW + wallPad && Math.abs(wz - r.z) < r.halfD + wallPad) {
              hit = true;
              break;
            }
          }
        }
        if (hit) this.blocked[gz * this.cols + gx] = 1;
      }
    }
  }

  worldToGrid(x: number, z: number): [number, number] {
    const gx = Math.max(0, Math.min(this.cols - 1, Math.floor((x - this.origin) / this.cellSize)));
    const gz = Math.max(0, Math.min(this.cols - 1, Math.floor((z - this.origin) / this.cellSize)));
    return [gx, gz];
  }

  gridToWorld(gx: number, gz: number): [number, number] {
    return [
      this.origin + (gx + 0.5) * this.cellSize,
      this.origin + (gz + 0.5) * this.cellSize,
    ];
  }

  isWalkable(gx: number, gz: number): boolean {
    if (gx < 0 || gz < 0 || gx >= this.cols || gz >= this.cols) return false;
    return this.blocked[gz * this.cols + gx] === 0;
  }

  /** Projects any world point (e.g. near a wall or obstacle) onto the nearest walkable cell center. */
  findNearestWalkable(x: number, z: number): [number, number] {
    const [gx, gz] = this.worldToGrid(x, z);
    if (this.isWalkable(gx, gz)) return this.gridToWorld(gx, gz);
    for (let r = 1; r <= 6; r++) {
      let best: [number, number] | null = null;
      let bestDist = Infinity;
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
          const nx = gx + dx;
          const nz = gz + dz;
          if (!this.isWalkable(nx, nz)) continue;
          const [wx, wz] = this.gridToWorld(nx, nz);
          const d = Math.hypot(wx - x, wz - z);
          if (d < bestDist) {
            bestDist = d;
            best = [wx, wz];
          }
        }
      }
      if (best) return best;
    }
    return [0, 0];
  }

  findPath(startX: number, startZ: number, goalX: number, goalZ: number): [number, number][] {
    const [sx, sz] = this.worldToGrid(startX, startZ);
    const [ex, ez] = this.worldToGrid(goalX, goalZ);
    const total = this.cols * this.cols;
    const key = (x: number, z: number) => z * this.cols + x;

    const gScore = new Float32Array(total).fill(Infinity);
    const fScore = new Float32Array(total).fill(Infinity);
    const cameFrom = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);
    const open: number[] = [];

    const startK = key(sx, sz);
    const endK = key(ex, ez);
    gScore[startK] = 0;
    fScore[startK] = Math.hypot(ex - sx, ez - sz);
    open.push(startK);

    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414],
    ];

    let found = false;
    while (open.length > 0) {
      let bestIdx = 0;
      for (let i = 1; i < open.length; i++) {
        if (fScore[open[i]] < fScore[open[bestIdx]]) bestIdx = i;
      }
      const cur = open.splice(bestIdx, 1)[0];
      if (cur === endK) { found = true; break; }
      closed[cur] = 1;

      const cx = cur % this.cols;
      const cz = Math.floor(cur / this.cols);

      for (const [dx, dz, cost] of dirs) {
        const nx = cx + dx;
        const nz = cz + dz;
        if (!this.isWalkable(nx, nz)) continue;
        const nk = key(nx, nz);
        if (closed[nk]) continue;
        const tentative = gScore[cur] + cost;
        if (tentative < gScore[nk]) {
          cameFrom[nk] = cur;
          gScore[nk] = tentative;
          fScore[nk] = tentative + Math.hypot(ex - nx, ez - nz);
          if (!open.includes(nk)) open.push(nk);
        }
      }
    }

    if (!found) return [[goalX, goalZ]];
    const path: [number, number][] = [];
    let cur = endK;
    while (cur !== -1 && cur !== startK) {
      const cx = cur % this.cols;
      const cz = Math.floor(cur / this.cols);
      path.push(this.gridToWorld(cx, cz));
      cur = cameFrom[cur];
    }
    path.reverse();
    return path;
  }
}
