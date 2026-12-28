import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  createEarBackVolumeGeometry,
  createFurTuftGeometry,
  createSculptedEarGeometry,
} from '../../shared/geometry/sculptUtils';

interface ZumiEarsProps {
  visible: boolean;
  earScale: number;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
  furRoughness: number;
  furSheen: number;
}

/**
 * Large sculpted pointed Lumori ears matching zumi-reference.jpg:
 * Dark indigo-plum outer shell, pale lilac cupped inner face, and fluffy
 * inner-ear plumes sweeping gently out of the ear base.
 */
export function ZumiEars({
  visible,
  earScale,
  furBumpMap,
  furRoughnessMap,
  furRoughness,
  furSheen,
}: ZumiEarsProps) {
  const outerGeo = useMemo(() => createEarBackVolumeGeometry(), []);
  const innerGeo = useMemo(() => createSculptedEarGeometry(true), []);
  const plumeUpperGeo = useMemo(
    () =>
      createFurTuftGeometry({
        length: 0.42,
        width: 0.145,
        thickness: 0.075,
        curveY: -0.05,
        curveZ: 0.04,
        baseColor: '#C9BBE6',
        tipColor: '#F5F0FE',
        ridgeSharpness: 0.28,
      }),
    []
  );
  const plumeLowerGeo = useMemo(
    () =>
      createFurTuftGeometry({
        length: 0.34,
        width: 0.13,
        thickness: 0.068,
        curveY: -0.04,
        curveZ: 0.03,
        baseColor: '#D2C5EC',
        tipColor: '#F7F3FF',
        ridgeSharpness: 0.26,
      }),
    []
  );

  useEffect(() => {
    return () => {
      outerGeo.dispose();
      innerGeo.dispose();
      plumeUpperGeo.dispose();
      plumeLowerGeo.dispose();
    };
  }, [outerGeo, innerGeo, plumeUpperGeo, plumeLowerGeo]);

  if (!visible) return null;

  const renderEar = (side: -1 | 1) => (
    <group
      key={side}
      name={side === 1 ? 'ZumiEarRight' : 'ZumiEarLeft'}
      position={[side * 0.72, 0.46, -0.04]}
      rotation={[0.14, side * -0.18, side * -0.50]}
      scale={[side * earScale, earScale, earScale]}
    >
      {/* Solid plush dark indigo-plum outer ear */}
      <mesh geometry={outerGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#261C3D"
          roughness={furRoughness}
          metalness={0.0}
          sheen={furSheen}
          sheenRoughness={0.66}
          sheenColor="#7A66A6"
          bumpMap={furBumpMap}
          bumpScale={0.016}
          roughnessMap={furRoughnessMap}
        />
      </mesh>

      {/* Pale lilac sculpted inner ear hollow */}
      <mesh
        geometry={innerGeo}
        position={[0.02, 0.06, 0.085]}
        rotation={[0.04, 0, -0.02]}
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#DFD3F2"
          roughness={0.86}
          metalness={0.0}
          sheen={0.6}
          sheenRoughness={0.65}
          sheenColor="#FAF7FF"
          bumpMap={furBumpMap}
          bumpScale={0.01}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Fluffy inner ear base tufts */}
      <mesh
        geometry={plumeUpperGeo}
        position={[0.16, 0.28, 0.13]}
        rotation={[0.18, -0.22, 0.88]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          vertexColors
          roughness={furRoughness}
          sheen={furSheen}
          sheenColor="#F4EEFF"
          bumpMap={furBumpMap}
          bumpScale={0.012}
        />
      </mesh>

      <mesh
        geometry={plumeLowerGeo}
        position={[0.19, 0.16, 0.14]}
        rotation={[0.20, -0.18, 1.18]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          vertexColors
          roughness={furRoughness}
          sheen={furSheen}
          sheenColor="#F4EEFF"
          bumpMap={furBumpMap}
          bumpScale={0.012}
        />
      </mesh>
    </group>
  );

  return (
    <group name="ZumiEars">
      {renderEar(-1)}
      {renderEar(1)}
    </group>
  );
}
