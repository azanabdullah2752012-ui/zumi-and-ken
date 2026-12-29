import type { SimulationEngine } from './SimulationEngine';
import type { WeatherId } from '../world/WeatherSystem';

export const SAVE_KEY = 'zumi_ken_living_world_v1';
export const BACKUP_KEY = 'zumi_ken_living_world_v1_backup';

export interface WorldSaveData {
  version: 1;
  savedAt: number;
  player: { x: number; z: number; yaw: number };
  timeOfDay: number;
  weatherTarget: WeatherId;
  collectedShards: number[];
  collectedChocolates?: number[];
  bondPoints?: number;
  gardenGrowth: number[];
  lanternsOn: boolean[];
  mushroomLampOn: boolean;
  hearthLit: boolean;
  storyIndex: number;
}

const VALID_WEATHER = new Set<WeatherId>(['clear', 'cloudy', 'rain', 'windy']);

export function serializeWorld(sim: SimulationEngine): WorldSaveData {
  return {
    version: 1,
    savedAt: Date.now(),
    player: { x: sim.player.x, z: sim.player.z, yaw: sim.player.yaw },
    timeOfDay: sim.clock.timeOfDay,
    weatherTarget: sim.weather.state.target,
    collectedShards: Array.from(sim.collectedShards),
    collectedChocolates: Array.from(sim.collectedChocolates),
    bondPoints: sim.bondPoints,
    gardenGrowth: [...sim.gardenGrowth],
    lanternsOn: [...sim.lanternsOn],
    mushroomLampOn: sim.mushroomLampOn,
    hearthLit: sim.hearthLit,
    storyIndex: sim.storyIndex,
  };
}

export function isValidSave(raw: unknown): raw is WorldSaveData {
  if (!raw || typeof raw !== 'object') return false;
  const d = raw as Partial<WorldSaveData>;
  return (
    d.version === 1 &&
    typeof d.savedAt === 'number' &&
    Boolean(d.player && Number.isFinite(d.player.x) && Number.isFinite(d.player.z)) &&
    typeof d.timeOfDay === 'number' &&
    Number.isFinite(d.timeOfDay) &&
    VALID_WEATHER.has(d.weatherTarget as WeatherId) &&
    Array.isArray(d.collectedShards) &&
    Array.isArray(d.gardenGrowth) &&
    Array.isArray(d.lanternsOn)
  );
}

export function applySave(sim: SimulationEngine, data: WorldSaveData): void {
  sim.player.x = Math.max(-86, Math.min(86, data.player.x));
  sim.player.z = Math.max(-86, Math.min(86, data.player.z));
  sim.player.yaw = Number.isFinite(data.player.yaw) ? data.player.yaw : Math.PI;
  sim.clock.setTimeOfDay(data.timeOfDay);
  sim.weather.setTarget(data.weatherTarget, 10);
  sim.collectedShards = new Set(data.collectedShards.filter((n) => Number.isInteger(n) && n >= 0 && n < 12));
  if (Array.isArray(data.collectedChocolates)) {
    sim.collectedChocolates = new Set(
      data.collectedChocolates.filter((n) => Number.isInteger(n) && n >= 0 && n < 24)
    );
  }
  if (typeof data.bondPoints === 'number' && Number.isFinite(data.bondPoints) && data.bondPoints >= 0) {
    sim.bondPoints = Math.round(data.bondPoints);
  }
  if (data.gardenGrowth.length === 2) {
    sim.gardenGrowth = data.gardenGrowth.map((v) => Math.max(0, Math.min(3, Math.round(v))));
  }
  if (data.lanternsOn.length === 7) {
    sim.lanternsOn = data.lanternsOn.map(Boolean);
  }
  sim.mushroomLampOn = Boolean(data.mushroomLampOn);
  sim.hearthLit = Boolean(data.hearthLit);
  sim.storyIndex = Number.isInteger(data.storyIndex) && data.storyIndex >= 0 ? data.storyIndex : 0;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Saves primary state AND rotates previous verified primary into backup. */
export function saveWorld(sim: SimulationEngine, store: StorageLike = localStorage): boolean {
  try {
    const prev = store.getItem(SAVE_KEY);
    if (prev) {
      try {
        const parsedPrev = JSON.parse(prev);
        if (isValidSave(parsedPrev)) {
          store.setItem(BACKUP_KEY, prev);
        }
      } catch {
        // Ignore corrupt previous primary when rotating backup
      }
    }
    const json = JSON.stringify(serializeWorld(sim));
    store.setItem(SAVE_KEY, json);
    return true;
  } catch {
    return false;
  }
}

/** Loads primary save, automatically falling back to verified backup if corrupt. */
export function loadWorld(
  sim: SimulationEngine,
  store: StorageLike = localStorage
): 'primary' | 'backup' | 'none' {
  for (const [key, source] of [
    [SAVE_KEY, 'primary'],
    [BACKUP_KEY, 'backup'],
  ] as const) {
    try {
      const raw = store.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (isValidSave(parsed)) {
        applySave(sim, parsed);
        return source;
      }
    } catch {
      // Fall through to verified backup
    }
  }
  return 'none';
}
