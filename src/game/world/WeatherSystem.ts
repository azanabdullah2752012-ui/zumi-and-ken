import type { RngStream } from '../core/SeededRng';

export type WeatherId = 'clear' | 'cloudy' | 'rain' | 'windy';

export interface WeatherState {
  current: WeatherId;
  target: WeatherId;
  /** Smoothly interpolated intensities in [0, 1]. */
  cloudCover: number;
  rainIntensity: number;
  windStrength: number;
  /** Seconds remaining until next natural weather transition check. */
  changeTimer: number;
}

const WEATHER_TARGETS: Record<WeatherId, { cloud: number; rain: number; wind: number }> = {
  clear:  { cloud: 0.12, rain: 0.0,  wind: 0.22 },
  cloudy: { cloud: 0.78, rain: 0.0,  wind: 0.35 },
  rain:   { cloud: 0.94, rain: 0.85, wind: 0.52 },
  windy:  { cloud: 0.42, rain: 0.0,  wind: 0.95 },
};

const WEATHER_LIST: readonly WeatherId[] = ['clear', 'cloudy', 'rain', 'windy'];

/**
 * Pure deterministic smooth weather system.
 * Uses the isolated `weatherRng` substream — zero interference with AI or nav.
 */
export class WeatherSystem {
  public readonly state: WeatherState = {
    current: 'clear',
    target: 'clear',
    cloudCover: 0.12,
    rainIntensity: 0.0,
    windStrength: 0.22,
    changeTimer: 95,
  };

  setTarget(next: WeatherId, nextChangeInSec = 110): void {
    this.state.target = next;
    this.state.changeTimer = nextChangeInSec;
  }

  advance(dt: number, rng: RngStream): void {
    const s = this.state;
    s.changeTimer -= dt;
    if (s.changeTimer <= 0) {
      const roll = rng.next();
      // Bias slightly toward pleasant clear/cloudy weather
      const next: WeatherId =
        roll < 0.44 ? 'clear' : roll < 0.68 ? 'cloudy' : roll < 0.86 ? 'windy' : 'rain';
      s.target = next;
      s.changeTimer = rng.range(75, 145);
    }

    const goal = WEATHER_TARGETS[s.target];
    // Smooth gradual transitions (~12s settle) — never pops!
    const k = 1 - Math.exp(-dt * 0.24);
    s.cloudCover += (goal.cloud - s.cloudCover) * k;
    s.rainIntensity += (goal.rain - s.rainIntensity) * k;
    s.windStrength += (goal.wind - s.windStrength) * k;

    if (
      Math.abs(s.cloudCover - goal.cloud) < 0.04 &&
      Math.abs(s.rainIntensity - goal.rain) < 0.04 &&
      Math.abs(s.windStrength - goal.wind) < 0.04
    ) {
      s.current = s.target;
    }
  }

  get label(): string {
    const map: Record<WeatherId, string> = {
      clear: 'Clear',
      cloudy: 'Cloudy',
      rain: 'Light Rain',
      windy: 'Breezy',
    };
    return map[this.state.target];
  }

  static get all(): readonly WeatherId[] {
    return WEATHER_LIST;
  }
}
