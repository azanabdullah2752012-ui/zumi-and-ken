/**
 * Continuous 8-phase deterministic world clock for Milestone 2.
 * 1 full in-game day = 18 real minutes (1080 seconds).
 * Zero React/Three imports — pure math with smooth cyclic interpolation.
 */
export const DAY_DURATION_SEC = 1080;

export type DayPhaseId =
  | 'dawn'
  | 'morning'
  | 'day'
  | 'afternoon'
  | 'golden'
  | 'sunset'
  | 'twilight'
  | 'night';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface LightingKeyframe {
  t: number; // [0, 1)
  sky: RGB;
  fog: RGB;
  sunColor: RGB;
  hemiTop: RGB;
  hemiBot: RGB;
  sunIntensity: number;
  hemiIntensity: number;
  moonIntensity: number;
  fireflyAlpha: number;
  lanternIntensity: number;
}

const KEYFRAMES: readonly LightingKeyframe[] = [
  // Night (00:00)
  { t: 0.0,   sky: { r: 0.08, g: 0.10, b: 0.24 }, fog: { r: 0.10, g: 0.12, b: 0.26 }, sunColor: { r: 0.65, g: 0.72, b: 1.0 }, hemiTop: { r: 0.34, g: 0.39, b: 0.68 }, hemiBot: { r: 0.16, g: 0.22, b: 0.20 }, sunIntensity: 0.15, hemiIntensity: 0.62, moonIntensity: 1.05, fireflyAlpha: 1.0, lanternIntensity: 2.2 },
  // Dawn (05:30)
  { t: 0.23,  sky: { r: 0.88, g: 0.66, b: 0.68 }, fog: { r: 0.90, g: 0.72, b: 0.72 }, sunColor: { r: 1.0,  g: 0.76, b: 0.62 }, hemiTop: { r: 0.88, g: 0.78, b: 0.84 }, hemiBot: { r: 0.38, g: 0.48, b: 0.36 }, sunIntensity: 1.15, hemiIntensity: 0.82, moonIntensity: 0.25, fireflyAlpha: 0.2, lanternIntensity: 0.9 },
  // Morning (08:00)
  { t: 0.34,  sky: { r: 0.76, g: 0.90, b: 1.0  }, fog: { r: 0.84, g: 0.93, b: 1.0  }, sunColor: { r: 1.0,  g: 0.96, b: 0.88 }, hemiTop: { r: 0.94, g: 0.97, b: 1.0  }, hemiBot: { r: 0.50, g: 0.76, b: 0.40 }, sunIntensity: 2.05, hemiIntensity: 1.08, moonIntensity: 0.0,  fireflyAlpha: 0.0, lanternIntensity: 0.15 },
  // Bright Day (12:00)
  { t: 0.50,  sky: { r: 0.68, g: 0.87, b: 1.0  }, fog: { r: 0.80, g: 0.92, b: 1.0  }, sunColor: { r: 1.0,  g: 0.99, b: 0.96 }, hemiTop: { r: 1.0,  g: 1.0,  b: 1.0  }, hemiBot: { r: 0.52, g: 0.78, b: 0.38 }, sunIntensity: 2.35, hemiIntensity: 1.18, moonIntensity: 0.0,  fireflyAlpha: 0.0, lanternIntensity: 0.0 },
  // Warm Afternoon (15:00)
  { t: 0.63,  sky: { r: 0.78, g: 0.88, b: 0.96 }, fog: { r: 0.86, g: 0.90, b: 0.94 }, sunColor: { r: 1.0,  g: 0.93, b: 0.80 }, hemiTop: { r: 0.96, g: 0.94, b: 0.88 }, hemiBot: { r: 0.54, g: 0.74, b: 0.36 }, sunIntensity: 2.15, hemiIntensity: 1.08, moonIntensity: 0.0,  fireflyAlpha: 0.0, lanternIntensity: 0.05 },
  // Golden Hour (17:15)
  { t: 0.72,  sky: { r: 1.0,  g: 0.79, b: 0.56 }, fog: { r: 1.0,  g: 0.83, b: 0.64 }, sunColor: { r: 1.0,  g: 0.76, b: 0.48 }, hemiTop: { r: 1.0,  g: 0.88, b: 0.72 }, hemiBot: { r: 0.52, g: 0.62, b: 0.32 }, sunIntensity: 1.95, hemiIntensity: 0.94, moonIntensity: 0.0,  fireflyAlpha: 0.25, lanternIntensity: 0.65 },
  // Sunset (18:30)
  { t: 0.78,  sky: { r: 0.92, g: 0.54, b: 0.50 }, fog: { r: 0.88, g: 0.58, b: 0.56 }, sunColor: { r: 1.0,  g: 0.56, b: 0.38 }, hemiTop: { r: 0.86, g: 0.60, b: 0.68 }, hemiBot: { r: 0.36, g: 0.36, b: 0.32 }, sunIntensity: 1.35, hemiIntensity: 0.78, moonIntensity: 0.22, fireflyAlpha: 0.65, lanternIntensity: 1.45 },
  // Twilight (19:45)
  { t: 0.84,  sky: { r: 0.26, g: 0.22, b: 0.46 }, fog: { r: 0.28, g: 0.24, b: 0.48 }, sunColor: { r: 0.72, g: 0.58, b: 0.88 }, hemiTop: { r: 0.48, g: 0.42, b: 0.72 }, hemiBot: { r: 0.20, g: 0.24, b: 0.26 }, sunIntensity: 0.45, hemiIntensity: 0.68, moonIntensity: 0.72, fireflyAlpha: 0.92, lanternIntensity: 2.0 },
  // Night wrap (21:30 → 24:00)
  { t: 0.92,  sky: { r: 0.08, g: 0.10, b: 0.24 }, fog: { r: 0.10, g: 0.12, b: 0.26 }, sunColor: { r: 0.65, g: 0.72, b: 1.0 }, hemiTop: { r: 0.34, g: 0.39, b: 0.68 }, hemiBot: { r: 0.16, g: 0.22, b: 0.20 }, sunIntensity: 0.15, hemiIntensity: 0.62, moonIntensity: 1.05, fireflyAlpha: 1.0, lanternIntensity: 2.2 },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(a: RGB, b: RGB, t: number): RGB {
  return { r: lerp(a.r, b.r, t), g: lerp(a.g, b.g, t), b: lerp(a.b, b.b, t) };
}

export interface SampledLighting {
  sky: RGB;
  fog: RGB;
  sunColor: RGB;
  hemiTop: RGB;
  hemiBot: RGB;
  sunIntensity: number;
  hemiIntensity: number;
  moonIntensity: number;
  fireflyAlpha: number;
  lanternIntensity: number;
  sunPos: [number, number, number];
  moonPos: [number, number, number];
  isNight: boolean;
}

export class WorldClock {
  /** Normalized time of day in [0, 1). Starts in warm Morning (0.34 ≈ 08:10). */
  public timeOfDay = 0.34;
  public day = 1;

  advance(dt: number): void {
    this.timeOfDay += dt / DAY_DURATION_SEC;
    while (this.timeOfDay >= 1) {
      this.timeOfDay -= 1;
      this.day += 1;
    }
  }

  setTimeOfDay(normalized: number): void {
    const m = normalized % 1;
    this.timeOfDay = m < 0 ? m + 1 : m;
  }

  get phaseId(): DayPhaseId {
    const h = this.timeOfDay * 24;
    if (h >= 5.0 && h < 7.2) return 'dawn';
    if (h >= 7.2 && h < 10.5) return 'morning';
    if (h >= 10.5 && h < 14.0) return 'day';
    if (h >= 14.0 && h < 16.5) return 'afternoon';
    if (h >= 16.5 && h < 18.0) return 'golden';
    if (h >= 18.0 && h < 19.3) return 'sunset';
    if (h >= 19.3 && h < 21.0) return 'twilight';
    return 'night';
  }

  get phaseLabel(): string {
    const map: Record<DayPhaseId, string> = {
      dawn: 'Dawn',
      morning: 'Morning',
      day: 'Day',
      afternoon: 'Afternoon',
      golden: 'Golden Hour',
      sunset: 'Sunset',
      twilight: 'Twilight',
      night: 'Night',
    };
    return map[this.phaseId];
  }

  /** Continuous smooth cyclic lighting + sun/moon orbit sampling. */
  sampleLighting(): SampledLighting {
    const u = this.timeOfDay;
    let a = KEYFRAMES[KEYFRAMES.length - 1];
    let b = KEYFRAMES[0];
    let span = (1 - a.t) + b.t;
    let local = u >= a.t ? (u - a.t) / span : (u + (1 - a.t)) / span;

    for (let i = 0; i < KEYFRAMES.length - 1; i++) {
      if (u >= KEYFRAMES[i].t && u < KEYFRAMES[i + 1].t) {
        a = KEYFRAMES[i];
        b = KEYFRAMES[i + 1];
        span = b.t - a.t;
        local = (u - a.t) / span;
        break;
      }
    }
    // Smoothstep easing prevents abrupt derivative changes at keyframes
    const s = local * local * (3 - 2 * local);

    const sunAngle = (u - 0.25) * Math.PI * 2;
    const sunR = 34;
    const sunX = Math.cos(sunAngle) * sunR;
    const sunY = Math.sin(sunAngle) * 26;
    const sunZ = -18 + Math.sin(sunAngle * 0.5) * 6;

    const moonAngle = sunAngle + Math.PI;
    const moonX = Math.cos(moonAngle) * sunR;
    const moonY = Math.sin(moonAngle) * 24;
    const moonZ = -20;

    return {
      sky: lerpRgb(a.sky, b.sky, s),
      fog: lerpRgb(a.fog, b.fog, s),
      sunColor: lerpRgb(a.sunColor, b.sunColor, s),
      hemiTop: lerpRgb(a.hemiTop, b.hemiTop, s),
      hemiBot: lerpRgb(a.hemiBot, b.hemiBot, s),
      sunIntensity: lerp(a.sunIntensity, b.sunIntensity, s),
      hemiIntensity: lerp(a.hemiIntensity, b.hemiIntensity, s),
      moonIntensity: lerp(a.moonIntensity, b.moonIntensity, s),
      fireflyAlpha: lerp(a.fireflyAlpha, b.fireflyAlpha, s),
      lanternIntensity: lerp(a.lanternIntensity, b.lanternIntensity, s),
      sunPos: [sunX, Math.max(-8, sunY), sunZ],
      moonPos: [moonX, Math.max(-8, moonY), moonZ],
      isNight: this.phaseId === 'night' || this.phaseId === 'twilight',
    };
  }
}
