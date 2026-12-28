import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { PetAnimState, PetId } from '../types/pet';
import {
  DEFAULT_ZUMI_ADJUSTMENTS,
  DEFAULT_ZUMI_VISIBILITY,
  StudioPreviewAnim,
} from '../characters/shared/types/characterTypes';
import { ZumiCharacter } from '../characters/zumi/ZumiCharacter';
import { KenCharacter } from '../characters/ken/KenCharacter';

interface Pet3DViewportProps {
  petId: PetId;
  animState: PetAnimState;
  isBlinking: boolean;
  facing: number; // -1 left, 1 right
  lookDir: number;
  reducedMotion: boolean;
  size?: number;
}

function mapAnimToStudio(animState: PetAnimState, isBlinking: boolean): StudioPreviewAnim {
  if (isBlinking || animState === 'blink' || animState === 'sleep') return 'blink';
  if (
    animState === 'walk' ||
    animState === 'run' ||
    animState === 'play' ||
    animState === 'look' ||
    animState === 'curious'
  ) {
    return 'lookAround';
  }
  return 'idle';
}

interface AnimatedPetModelProps {
  petId: PetId;
  animState: PetAnimState;
  isBlinking: boolean;
  facing: number;
  lookDir: number;
  reducedMotion: boolean;
}

function AnimatedPetModel({
  petId,
  animState,
  isBlinking,
  facing,
  lookDir,
  reducedMotion,
}: AnimatedPetModelProps) {
  const isZumi = petId === 'zumi';
  const groupRef = useRef<THREE.Group>(null);
  const studioAnim = mapAnimToStudio(animState, isBlinking);

  const baseY = isZumi ? 0.14 : -0.02;
  const baseScale = isZumi ? 0.90 : 0.68;

  // Turn the real 3D character naturally left/right toward walking direction
  const targetDir = lookDir !== 0 ? lookDir : facing;
  const targetYaw = targetDir >= 0 ? 0.36 : -0.36;

  // Force closed eyes on both characters during sleep!
  const isSleeping = animState === 'sleep';
  const zumiAdjustments = useMemo(
    () =>
      isSleeping
        ? { ...DEFAULT_ZUMI_ADJUSTMENTS, eyelidOpen: 0.04 }
        : animState === 'sad'
        ? { ...DEFAULT_ZUMI_ADJUSTMENTS, eyelidOpen: 0.56 }
        : animState === 'happy' || animState === 'play'
        ? { ...DEFAULT_ZUMI_ADJUSTMENTS, eyelidOpen: 1.0 }
        : DEFAULT_ZUMI_ADJUSTMENTS,
    [isSleeping, animState]
  );

  useFrame((state, rawDelta) => {
    if (!groupRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const g = groupRef.current;

    const k = Math.min(1, delta * 8);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetYaw, k);

    if (reducedMotion) {
      g.position.y = baseY;
      g.rotation.x = 0;
      g.rotation.z = 0;
      g.scale.setScalar(baseScale);
      return;
    }

    let ty = baseY;
    let rx = 0;
    let rz = 0;
    let sx = 1;
    let sy = 1;

    switch (animState) {
      case 'run': {
        const s = Math.sin(t * 11.5);
        ty = baseY + Math.abs(s) * 0.34;
        rx = 0.16; // energetic forward sprint lean
        rz = s * 0.08;
        sy = 1 + Math.abs(s) * 0.08 - 0.03;
        sx = 1 / Math.sqrt(sy);
        break;
      }
      case 'walk': {
        const s = Math.sin(t * 7.2);
        ty = baseY + Math.abs(s) * 0.16;
        rx = 0.07;
        rz = s * 0.055;
        sy = 1 + Math.abs(s) * 0.04 - 0.02;
        sx = 1 / Math.sqrt(sy);
        break;
      }
      case 'jump': {
        const phase = (t * 1.65) % 1;
        if (phase < 0.18) {
          // Anticipation squash
          const p = phase / 0.18;
          sy = 1 - Math.sin(p * Math.PI) * 0.16;
          sx = 1 + Math.sin(p * Math.PI) * 0.10;
          ty = baseY - Math.sin(p * Math.PI) * 0.08;
          rx = 0.12 * Math.sin(p * Math.PI);
        } else if (phase < 0.80) {
          // Soaring parabolic leap
          const p = (phase - 0.18) / 0.62;
          const arc = Math.sin(p * Math.PI);
          ty = baseY + arc * 0.72;
          sy = 1 + arc * 0.09;
          sx = 1 - arc * 0.05;
          rx = -0.14 * Math.cos(p * Math.PI);
        } else {
          // Cushioned landing squash
          const p = (phase - 0.80) / 0.20;
          sy = 1 - Math.sin(p * Math.PI) * 0.14;
          sx = 1 + Math.sin(p * Math.PI) * 0.09;
          ty = baseY - Math.sin(p * Math.PI) * 0.06;
        }
        break;
      }
      case 'sleep': {
        const breathe = Math.sin(t * 1.45);
        ty = baseY - (isZumi ? 0.22 : 0.34) + breathe * 0.02;
        rx = 0.12;
        rz = isZumi ? 0.14 : -0.12;
        sy = 0.90 + breathe * 0.032;
        sx = 1.06 - breathe * 0.018;
        break;
      }
      case 'eat': {
        const chomp = Math.sin(t * 8.5);
        ty = baseY - 0.06 + Math.abs(chomp) * 0.05;
        rx = 0.24 + chomp * 0.08; // happy rhythmic eating bow
        sy = 0.98 + chomp * 0.03;
        sx = 1.02 - chomp * 0.02;
        break;
      }
      case 'play':
      case 'happy':
      case 'interact': {
        const bounce = Math.abs(Math.sin(t * 6.8));
        ty = baseY + bounce * 0.22;
        rz = Math.sin(t * 5.2) * 0.10;
        rx = -0.05 + bounce * 0.06;
        sy = 1 + bounce * 0.06 - 0.02;
        sx = 1 / Math.sqrt(sy);
        break;
      }
      case 'sad': {
        const sigh = Math.sin(t * 1.6);
        ty = baseY - 0.14 + sigh * 0.02;
        rx = 0.18;
        rz = sigh * 0.04;
        sy = 0.92 + sigh * 0.015;
        sx = 1.04;
        break;
      }
      case 'curious': {
        ty = baseY + Math.sin(t * 2.4) * 0.03;
        rx = 0.08;
        rz = 0.18 * Math.sin(t * 1.4); // adorable inquisitive head tilt
        break;
      }
      default: {
        // Lively gentle breathing + micro sway in idle
        const breathe = Math.sin(t * 2.1);
        ty = baseY + breathe * 0.035;
        rz = Math.sin(t * 1.1) * 0.025;
        sy = 1 + breathe * 0.018;
        sx = 1 - breathe * 0.010;
        break;
      }
    }

    g.position.y = THREE.MathUtils.lerp(g.position.y, ty, k);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, rx, k);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, rz, k);
    g.scale.x = THREE.MathUtils.lerp(g.scale.x, baseScale * sx, k);
    g.scale.y = THREE.MathUtils.lerp(g.scale.y, baseScale * sy, k);
    g.scale.z = THREE.MathUtils.lerp(g.scale.z, baseScale * sx, k);
  });

  return (
    <group ref={groupRef} scale={baseScale}>
      {isZumi ? (
        <ZumiCharacter
          visibility={DEFAULT_ZUMI_VISIBILITY}
          adjustments={zumiAdjustments}
          previewAnim={studioAnim}
          blinkSignal={isBlinking ? 1 : 0}
        />
      ) : (
        <KenCharacter
          previewAnim={studioAnim}
          blinkSignal={isBlinking ? 1 : 0}
          showWings={true}
          forceEyesClosed={isSleeping}
        />
      )}
    </group>
  );
}

/**
 * Transparent WebGL 3D pet canvas mounted inside PetActor.
 * Renders our real 3D Zumi & Ken seamlessly inside the illustrated virtual-pet room!
 */
export const Pet3DViewport: React.FC<Pet3DViewportProps> = ({
  petId,
  animState,
  isBlinking,
  facing,
  lookDir,
  reducedMotion,
  size = 240,
}) => {
  const isKen = petId === 'ken';
  const cameraPos = useMemo<[number, number, number]>(
    () => (isKen ? [0, 0.45, 7.6] : [0, 0.25, 6.2]),
    [isKen]
  );

  return (
    <div
      className="pet-3d-viewport"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        pointerEvents: 'none',
        position: 'relative',
      }}
      aria-hidden="true"
    >
      <Canvas
        shadows="soft"
        dpr={[1, 1.75]}
        camera={{ position: cameraPos, fov: 36, near: 0.1, far: 30 }}
        gl={{
          alpha: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isKen ? 1.15 : 1.04,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        style={{ background: 'transparent', width: '100%', height: '100%' }}
      >
        <Environment resolution={128} frames={1}>
          <Lightformer form="circle" intensity={isKen ? 2.1 : 2.3} color="#FFFFFF" position={[4, 5, 4]} scale={5} />
          <Lightformer form="rect" intensity={isKen ? 1.25 : 1.35} color={isKen ? '#DFD4FA' : '#EAE1FC'} position={[-5, 2.5, 2]} scale={[6, 4, 1]} />
          <Lightformer form="ring" intensity={isKen ? 1.8 : 1.1} color={isKen ? '#C8B0FF' : '#DDD0FA'} position={[0, 4, -5]} scale={7} />
        </Environment>

        <hemisphereLight args={[isKen ? '#F7F3FF' : '#F8F4FF', isKen ? '#7D6FA0' : '#CFC0E4', isKen ? 0.92 : 0.95]} />
        <directionalLight position={[4.2, 5.2, 4.8]} intensity={isKen ? 2.2 : 1.9} color="#FFF8F0" />
        <directionalLight position={[-4.4, 1.8, 2.8]} intensity={isKen ? 1.15 : 0.65} color="#DCD0FA" />
        <directionalLight position={[0.4, 2.8, -4.8]} intensity={isKen ? 2.1 : 0.95} color={isKen ? '#BC9EFF' : '#EADFFF'} />

        <AnimatedPetModel
          petId={petId}
          animState={animState}
          isBlinking={isBlinking}
          facing={facing}
          lookDir={lookDir}
          reducedMotion={reducedMotion}
        />

        <ContactShadows
          position={[0, isKen ? -1.16 : -1.04, 0]}
          opacity={0.34}
          scale={isKen ? 5.4 : 4.8}
          blur={2.1}
          far={3.0}
          color={isKen ? '#221738' : '#3A2859'}
        />
      </Canvas>
    </div>
  );
};
