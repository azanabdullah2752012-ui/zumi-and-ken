export type CharacterSelection = 'zumi' | 'ken';

export type CameraPresetId = 'front' | 'threeQuarter' | 'side' | 'rear';

export type StudioPreviewAnim = 'static' | 'idle' | 'blink' | 'lookAround';

export interface ZumiHeadPartVisibility {
  cranium: boolean;
  crownFur: boolean;
  horns: boolean;
  cheekTufts: boolean;
  ears: boolean;
  eyes: boolean;
  eyelids: boolean;
  foreheadStar: boolean;
  muzzle: boolean;
}

export interface ZumiBodyPartVisibility {
  body: boolean;
  chestRuff: boolean;
  frontLegs: boolean;
  backLegs: boolean;
  tail: boolean;
  collar: boolean;
}

export type ZumiPartVisibility = ZumiHeadPartVisibility & ZumiBodyPartVisibility;

export interface KenHeadPartVisibility {
  head: boolean;
  eyes: boolean;
  ears: boolean;
  cheekRuffs: boolean;
  foreheadFur: boolean;
  starMarkings: boolean;
  halo: boolean;
  body: boolean;
  legs: boolean;
  tail: boolean;
  bodyMarkings: boolean;
  wings: boolean;
}

export const DEFAULT_KEN_VISIBILITY: KenHeadPartVisibility = {
  head: true,
  eyes: true,
  ears: true,
  cheekRuffs: true,
  foreheadFur: true,
  starMarkings: true,
  halo: true,
  body: true,
  legs: true,
  tail: true,
  bodyMarkings: true,
  wings: true,
};

export const KEN_HEAD_CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  front: {
    id: 'front',
    label: 'Front',
    position: [0, 0.55, 10.2],
    target: [0, 0.0, -0.25],
  },
  threeQuarter: {
    id: 'threeQuarter',
    label: '3/4 View',
    position: [6.8, 1.85, 8.2],
    target: [0, 0.0, -0.35],
  },
  side: {
    id: 'side',
    label: 'Side',
    position: [10.4, 0.55, -0.45],
    target: [0, 0.0, -0.45],
  },
  rear: {
    id: 'rear',
    label: 'Rear',
    position: [0, 1.3, -10.5],
    target: [0, 0.0, -0.4],
  },
};

export interface ZumiHeadAdjustments {
  headWidth: number;
  headHeight: number;
  eyeScale: number;
  eyeSpacing: number;
  eyelidOpen: number; // 0 = closed, 1 = wide open
  hornScale: number;
  hornTilt: number; // degrees outward
  cheekSpread: number;
  crownScale: number;
  earScale: number;
  starScale: number;
  lookX: number; // -1..1
  lookY: number; // -1..1
  furRoughness: number;
  furSheen: number;
}

export const DEFAULT_ZUMI_VISIBILITY: ZumiPartVisibility = {
  cranium: true,
  crownFur: true,
  horns: true,
  cheekTufts: true,
  ears: true,
  eyes: true,
  eyelids: true,
  foreheadStar: true,
  muzzle: true,
  body: true,
  chestRuff: true,
  frontLegs: true,
  backLegs: true,
  tail: true,
  collar: true,
};

export const DEFAULT_ZUMI_ADJUSTMENTS: ZumiHeadAdjustments = {
  headWidth: 1.0,
  headHeight: 1.0,
  eyeScale: 1.0,
  eyeSpacing: 1.0,
  eyelidOpen: 0.92,
  hornScale: 1.0,
  hornTilt: 0,
  cheekSpread: 1.0,
  crownScale: 1.0,
  earScale: 1.0,
  starScale: 1.0,
  lookX: 0,
  lookY: 0,
  furRoughness: 0.88,
  furSheen: 0.72,
};

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const ZUMI_HEAD_CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  front: {
    id: 'front',
    label: 'Front',
    position: [0, 0.05, 6.4],
    target: [0, -0.05, -0.1],
  },
  threeQuarter: {
    id: 'threeQuarter',
    label: '3/4 View',
    position: [4.2, 0.95, 4.9],
    target: [0, -0.05, -0.15],
  },
  side: {
    id: 'side',
    label: 'Side',
    position: [6.4, 0.15, -0.2],
    target: [0, -0.05, -0.22],
  },
  rear: {
    id: 'rear',
    label: 'Rear',
    position: [0, 0.6, -6.5],
    target: [0, -0.05, -0.2],
  },
};
