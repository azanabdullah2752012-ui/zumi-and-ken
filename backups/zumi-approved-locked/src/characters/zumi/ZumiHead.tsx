import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createZumiCraniumGeometry } from '../shared/geometry/sculptUtils';
import { createPlushFurMaps } from '../shared/materials/furTextures';
import {
  StudioPreviewAnim,
  ZumiHeadAdjustments,
  ZumiHeadPartVisibility,
} from '../shared/types/characterTypes';
import { ZumiCheekTufts } from './head/ZumiCheekTufts';
import { ZumiCrownFur } from './head/ZumiCrownFur';
import { ZumiEars } from './head/ZumiEars';
import { ZumiEyes } from './head/ZumiEyes';
import { ZumiForeheadStar } from './head/ZumiForeheadStar';
import { ZumiHorns } from './head/ZumiHorns';
import { ZumiMuzzle } from './head/ZumiMuzzle';

interface ZumiHeadProps {
  visibility: ZumiHeadPartVisibility;
  adjustments: ZumiHeadAdjustments;
  previewAnim: StudioPreviewAnim;
  blinkSignal?: number;
}

/**
 * Modular Zumi 3D Head Prototype.
 * Every anatomical group sits in its own pivot node for future FK/IK animation,
 * facial expressions, ear twitches, and body neck attachment.
 */
export function ZumiHead({
  visibility,
  adjustments,
  previewAnim,
  blinkSignal = 0,
}: ZumiHeadProps) {
  const rootRef = useRef<THREE.Group>(null);
  const lastBlinkSignal = useRef(blinkSignal);
  const blinkTimerRef = useRef<number>(0);

  const [animEyelid, setAnimEyelid] = useState(adjustments.eyelidOpen);
  const [animLook, setAnimLook] = useState<[number, number]>([
    adjustments.lookX,
    adjustments.lookY,
  ]);

  const craniumGeo = useMemo(() => createZumiCraniumGeometry(), []);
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
      blinkTimerRef.current = 0.24;
    }
  }, [blinkSignal]);

  // Keep static sliders synced when no preview override is actively closing the lids
  const lastLidRef = useRef(adjustments.eyelidOpen);
  const lastLookRef = useRef<[number, number]>([adjustments.lookX, adjustments.lookY]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const root = rootRef.current;

    if (root) {
      if (previewAnim === 'idle') {
        root.position.y = Math.sin(t * 1.9) * 0.032;
        root.rotation.z = Math.sin(t * 0.95) * 0.032;
        root.rotation.y = Math.sin(t * 0.6) * 0.05;
        root.rotation.x = Math.sin(t * 1.1) * 0.018;
      } else if (previewAnim === 'lookAround') {
        root.position.y = Math.sin(t * 1.6) * 0.02;
        root.rotation.y = Math.sin(t * 1.05) * 0.24;
        root.rotation.x = Math.cos(t * 0.8) * 0.06;
        root.rotation.z = Math.sin(t * 0.7) * 0.05;
      } else {
        root.position.y = THREE.MathUtils.lerp(root.position.y, 0, Math.min(1, delta * 8));
        root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, 0, Math.min(1, delta * 8));
        root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, 0, Math.min(1, delta * 8));
        root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, 0, Math.min(1, delta * 8));
      }
    }

    // Smooth blink calculation
    let targetLid = adjustments.eyelidOpen;
    if (blinkTimerRef.current > 0) {
      blinkTimerRef.current = Math.max(0, blinkTimerRef.current - delta);
      const p = blinkTimerRef.current / 0.24;
      // Fast close, soft open
      const closedAmount = Math.sin(p * Math.PI);
      targetLid = adjustments.eyelidOpen * (1 - closedAmount);
    } else if (previewAnim === 'blink') {
      const cycle = t % 1.8;
      if (cycle < 0.22) {
        const closedAmount = Math.sin((cycle / 0.22) * Math.PI);
        targetLid = adjustments.eyelidOpen * (1 - closedAmount);
      }
    } else if (previewAnim === 'idle') {
      const cycle = t % 4.6;
      if (cycle > 4.25) {
        const closedAmount = Math.sin(((cycle - 4.25) / 0.35) * Math.PI);
        targetLid = adjustments.eyelidOpen * (1 - closedAmount);
      }
    }

    if (Math.abs(targetLid - lastLidRef.current) > 0.008) {
      lastLidRef.current = targetLid;
      setAnimEyelid(targetLid);
    }

    // Smooth gaze calculation
    let lx = adjustments.lookX;
    let ly = adjustments.lookY;
    if (previewAnim === 'lookAround') {
      lx = Math.sin(t * 1.15) * 0.85;
      ly = Math.cos(t * 0.85) * 0.35;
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
    <group
      ref={rootRef}
      name="ZumiHeadRoot"
      position={[0, 0.14, 0]}
      scale={[adjustments.headWidth, adjustments.headHeight, 1]}
    >
      {/* 1. Sculpted Head Cranium */}
      {visibility.cranium && (
        <mesh name="ZumiCranium" geometry={craniumGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            vertexColors
            roughness={adjustments.furRoughness}
            metalness={0.0}
            sheen={adjustments.furSheen}
            sheenRoughness={0.68}
            sheenColor="#C6B4E8"
            bumpMap={furMaps.bumpMap}
            bumpScale={0.018}
            roughnessMap={furMaps.roughnessMap}
          />
        </mesh>
      )}

      {/* 2. Layered Lavender & Indigo Crown Fur */}
      <ZumiCrownFur
        visible={visibility.crownFur}
        crownScale={adjustments.crownScale}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
        furRoughness={adjustments.furRoughness}
        furSheen={adjustments.furSheen}
      />

      {/* 3. Pair of Curved Dusky-Violet Crystalline Horns */}
      <ZumiHorns
        visible={visibility.horns}
        hornScale={adjustments.hornScale}
        hornTilt={adjustments.hornTilt}
      />

      {/* 4. Dramatic Jagged Cheek Tufts */}
      <ZumiCheekTufts
        visible={visibility.cheekTufts}
        cheekSpread={adjustments.cheekSpread}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
        furRoughness={adjustments.furRoughness}
        furSheen={adjustments.furSheen}
      />

      {/* 5. Sculpted Pointed Lumori Ears (with Pale Lilac Inner Plumes) */}
      <ZumiEars
        visible={visibility.ears}
        earScale={adjustments.earScale}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
        furRoughness={adjustments.furRoughness}
        furSheen={adjustments.furSheen}
      />

      {/* 6. Large Almond-Round Violet Eyes & Animated Eyelids */}
      <ZumiEyes
        showEyes={visibility.eyes}
        showEyelids={visibility.eyelids}
        eyeScale={adjustments.eyeScale}
        eyeSpacing={adjustments.eyeSpacing}
        eyelidOpen={animEyelid}
        lookX={animLook[0]}
        lookY={animLook[1]}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* 7. Sharp Vertical Four-Point White Forehead Star */}
      <ZumiForeheadStar visible={visibility.foreheadStar} starScale={adjustments.starScale} />

      {/* 8. Subtle Sculpted Nose & Delicate Smile */}
      <ZumiMuzzle visible={visibility.muzzle} />
    </group>
  );
}
