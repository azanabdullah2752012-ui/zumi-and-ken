/**
 * Deterministic seeded PRNG (Mulberry32) with isolated named substreams.
 * Pure TypeScript — zero React or DOM imports.
 */
export class RngStream {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  /** Returns a float in [0, 1). */
  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }
}

function hashSeed(baseSeed: number, label: string): number {
  let h = baseSeed ^ 0x811c9dc5;
  for (let i = 0; i < label.length; i++) {
    h ^= label.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export interface WorldRngBank {
  readonly seed: number;
  readonly worldRng: RngStream;
  readonly zumiRng: RngStream;
  readonly kenRng: RngStream;
  readonly socialRng: RngStream;
  readonly weatherRng: RngStream;
}

export function createWorldRngBank(seed = 20261228): WorldRngBank {
  return {
    seed: seed >>> 0,
    worldRng: new RngStream(hashSeed(seed, 'world')),
    zumiRng: new RngStream(hashSeed(seed, 'zumi')),
    kenRng: new RngStream(hashSeed(seed, 'ken')),
    socialRng: new RngStream(hashSeed(seed, 'social')),
    weatherRng: new RngStream(hashSeed(seed, 'weather')),
  };
}
