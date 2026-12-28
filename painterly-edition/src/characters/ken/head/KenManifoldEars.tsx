import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioPreviewAnim } from '../../shared/types/characterTypes';
import { createKenHairLockGeometry, createKenManifoldEarGeometry } from '../kenGeometry';

interface KenManifoldEarsProps {
  visible: boolean;
  previewAnim: StudioPreviewAnim;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
}

/**
 * Extra-long swept-back lynx/fennec baby ears built as SINGLE MANIFOLD MESHES.
 * Outer obsidian fur, rolled rim, and recessed silver-lavender inner ear cup
 * are welded in one closed geometry — rear poke-through is mathematically impossible!
 */
export function KenManifoldEars({
  visible,
  previewAnim,
  furBumpMap,
  furRoughnessMap,
}: KenManifoldEarsProps) {
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);

  const { earGeo, tuft1Geo, tuft2Geo, tipGeo } = useMemo(() => {
    return {
      earGeo: createKenManifoldEarGeometry(),
      // Delicate curved inner ear fur wisps seated safely INSIDE the recessed +Z front cup
      tuft1Geo: createKenHairLockGeometry(
        [
          [0.20, 0.24, 0.08],
          [0.10, 0.34, 0.11],
          [-0.02, 0.42, 0.12],
        ],
        0.075,
        0.03,
        '#9A90B3',
        '#F0ECFA'
      ),
      tuft2Geo: createKenHairLockGeometry(
        [
          [0.22, 0.14, 0.08],
          [0.12, 0.22, 0.11],
          [0.02, 0.28, 0.12],
        ],
        0.068,
        0.026,
        '#ABA2C2',
        '#F5F2FC'
      ),
      // Subtle dark obsidian lynx tip hair brush
      tipGeo: createKenHairLockGeometry(
        [
          [0.04, 1.12, -0.13],
          [0.05, 1.24, -0.16],
          [0.06, 1.32, -0.19],
        ],
        0.028,
        0.018,
        '#120D1F',
        '#362D4C'
      ),
    };
  }, []);

  useEffect(() => {
    return () => {
      earGeo.dispose();
      tuft1Geo.dispose();
      tuft2Geo.dispose();
      tipGeo.dispose();
    };
  }, [earGeo, tuft1Geo, tuft2Geo, tipGeo]);

  useFrame((state) => {
    if (!visible || previewAnim === 'static') return;
    const t = state.clock.elapsedTime;
    const flick = Math.sin(t * 0.72) > 0.96 ? Math.sin(t * 36) * 0.055 : 0;
    const sway = Math.sin(t * 1.45) * 0.02;
    if (leftRef.current) leftRef.current.rotation.z = 0.56 + sway;
    if (rightRef.current) rightRef.current.rotation.z = -0.56 - sway + flick;
  });

  if (!visible) return null;

  const renderEar = (side: -1 | 1) => (
    <group
      ref={side === -1 ? leftRef : rightRef}
      key={side}
      name={side === -1 ? 'KenEarLeft' : 'KenEarRight'}
      position={[side * 0.54, 0.46, -0.04]}
      rotation={[-0.08, side * -0.18, side * -0.56]}
      scale={[side, 1, 1]}
    >
      {/* Closed manifold ear mesh (outer obsidian + rolled rim + recessed silver-lavender cup) */}
      <mesh geometry={earGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.84}
          metalness={0.02}
          sheen={0.38}
          sheenRoughness={0.62}
          sheenColor="#68588A"
          bumpMap={furBumpMap}
          bumpScale={0.012}
          roughnessMap={furRoughnessMap}
        />
      </mesh>

      {/* Subtle lynx ear-tip tuft */}
      <mesh geometry={tipGeo}>
        <meshPhysicalMaterial vertexColors roughness={0.82} sheen={0.32} sheenColor="#584975" />
      </mesh>

      {/* Delicate inner silver-lavender ear wisps */}
      <mesh geometry={tuft1Geo}>
        <meshPhysicalMaterial vertexColors roughness={0.86} sheen={0.42} sheenColor="#F4F0FC" />
      </mesh>
      <mesh geometry={tuft2Geo}>
        <meshPhysicalMaterial vertexColors roughness={0.86} sheen={0.42} sheenColor="#F4F0FC" />
      </mesh>
    </group>
  );

  return (
    <group name="KenManifoldEars">
      {renderEar(-1)}
      {renderEar(1)}
    </group>
  );
}
