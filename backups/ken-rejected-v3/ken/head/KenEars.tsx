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
 * Extra-long, sharp, swept-back fennec/lynx baby feline ears.
 * Solid dark obsidian outer ear wall prevents rear plume poke-through;
 * silver-lavender inner conch and fluffy layered inner ear tufts sit cleanly inside.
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
        length: 0.42,
        width: 0.115,
        thickness: 0.052,
        curveY: -0.05,
        curveZ: 0.02,
        baseColor: '#9E94B8',
        tipColor: '#EAE5F5',
        ridgeSharpness: 0.26,
      }),
      tuftLowerGeo: createFurTuftGeometry({
        length: 0.32,
        width: 0.095,
        thickness: 0.045,
        curveY: -0.04,
        curveZ: 0.02,
        baseColor: '#B2A8C9',
        tipColor: '#F2EEFA',
        ridgeSharpness: 0.24,
      }),
      lynxTipGeo: createFurTuftGeometry({
        length: 0.18,
        width: 0.032,
        thickness: 0.022,
        curveY: 0.01,
        curveZ: -0.03,
        baseColor: '#120D1F',
        tipColor: '#362D4A',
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
    const flick = Math.sin(t * 0.72) > 0.96 ? Math.sin(t * 36) * 0.06 : 0;
    const sway = Math.sin(t * 1.45) * 0.022;
    if (leftEarRef.current) leftEarRef.current.rotation.z = 0.56 + sway;
    if (rightEarRef.current) rightEarRef.current.rotation.z = -0.56 - sway + flick;
  });

  if (!visible) return null;

  const renderEar = (side: -1 | 1) => (
    <group
      ref={side === -1 ? leftEarRef : rightEarRef}
      key={side}
      name={side === -1 ? 'KenEarLeft' : 'KenEarRight'}
      position={[side * 0.56, 0.50, -0.04]}
      rotation={[-0.10, side * -0.20, side * -0.56]}
      scale={[side, 1, 1]}
    >
      {/* Solid dark obsidian outer ear shell */}
      <mesh geometry={outerGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.82}
          metalness={0.02}
          sheen={0.38}
          sheenRoughness={0.60}
          sheenColor="#68588A"
          bumpMap={furBumpMap}
          bumpScale={0.012}
          roughnessMap={furRoughnessMap}
        />
      </mesh>

      {/* Delicate dark lynx ear-tip brush */}
      <mesh geometry={lynxTipGeo} position={[0.04, 1.14, -0.15]} rotation={[-0.14, 0, -0.08]}>
        <meshPhysicalMaterial vertexColors roughness={0.82} sheen={0.32} sheenColor="#584975" />
      </mesh>

      {/* Silver-lavender inner ear conch recessed cleanly in front (+Z) */}
      <mesh geometry={innerGeo} position={[0.005, 0.14, 0.098]} rotation={[0.02, 0, 0]}>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.86}
          metalness={0.0}
          sheen={0.44}
          sheenRoughness={0.66}
          sheenColor="#E6E1F2"
          bumpMap={furBumpMap}
          bumpScale={0.009}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Fluffy silver-lavender inner ear plumes seated WELL in front of back ear wall */}
      <mesh
        geometry={tuftUpperGeo}
        position={[0.12, 0.34, 0.145]}
        rotation={[0.06, -0.12, 0.72]}
        scale={0.82}
        castShadow
      >
        <meshPhysicalMaterial
          vertexColors
          roughness={0.86}
          sheen={0.44}
          sheenColor="#F4F0FC"
          bumpMap={furBumpMap}
          bumpScale={0.009}
        />
      </mesh>

      <mesh
        geometry={tuftLowerGeo}
        position={[0.14, 0.21, 0.150]}
        rotation={[0.08, -0.10, 0.94]}
        scale={0.82}
        castShadow
      >
        <meshPhysicalMaterial
          vertexColors
          roughness={0.86}
          sheen={0.44}
          sheenColor="#F4F0FC"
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
