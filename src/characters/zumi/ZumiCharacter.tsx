import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createPlushFurMaps } from '../shared/materials/furTextures';
import {
  StudioPreviewAnim,
  ZumiHeadAdjustments,
  ZumiPartVisibility,
} from '../shared/types/characterTypes';
import { ZumiBody } from './body/ZumiBody';
import { ZumiChestRuff } from './body/ZumiChestRuff';
import { ZumiCollar } from './body/ZumiCollar';
import { ZumiLegs } from './body/ZumiLegs';
import { ZumiTail } from './body/ZumiTail';
import { ZumiHead } from './ZumiHead';

interface ZumiCharacterProps {
  visibility: ZumiPartVisibility;
  adjustments: ZumiHeadAdjustments;
  previewAnim: StudioPreviewAnim;
  blinkSignal?: number;
}

/**
 * Complete modular 3D Zumi character assembly.
 * Mounts the exact approved Milestone 1 ZumiHead directly onto the sculpted
 * torso, layered chest ruff, sturdy legs/paws, gold star collar, and curved plume tail.
 */
export function ZumiCharacter({
  visibility,
  adjustments,
  previewAnim,
  blinkSignal = 0,
}: ZumiCharacterProps) {
  const furMaps = useMemo(() => createPlushFurMaps(), []);
  const torsoBreathRef = useRef<THREE.Group>(null);
  const ruffRef = useRef<THREE.Group>(null);
  const tailPivotRef = useRef<THREE.Group>(null);
  const headPivotRef = useRef<THREE.Group>(null);

  useEffect(() => {
    return () => {
      furMaps.dispose();
    };
  }, [furMaps]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const isAnimated = previewAnim !== 'static';

    // Gentle torso breathing (keeps paws planted firmly on floor y = 0)
    if (torsoBreathRef.current) {
      const targetSy = isAnimated ? 1 + Math.sin(t * 1.9) * 0.022 : 1;
      const targetSx = isAnimated ? 1 - Math.sin(t * 1.9) * 0.012 : 1;
      const k = Math.min(1, delta * 8);
      torsoBreathRef.current.scale.y = THREE.MathUtils.lerp(torsoBreathRef.current.scale.y, targetSy, k);
      torsoBreathRef.current.scale.x = THREE.MathUtils.lerp(torsoBreathRef.current.scale.x, targetSx, k);
      torsoBreathRef.current.scale.z = THREE.MathUtils.lerp(torsoBreathRef.current.scale.z, targetSx, k);
    }

    // Soft phase-shifted chest ruff sway
    if (ruffRef.current) {
      const targetRy = isAnimated ? Math.sin(t * 1.9 - 0.5) * 0.022 : 0;
      const targetRx = isAnimated ? Math.sin(t * 1.9 - 0.3) * 0.028 : 0;
      const k = Math.min(1, delta * 7);
      ruffRef.current.rotation.y = THREE.MathUtils.lerp(ruffRef.current.rotation.y, targetRy, k);
      ruffRef.current.rotation.x = THREE.MathUtils.lerp(ruffRef.current.rotation.x, targetRx, k);
    }

    // Graceful natural multi-axis tail sway
    if (tailPivotRef.current) {
      const swaySpeed = previewAnim === 'lookAround' ? 2.1 : 1.35;
      const targetY = isAnimated ? Math.sin(t * swaySpeed) * 0.16 : 0;
      const targetZ = isAnimated ? Math.cos(t * swaySpeed * 0.72) * 0.07 : 0;
      const targetX = isAnimated ? Math.sin(t * swaySpeed * 0.5) * 0.04 : 0;
      const k = Math.min(1, delta * 6);
      tailPivotRef.current.rotation.y = THREE.MathUtils.lerp(tailPivotRef.current.rotation.y, targetY, k);
      tailPivotRef.current.rotation.z = THREE.MathUtils.lerp(tailPivotRef.current.rotation.z, targetZ, k);
      tailPivotRef.current.rotation.x = THREE.MathUtils.lerp(tailPivotRef.current.rotation.x, targetX, k);
    }

    // Sync subtle breathing bob with approved head pivot
    if (headPivotRef.current) {
      const targetY = isAnimated ? 1.48 + Math.sin(t * 1.9) * 0.018 : 1.48;
      headPivotRef.current.position.y = THREE.MathUtils.lerp(
        headPivotRef.current.position.y,
        targetY,
        Math.min(1, delta * 8)
      );
    }
  });

  return (
    <group name="ZumiCharacterRoot" position={[0, -1.28, 0.12]}>
      {/* Grounded seated body & breathing pivot */}
      <group ref={torsoBreathRef} name="ZumiTorsoBreathPivot">
        <ZumiBody
          visible={visibility.body}
          furBumpMap={furMaps.bumpMap}
          furRoughnessMap={furMaps.roughnessMap}
          furRoughness={adjustments.furRoughness}
          furSheen={adjustments.furSheen}
        />
      </group>

      {/* Massive layered chest ruff */}
      <group ref={ruffRef} name="ZumiChestRuffPivot">
        <ZumiChestRuff
          visible={visibility.chestRuff}
          furBumpMap={furMaps.bumpMap}
          furRoughnessMap={furMaps.roughnessMap}
          furRoughness={adjustments.furRoughness}
          furSheen={adjustments.furSheen}
        />
      </group>

      {/* Gold star collar seated between chin and chest ruff */}
      <ZumiCollar visible={visibility.collar} />

      {/* Four short, sturdy seated legs and plush paws */}
      <ZumiLegs
        showFrontLegs={visibility.frontLegs}
        showBackLegs={visibility.backLegs}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
        furRoughness={adjustments.furRoughness}
        furSheen={adjustments.furSheen}
      />

      {/* Enormous curved plume tail with independent sway pivot */}
      <group ref={tailPivotRef} name="ZumiTailPivot" position={[0, 0.34, -0.42]}>
        <ZumiTail
          visible={visibility.tail}
          furBumpMap={furMaps.bumpMap}
          furRoughnessMap={furMaps.roughnessMap}
          furRoughness={adjustments.furRoughness}
          furSheen={adjustments.furSheen}
        />
      </group>

      {/* Approved Milestone 1 Zumi Head — mounted unchanged */}
      <group ref={headPivotRef} name="ZumiHeadMount" position={[0, 1.48, 0.12]} scale={0.9}>
        <ZumiHead
          visibility={visibility}
          adjustments={adjustments}
          previewAnim={previewAnim}
          blinkSignal={blinkSignal}
        />
      </group>
    </group>
  );
}
