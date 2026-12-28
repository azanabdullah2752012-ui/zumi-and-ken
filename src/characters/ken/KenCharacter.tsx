import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DEFAULT_KEN_VISIBILITY,
  KenHeadPartVisibility,
  StudioPreviewAnim,
} from '../shared/types/characterTypes';
import { createPlushFurMaps } from '../shared/materials/furTextures';
import { KenHead } from './KenHead';
import { KenBody } from './body/KenBody';
import { KenBodyMarkings } from './body/KenBodyMarkings';
import { KenLegs, KenLegAnimMode } from './body/KenLegs';
import { KenTail } from './body/KenTail';
import { KenWings } from './body/KenWings';

interface KenCharacterProps {
  previewAnim?: StudioPreviewAnim;
  animMode?: KenLegAnimMode;
  blinkSignal?: number;
  showWings?: boolean;
  forceEyesClosed?: boolean;
  visibility?: KenHeadPartVisibility;
}

/**
 * KEN — HEROIC STANDING DIVINE VOID-BORN LION-TIGER PRINCE
 *
 * Mounts the APPROVED KenHead atop:
 *  - Organic muscular standing lion-tiger torso (chest, waist, pelvis, arched neck)
 *  - Flowing 360° obsidian & silver-lavender royal mane
 *  - Articulated standing feline legs with shoulder blades, thighs & angled hocks
 *  - Silver-lavender celestial star markings on shoulders, flanks & haunches
 *  - High soaring S-curved tail with bold electric-violet flame plume
 *  - Big soaring 7-feather divine angelic violet energy wings
 *  - Subtle glowing celestial ground rune halo beneath his paws
 */
export function KenCharacter({
  previewAnim = 'idle',
  animMode = 'idle',
  blinkSignal = 0,
  showWings = true,
  forceEyesClosed = false,
  visibility = DEFAULT_KEN_VISIBILITY,
}: KenCharacterProps) {
  const furMaps = useMemo(() => createPlushFurMaps(), []);
  const runeRef = useRef<THREE.Group>(null);

  useEffect(() => {
    return () => {
      furMaps.dispose();
    };
  }, [furMaps]);

  useFrame((state) => {
    if (!runeRef.current) return;
    runeRef.current.rotation.z = state.clock.getElapsedTime() * 0.14;
  });

  return (
    <group name="KenCharacter" position={[0, 0.08, 0.36]} scale={0.95}>
      {/* Approved Ken 3D head seated proudly & deeply on the organic arched neck */}
      <group position={[0, 0.68, 0.62]} scale={0.88}>
        <KenHead
          previewAnim={previewAnim}
          blinkSignal={blinkSignal}
          forceEyesClosed={forceEyesClosed}
          visibility={visibility}
        />
      </group>

      {/* Heroic standing muscular torso & royal mane */}
      <KenBody
        visible={visibility.body}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* Articulated standing feline legs with real shoulder/hip joint gaits */}
      <KenLegs
        visible={visibility.legs}
        animMode={animMode}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* Celestial silver-lavender star markings */}
      <KenBodyMarkings visible={visibility.bodyMarkings} />

      {/* High soaring S-curved flame tail */}
      <KenTail
        visible={visibility.tail}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* Big soaring 7-feather divine angelic violet energy wings with mood-matched flaps */}
      <KenWings visible={showWings && visibility.wings} wingMode={animMode} />

      {/* Subtle glowing celestial halo ring shimmering beneath Ken's paws */}
      <group ref={runeRef} position={[0, -1.68, -0.38]} rotation={[Math.PI * 0.5, 0, 0]}>
        <mesh>
          <torusGeometry args={[1.55, 0.018, 12, 84]} />
          <meshStandardMaterial
            color="#EFE8FF"
            emissive="#A172FF"
            emissiveIntensity={0.92}
            transparent
            opacity={0.62}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[1.28, 0.008, 10, 72]} />
          <meshBasicMaterial color="#C8B0FF" transparent opacity={0.42} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}
