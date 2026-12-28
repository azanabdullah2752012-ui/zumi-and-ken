import { PetAnimState } from '../../types/pet';

export interface LimbAngles {
  upper: number; // hip/shoulder rotation in degrees
  lower: number; // knee/elbow rotation in degrees
}

export interface RigPose {
  // Root & body
  bodyY: number;        // vertical offset (px, negative = up)
  bodyX: number;        // subtle horizontal weight sway
  bodyTilt: number;     // torso pitch in degrees
  breathScaleY: number; // subtle chest expansion
  breathScaleX: number;
  sleepCurl: number;    // 0 = upright/standing, 1 = curled resting flat

  // Head & neck
  headX: number;
  headY: number;
  headTilt: number;     // degrees
  earLeft: number;      // degrees
  earRight: number;     // degrees

  // Articulated 4 legs (hip/shoulder -> knee/elbow)
  frontNear: LimbAngles;
  frontFar: LimbAngles;
  backNear: LimbAngles;
  backFar: LimbAngles;

  // Multi-segment tail chain (degrees per segment)
  tail: [number, number, number, number];

  // Accessories / FX
  haloBob: number;      // Ken floating halo Y offset
  haloTilt: number;     // Ken halo tilt
  wingSpread: number;   // 0..1 Ken void wings
  flameScale: number;   // Ken tail flame flicker

  // Real animated facial features
  eyeOpen: number;      // 0 = closed, 1 = normal open, 1.2 = wide
  eyeStyle: 'normal' | 'happy' | 'sleep' | 'sad' | 'smug' | 'wide';
  pupilX: number;       // -4..4
  pupilY: number;       // -2.5..2.5
  mouthOpen: number;    // 0 = closed, 1 = open
  mouthStyle: 'smile' | 'open' | 'frown' | 'flat' | 'smirk' | 'chew';
  shadowScale: number;
  shadowOpacity: number;
}

export type RigInputState = PetAnimState;
