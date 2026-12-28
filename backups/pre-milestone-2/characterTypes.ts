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

export const DEFAULT_ZUMI_VISIBILITY: ZumiHeadPartVisibility = {
  cranium: true,
  crownFur: true,
  horns: true,
  cheekTufts: true,
  ears: true,
  eyes: true,
  eyelids: true,
  foreheadStar: true,
  muzzle: true,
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
    position: [0, 0.28, 4.75],
    target: [0, 0.22, 0],
  },
  threeQuarter: {
    id: 'threeQuarter',
    label: '3/4 View',
    position: [2.95, 0.72, 3.65],
    target: [0, 0.22, 0],
  },
  side: {
    id: 'side',
    label: 'Side',
    position: [4.75, 0.28, 0.06],
    target: [0, 0.22, 0],
  },
  rear: {
    id: 'rear',
    label: 'Rear',
    position: [0, 0.45, -4.75],
    target: [0, 0.22, 0],
  },
};
