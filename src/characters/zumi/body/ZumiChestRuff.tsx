import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createFurTuftGeometry } from '../../shared/geometry/sculptUtils';

interface ZumiChestRuffProps {
  visible: boolean;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
  furRoughness: number;
  furSheen: number;
}

interface RuffLockSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  length: number;
  width: number;
  thickness: number;
  curveY: number;
  curveZ: number;
  baseColor: string;
  tipColor: string;
}

/**
 * Enormous multi-layered plush chest ruff with overlapping lavender, pale lilac-white,
 * and deep violet sculpted fur locks. Leaves a clean recessed pocket at top-center
 * so the gold star collar sits clearly visible in front of the ruff.
 */
const RUFF_LOCKS: RuffLockSpec[] = [
  // --- TIER 1: Outer wide cascading pale lilac-white mane seated cleanly outside chest ---
  { pos: [0.0, 0.72, 0.54], rot: [2.06, 0.0, 0.0], length: 0.44, width: 0.23, thickness: 0.12, curveY: 0.0, curveZ: -0.04, baseColor: '#C5B5E4', tipColor: '#F6F2FE' },
  { pos: [-0.21, 0.74, 0.50], rot: [2.04, -0.22, 0.36], length: 0.46, width: 0.22, thickness: 0.115, curveY: -0.04, curveZ: -0.03, baseColor: '#C0B0E0', tipColor: '#F4EFFD' },
  { pos: [0.21, 0.74, 0.50], rot: [2.04, 0.22, -0.36], length: 0.46, width: 0.22, thickness: 0.115, curveY: 0.04, curveZ: -0.03, baseColor: '#C0B0E0', tipColor: '#F4EFFD' },

  // Wide shoulder flares wrapping out sideways
  { pos: [-0.38, 0.79, 0.38], rot: [1.92, -0.58, 0.76], length: 0.52, width: 0.22, thickness: 0.115, curveY: -0.06, curveZ: -0.02, baseColor: '#B5A3DA', tipColor: '#F0E9FC' },
  { pos: [0.38, 0.79, 0.38], rot: [1.92, 0.58, -0.76], length: 0.52, width: 0.22, thickness: 0.115, curveY: 0.06, curveZ: -0.02, baseColor: '#B5A3DA', tipColor: '#F0E9FC' },

  // Side shoulder outer tufts
  { pos: [-0.48, 0.83, 0.14], rot: [1.72, -0.96, 0.96], length: 0.50, width: 0.21, thickness: 0.11, curveY: -0.05, curveZ: -0.02, baseColor: '#9884C4', tipColor: '#E7DEF8' },
  { pos: [0.48, 0.83, 0.14], rot: [1.72, 0.96, -0.96], length: 0.50, width: 0.21, thickness: 0.11, curveY: 0.05, curveZ: -0.02, baseColor: '#9884C4', tipColor: '#E7DEF8' },

  // --- TIER 2: Mid-layer fluffy lavender-violet ruff overlapping Tier 1 ---
  { pos: [-0.14, 0.79, 0.54], rot: [1.98, -0.14, 0.24], length: 0.36, width: 0.18, thickness: 0.10, curveY: -0.03, curveZ: -0.02, baseColor: '#8B76BA', tipColor: '#EAE1F9' },
  { pos: [0.14, 0.79, 0.54], rot: [1.98, 0.14, -0.24], length: 0.36, width: 0.18, thickness: 0.10, curveY: 0.03, curveZ: -0.02, baseColor: '#8B76BA', tipColor: '#EAE1F9' },
  { pos: [-0.32, 0.83, 0.44], rot: [1.88, -0.44, 0.62], length: 0.40, width: 0.19, thickness: 0.105, curveY: -0.04, curveZ: -0.02, baseColor: '#7C66AD', tipColor: '#E3D9F5' },
  { pos: [0.32, 0.83, 0.44], rot: [1.88, 0.44, -0.62], length: 0.40, width: 0.19, thickness: 0.105, curveY: 0.04, curveZ: -0.02, baseColor: '#7C66AD', tipColor: '#E3D9F5' },

  // --- TIER 3: Deep upper collar-framing plum & lavender locks (nestles into back/neck) ---
  { pos: [-0.44, 0.86, -0.12], rot: [1.55, -2.05, 0.72], length: 0.42, width: 0.19, thickness: 0.105, curveY: -0.03, curveZ: -0.04, baseColor: '#3B2B5E', tipColor: '#9E8AC8' },
  { pos: [0.44, 0.86, -0.12], rot: [1.55, 2.05, -0.72], length: 0.42, width: 0.19, thickness: 0.105, curveY: 0.03, curveZ: -0.04, baseColor: '#3B2B5E', tipColor: '#9E8AC8' },
  { pos: [-0.22, 0.86, -0.36], rot: [-2.18, -0.35, 0.28], length: 0.42, width: 0.19, thickness: 0.10, curveY: -0.02, curveZ: -0.05, baseColor: '#2E214A', tipColor: '#7D68AB' },
  { pos: [0.22, 0.86, -0.36], rot: [-2.18, 0.35, -0.28], length: 0.42, width: 0.19, thickness: 0.10, curveY: 0.02, curveZ: -0.05, baseColor: '#2E214A', tipColor: '#7D68AB' },
  { pos: [0.0, 0.86, -0.40], rot: [-2.22, 0.0, 0.0], length: 0.44, width: 0.21, thickness: 0.11, curveY: 0.0, curveZ: -0.05, baseColor: '#31234F', tipColor: '#8B76BA' },

  // Soft lower-center plume bridging gracefully over chest without intersecting torso
  { pos: [0.0, 0.66, 0.56], rot: [2.14, 0.0, 0.0], length: 0.30, width: 0.17, thickness: 0.09, curveY: 0.0, curveZ: -0.02, baseColor: '#D6C9EE', tipColor: '#FAF7FF' },
];

export function ZumiChestRuff({
  visible,
  furBumpMap,
  furRoughnessMap,
  furRoughness,
  furSheen,
}: ZumiChestRuffProps) {
  const geometries = useMemo(
    () =>
      RUFF_LOCKS.map((spec) =>
        createFurTuftGeometry({
          length: spec.length,
          width: spec.width,
          thickness: spec.thickness,
          curveY: spec.curveY,
          curveZ: spec.curveZ,
          baseColor: spec.baseColor,
          tipColor: spec.tipColor,
          ridgeSharpness: 0.30,
        })
      ),
    []
  );

  useEffect(() => {
    return () => {
      geometries.forEach((g) => g.dispose());
    };
  }, [geometries]);

  if (!visible) return null;

  return (
    <group name="ZumiChestRuff">
      {RUFF_LOCKS.map((spec, idx) => (
        <mesh
          key={idx}
          geometry={geometries[idx]}
          position={spec.pos}
          rotation={spec.rot}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            vertexColors
            roughness={furRoughness}
            metalness={0.0}
            sheen={Math.min(1, furSheen + 0.08)}
            sheenRoughness={0.62}
            sheenColor="#F2ECFF"
            bumpMap={furBumpMap}
            bumpScale={0.015}
            roughnessMap={furRoughnessMap}
          />
        </mesh>
      ))}
    </group>
  );
}
