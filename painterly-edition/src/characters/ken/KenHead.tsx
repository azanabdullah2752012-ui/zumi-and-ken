import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createPlushFurMaps } from '../shared/materials/furTextures';
import { KenHeadPartVisibility, StudioPreviewAnim } from '../shared/types/characterTypes';
import { KenCheekAccentFur } from './head/KenCheekAccentFur';
import { KenEyes } from './head/KenEyes';
import { KenForeheadBangs } from './head/KenForeheadBangs';
import { KenHalo } from './head/KenHalo';
import { KenManifoldEars } from './head/KenManifoldEars';
import { KenMuzzle } from './head/KenMuzzle';
import { KenStarMarkings } from './head/KenStarMarkings';
import { createKenUnifiedHeadGeometry } from './kenGeometry';

interface KenHeadProps {
  visibility: KenHeadPartVisibility;
  previewAnim: StudioPreviewAnim;
  blinkSignal?: number;
}

/**
 * Brand-new fresh Ken 3D Head Sculpt built from a single unified topology:
 * - Sculpted baby feline head + integrated swept-out cheek ruffs (zero dark seams!)
 * - Single closed manifold lynx/fennec ears (zero rear poke-through!)
 * - Continuous curved hair-lock bangs sweeping organically from crown over brow
 * - Expressive electric-violet vertical-slit feline eyes
 * - Mathematically surface-normal-aligned 4-point star markings & muzzle
 * - Slender tilted silver-white elliptical halo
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

  const headGeo = useMemo(() => createKenUnifiedHeadGeometry(), []);
  const furMaps = useMemo(() => createPlushFurMaps(), []);

  useEffect(() => {
    return () => {
      headGeo.dispose();
      furMaps.dispose();
    };
  }, [headGeo, furMaps]);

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
        root.position.y = Math.sin(t * 1.5) * 0.024;
        root.rotation.z = Math.sin(t * 0.78) * 0.02;
        root.rotation.y = Math.sin(t * 0.52) * 0.05;
        root.rotation.x = Math.sin(t * 0.9) * 0.012;
      } else if (previewAnim === 'lookAround') {
        root.position.y = Math.sin(t * 1.4) * 0.018;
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
      const cycle = t % 5.2;
      if (cycle > 4.88) {
        targetLid = 0.92 * (1 - Math.sin(((cycle - 4.88) / 0.32) * Math.PI));
      }
    }

    if (Math.abs(targetLid - lastLidRef.current) > 0.008) {
      lastLidRef.current = targetLid;
      setAnimEyelid(targetLid);
    }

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
      {/* 1. Unified sculpted baby feline head + integrated swept cheek ruffs */}
      {visibility.head && (
        <mesh name="KenUnifiedHead" geometry={headGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            vertexColors
            roughness={0.82}
            metalness={0.02}
            sheen={0.38}
            sheenRoughness={0.62}
            sheenColor="#665688"
            bumpMap={furMaps.bumpMap}
            bumpScale={0.012}
            roughnessMap={furMaps.roughnessMap}
          />
        </mesh>
      )}

      {/* Surface-aligned cute feline nose & playful smirk */}
      {visibility.head && <KenMuzzle />}

      {/* 2. Continuous curved forehead bang ribbons & crown crest */}
      <KenForeheadBangs
        visible={visibility.foreheadFur}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* 3. Seamless feathered cheek-ruff tip wisps */}
      <KenCheekAccentFur visible={visibility.cheekRuffs} furBumpMap={furMaps.bumpMap} />

      {/* 4. Closed manifold elongated lynx/fennec ears (zero rear poke-through!) */}
      <KenManifoldEars
        visible={visibility.ears}
        previewAnim={previewAnim}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* 5. Expressive electric-violet baby feline eyes */}
      <KenEyes
        visible={visibility.eyes}
        eyelidOpen={animEyelid}
        lookX={animLook[0]}
        lookY={animLook[1]}
        furBumpMap={furMaps.bumpMap}
      />

      {/* 6. Surface-normal-aligned silver-lavender star markings */}
      <KenStarMarkings visible={visibility.starMarkings} />

      {/* 7. Slender tilted elliptical silver-white halo */}
      <KenHalo visible={visibility.halo} previewAnim={previewAnim} />
    </group>
  );
}
