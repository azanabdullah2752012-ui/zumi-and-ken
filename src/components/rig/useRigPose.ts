import { useEffect, useRef, useState } from 'react';
import { PetAnimState, PetId } from '../../types/pet';
import { RigPose } from './characterRigTypes';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function makeTargetPose(
  state: PetAnimState,
  petId: PetId,
  t: number,
  isBlinking: boolean,
  lookDir: -1 | 0 | 1
): RigPose {
  const isKen = petId === 'ken';
  const phaseOffset = isKen ? 1.15 : 0;
  const s = t + phaseOffset;

  // Defaults
  const pose: RigPose = {
    bodyY: Math.sin(s * 2.3) * 1.8,
    bodyX: 0,
    bodyTilt: Math.sin(s * 1.15) * 1.2,
    breathScaleY: 1 + Math.sin(s * 2.3) * 0.025,
    breathScaleX: 1 - Math.sin(s * 2.3) * 0.015,
    sleepCurl: 0,

    headX: 0,
    headY: Math.sin(s * 2.3 - 0.5) * 1.6,
    headTilt: Math.sin(s * 1.2) * 2.2,
    earLeft: Math.sin(s * 1.9) * 3.5,
    earRight: -Math.sin(s * 1.9 + 0.5) * 3.5,

    frontNear: { upper: -4, lower: 5 },
    frontFar: { upper: 4, lower: -2 },
    backNear: { upper: 6, lower: -10 },
    backFar: { upper: -4, lower: 4 },

    tail: [
      Math.sin(s * 2.1) * 8,
      Math.sin(s * 2.1 - 0.7) * 11,
      Math.sin(s * 2.1 - 1.4) * 14,
      Math.sin(s * 2.1 - 2.1) * 16,
    ],

    haloBob: Math.sin(s * 2.6) * 4.5,
    haloTilt: -8 + Math.sin(s * 1.7) * 3,
    wingSpread: 0,
    flameScale: 0.92 + Math.sin(s * 9.2) * 0.12 + Math.cos(s * 14.5) * 0.06,

    eyeOpen: isBlinking ? 0.06 : 1,
    eyeStyle: isKen ? 'smug' : 'normal',
    pupilX: lookDir * 3.4,
    pupilY: 0,
    mouthOpen: 0,
    mouthStyle: isKen ? 'smirk' : 'smile',
    shadowScale: 1,
    shadowOpacity: 0.26,
  };

  if (state === 'idle') {
    // Occasional gentle natural ear twitch
    const twitch = Math.sin(s * 0.9) > 0.94 ? Math.sin(s * 28) * 12 : 0;
    pose.earRight += twitch;
    pose.pupilX = lookDir !== 0 ? lookDir * 3.2 : Math.sin(s * 0.6) * 1.4;
    return pose;
  }

  if (state === 'blink') {
    pose.eyeOpen = 0.05;
    pose.headY += 1.5;
    return pose;
  }

  if (state === 'look') {
    const glance = Math.sin(s * 1.6);
    pose.headTilt = glance * 9;
    pose.headX = glance * 5;
    pose.pupilX = glance * 4;
    pose.pupilY = Math.cos(s * 1.1) * 1.5;
    pose.earLeft = -4 + glance * 6;
    pose.earRight = 4 + glance * 6;
    return pose;
  }

  if (state === 'walk') {
    const w = s * 5.8;
    // Genuine alternating 4-leg diagonal walk gait!
    const fl = Math.sin(w);
    const fr = Math.sin(w + Math.PI);
    const bl = Math.sin(w + Math.PI * 0.85);
    const br = Math.sin(w - Math.PI * 0.15);

    pose.bodyY = Math.abs(Math.cos(w)) * -6.5 + 1.5;
    pose.bodyTilt = Math.sin(w) * 3.2;
    pose.headY = Math.sin(w * 2 - 0.8) * 2.4;
    pose.headTilt = Math.cos(w) * 3.5;

    pose.frontNear = { upper: fl * 28, lower: Math.max(0, -Math.cos(w)) * 34 };
    pose.frontFar  = { upper: fr * 28, lower: Math.max(0, -Math.cos(w + Math.PI)) * 34 };
    pose.backNear  = { upper: br * 26, lower: Math.min(0, Math.cos(w - Math.PI * 0.15)) * 32 };
    pose.backFar   = { upper: bl * 26, lower: Math.min(0, Math.cos(w + Math.PI * 0.85)) * 32 };

    pose.earLeft = -6 + Math.sin(w - 0.5) * 6;
    pose.earRight = 4 + Math.cos(w - 0.5) * 6;
    pose.tail = [
      Math.sin(w) * 12,
      Math.sin(w - 0.7) * 16,
      Math.sin(w - 1.4) * 18,
      Math.sin(w - 2.1) * 20,
    ];
    pose.shadowScale = 0.92 + Math.abs(Math.cos(w)) * 0.08;
    return pose;
  }

  if (state === 'run') {
    const r = s * 10.5;
    // Energetic galloping/bounding cycle: front pair & back pair reach & tuck!
    const front = Math.sin(r);
    const back = Math.sin(r + Math.PI * 0.78);
    const air = Math.sin(r + 0.35);

    pose.bodyY = -Math.max(0, air) * 22 - 4;
    pose.bodyTilt = Math.cos(r) * 11 + 4;
    pose.bodyX = Math.cos(r) * 4;
    pose.breathScaleX = 1.05;
    pose.breathScaleY = 0.95;

    pose.headY = -4 + Math.sin(r * 1.0 - 0.4) * 4;
    pose.headX = 5;
    pose.headTilt = -6 + Math.cos(r) * 4;
    // Ears swept back against wind!
    pose.earLeft = -24 + Math.sin(r) * 7;
    pose.earRight = -20 + Math.cos(r) * 7;

    pose.frontNear = { upper: front * 46 - 8, lower: Math.max(0, -front) * 46 };
    pose.frontFar  = { upper: Math.sin(r + 0.35) * 44 - 6, lower: Math.max(0, -Math.sin(r + 0.35)) * 44 };
    pose.backNear  = { upper: back * 44 + 10, lower: Math.min(0, back) * 42 };
    pose.backFar   = { upper: Math.sin(r + Math.PI * 0.55) * 42 + 8, lower: Math.min(0, Math.sin(r + Math.PI * 0.55)) * 40 };

    pose.tail = [
      -18 + Math.sin(r) * 14,
      -12 + Math.sin(r - 0.6) * 18,
      Math.sin(r - 1.2) * 22,
      Math.sin(r - 1.8) * 24,
    ];
    pose.wingSpread = isKen ? 0.55 + Math.sin(r) * 0.12 : 0;
    pose.eyeStyle = isKen ? 'smug' : 'wide';
    pose.mouthStyle = 'open';
    pose.mouthOpen = 0.55;
    pose.shadowScale = 0.72 + (1 - Math.max(0, air)) * 0.24;
    pose.shadowOpacity = 0.16 + (1 - Math.max(0, air)) * 0.1;
    return pose;
  }

  if (state === 'jump') {
    // 4-phase jump cycle: anticipation crouch -> takeoff -> airborne apex -> landing squash
    const cycle = (t * 0.95) % 1;
    if (cycle < 0.22) {
      // Preparation crouch
      const p = cycle / 0.22;
      const crouch = Math.sin(p * Math.PI * 0.5);
      pose.bodyY = crouch * 14;
      pose.bodyTilt = crouch * -8;
      pose.breathScaleY = 1 - crouch * 0.14;
      pose.breathScaleX = 1 + crouch * 0.12;
      pose.headY = crouch * 8;
      pose.headTilt = crouch * 10;
      pose.earLeft = -14 * crouch;
      pose.earRight = -14 * crouch;
      pose.frontNear = { upper: -28 * crouch, lower: 44 * crouch };
      pose.frontFar  = { upper: -24 * crouch, lower: 40 * crouch };
      pose.backNear  = { upper: 36 * crouch, lower: -52 * crouch };
      pose.backFar   = { upper: 32 * crouch, lower: -48 * crouch };
      pose.shadowScale = 1 + crouch * 0.14;
    } else if (cycle < 0.78) {
      // Takeoff + Airborne arc
      const p = (cycle - 0.22) / 0.56;
      const arc = Math.sin(p * Math.PI);
      const velocityTilt = (0.5 - p) * -28;
      pose.bodyY = -arc * 66;
      pose.bodyTilt = velocityTilt;
      pose.breathScaleY = 1 + arc * 0.08;
      pose.breathScaleX = 1 - arc * 0.06;
      pose.headY = -arc * 4;
      pose.headTilt = -velocityTilt * 0.45;
      pose.earLeft = p < 0.5 ? -22 : 12;
      pose.earRight = p < 0.5 ? -20 : 14;
      pose.frontNear = { upper: -34 * arc, lower: 26 * arc };
      pose.frontFar  = { upper: -22 * arc, lower: 18 * arc };
      pose.backNear  = { upper: 38 * arc, lower: -18 * arc };
      pose.backFar   = { upper: 28 * arc, lower: -14 * arc };
      pose.tail = [24 * arc, 18 * arc, 14 * arc, 10 * arc];
      pose.wingSpread = isKen ? arc * 0.95 : 0;
      pose.eyeStyle = 'wide';
      pose.mouthStyle = 'open';
      pose.mouthOpen = 0.65;
      pose.shadowScale = Math.max(0.42, 1 - arc * 0.55);
      pose.shadowOpacity = Math.max(0.08, 0.28 - arc * 0.18);
    } else {
      // Landing squash & recover
      const p = (cycle - 0.78) / 0.22;
      const squash = Math.sin(p * Math.PI);
      pose.bodyY = squash * 11;
      pose.breathScaleY = 1 - squash * 0.12;
      pose.breathScaleX = 1 + squash * 0.11;
      pose.headY = squash * 6;
      pose.frontNear = { upper: -18 * squash, lower: 32 * squash };
      pose.frontFar  = { upper: -14 * squash, lower: 28 * squash };
      pose.backNear  = { upper: 22 * squash, lower: -36 * squash };
      pose.backFar   = { upper: 18 * squash, lower: -32 * squash };
      pose.shadowScale = 1 + squash * 0.12;
    }
    return pose;
  }

  if (state === 'sleep') {
    const breath = Math.sin(s * 1.45);
    pose.sleepCurl = 1;
    pose.bodyY = 24 + breath * 1.2;
    pose.bodyTilt = 3;
    pose.breathScaleY = 1 + breath * 0.05;
    pose.breathScaleX = 1 - breath * 0.03;
    pose.headX = 6;
    pose.headY = 16 + breath * 1.6;
    pose.headTilt = 14 + breath * 1.2;
    pose.earLeft = -26;
    pose.earRight = -32;
    pose.frontNear = { upper: -64, lower: 88 };
    pose.frontFar  = { upper: -56, lower: 82 };
    pose.backNear  = { upper: -48, lower: -62 };
    pose.backFar   = { upper: -42, lower: -56 };
    pose.tail = [24, 34, 38, 30];
    pose.haloBob = -10 + Math.sin(s * 1.45) * 3;
    pose.flameScale = 0.62 + Math.sin(s * 3.1) * 0.08;
    pose.eyeStyle = 'sleep';
    pose.eyeOpen = 0;
    pose.mouthStyle = 'flat';
    pose.shadowScale = 1.18;
    return pose;
  }

  if (state === 'eat') {
    // Realistic head dip -> bite -> chew rhythm
    const e = s * 6.5;
    const dip = (Math.sin(e * 0.5) + 1) * 0.5; // 0..1 dipping toward food bowl
    const chew = Math.max(0, Math.sin(e * 2.1));
    pose.bodyY = 6 + dip * 5;
    pose.bodyTilt = 10 + dip * 8;
    pose.headX = 10 + dip * 4;
    pose.headY = 12 + dip * 14 + chew * 2.5;
    pose.headTilt = 14 + dip * 12;
    pose.earLeft = 4 + chew * 4;
    pose.earRight = -4 + chew * 4;
    pose.frontNear = { upper: -14, lower: 18 };
    pose.backNear = { upper: 14, lower: -18 };
    pose.tail = [
      Math.sin(e * 0.8) * 14,
      Math.sin(e * 0.8 - 0.6) * 18,
      Math.sin(e * 0.8 - 1.2) * 20,
      Math.sin(e * 0.8 - 1.8) * 22,
    ];
    pose.eyeStyle = chew > 0.4 ? 'happy' : 'normal';
    pose.eyeOpen = chew > 0.4 ? 0.1 : 0.9;
    pose.mouthStyle = 'chew';
    pose.mouthOpen = chew * 0.9;
    return pose;
  }

  if (state === 'play' || state === 'interact') {
    const p = s * 7.2;
    const bounce = Math.abs(Math.sin(p * 0.55));
    pose.bodyY = -bounce * 18;
    pose.bodyTilt = Math.sin(p) * 9;
    pose.headTilt = -Math.sin(p) * 11;
    pose.headY = -bounce * 3;
    pose.earLeft = Math.sin(p) * 12;
    pose.earRight = -Math.sin(p) * 12;
    // Playful front paw batting!
    pose.frontNear = { upper: -48 + Math.sin(p * 1.3) * 32, lower: 32 };
    pose.frontFar  = { upper: -20 - Math.sin(p * 1.3) * 28, lower: 22 };
    pose.backNear  = { upper: 18, lower: -22 };
    pose.backFar   = { upper: -8, lower: 12 };
    pose.tail = [
      Math.sin(p) * 20,
      Math.sin(p - 0.6) * 26,
      Math.sin(p - 1.2) * 30,
      Math.sin(p - 1.8) * 32,
    ];
    pose.wingSpread = isKen ? 0.95 + Math.sin(p) * 0.08 : 0;
    pose.eyeStyle = 'happy';
    pose.mouthStyle = 'open';
    pose.mouthOpen = 0.72;
    pose.shadowScale = 0.8 + (1 - bounce) * 0.2;
    return pose;
  }

  if (state === 'happy') {
    const h = s * 6.8;
    const hop = Math.abs(Math.sin(h));
    pose.bodyY = -hop * 16;
    pose.headTilt = Math.sin(h * 0.5) * 9;
    pose.earLeft = 10 + hop * 6;
    pose.earRight = -10 - hop * 6;
    pose.frontNear = { upper: -38 + Math.sin(h) * 18, lower: 30 };
    pose.frontFar  = { upper: -32 - Math.sin(h) * 18, lower: 26 };
    pose.tail = [
      Math.sin(h) * 18,
      Math.sin(h - 0.5) * 24,
      Math.sin(h - 1.0) * 28,
      Math.sin(h - 1.5) * 30,
    ];
    pose.wingSpread = isKen ? 0.45 : 0;
    pose.eyeStyle = 'happy';
    pose.eyeOpen = 0.1;
    pose.mouthStyle = 'open';
    pose.mouthOpen = 0.82;
    pose.shadowScale = 0.85 + (1 - hop) * 0.15;
    return pose;
  }

  if (state === 'sad') {
    const droop = Math.sin(s * 1.4);
    pose.bodyY = 8 + droop * 1.8;
    pose.bodyTilt = -6;
    pose.headY = 9 + droop * 2;
    pose.headTilt = -12 + droop * 2;
    pose.earLeft = -34;
    pose.earRight = -30;
    pose.frontNear = { upper: -14, lower: 18 };
    pose.frontFar  = { upper: -10, lower: 12 };
    pose.tail = [-26, -18, -12, -8];
    pose.eyeStyle = 'sad';
    pose.eyeOpen = 0.72;
    pose.pupilY = 1.6;
    pose.mouthStyle = 'frown';
    pose.flameScale = 0.55;
    return pose;
  }

  if (state === 'curious') {
    const tilt = Math.sin(s * 1.5) * 14 + 8;
    pose.headTilt = tilt;
    pose.headX = 4;
    pose.headY = -2;
    pose.earLeft = 14;
    pose.earRight = -8;
    pose.frontNear = { upper: -30, lower: 40 }; // cute lifted curious paw!
    pose.tail = [12, Math.sin(s * 2.5) * 12, Math.sin(s * 2.5 - 0.8) * 18, Math.sin(s * 2.5 - 1.6) * 20];
    pose.eyeStyle = 'wide';
    pose.eyeOpen = 1.18;
    pose.pupilX = 2.5;
    pose.mouthStyle = 'smile';
    return pose;
  }

  return pose;
}

export function useRigPose(
  state: PetAnimState,
  petId: PetId,
  isBlinking: boolean,
  lookDir: -1 | 0 | 1,
  reducedMotion: boolean
): RigPose {
  const poseRef = useRef<RigPose>(makeTargetPose(state, petId, 0, false, 0));
  const [pose, setPose] = useState<RigPose>(poseRef.current);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();

    const loop = (now: number) => {
      const t = (now - start) / 1000;
      const target = makeTargetPose(state, petId, t, isBlinking, lookDir);
      const speed = reducedMotion ? 0.3 : 0.22;
      const cur = poseRef.current;

      const next: RigPose = {
        bodyY: lerp(cur.bodyY, target.bodyY, speed),
        bodyX: lerp(cur.bodyX, target.bodyX, speed),
        bodyTilt: lerp(cur.bodyTilt, target.bodyTilt, speed),
        breathScaleY: lerp(cur.breathScaleY, target.breathScaleY, speed),
        breathScaleX: lerp(cur.breathScaleX, target.breathScaleX, speed),
        sleepCurl: lerp(cur.sleepCurl, target.sleepCurl, 0.14),
        headX: lerp(cur.headX, target.headX, speed),
        headY: lerp(cur.headY, target.headY, speed),
        headTilt: lerp(cur.headTilt, target.headTilt, speed),
        earLeft: lerp(cur.earLeft, target.earLeft, speed),
        earRight: lerp(cur.earRight, target.earRight, speed),
        frontNear: {
          upper: lerp(cur.frontNear.upper, target.frontNear.upper, speed),
          lower: lerp(cur.frontNear.lower, target.frontNear.lower, speed),
        },
        frontFar: {
          upper: lerp(cur.frontFar.upper, target.frontFar.upper, speed),
          lower: lerp(cur.frontFar.lower, target.frontFar.lower, speed),
        },
        backNear: {
          upper: lerp(cur.backNear.upper, target.backNear.upper, speed),
          lower: lerp(cur.backNear.lower, target.backNear.lower, speed),
        },
        backFar: {
          upper: lerp(cur.backFar.upper, target.backFar.upper, speed),
          lower: lerp(cur.backFar.lower, target.backFar.lower, speed),
        },
        tail: [
          lerp(cur.tail[0], target.tail[0], speed),
          lerp(cur.tail[1], target.tail[1], speed),
          lerp(cur.tail[2], target.tail[2], speed),
          lerp(cur.tail[3], target.tail[3], speed),
        ],
        haloBob: lerp(cur.haloBob, target.haloBob, speed),
        haloTilt: lerp(cur.haloTilt, target.haloTilt, speed),
        wingSpread: lerp(cur.wingSpread, target.wingSpread, 0.16),
        flameScale: lerp(cur.flameScale, target.flameScale, 0.35),
        eyeOpen: lerp(cur.eyeOpen, target.eyeOpen, 0.42),
        eyeStyle: target.eyeStyle,
        pupilX: lerp(cur.pupilX, target.pupilX, 0.25),
        pupilY: lerp(cur.pupilY, target.pupilY, 0.25),
        mouthOpen: lerp(cur.mouthOpen, target.mouthOpen, 0.35),
        mouthStyle: target.mouthStyle,
        shadowScale: lerp(cur.shadowScale, target.shadowScale, speed),
        shadowOpacity: lerp(cur.shadowOpacity, target.shadowOpacity, speed),
      };

      poseRef.current = next;
      setPose(next);
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [state, petId, isBlinking, lookDir, reducedMotion]);

  return pose;
}
