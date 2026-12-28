import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createKenHairLockGeometry } from '../kenGeometry';

interface KenCheekAccentFurProps {
  visible: boolean;
  furBumpMap: THREE.CanvasTexture;
}

/**
 * Delicate feathered fur tips extending organically off the sculpted cheek-ruff
 * waves baked directly into Ken's unified head mesh (zero dark seam gaps!).
 */
export function KenCheekAccentFur({ visible, furBumpMap }: KenCheekAccentFurProps) {
  const { upperTipGeo, midTipGeo, lowerTipGeo, silverTipGeo } = useMemo(() => {
    return {
      upperTipGeo: createKenHairLockGeometry(
        [
          [0.98, 0.06, 0.02],
          [1.22, 0.04, -0.04],
          [1.42, 0.01, -0.10],
        ],
        0.135,
        0.065,
        '#120D1F',
        '#2C2340'
      ),
      midTipGeo: createKenHairLockGeometry(
        [
          [1.04, -0.14, 0.04],
          [1.30, -0.16, -0.02],
          [1.48, -0.20, -0.08],
        ],
        0.145,
        0.068,
        '#161026',
        '#382D52'
      ),
      lowerTipGeo: createKenHairLockGeometry(
        [
          [0.92, -0.32, 0.08],
          [1.14, -0.35, 0.04],
          [1.30, -0.40, -0.02],
        ],
        0.125,
        0.058,
        '#1C152E',
        '#A69DC0'
      ),
      silverTipGeo: createKenHairLockGeometry(
        [
          [0.98, -0.11, -0.02],
          [1.24, -0.13, -0.08],
          [1.42, -0.16, -0.12],
        ],
        0.125,
        0.056,
        '#9A90B3',
        '#F2EEFA'
      ),
    };
  }, []);

  useEffect(() => {
    return () => {
      upperTipGeo.dispose();
      midTipGeo.dispose();
      lowerTipGeo.dispose();
      silverTipGeo.dispose();
    };
  }, [upperTipGeo, midTipGeo, lowerTipGeo, silverTipGeo]);

  if (!visible) return null;

  const renderSide = (side: -1 | 1) => (
    <group key={side} scale={[side, 1, 1]}>
      <mesh geometry={upperTipGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.84}
          sheen={0.38}
          sheenColor="#68588A"
          bumpMap={furBumpMap}
          bumpScale={0.01}
        />
      </mesh>
      <mesh geometry={midTipGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.84}
          sheen={0.38}
          sheenColor="#68588A"
          bumpMap={furBumpMap}
          bumpScale={0.01}
        />
      </mesh>
      <mesh geometry={lowerTipGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.84}
          sheen={0.40}
          sheenColor="#D4CCE8"
          bumpMap={furBumpMap}
          bumpScale={0.01}
        />
      </mesh>
      <mesh geometry={silverTipGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.86}
          sheen={0.44}
          sheenColor="#F4F0FC"
          bumpMap={furBumpMap}
          bumpScale={0.01}
        />
      </mesh>
    </group>
  );

  return (
    <group name="KenCheekAccentFur">
      {renderSide(-1)}
      {renderSide(1)}
    </group>
  );
}
