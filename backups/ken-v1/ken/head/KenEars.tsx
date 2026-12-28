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
 * Extra-long, sharp, swept-back fennec/lynx ears with dark obsidian outer blades,
 * silver-lavender cupped inner surfaces, and billowing inner ear plumes.
 */
export function KenEars({
  visible,
  previewAnim,
  furBumpMap,
  furRoughnessMap,
}: KenEarsProps) {
  const leftEarRef = useRef<THREE.Group>(null);
  const rightEarRef = useRef<THREE.Group>(null);

  const { outerGeo, innerGeo, plumeMainGeo, plumeMidGeo, plumeLowerGeo, lynxTipGeo } = useMemo(() => {
    return {
      outerGeo: createKenEarOuterGeometry(),
      innerGeo: createKenEarInnerGeometry(),
      plumeMainGeo: createFurTuftGeometry({
        length: 0.66,
        width: 0.16,
        thickness: 0.08,
        curveY: -0.08,
        curveZ: 0.05,
        baseColor: '#8E7AB8',
        tipColor: '#EFEAFA',
        ridgeSharpness: 0.30,
      }),
      plumeMidGeo: createFurTuftGeometry({
        length: 0.50,
        width: 0.135,
        thickness: 0.07,
        curveY: -0.06,
        curveZ: 0.04,
        baseColor: '#A290C9',
        tipColor: '#F6F2FE',
        ridgeSharpness: 0.28,
      }),
      plumeLowerGeo: createFurTuftGeometry({
        length: 0.36,
        width: 0.115,
        thickness: 0.06,
        curveY: -0.04,
        curveZ: 0.03,
        baseColor: '#B5A5D8',
        tipColor: '#FAF7FF',
        ridgeSharpness: 0.26,
      }),
      lynxTipGeo: createFurTuftGeometry({
        length: 0.26,
        width: 0.048,
        thickness: 0.032,
        curveY: 0.02,
        curveZ: -0.04,
        baseColor: '#120D1F',
        tipColor: '#6E4BB8',
        ridgeSharpness: 0.32,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      outerGeo.dispose();
      innerGeo.dispose();
      plumeMainGeo.dispose();
      plumeMidGeo.dispose();
      plumeLowerGeo.dispose();
      lynxTipGeo.dispose();
    };
  }, [outerGeo, innerGeo, plumeMainGeo, plumeMidGeo, plumeLowerGeo, lynxTipGeo]);

  useFrame((state) => {
    if (!visible || previewAnim === 'static') return;
    const t = state.clock.elapsedTime;
    // Occasional sharp feline ear flicks
    const flick = Math.sin(t * 0.72) > 0.96 ? Math.sin(t * 36) * 0.07 : 0;
    const idleSway = Math.sin(t * 1.4) * 0.025;
    if (leftEarRef.current) {
      leftEarRef.current.rotation.z = 0.88 + idleSway;
    }
    if (rightEarRef.current) {
      rightEarRef.current.rotation.z = -0.88 - idleSway + flick;
    }
  });

  if (!visible) return null;

  const renderEar = (side: -1 | 1) => (
    <group
      ref={side === -1 ? leftEarRef : rightEarRef}
      key={side}
      name={side === -1 ? 'KenEarLeft' : 'KenEarRight'}
      position={[side * 0.56, 0.44, -0.06]}
      rotation={[0.04, side * -0.28, side * -0.88]} // dramatic swept-back wide fennec/lynx angle!
      scale={[side, 1, 1]}
    >
      {/* Dark obsidian outer ear blade */}
      <mesh geometry={outerGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.74}
          metalness={0.04}
          sheen={0.72}
          sheenRoughness={0.52}
          sheenColor="#8B5CF6"
          bumpMap={furBumpMap}
          bumpScale={0.014}
          roughnessMap={furRoughnessMap}
        />
      </mesh>

      {/* Subtle sleek lynx ear tip tuft */}
      <mesh
        geometry={lynxTipGeo}
        position={[0.08, 1.32, -0.18]}
        rotation={[-0.18, 0, -0.12]}
      >
        <meshPhysicalMaterial
          vertexColors
          roughness={0.72}
          sheen={0.7}
          sheenColor="#A78BFA"
        />
      </mesh>

      {/* Silver-lavender cupped inner ear surface */}
      <mesh geometry={innerGeo} position={[0.01, 0.08, 0.062]} rotation={[0.02, 0, 0]}>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.8}
          metalness={0.0}
          sheen={0.68}
          sheenRoughness={0.56}
          sheenColor="#F4EEFF"
          bumpMap={furBumpMap}
          bumpScale={0.01}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Billowing silver-lavender inner ear plumes nestled cleanly inside outer rim */}
      <mesh
        geometry={plumeMainGeo}
        position={[0.11, 0.36, 0.095]}
        rotation={[0.12, -0.18, 0.72]}
        scale={0.86}
        castShadow
      >
        <meshPhysicalMaterial
          vertexColors
          roughness={0.78}
          sheen={0.72}
          sheenColor="#FFFFFF"
          bumpMap={furBumpMap}
          bumpScale={0.012}
        />
      </mesh>

      <mesh
        geometry={plumeMidGeo}
        position={[0.15, 0.24, 0.105]}
        rotation={[0.14, -0.16, 0.96]}
        scale={0.88}
        castShadow
      >
        <meshPhysicalMaterial
          vertexColors
          roughness={0.78}
          sheen={0.72}
          sheenColor="#FFFFFF"
          bumpMap={furBumpMap}
          bumpScale={0.012}
        />
      </mesh>

      <mesh
        geometry={plumeLowerGeo}
        position={[0.18, 0.16, 0.11]}
        rotation={[0.16, -0.14, 1.18]}
        castShadow
      >
        <meshPhysicalMaterial
          vertexColors
          roughness={0.78}
          sheen={0.72}
          sheenColor="#FFFFFF"
          bumpMap={furBumpMap}
          bumpScale={0.01}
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
