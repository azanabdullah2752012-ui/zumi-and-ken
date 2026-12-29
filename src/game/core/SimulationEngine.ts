import { createWorldRngBank, RngStream, WorldRngBank } from './SeededRng';
import { WorldClock } from './WorldClock';
import { WeatherSystem } from '../world/WeatherSystem';
import { CircleObstacle, NavGrid } from '../navigation/NavGrid';
import {
  clampToPlayBounds,
  getTerrainHeight,
  LAKE_BOAT_MAX_R,
  LAKE_CENTER_X,
  LAKE_CENTER_Z,
  LAKE_WATER_Y,
} from '../world/TerrainHeightfield';
import { getWalkableFloorHeight, STRUCTURE_WALLS, resolveStructureWalls } from '../world/StructureRegistry';
import { WORLD_CIRCLE_COLLIDERS, WORLD_RECT_COLLIDERS } from '../world/WorldColliders';
import { ZONES } from '../world/ZoneRegistry';

export const FIXED_DT = 1 / 60;
export const MAX_FRAME_DT = 0.1;
export const MAX_CATCHUP_STEPS = 4;
export const MIN_PET_SEP = 2.85;

export type PetId = 'zumi' | 'ken';
export type AgentBehavior = 'idle' | 'wander' | 'look' | 'notice_player' | 'greet' | 'come';
export type AgentAnimMode = 'idle' | 'walk' | 'run' | 'play' | 'eat' | 'sleep' | 'look';

export interface AgentState {
  id: PetId;
  x: number;
  y: number;
  z: number;
  prevX: number;
  prevY: number;
  prevZ: number;
  yaw: number;
  bank: number;
  speed: number;
  behavior: AgentBehavior;
  animMode: AgentAnimMode;
  timer: number;
  path: [number, number][];
  lookYaw: number;
  happyTimer: number;
  hopTimer: number;
  blinkSignal: number;
  lastSpeech: string | null;
  speechTimer: number;
  // Reliable calling state (Phase R1)
  callGoalX: number;
  callGoalZ: number;
  callAnchorX: number;
  callAnchorZ: number;
  callRepathTimer: number;
  comeWatchdog: number;
  staying: boolean;
}

export interface PlayerState {
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number;
  hopY: number;
  hopVel: number;
  sittingBenchId: string | null;
  ridingKen: boolean;
  inBoat: boolean;
}

export interface BoatState {
  x: number;
  z: number;
  yaw: number;
  speed: number;
}

export interface FetchBallState {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  chaserId: PetId | null;
  returning: boolean;
}

export const BLOCKOUT_OBSTACLES: CircleObstacle[] = [...WORLD_CIRCLE_COLLIDERS];

/**
 * Pure headless deterministic simulation engine for Milestone 1.
 * Zero React or Three.js dependencies.
 */
export class SimulationEngine {
  public readonly rngBank: WorldRngBank;
  public readonly clock: WorldClock;
  public readonly weather: WeatherSystem;
  public readonly navGrid: NavGrid;

  public paused = false;
  public accumulator = 0;
  public tickCount = 0;
  public elapsedSec = 0;

  public readonly player: PlayerState;
  public readonly agents: Record<PetId, AgentState>;

  // Phase R5 Interactive World State (pure TS, deterministic)
  public lanternsOn: boolean[] = [true, true, true, true, true, true, true];
  public gardenGrowth: number[] = [1, 1]; // 0=seedling, 1=sprout, 2=budding, 3=full bloom
  public mushroomLampOn = true;
  public hearthLit = true;
  public teaSteamTimer = 0;
  public collectedShards: Set<number> = new Set();
  public collectedChocolates: Set<number> = new Set();
  public chocoSteamTimer = 0;
  public wishBurstTimer = 0;
  public groupFollow = false;
  public bondPoints = 0;
  public heartBurst: Record<PetId, number> = { zumi: 0, ken: 0 };
  public storyIndex = 0;
  public ball: FetchBallState = {
    active: false,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    chaserId: null,
    returning: false,
  };
  public boat: BoatState = {
    x: 13.2,
    z: 10.6,
    yaw: 0.65,
    speed: 0,
  };

  constructor(seed = 20261228) {
    this.rngBank = createWorldRngBank(seed);
    this.clock = new WorldClock();
    this.weather = new WeatherSystem();
    this.navGrid = new NavGrid(BLOCKOUT_OBSTACLES, 1.0, [...STRUCTURE_WALLS, ...WORLD_RECT_COLLIDERS]);

    this.player = {
      x: 0,
      y: getTerrainHeight(0, 8),
      z: 8,
      yaw: Math.PI,
      speed: 0,
      hopY: 0,
      hopVel: 0,
      sittingBenchId: null,
      ridingKen: false,
      inBoat: false,
    };

    this.agents = {
      zumi: this.makeAgent('zumi', -2.6, 1.5, 0.2),
      ken: this.makeAgent('ken', 2.8, 0.6, -0.35),
    };
  }

  private makeAgent(id: PetId, x: number, z: number, yaw: number): AgentState {
    const y = getTerrainHeight(x, z);
    return {
      id,
      x,
      y,
      z,
      prevX: x,
      prevY: y,
      prevZ: z,
      yaw,
      bank: 0,
      speed: 0,
      behavior: 'idle',
      animMode: 'idle',
      timer: id === 'zumi' ? 2.5 : 4.2,
      path: [],
      lookYaw: yaw,
      happyTimer: 0,
      hopTimer: 0,
      blinkSignal: 0,
      lastSpeech: null,
      speechTimer: 0,
      callGoalX: x,
      callGoalZ: z,
      callAnchorX: x,
      callAnchorZ: z,
      callRepathTimer: 0,
      comeWatchdog: 0,
      staying: false,
    };
  }

  /** Pause & safely clear accumulated time when tab becomes hidden. */
  setPaused(nextPaused: boolean): void {
    this.paused = nextPaused;
    this.accumulator = 0;
  }

  /**
   * Advances simulation using fixed timestep with strict catch-up step limit.
   * Returns exact number of simulation ticks executed this frame.
   */
  advanceFrame(rawDt: number, playerInput: { x: number; z: number; sprint: boolean; jump: boolean; descend?: boolean }): number {
    if (this.paused) {
      this.accumulator = 0;
      return 0;
    }
    const clampedDt = Math.max(0, Math.min(MAX_FRAME_DT, Number.isFinite(rawDt) ? rawDt : 0));
    this.accumulator += clampedDt;

    let steps = 0;
    while (this.accumulator >= FIXED_DT && steps < MAX_CATCHUP_STEPS) {
      this.step(FIXED_DT, playerInput);
      this.accumulator -= FIXED_DT;
      steps++;
    }
    // Drop overflow past catch-up limit to prevent spiral-of-death lag spikes
    if (steps === MAX_CATCHUP_STEPS && this.accumulator > FIXED_DT) {
      this.accumulator = 0;
    }
    return steps;
  }

  /** Executes one deterministic fixed simulation tick (dt = FIXED_DT). */
  step(dt: number, playerInput: { x: number; z: number; sprint: boolean; jump: boolean; descend?: boolean }): void {
    this.tickCount++;
    this.elapsedSec += dt;
    this.clock.advance(dt);
    this.weather.advance(dt, this.rngBank.weatherRng);

    // 1. Player locomotion (ROWING BOAT, FLYING KEN, or walking on foot!)
    const mag = Math.hypot(playerInput.x, playerInput.z);
    if (this.player.inBoat) {
      const b = this.boat;
      if (mag > 0.05) {
        const nx = playerInput.x / Math.max(1, mag);
        const nz = playerInput.z / Math.max(1, mag);
        const rowSpd = playerInput.sprint ? 7.8 : 5.2;
        b.speed = lerp(b.speed, rowSpd, Math.min(1, dt * 4.5));
        let nextX = b.x + nx * b.speed * dt;
        let nextZ = b.z + nz * b.speed * dt;
        // Keep rowboat strictly inside carved open lake water (ZERO rowing on land!)
        const ldx = nextX - LAKE_CENTER_X;
        const ldz = nextZ - LAKE_CENTER_Z;
        const ld = Math.hypot(ldx, ldz);
        if (ld > LAKE_BOAT_MAX_R) {
          nextX = LAKE_CENTER_X + (ldx / ld) * LAKE_BOAT_MAX_R;
          nextZ = LAKE_CENTER_Z + (ldz / ld) * LAKE_BOAT_MAX_R;
        }
        b.x = nextX;
        b.z = nextZ;
        b.yaw = lerpAngle(b.yaw, Math.atan2(nx, nz), Math.min(1, dt * 4.5));
      } else {
        b.speed *= Math.pow(0.25, dt);
      }
      this.player.x = b.x;
      this.player.z = b.z;
      this.player.y = LAKE_WATER_Y + 0.16;
      this.player.yaw = b.yaw;
      this.player.speed = b.speed;
      this.player.hopY = 0;
    } else if (this.player.ridingKen) {
      const ken = this.agents.ken;
      ken.prevX = ken.x;
      ken.prevY = ken.y;
      ken.prevZ = ken.z;
      const airborne = this.player.hopY > 0.35;

      if (mag > 0.05) {
        const nx = playerInput.x / Math.max(1, mag);
        const nz = playerInput.z / Math.max(1, mag);
        const rideSpd = playerInput.sprint ? (airborne ? 16.5 : 12.8) : (airborne ? 11.2 : 8.4);
        ken.speed = rideSpd;
        let nextX = ken.x + nx * rideSpd * dt;
        let nextZ = ken.z + nz * rideSpd * dt;
        // When airborne, soar cleanly OVER houses, fences, trees & the Pond!
        if (!airborne) {
          [nextX, nextZ] = this.resolveObstacles(nextX, nextZ, 0.85);
        }
        [nextX, nextZ] = clampToPlayBounds(nextX, nextZ);
        ken.x = nextX;
        ken.z = nextZ;
        const wantYaw = Math.atan2(nx, nz);
        const diff = wrapAngle(wantYaw - ken.yaw);
        ken.yaw = lerpAngle(ken.yaw, wantYaw, Math.min(1, dt * 10));
        ken.bank = lerp(ken.bank, Math.max(-0.22, Math.min(0.22, -diff * 0.2)), Math.min(1, dt * 8));
        ken.animMode = playerInput.sprint || airborne ? 'run' : 'walk';
      } else {
        ken.speed = 0;
        ken.bank *= Math.pow(0.08, dt);
        ken.animMode = airborne ? 'play' : 'idle';
      }

      // Free winged flight: hold Space to ascend, Z/Ctrl to descend, gentle sky glide otherwise!
      if (playerInput.jump) {
        this.player.hopVel = lerp(this.player.hopVel, 7.2, Math.min(1, dt * 8));
        ken.hopTimer = 0.4;
      } else if (playerInput.descend) {
        this.player.hopVel = lerp(this.player.hopVel, -8.5, Math.min(1, dt * 9));
      } else if (this.player.hopY > 0.05) {
        // Soft floating winged glide when airborne
        this.player.hopVel = lerp(this.player.hopVel, -0.45, Math.min(1, dt * 6));
      } else {
        this.player.hopVel = 0;
      }
      this.player.hopY = Math.max(0, Math.min(18, this.player.hopY + this.player.hopVel * dt));
      if (this.player.hopY <= 0.01) {
        this.player.hopY = 0;
        if (!playerInput.jump) this.player.hopVel = 0;
      }

      const groundY = getWalkableFloorHeight(ken.x, ken.z);
      ken.y = groundY + this.player.hopY;
      // Keep rider seated cleanly ON TOP of Ken's back between his wings (never under his belly!)
      this.player.x = ken.x - Math.sin(ken.yaw) * 0.12;
      this.player.z = ken.z - Math.cos(ken.yaw) * 0.12;
      this.player.y = ken.y + 1.18;
      this.player.yaw = ken.yaw;
      this.player.speed = ken.speed;
    } else if (mag > 0.05) {
      if (this.player.sittingBenchId) this.player.sittingBenchId = null;
      const nx = playerInput.x / Math.max(1, mag);
      const nz = playerInput.z / Math.max(1, mag);
      const targetSpd = playerInput.sprint ? 8.2 : 5.4;
      this.player.speed = targetSpd;
      let nextX = this.player.x + nx * targetSpd * dt;
      let nextZ = this.player.z + nz * targetSpd * dt;
      [nextX, nextZ] = this.resolveObstacles(nextX, nextZ, 0.7);
      [nextX, nextZ] = clampToPlayBounds(nextX, nextZ);
      this.player.x = nextX;
      this.player.z = nextZ;
      const wantYaw = Math.atan2(nx, nz);
      this.player.yaw = lerpAngle(this.player.yaw, wantYaw, Math.min(1, dt * 11));
    } else {
      this.player.speed = 0;
    }

    if (!this.player.ridingKen && !this.player.inBoat && playerInput.jump && this.player.hopY <= 0.001) {
      if (this.player.sittingBenchId) this.player.sittingBenchId = null;
      this.player.hopVel = 6.2;
    }
    if (!this.player.ridingKen && !this.player.inBoat && (this.player.hopY > 0 || this.player.hopVel !== 0)) {
      this.player.hopVel -= 18 * dt;
      this.player.hopY += this.player.hopVel * dt;
      if (this.player.hopY <= 0) {
        this.player.hopY = 0;
        this.player.hopVel = 0;
      }
    }
    if (!this.player.ridingKen && !this.player.inBoat) {
      this.player.y = getWalkableFloorHeight(this.player.x, this.player.z);
    }
    if (this.teaSteamTimer > 0) this.teaSteamTimer = Math.max(0, this.teaSteamTimer - dt);
    if (this.chocoSteamTimer > 0) this.chocoSteamTimer = Math.max(0, this.chocoSteamTimer - dt);
    if (this.wishBurstTimer > 0) this.wishBurstTimer = Math.max(0, this.wishBurstTimer - dt);
    this.updateFetchBall(dt);

    // 2. Independent autonomous updates (skip Ken AI while being ridden!)
    this.updateAgent(this.agents.zumi, this.rngBank.zumiRng, dt);
    if (!this.player.ridingKen) {
      this.updateAgent(this.agents.ken, this.rngBank.kenRng, dt);
    }

    // 3. Hard non-clipping separation between Zumi & Ken
    const z = this.agents.zumi;
    const k = this.agents.ken;
    let dx = k.x - z.x;
    let dz = k.z - z.z;
    let dist = Math.hypot(dx, dz);
    if (dist < 0.001) { dx = 1; dz = 0; dist = 1; }
    if (dist < MIN_PET_SEP) {
      const push = (MIN_PET_SEP - dist) * (this.player.ridingKen ? 1.0 : 0.5);
      const nx = dx / dist;
      const nz = dz / dist;
      if (this.player.ridingKen) {
        [z.x, z.z] = clampToPlayBounds(z.x - nx * push, z.z - nz * push);
        z.y = getWalkableFloorHeight(z.x, z.z);
      } else {
        [z.x, z.z] = clampToPlayBounds(z.x - nx * push, z.z - nz * push);
        [k.x, k.z] = clampToPlayBounds(k.x + nx * push, k.z + nz * push);
        z.y = getWalkableFloorHeight(z.x, z.z);
        k.y = getWalkableFloorHeight(k.x, k.z);
      }
    }

    // 4. Physical collision between Player & Pets (zero walking through Zumi or Ken!)
    if (!this.player.ridingKen && !this.player.sittingBenchId && !this.player.inBoat) {
      for (const pet of [z, k]) {
        const minPlayerPet = 1.25;
        let pdx = this.player.x - pet.x;
        let pdz = this.player.z - pet.z;
        let pd = Math.hypot(pdx, pdz);
        if (pd < minPlayerPet) {
          if (pd < 0.001) { pdx = 1; pdz = 0; pd = 1; }
          const push = minPlayerPet - pd;
          const pnx = pdx / pd;
          const pnz = pdz / pd;
          let npx = this.player.x + pnx * push;
          let npz = this.player.z + pnz * push;
          [npx, npz] = this.resolveObstacles(npx, npz, 0.7);
          [npx, npz] = clampToPlayBounds(npx, npz);
          this.player.x = npx;
          this.player.z = npz;
          this.player.y = getWalkableFloorHeight(npx, npz);
        }
      }
    }
  }

  private resolveObstacles(x: number, z: number, pad: number): [number, number] {
    let rx = x;
    let rz = z;
    for (const ob of BLOCKOUT_OBSTACLES) {
      const dx = rx - ob.x;
      const dz = rz - ob.z;
      const d = Math.hypot(dx, dz);
      const minD = ob.radius + pad;
      if (d < minD) {
        const nx = d > 0.001 ? dx / d : 1;
        const nz = d > 0.001 ? dz / d : 0;
        rx = ob.x + nx * minD;
        rz = ob.z + nz * minD;
      }
    }
    // Slide cleanly along all rectangular prop colliders (Garden beds, fence, hearth, shelves)
    for (const w of WORLD_RECT_COLLIDERS) {
      const cx = Math.max(w.x - w.halfW, Math.min(w.x + w.halfW, rx));
      const cz = Math.max(w.z - w.halfD, Math.min(w.z + w.halfD, rz));
      const dx = rx - cx;
      const dz = rz - cz;
      const distSq = dx * dx + dz * dz;
      if (distSq < pad * pad) {
        if (distSq > 0.00001) {
          const d = Math.sqrt(distSq);
          rx += (dx / d) * (pad - d);
          rz += (dz / d) * (pad - d);
        } else {
          const penX = w.halfW + pad - Math.abs(rx - w.x);
          const penZ = w.halfD + pad - Math.abs(rz - w.z);
          if (penX < penZ) rx = w.x + (rx < w.x ? -(w.halfW + pad) : w.halfW + pad);
          else rz = w.z + (rz < w.z ? -(w.halfD + pad) : w.halfD + pad);
        }
      }
    }
    return resolveStructureWalls(rx, rz, pad);
  }

  private updateAgent(a: AgentState, rng: RngStream, dt: number): void {
    const isZumi = a.id === 'zumi';
    a.prevX = a.x;
    a.prevY = a.y;
    a.prevZ = a.z;
    if (a.happyTimer > 0) a.happyTimer = Math.max(0, a.happyTimer - dt);
    if (a.hopTimer > 0) a.hopTimer = Math.max(0, a.hopTimer - dt * 2.4);
    if (this.heartBurst[a.id] > 0) {
      this.heartBurst[a.id] = Math.max(0, this.heartBurst[a.id] - dt);
    }
    if (a.speechTimer > 0) {
      a.speechTimer -= dt;
      if (a.speechTimer <= 0) a.lastSpeech = null;
    }

    // ── Protected 'come' state: NEVER overwritten by idle timer! ──
    if (a.behavior === 'come') {
      a.comeWatchdog -= dt;
      a.callRepathTimer -= dt;

      // 1. Check direct arrival FIRST (fixes zero-length path deadlock!)
      const distToGoal = Math.hypot(a.callGoalX - a.x, a.callGoalZ - a.z);
      const distToPlayer = Math.hypot(this.player.x - a.x, this.player.z - a.z);
      if (distToGoal < 1.35 || distToPlayer < 2.55) {
        a.behavior = 'greet';
        a.path = [];
        a.speed = 0;
        a.happyTimer = 1.8;
        a.hopTimer = 0.85;
        a.timer = 3.2;
        a.lastSpeech = isZumi ? 'Hi!!' : '…You called?';
        a.speechTimer = 2.2;
        a.y = getWalkableFloorHeight(a.x, a.z);
        a.animMode = 'play';
        return;
      }

      // 2. Live re-path if player moved > 1.5m while pet is trotting over
      const playerMoved = Math.hypot(this.player.x - a.callAnchorX, this.player.z - a.callAnchorZ);
      if (a.callRepathTimer <= 0 && (playerMoved > 1.5 || a.path.length === 0)) {
        const side = isZumi ? -1.85 : 1.85;
        const [rawX, rawZ] = clampToPlayBounds(this.player.x + side, this.player.z + 1.8);
        const [safeX, safeZ] = this.navGrid.findNearestWalkable(rawX, rawZ);
        a.callGoalX = safeX;
        a.callGoalZ = safeZ;
        a.callAnchorX = this.player.x;
        a.callAnchorZ = this.player.z;
        a.path = this.navGrid.findPath(a.x, a.z, safeX, safeZ);
        a.callRepathTimer = 0.6;
      }

      // 3. Move along path OR direct fallback steering if same NavGrid cell
      const targetPt: [number, number] = a.path.length > 0 ? a.path[0] : [a.callGoalX, a.callGoalZ];
      const dx = targetPt[0] - a.x;
      const dz = targetPt[1] - a.z;
      const d = Math.hypot(dx, dz);
      if (a.path.length > 0 && d < 0.65) {
        a.path.shift();
      } else if (d > 0.05) {
        const moveSpd = isZumi ? 4.2 : 4.6;
        a.speed = moveSpd;
        const step = Math.min(d, moveSpd * dt);
        let nx = a.x + (dx / d) * step;
        let nz = a.z + (dz / d) * step;
        [nx, nz] = this.resolveObstacles(nx, nz, 0.85);
        [nx, nz] = clampToPlayBounds(nx, nz);
        a.x = nx;
        a.z = nz;
        const wantYaw = Math.atan2(dx, dz);
        const diff = wrapAngle(wantYaw - a.yaw);
        a.yaw += diff * Math.min(1, dt * 9);
        a.bank = lerp(a.bank, Math.max(-0.14, Math.min(0.14, -diff * 0.14)), Math.min(1, dt * 8));
      }

      // 4. Stuck watchdog failsafe (25s generous limit)
      if (a.comeWatchdog <= 0) {
        a.behavior = 'idle';
        a.path = [];
        a.timer = 2.5;
      }

      a.y = getWalkableFloorHeight(a.x, a.z);
      a.animMode = a.speed > 3.2 ? 'run' : 'walk';
      return;
    }

    // If pet is asked to Stay, gently sit/wait and look at the player
    if (a.staying) {
      a.speed = 0;
      a.path = [];
      const faceYaw = Math.atan2(this.player.x - a.x, this.player.z - a.z);
      a.yaw = lerpAngle(a.yaw, faceYaw, Math.min(1, dt * 4.5));
      a.y = getWalkableFloorHeight(a.x, a.z);
      a.animMode = a.happyTimer > 0 ? 'play' : 'idle';
      return;
    }

    // Group Stroll mode: trot happily beside the player wherever you explore!
    if (this.groupFollow && !this.player.ridingKen && !this.player.inBoat && !this.player.sittingBenchId) {
      const side = isZumi ? -2.2 : 2.2;
      const rightX = Math.cos(this.player.yaw);
      const rightZ = -Math.sin(this.player.yaw);
      const backX = -Math.sin(this.player.yaw);
      const backZ = -Math.cos(this.player.yaw);
      const [goalX, goalZ] = clampToPlayBounds(
        this.player.x + rightX * side + backX * 1.4,
        this.player.z + rightZ * side + backZ * 1.4
      );
      const dx = goalX - a.x;
      const dz = goalZ - a.z;
      const d = Math.hypot(dx, dz);
      if (d > 1.35) {
        const spd = d > 6.5 ? 5.6 : d > 3.2 ? 4.4 : 3.2;
        a.speed = spd;
        const step = Math.min(d, spd * dt);
        let nx = a.x + (dx / d) * step;
        let nz = a.z + (dz / d) * step;
        [nx, nz] = this.resolveObstacles(nx, nz, 0.85);
        [nx, nz] = clampToPlayBounds(nx, nz);
        a.x = nx;
        a.z = nz;
        const wantYaw = Math.atan2(dx, dz);
        a.yaw = lerpAngle(a.yaw, wantYaw, Math.min(1, dt * 8));
        a.y = getWalkableFloorHeight(a.x, a.z);
        a.animMode = spd > 4.0 ? 'run' : 'walk';
        return;
      } else {
        a.speed = 0;
        const faceYaw = Math.atan2(this.player.x - a.x, this.player.z - a.z);
        a.yaw = lerpAngle(a.yaw, faceYaw, Math.min(1, dt * 5));
        a.y = getWalkableFloorHeight(a.x, a.z);
        a.animMode = a.happyTimer > 0 ? 'play' : 'idle';
        return;
      }
    }

    a.timer -= dt;
    const distToPlayer = Math.hypot(this.player.x - a.x, this.player.z - a.z);

    // Decision evaluation when timer expires
    if (a.timer <= 0) {
      const isRaining = this.weather.state.rainIntensity > 0.35;
      const isNightNap = this.clock.phaseId === 'night' && !this.player.sittingBenchId;
      const shelterX = isZumi ? -14.8 : -13.2;
      const shelterZ = isZumi ? -11.8 : -10.8;
      const bedX = isZumi ? -11.75 : -11.75;
      const bedZ = isZumi ? -12.75 : -11.15;
      const distShelter = Math.hypot(a.x - shelterX, a.z - shelterZ);
      const distBed = Math.hypot(a.x - bedX, a.z - bedZ);
      const otherPet = isZumi ? this.agents.ken : this.agents.zumi;
      const distOther = Math.hypot(a.x - otherPet.x, a.z - otherPet.z);
      const isSunsetCamp =
        (this.clock.phaseId === 'sunset' || this.clock.phaseId === 'twilight') &&
        !this.player.sittingBenchId &&
        !this.player.ridingKen;
      const roll = rng.next();
      if (isNightNap && distBed < 1.6) {
        // Sleep peacefully on plush Cozy Home cushion at night
        a.behavior = 'idle';
        a.path = [];
        a.animMode = 'sleep';
        a.timer = 10.0;
        a.lastSpeech = isZumi ? 'zzZ…' : '…Sleepy.';
        a.speechTimer = 2.0;
      } else if (isNightNap && distBed >= 1.6 && roll < 0.72) {
        a.behavior = 'wander';
        a.path = this.navGrid.findPath(a.x, a.z, bedX, bedZ);
        a.timer = 10.0;
      } else if (isSunsetCamp && Math.hypot(a.x + 4.6, a.z + 15.6) > 3.6 && roll < 0.58) {
        // Dusk duo hangout: trot to the Campfire together!
        const cx = isZumi ? -6.1 : -3.1;
        const cz = -15.3;
        a.behavior = 'wander';
        a.path = this.navGrid.findPath(a.x, a.z, cx, cz);
        a.timer = 9.0;
        a.lastSpeech = isZumi ? 'Campfire time~' : '…Warm spot.';
        a.speechTimer = 2.2;
      } else if (!this.player.ridingKen && distOther < 5.5 && roll < 0.24) {
        // Living Duo Moment: Zumi & Ken playfully interact with each other!
        a.behavior = 'idle';
        a.path = [];
        a.lookYaw = Math.atan2(otherPet.x - a.x, otherPet.z - a.z);
        a.happyTimer = 1.9;
        a.hopTimer = isZumi ? 0.9 : 0.6;
        a.timer = rng.range(3.5, 5.5);
        a.lastSpeech = isZumi ? 'Tag!!' : '…Not fair.';
        a.speechTimer = 2.2;
        otherPet.lookYaw = Math.atan2(a.x - otherPet.x, a.z - otherPet.z);
        otherPet.happyTimer = 1.6;
        otherPet.lastSpeech = isZumi ? '…Right behind.' : 'Race you!';
        otherPet.speechTimer = 2.2;
      } else if (isRaining && distShelter > 3.2) {
        // Rain Shelter AI: trot inside Cozy Home to stay dry!
        a.behavior = 'wander';
        a.path = this.navGrid.findPath(a.x, a.z, shelterX, shelterZ);
        a.timer = 9.0;
        a.lastSpeech = isZumi ? 'Rain! Inside~' : 'Too wet.';
        a.speechTimer = 2.0;
      } else if (distToPlayer < 6.5 && roll < (isZumi ? 0.36 : 0.22)) {
        a.behavior = 'notice_player';
        a.path = [];
        a.timer = rng.range(2.2, 3.8);
      } else if (roll < (isZumi ? 0.68 : 0.56)) {
        a.behavior = 'wander';
        const zone = rng.pick(ZONES);
        const gx = zone.center[0] + rng.range(-4.5, 4.5);
        const gz = zone.center[1] + rng.range(-4.5, 4.5);
        const [cx, cz] = clampToPlayBounds(gx, gz);
        a.path = this.navGrid.findPath(a.x, a.z, cx, cz);
        a.timer = rng.range(isZumi ? 6.5 : 8.5, isZumi ? 11.5 : 14.0);
      } else if (roll < 0.85) {
        a.behavior = 'look';
        a.path = [];
        a.lookYaw = a.yaw + rng.range(-1.4, 1.4);
        a.timer = rng.range(2.5, 4.5);
      } else {
        a.behavior = 'idle';
        a.path = [];
        a.timer = rng.range(isZumi ? 3.5 : 6.0, isZumi ? 6.5 : 11.0);
      }
    }

    // Follow active wander path if moving
    if (a.behavior === 'wander' && a.path.length > 0) {
      const [wx, wz] = a.path[0];
      const dx = wx - a.x;
      const dz = wz - a.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.65) {
        a.path.shift();
        if (a.path.length === 0) {
          a.behavior = 'idle';
          a.timer = rng.range(2.8, 5.2);
        }
      } else {
        const moveSpd = isZumi ? 2.4 : 1.9;
        a.speed = moveSpd;
        const step = Math.min(d, moveSpd * dt);
        let nx = a.x + (dx / d) * step;
        let nz = a.z + (dz / d) * step;
        [nx, nz] = this.resolveObstacles(nx, nz, 0.9);
        [nx, nz] = clampToPlayBounds(nx, nz);
        a.x = nx;
        a.z = nz;
        const wantYaw = Math.atan2(dx, dz);
        const diff = wrapAngle(wantYaw - a.yaw);
        a.yaw += diff * Math.min(1, dt * (isZumi ? 8.5 : 6.5));
        a.bank = lerp(a.bank, Math.max(-0.14, Math.min(0.14, -diff * 0.14)), Math.min(1, dt * 8));
      }
    } else {
      a.speed = 0;
      a.bank *= Math.pow(0.08, dt);
      if (a.behavior === 'notice_player' || a.behavior === 'greet' || a.happyTimer > 0) {
        const faceYaw = Math.atan2(this.player.x - a.x, this.player.z - a.z);
        a.yaw = lerpAngle(a.yaw, faceYaw, Math.min(1, dt * 6));
      } else if (a.behavior === 'look') {
        a.yaw = lerpAngle(a.yaw, a.lookYaw, Math.min(1, dt * 2.5));
      }
    }

    a.y = getWalkableFloorHeight(a.x, a.z);
    a.animMode =
      a.happyTimer > 0
        ? 'play'
        : a.speed > 3.2
        ? 'run'
        : a.speed > 0.2
        ? 'walk'
        : a.behavior === 'look'
        ? 'look'
        : 'idle';
  }

  /** Seat player cleanly on a bench AND invite both Zumi & Ken to join for a cozy trio moment! */
  sitOnBench(benchId: string, x: number, z: number, yaw: number): boolean {
    if (this.player.sittingBenchId === benchId) {
      this.player.sittingBenchId = null;
      return false;
    }
    if (this.player.ridingKen) this.toggleRideKen();
    this.player.sittingBenchId = benchId;
    this.player.x = x;
    this.player.z = z;
    this.player.y = getWalkableFloorHeight(x, z);
    this.player.yaw = yaw;
    this.player.speed = 0;
    // Special moment: invite both pets to come settle beside the bench!
    this.interactCallBoth();
    this.agents.zumi.lastSpeech = 'Cozy spot~';
    this.agents.ken.lastSpeech = '…Right here.';
    this.agents.zumi.speechTimer = 2.6;
    this.agents.ken.speechTimer = 2.6;
    return true;
  }

  /** Board or leave the wooden lake rowboat. */
  toggleBoardBoat(): boolean {
    if (this.player.inBoat) {
      this.player.inBoat = false;
      this.boat.speed = 0;
      // Step gently back onto the Wooden Pier or closest dry shore
      this.player.x = 11.2;
      this.player.z = 12.1;
      this.player.y = getWalkableFloorHeight(11.2, 12.1);
      return false;
    }
    if (Math.hypot(this.player.x - this.boat.x, this.player.z - this.boat.z) > 4.2 &&
        Math.hypot(this.player.x - 11.2, this.player.z - 12.1) > 3.6) {
      return false;
    }
    if (this.player.ridingKen) this.toggleRideKen();
    this.player.sittingBenchId = null;
    this.player.inBoat = true;
    this.agents.zumi.lastSpeech = 'Have fun rowing~';
    this.agents.zumi.speechTimer = 2.2;
    this.agents.ken.lastSpeech = '…Stay dry.';
    this.agents.ken.speechTimer = 2.2;
    return true;
  }

  /** Toggle riding majestic Ken! */
  toggleRideKen(): boolean {
    if (this.player.ridingKen) {
      this.player.ridingKen = false;
      const k = this.agents.ken;
      const [dx, dz] = clampToPlayBounds(k.x + Math.cos(k.yaw) * 1.4, k.z - Math.sin(k.yaw) * 1.4);
      this.player.x = dx;
      this.player.z = dz;
      this.player.y = getWalkableFloorHeight(dx, dz);
      this.player.hopY = 0;
      this.player.hopVel = 0;
      k.lastSpeech = '…Anytime.';
      k.speechTimer = 1.8;
      return false;
    }
    const k = this.agents.ken;
    if (Math.hypot(this.player.x - k.x, this.player.z - k.z) > 4.2) {
      return false;
    }
    this.player.sittingBenchId = null;
    this.player.ridingKen = true;
    k.behavior = 'idle';
    k.path = [];
    k.lastSpeech = 'Hold on!!';
    k.speechTimer = 2.2;
    this.agents.zumi.lastSpeech = 'Wait for me!';
    this.agents.zumi.speechTimer = 2.2;
    return true;
  }

  /** Toss an interactive fetch ball ahead of the player for Zumi or Ken to chase! */
  tossBall(fwdX: number, fwdZ: number): void {
    const p = this.player;
    if (p.sittingBenchId) p.sittingBenchId = null;
    const mag = Math.hypot(fwdX, fwdZ) || 1;
    const nx = fwdX / mag;
    const nz = fwdZ / mag;
    const chaser = this.getNearestPet().id;
    this.ball = {
      active: true,
      x: p.x + nx * 0.9,
      y: p.y + 1.1,
      z: p.z + nz * 0.9,
      vx: nx * 10.5,
      vy: 4.8,
      vz: nz * 10.5,
      chaserId: chaser,
      returning: false,
    };
    this.agents[chaser].lastSpeech = chaser === 'zumi' ? 'Ball!!' : 'Got it.';
    this.agents[chaser].speechTimer = 1.8;
  }

  private updateFetchBall(dt: number): void {
    const b = this.ball;
    if (!b.active) return;

    if (!b.returning) {
      b.vy -= 14.5 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
      const ground = getTerrainHeight(b.x, b.z) + 0.24;
      if (b.y < ground) {
        b.y = ground;
        b.vy = Math.abs(b.vy) > 1.2 ? -b.vy * 0.45 : 0;
        b.vx *= 0.72;
        b.vz *= 0.72;
      }
      [b.x, b.z] = clampToPlayBounds(b.x, b.z);
    }

    if (!b.chaserId) return;
    const pet = this.agents[b.chaserId];
    if (!b.returning) {
      const dx = b.x - pet.x;
      const dz = b.z - pet.z;
      const d = Math.hypot(dx, dz);
      if (d < 1.15 && Math.hypot(b.vx, b.vz) < 4.5) {
        b.returning = true;
        pet.hopTimer = 0.75;
      } else if (d > 0.05) {
        const spd = 4.9;
        pet.speed = spd;
        pet.animMode = 'run';
        pet.x += (dx / d) * Math.min(d, spd * dt);
        pet.z += (dz / d) * Math.min(d, spd * dt);
        pet.y = getTerrainHeight(pet.x, pet.z);
        pet.yaw = lerpAngle(pet.yaw, Math.atan2(dx, dz), Math.min(1, dt * 10));
      }
    } else {
      // Carry ball back to the player
      b.x = pet.x + Math.sin(pet.yaw) * 0.75;
      b.y = pet.y + 0.85;
      b.z = pet.z + Math.cos(pet.yaw) * 0.75;
      const dx = this.player.x - pet.x;
      const dz = this.player.z - pet.z;
      const d = Math.hypot(dx, dz);
      if (d < 2.2) {
        b.active = false;
        pet.behavior = 'greet';
        pet.happyTimer = 2.0;
        pet.hopTimer = 0.9;
        pet.lastSpeech = pet.id === 'zumi' ? 'Here!!' : 'Brought it.';
        pet.speechTimer = 2.0;
      } else {
        const spd = 4.2;
        pet.speed = spd;
        pet.animMode = 'run';
        pet.x += (dx / d) * Math.min(d, spd * dt);
        pet.z += (dz / d) * Math.min(d, spd * dt);
        pet.y = getTerrainHeight(pet.x, pet.z);
        pet.yaw = lerpAngle(pet.yaw, Math.atan2(dx, dz), Math.min(1, dt * 10));
      }
    }
  }

  /** Contextual interaction: Pet nearest (or specified) character. */
  interactPet(targetId?: PetId): PetId {
    const id = targetId ?? this.getNearestPet().id;
    const a = this.agents[id];
    a.behavior = 'greet';
    a.path = [];
    a.happyTimer = 1.9;
    a.hopTimer = 0.95;
    a.blinkSignal += 1;
    a.timer = 3.2;
    a.lastSpeech = id === 'zumi' ? 'Purrr~' : '…Nice.';
    a.speechTimer = 2.0;
    this.heartBurst[id] = 2.2;
    this.bondPoints += 1;
    return id;
  }

  /** Give a sweet treat to the pet! */
  interactTreat(targetId?: PetId): PetId {
    const id = targetId ?? this.getNearestPet().id;
    const a = this.agents[id];
    a.behavior = 'greet';
    a.path = [];
    a.happyTimer = 2.4;
    a.hopTimer = 1.0;
    a.blinkSignal += 1;
    a.animMode = 'eat';
    a.timer = 3.5;
    a.lastSpeech = id === 'zumi' ? 'Yum yum!!' : '…Good treat.';
    a.speechTimer = 2.4;
    this.heartBurst[id] = 2.6;
    this.bondPoints += 2;
    return id;
  }

  /** Warm cuddle moment with the pet. */
  interactCuddle(targetId?: PetId): PetId {
    const id = targetId ?? this.getNearestPet().id;
    const a = this.agents[id];
    a.behavior = 'greet';
    a.path = [];
    a.happyTimer = 2.8;
    a.hopTimer = 0.7;
    a.blinkSignal += 2;
    a.timer = 4.0;
    a.lastSpeech = id === 'zumi' ? 'Safe with you~' : '…Always here.';
    a.speechTimer = 2.8;
    this.heartBurst[id] = 3.2;
    this.bondPoints += 3;
    return id;
  }

  /** Playful happy spin jump! */
  interactPlaySpin(targetId?: PetId): PetId {
    const id = targetId ?? this.getNearestPet().id;
    const a = this.agents[id];
    a.behavior = 'greet';
    a.path = [];
    a.happyTimer = 2.2;
    a.hopTimer = 1.25;
    a.yaw += Math.PI * 1.5;
    a.timer = 3.0;
    a.lastSpeech = id === 'zumi' ? 'Wheee!!' : 'Watch this.';
    a.speechTimer = 2.2;
    this.heartBurst[id] = 2.4;
    this.bondPoints += 2;
    return id;
  }

  /** Toggle Group Stroll so both Zumi & Ken walk beside you everywhere! */
  toggleGroupFollow(): boolean {
    this.groupFollow = !this.groupFollow;
    if (this.groupFollow) {
      this.agents.zumi.staying = false;
      this.agents.ken.staying = false;
      this.agents.zumi.lastSpeech = 'Walk time!!';
      this.agents.ken.lastSpeech = '…Right with you.';
      this.agents.zumi.speechTimer = 2.2;
      this.agents.ken.speechTimer = 2.2;
      this.heartBurst.zumi = 1.8;
      this.heartBurst.ken = 1.8;
    }
    return this.groupFollow;
  }

  /** Joyful trio Tag game moment with both Zumi & Ken! */
  playGroupTag(): void {
    this.interactCallBoth();
    this.agents.zumi.hopTimer = 1.2;
    this.agents.ken.hopTimer = 1.1;
    this.agents.zumi.happyTimer = 2.8;
    this.agents.ken.happyTimer = 2.8;
    this.agents.zumi.lastSpeech = 'Catch me!!';
    this.agents.ken.lastSpeech = '…You’re it!';
    this.agents.zumi.speechTimer = 2.6;
    this.agents.ken.speechTimer = 2.6;
    this.heartBurst.zumi = 2.8;
    this.heartBurst.ken = 2.8;
    this.bondPoints += 3;
  }

  /** Gift any collected artisanal chocolate straight to Zumi or Ken! */
  giveChocolateToPet(targetId: PetId, name: string, isFavorite: boolean): void {
    const a = this.agents[targetId];
    a.staying = false;
    a.happyTimer = isFavorite ? 3.2 : 2.2;
    a.hopTimer = isFavorite ? 1.35 : 0.9;
    a.animMode = 'eat';
    a.lastSpeech = isFavorite
      ? (targetId === 'zumi' ? `MY FAV!! ${name}!` : `…${name}. Best one.`)
      : (targetId === 'zumi' ? `Ooh! ${name}!` : `…Thanks.`);
    a.speechTimer = 3.0;
    this.heartBurst[targetId] = isFavorite ? 3.6 : 2.4;
    this.bondPoints += isFavorite ? 5 : 2;
  }

  /** Toggle whether the pet waits in place or roams freely. */
  toggleStay(targetId?: PetId): { id: PetId; staying: boolean } {
    const id = targetId ?? this.getNearestPet().id;
    const a = this.agents[id];
    a.staying = !a.staying;
    a.path = [];
    a.behavior = 'idle';
    a.lastSpeech = a.staying ? (id === 'zumi' ? 'Waiting!' : '…Staying.') : (id === 'zumi' ? 'Coming!' : 'Right behind.');
    a.speechTimer = 2.0;
    return { id, staying: a.staying };
  }

  /** Contextual interaction: Call / Beckon nearest (or specified) character reliably. */
  interactCall(targetId?: PetId): PetId {
    const id = targetId ?? this.getNearestPet().id;
    const a = this.agents[id];
    const side = id === 'zumi' ? -1.85 : 1.85;
    const [rawX, rawZ] = clampToPlayBounds(this.player.x + side, this.player.z + 1.8);
    const [safeX, safeZ] = this.navGrid.findNearestWalkable(rawX, rawZ);
    a.behavior = 'come';
    a.callGoalX = safeX;
    a.callGoalZ = safeZ;
    a.callAnchorX = this.player.x;
    a.callAnchorZ = this.player.z;
    a.callRepathTimer = 0.6;
    a.comeWatchdog = 25.0;
    a.path = this.navGrid.findPath(a.x, a.z, safeX, safeZ);
    a.lastSpeech = id === 'zumi' ? 'Coming!' : 'On my way.';
    a.speechTimer = 1.9;
    return id;
  }

  /** Beckon BOTH Zumi and Ken simultaneously to opposite walkable spots beside the player. */
  interactCallBoth(): void {
    this.interactCall('zumi');
    this.interactCall('ken');
  }

  getNearestPet(): AgentState {
    const dz = Math.hypot(this.player.x - this.agents.zumi.x, this.player.z - this.agents.zumi.z);
    const dk = Math.hypot(this.player.x - this.agents.ken.x, this.player.z - this.agents.ken.z);
    return dz <= dk ? this.agents.zumi : this.agents.ken;
  }
}

function wrapAngle(a: number): number {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function lerpAngle(from: number, to: number, t: number): number {
  return from + wrapAngle(to - from) * t;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
