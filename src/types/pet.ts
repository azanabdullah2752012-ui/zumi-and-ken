export type PetId = 'zumi' | 'ken';

export type RoomId = 'bedroom' | 'playroom' | 'garden';

export type TimePhase = 'morning' | 'day' | 'sunset' | 'night';

export type Mood =
  | 'happy'
  | 'playful'
  | 'curious'
  | 'sleepy'
  | 'hungry'
  | 'grumpy'
  | 'affectionate'
  | 'mischievous'
  | 'magical';

export type ZumiPose = 'idle' | 'happy' | 'curious' | 'sleep' | 'grumpy';

export type KenPose = 'idle' | 'happy' | 'curious' | 'magic' | 'sleep';

export type PetPose = ZumiPose | KenPose;

export interface PetStats {
  hunger: number;    // 0-100 (100 = full)
  happiness: number; // 0-100
  energy: number;    // 0-100
  affection: number; // 0-100
  curiosity: number; // 0-100
}

export type PetAnimState =
  | 'idle'
  | 'blink'
  | 'look'
  | 'walk'
  | 'run'
  | 'jump'
  | 'sleep'
  | 'eat'
  | 'play'
  | 'happy'
  | 'sad'
  | 'curious'
  | 'interact';

export interface PetState {
  id: PetId;
  name: string;
  stats: PetStats;
  mood: Mood;
  pose: PetPose;
  animState: PetAnimState;
  isBlinking: boolean;
  lookDir: -1 | 0 | 1;
  x: number;         // percentage 12..88 inside room stage
  y: number;         // percentage 52..86 floor depth inside room stage
  targetX: number;
  targetY: number;
  facing: 1 | -1;
  isSleeping: boolean;
  isFloating: boolean;
  showVoidAura: boolean;
  bubble: string | null;
  bubbleIcon: string | null;
  actionTimer: number; // remaining seconds locked to an expressive pose
}

export interface FoodItem {
  id: string;
  name: string;
  emoji: string;
  description: string;
  hungerGain: number;
  happinessGain: number;
  energyGain: number;
  affectionGain: number;
  lovedBy: PetId | 'both';
  accent: string;
}

export interface ToyItem {
  id: string;
  name: string;
  emoji: string;
  description: string;
  happinessGain: number;
  curiosityGain: number;
  energyCost: number;
  favBy: PetId | 'both';
}

export type DecorId =
  | 'fairy_lights'
  | 'star_rug'
  | 'plant_pot'
  | 'music_box'
  | 'cushion_stack'
  | 'cardboard_box'
  | 'picnic_basket'
  | 'flower_lantern'
  | 'moon_pillow';

export interface DecorItem {
  id: DecorId;
  name: string;
  emoji: string;
  rooms: RoomId[];
  cost: number; // 0 = starter owned
  description: string;
}

export interface ActiveProp {
  id: string;
  kind: 'food' | 'toy';
  itemId: string;
  emoji: string;
  label: string;
  x: number;
  y: number;
  expiresAt: number;
}

export interface Particle {
  id: string;
  emoji?: string;
  kind: 'heart' | 'sparkle' | 'zzz' | 'void' | 'music' | 'petal' | 'bubble' | 'crumb' | 'splash';
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  color?: string;
}

export interface MemoryEntry {
  id: string;
  text: string;
  emoji: string;
  timestamp: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  autoDayNight: boolean;
  manualTimePhase: TimePhase;
  autonomyLevel: 'cozy' | 'lively';
  reducedMotion: boolean;
}

export interface RoomObjectsState {
  lampOn: boolean;
  flowersBloomed: number; // 0..3
  musicPlaying: boolean;
  windowBreeze: boolean;
}

export interface BestScores {
  fetch: number;
  voidWave: number;
  starCatch: number;
}

export interface DailyQuestState {
  dayKey: string;
  progress: Record<string, number>;
  claimed: string[];
}

export interface PhotoMemory {
  id: string;
  world: 'earth' | 'void' | 'space';
  caption: string;
  dataUrl: string;
  timestamp: number;
}

export type BallSkinId = 'pink' | 'gold' | 'void' | 'star';

export interface GameState {
  pets: Record<PetId, PetState>;
  room: RoomId;
  timePhase: TimePhase;
  stardust: number;
  bondXp: number;
  bondLevel: number;
  ownedDecor: DecorId[];
  placedDecor: DecorId[];
  roomObjects: RoomObjectsState;
  memories: MemoryEntry[];
  settings: GameSettings;
  lastSavedAt: number;
  unlockedHabitatItems?: string[];
  activeBallSkin?: BallSkinId;
  bestScores?: BestScores;
  dailyQuests?: DailyQuestState;
  visitStreak?: { lastDayKey: string; count: number; claimedToday: boolean };
  photos?: PhotoMemory[];
}
