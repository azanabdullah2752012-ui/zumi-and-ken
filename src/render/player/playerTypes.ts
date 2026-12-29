export type PlayerAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'pet'
  | 'call'
  | 'toast'
  | 'fish'
  | 'water'
  | 'picnic'
  | 'row';

export interface PlayerCompanionProps {
  /** Lantern intensity [0..2.2] synced with WorldClock for warm dusk/night glow */
  lanternIntensity?: number;
}
