import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createKenCraniumGeometry } from '../shared/geometry/kenSculptUtils';
import { createPlushFurMaps } from '../shared/materials/furTextures';
import {
  KenHeadPartVisibility,
  StudioPreviewAnim,
} from '../shared/types/characterTypes';
import { KenCheekRuffs } from './head/KenCheekRuffs';
import { KenEars } from './head/KenEars';
import { KenEyes } from './head/KenEyes';
import { KenForeheadFur } from './head/KenForeheadFur';
import { KenHalo } from './head/KenHalo';
import { KenMuzzle } from './head/KenMuzzle';
import { KenStarMarkings } from './head/KenStarMarkings';

interface KenHeadProps {
  visibility: KenHeadPartVisibility;
  previewAnim: StudioPreviewAnim;
  blinkSignal?: number;
}

/**
 * Modular Ken 3D Head Sculpt (Milestone 3).
 * Completely independent from Zumi — sleek angular wolf-fox-lynx anatomy,
 * obsidian #120D1F fur with electric-violet sheen, extra-long swept ears
 * with silver-lavender plumes, glowing electric-violet feline eyes,
 * integrated star markings, and floating tilted silver-white halo.
 */
export function KenHead({
  visibility,
  previewAnim,
  blinkSignal = 0,
}: KenHeadProps) {
  const rootRef = useRef<THREE.Group>(null);
  const lastBlinkSignal = useRef(blinkSignal);
  const blinkTimerRef = useRef(0);

  const [animEyelid, setAnimEyelid] = useState(0.88);
  const [animLook, setAnimLook] = useState<[number, number]>([0, 0]);
  const lastLidRef = useRef(0.88);
  const lastLookRef = useRef<[number, number]>([0, 0]);

  const craniumGeo = useMemo(() => createKenCraniumGeometry(), []);
  const furMaps = useMemo(() => createPlushFurMaps(), []);

  useEffect(() => {
    return () => {
      craniumGeo.dispose();
      furMaps.dispose();
    };
  }, [craniumGeo, furMaps]);

  useEffect(() => {
    if (blinkSignal !== lastBlinkSignal.current) {
      lastBlinkSignal.current = blinkSignal;
      blinkTimerRef.current = 0.22;
    }
  }, [blinkSignal]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const root = rootRef.current;

    if (root) {
      if (previewAnim === 'idle') {
        root.position.y = Math.sin(t * 1.55) * 0.028;
        root.rotation.z = Math.sin(t * 0.8) * 0.026;
        root.rotation.y = Math.sin(t * 0.55) * 0.06;
        root.rotation.x = Math.sin(t * 0.95) * 0.015;
      } else if (previewAnim === 'lookAround') {
        root.position.y = Math.sin(t * 1.5) * 0.02;
        root.rotation.y = Math.sin(t * 0.95) * 0.28;
        root.rotation.x = Math.cos(t * 0.72) * 0.055;
        root.rotation.z = Math.sin(t * 0.65) * 0.04;
      } else {
        const k = Math.min(1, delta * 8);
        root.position.y = THREE.MathUtils.lerp(root.position.y, 0, k);
        root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, 0, k);
        root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, 0, k);
        root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, 0, k);
      }
    }

    // Smooth natural blinking
    let targetLid = 0.88;
    if (blinkTimerRef.current > 0) {
      blinkTimerRef.current = Math.max(0, blinkTimerRef.current - delta);
      const p = blinkTimerRef.current / 0.22;
      targetLid = 0.88 * (1 - Math.sin(p * Math.PI));
    } else if (previewAnim === 'blink') {
      const cycle = t % 1.9;
      if (cycle < 0.22) {
        targetLid = 0.88 * (1 - Math.sin((cycle / 0.22) * Math.PI));
      }
    } else if (previewAnim === 'idle') {
      const cycle = t % 5.2;
      if (cycle > 4.88) {
        targetLid = 0.88 * (1 - Math.sin(((cycle - 4.88) / 0.32) * Math.PI));
      }
    }

    if (Math.abs(targetLid - lastLidRef.current) > 0.008) {
      lastLidRef.current = targetLid;
      setAnimEyelid(targetLid);
    }

    // Smooth sharp gaze tracking
    let lx = 0;
    let ly = 0;
    if (previewAnim === 'lookAround') {
      lx = Math.sin(t * 1.1) * 0.85;
      ly = Math.cos(t * 0.78) * 0.32;
    }

    if (
      Math.abs(lx - lastLookRef.current[0]) > 0.015 ||
      Math.abs(ly - lastLookRef.current[1]) > 0.015
    ) {
      lastLookRef.current = [lx, ly];
      setAnimLook([lx, ly]);
    }
  });

  return (
    <group ref={rootRef} name="KenHeadRoot" position={[0, 0.14, 0]}>
      {/* 1. Angular Obsidian Feline-Wolf-Lynx Cranium */}
      {visibility.head && (
        <mesh name="KenCranium" geometry={craniumGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            vertexColors
            roughness={0.74}
            metalness={0.05}
            sheen={0.78}
            sheenRoughness={0.5}
            sheenColor="#9D7AF2"
            bumpMap={furMaps.bumpMap}
            bumpScale={0.014}
            roughnessMap={furMaps.roughnessMap}
          />
        </mesh>
      )}

      {/* Refined nose & subtle smirk */}
      {visibility.head && <KenMuzzle />}

      {/* 2. Messy Spiky Obsidian Forehead Bangs */}
      <KenForeheadFur
        visible={visibility.foreheadFur}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* 3. Sharp Horizontal Sweeping Cheek Ruffs */}
      <KenCheekRuffs
        visible={visibility.cheekRuffs}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* 4. Extra-Long Swept-Back Ears with Silver-Lavender Plumes */}
      <KenEars
        visible={visibility.ears}
        previewAnim={previewAnim}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* 5. Narrow Glowing Electric-Violet Feline Eyes & Eyelids */}
      <KenEyes
        visible={visibility.eyes}
        eyelidOpen={animEyelid}
        lookX={animLook[0]}
        lookY={animLook[1]}
        furBumpMap={furMaps.bumpMap}
      />

      {/* 6. Integrated Silver-Lavender Star Markings */}
      <KenStarMarkings visible={visibility.starMarkings} />

      {/* 7. Thin Tilted Elliptical Silver-White Celestial Halo */}
      <KenHalo visible={visibility.halo} previewAnim={previewAnim} />
    </group>
  );
}
