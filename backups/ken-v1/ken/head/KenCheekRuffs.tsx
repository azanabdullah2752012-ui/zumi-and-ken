import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createFurTuftGeometry } from '../../shared/geometry/sculptUtils';

interface KenCheekRuffsProps {
  visible: boolean;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
}

interface BladeSpec {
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
 * Sharp, angular, horizontal sweeping cheek ruffs (lion/lynx influence).
 * Crisp obsidian outer blades layered over silver-lavender inner flares —
 * completely distinct from Zumi's round cloud-like tufts.
 */
const CHEEK_BLADES: BladeSpec[] = [
  // Primary razor-swept upper horizontal obsidian blade flaring wide outward
  { pos: [0.89, 0.14, 0.14], rot: [0.02, 0.04, -1.28], length: 0.86, width: 0.185, thickness: 0.088, curveY: 0.06, curveZ: -0.02, baseColor: '#120D1F', tipColor: '#5B3FA2' },
  // Mid dramatic horizontal obsidian spike
  { pos: [0.92, -0.06, 0.20], rot: [0.02, 0.0, -1.52], length: 0.82, width: 0.17, thickness: 0.085, curveY: 0.03, curveZ: -0.02, baseColor: '#150F24', tipColor: '#6947B5' },
  // Lower sharp jawline sweep
  { pos: [0.82, -0.24, 0.26], rot: [0.04, -0.04, -1.72], length: 0.66, width: 0.15, thickness: 0.075, curveY: -0.01, curveZ: -0.01, baseColor: '#181129', tipColor: '#553B96' },

  // Crisp silver-lavender inner cheek accents layered cleanly behind obsidian blades
  { pos: [0.88, 0.03, 0.04], rot: [0.0, 0.06, -1.40], length: 0.78, width: 0.155, thickness: 0.075, curveY: 0.04, curveZ: -0.01, baseColor: '#8B76BA', tipColor: '#EFE9FD' },
  { pos: [0.82, -0.15, 0.10], rot: [0.02, 0.02, -1.62], length: 0.68, width: 0.14, thickness: 0.07, curveY: 0.0, curveZ: -0.01, baseColor: '#A695CE', tipColor: '#F6F2FE' },
];

export function KenCheekRuffs({
  visible,
  furBumpMap,
  furRoughnessMap,
}: KenCheekRuffsProps) {
  const geometries = useMemo(
    () =>
      CHEEK_BLADES.map((b) =>
        createFurTuftGeometry({
          length: b.length,
          width: b.width,
          thickness: b.thickness,
          curveY: b.curveY,
          curveZ: b.curveZ,
          baseColor: b.baseColor,
          tipColor: b.tipColor,
          ridgeSharpness: 0.34,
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

  const renderSide = (side: -1 | 1) => (
    <group key={side} name={side === -1 ? 'KenCheekLeft' : 'KenCheekRight'} scale={[side, 1, 1]}>
      {CHEEK_BLADES.map((spec, idx) => (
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
            roughness={0.74}
            metalness={0.04}
            sheen={0.72}
            sheenRoughness={0.52}
            sheenColor="#9D7AF2"
            bumpMap={furBumpMap}
            bumpScale={0.012}
            roughnessMap={furRoughnessMap}
          />
        </mesh>
      ))}
    </group>
  );

  return (
    <group name="KenCheekRuffs">
      {renderSide(-1)}
      {renderSide(1)}
    </group>
  );
}
