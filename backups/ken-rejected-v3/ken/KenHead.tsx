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
 * Redesigned Ken 3D Head Sculpt (v2).
 * Cohesive, sleek obsidian-black (#120D1F) mythical feline (tiger/lion/lynx)
 * with refined elongated ears, swept-back cheek fur, controlled crown locks,
 * calm electric-violet eyes, subtle integrated star markings, and a delicate
 * elliptical silver-white halo.
 */
export function KenHead({
  visibility,
  previewAnim,
  blinkSignal = 0,
}: KenHeadProps) {
  const rootRef = useRef<THREE.Group>(null);
  const lastBlinkSignal = useRef(blinkSignal);
  const blinkTimerRef = useRef(0);

  const [animEyelid, setAnimEyelid] = useState(0.92);
  const [animLook, setAnimLook] = useState<[number, number]>([0, 0]);
  const lastLidRef = useRef(0.92);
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
        root.position.y = Math.sin(t * 1.45) * 0.022;
        root.rotation.z = Math.sin(t * 0.72) * 0.018;
        root.rotation.y = Math.sin(t * 0.5) * 0.045;
        root.rotation.x = Math.sin(t * 0.85) * 0.012;
      } else if (previewAnim === 'lookAround') {
        root.position.y = Math.sin(t * 1.4) * 0.016;
        root.rotation.y = Math.sin(t * 0.9) * 0.24;
        root.rotation.x = Math.cos(t * 0.7) * 0.045;
        root.rotation.z = Math.sin(t * 0.6) * 0.03;
      } else {
        const k = Math.min(1, delta * 8);
        root.position.y = THREE.MathUtils.lerp(root.position.y, 0, k);
        root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, 0, k);
        root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, 0, k);
        root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, 0, k);
      }
    }

    // Smooth calm blinking
    let targetLid = 0.92;
    if (blinkTimerRef.current > 0) {
      blinkTimerRef.current = Math.max(0, blinkTimerRef.current - delta);
      const p = blinkTimerRef.current / 0.22;
      targetLid = 0.92 * (1 - Math.sin(p * Math.PI));
    } else if (previewAnim === 'blink') {
      const cycle = t % 2.0;
      if (cycle < 0.22) {
        targetLid = 0.92 * (1 - Math.sin((cycle / 0.22) * Math.PI));
      }
    } else if (previewAnim === 'idle') {
      const cycle = t % 5.4;
      if (cycle > 5.08) {
        targetLid = 0.92 * (1 - Math.sin(((cycle - 5.08) / 0.32) * Math.PI));
      }
    }

    if (Math.abs(targetLid - lastLidRef.current) > 0.008) {
      lastLidRef.current = targetLid;
      setAnimEyelid(targetLid);
    }

    // Smooth gaze
    let lx = 0;
    let ly = 0;
    if (previewAnim === 'lookAround') {
      lx = Math.sin(t * 1.05) * 0.85;
      ly = Math.cos(t * 0.72) * 0.3;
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
      {/* 1. Sleek Obsidian-Charcoal Feline Cranium */}
      {visibility.head && (
        <mesh name="KenCranium" geometry={craniumGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            vertexColors
            roughness={0.82}
            metalness={0.02}
            sheen={0.36}
            sheenRoughness={0.62}
            sheenColor="#5E5278"
            bumpMap={furMaps.bumpMap}
            bumpScale={0.012}
            roughnessMap={furMaps.roughnessMap}
          />
        </mesh>
      )}

      {/* Refined nose & composed feline mouth */}
      {visibility.head && <KenMuzzle />}

      {/* 2. Controlled Short Obsidian Forehead & Crown Fur */}
      <KenForeheadFur
        visible={visibility.foreheadFur}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* 3. Naturally Layered Swept-Back Feline Cheek Ruffs */}
      <KenCheekRuffs
        visible={visibility.cheekRuffs}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* 4. Anatomically Coherent Elongated Feline Ears */}
      <KenEars
        visible={visibility.ears}
        previewAnim={previewAnim}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* 5. Sharp Expressive Electric-Violet Feline Eyes */}
      <KenEyes
        visible={visibility.eyes}
        eyelidOpen={animEyelid}
        lookX={animLook[0]}
        lookY={animLook[1]}
        furBumpMap={furMaps.bumpMap}
      />

      {/* 6. Refined Silver-Lavender Star Markings */}
      <KenStarMarkings visible={visibility.starMarkings} />

      {/* 7. Whisper-Thin Elliptical Silver-White Celestial Halo */}
      <KenHalo visible={visibility.halo} previewAnim={previewAnim} />
    </group>
  );
}
