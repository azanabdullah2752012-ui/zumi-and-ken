import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createKenEarInnerGeometry,
  createKenEarOuterGeometry,
} from '../../shared/geometry/kenSculptUtils';
import { createFurTuftGeometry } from '../../shared/geometry/sculptUtils';
import { StudioPreviewAnim } from '../../shared/types/characterTypes';

interface KenEarsProps {
  visible: boolean;
  previewAnim: StudioPreviewAnim;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
}

/**
 * Redesigned Ken Ears (v2):
 * Anatomically coherent, elongated feline ears inspired by lynx & fennec fox.
 * Narrower, sleekly upright and swept slightly back — dark obsidian outer fur,
 * soft dusty silver-lavender inner ear conch, and delicate inner ear tufts.
 * Zero giant bat-wing membranes!
 */
export function KenEars({
  visible,
  previewAnim,
  furBumpMap,
  furRoughnessMap,
}: KenEarsProps) {
  const leftEarRef = useRef<THREE.Group>(null);
  const rightEarRef = useRef<THREE.Group>(null);

  const { outerGeo, innerGeo, tuftUpperGeo, tuftLowerGeo, lynxTipGeo } = useMemo(() => {
    return {
      outerGeo: createKenEarOuterGeometry(),
      innerGeo: createKenEarInnerGeometry(),
      tuftUpperGeo: createFurTuftGeometry({
        length: 0.34,
        width: 0.088,
        thickness: 0.045,
        curveY: -0.04,
        curveZ: 0.02,
        baseColor: '#8B839E',
        tipColor: '#DDD7E8',
        ridgeSharpness: 0.24,
      }),
      tuftLowerGeo: createFurTuftGeometry({
        length: 0.26,
        width: 0.075,
        thickness: 0.04,
        curveY: -0.03,
        curveZ: 0.015,
        baseColor: '#9890AA',
        tipColor: '#E3DEEE',
        ridgeSharpness: 0.22,
      }),
      lynxTipGeo: createFurTuftGeometry({
        length: 0.16,
        width: 0.028,
        thickness: 0.02,
        curveY: 0.01,
        curveZ: -0.03,
        baseColor: '#120D1F',
        tipColor: '#2B243A',
        ridgeSharpness: 0.24,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      outerGeo.dispose();
      innerGeo.dispose();
      tuftUpperGeo.dispose();
      tuftLowerGeo.dispose();
      lynxTipGeo.dispose();
    };
  }, [outerGeo, innerGeo, tuftUpperGeo, tuftLowerGeo, lynxTipGeo]);

  useFrame((state) => {
    if (!visible || previewAnim === 'static') return;
    const t = state.clock.elapsedTime;
    const flick = Math.sin(t * 0.72) > 0.96 ? Math.sin(t * 36) * 0.05 : 0;
    const sway = Math.sin(t * 1.4) * 0.018;
    if (leftEarRef.current) leftEarRef.current.rotation.z = 0.42 + sway;
    if (rightEarRef.current) rightEarRef.current.rotation.z = -0.42 - sway + flick;
  });

  if (!visible) return null;

  const renderEar = (side: -1 | 1) => (
    <group
      ref={side === -1 ? leftEarRef : rightEarRef}
      key={side}
      name={side === -1 ? 'KenEarLeft' : 'KenEarRight'}
      position={[side * 0.46, 0.56, -0.04]}
      rotation={[-0.14, side * -0.18, side * -0.42]} // sleek upright swept-back feline angle
      scale={[side, 1, 1]}
    >
      {/* Sculpted dark obsidian outer ear shell */}
      <mesh geometry={outerGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.82}
          metalness={0.02}
          sheen={0.36}
          sheenRoughness={0.62}
          sheenColor="#5E5278"
          bumpMap={furBumpMap}
          bumpScale={0.012}
          roughnessMap={furRoughnessMap}
        />
      </mesh>

      {/* Subtle delicate lynx ear-tip hair brush */}
      <mesh geometry={lynxTipGeo} position={[0.04, 1.02, -0.13]} rotation={[-0.12, 0, -0.08]}>
        <meshPhysicalMaterial vertexColors roughness={0.82} sheen={0.3} sheenColor="#4E4266" />
      </mesh>

      {/* Soft recessed dusty silver-lavender inner ear fur */}
      <mesh geometry={innerGeo} position={[0.005, 0.12, 0.064]} rotation={[0.02, 0, 0]}>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.88}
          metalness={0.0}
          sheen={0.42}
          sheenRoughness={0.68}
          sheenColor="#DCD6E8"
          bumpMap={furBumpMap}
          bumpScale={0.009}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Subtle delicate inner ear fur wisps seated cleanly in front of back rim */}
      <mesh
        geometry={tuftUpperGeo}
        position={[0.09, 0.29, 0.118]}
        rotation={[0.08, -0.14, 0.68]}
        scale={0.82}
        castShadow
      >
        <meshPhysicalMaterial
          vertexColors
          roughness={0.86}
          sheen={0.42}
          sheenColor="#EAE5F2"
          bumpMap={furBumpMap}
          bumpScale={0.009}
        />
      </mesh>

      <mesh
        geometry={tuftLowerGeo}
        position={[0.11, 0.18, 0.124]}
        rotation={[0.10, -0.12, 0.90]}
        scale={0.82}
        castShadow
      >
        <meshPhysicalMaterial
          vertexColors
          roughness={0.86}
          sheen={0.42}
          sheenColor="#EAE5F2"
          bumpMap={furBumpMap}
          bumpScale={0.009}
        />
      </mesh>
    </group>
  );

  return (
    <group name="KenEars">
      {renderEar(-1)}
      {renderEar(1)}
    </group>
  );
}
