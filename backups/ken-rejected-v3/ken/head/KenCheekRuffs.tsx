import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createFurTuftGeometry } from '../../shared/geometry/sculptUtils';

interface KenCheekRuffsProps {
  visible: boolean;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
}

interface RuffSpec {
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
 * Ken's signature jagged, swept-out horizontal baby feline cheek ruffs
 * (inspired by ken-reference.jpg & ken-idle.png).
 * Layered dark obsidian fur locks over soft silver-lavender inner cheek tufts
 * flaring cleanly outward from the lower cheeks — looks like fluffy fur,
 * never rigid armour fins!
 */
const CHEEK_TUFTS: RuffSpec[] = [
  // Primary dramatic jagged upper-side obsidian cheek flare
  { pos: [0.84, 0.04, 0.16], rot: [0.06, -0.26, -1.28], length: 0.62, width: 0.18, thickness: 0.10, curveY: 0.04, curveZ: -0.04, baseColor: '#120D1F', tipColor: '#2E2544' },
  // Main horizontal sweeping obsidian cheek tuft
  { pos: [0.88, -0.10, 0.22], rot: [0.08, -0.24, -1.48], length: 0.58, width: 0.175, thickness: 0.095, curveY: 0.02, curveZ: -0.04, baseColor: '#140F24', tipColor: '#362C4F' },
  // Lower jagged baby cheek tuft softening jawline
  { pos: [0.78, -0.26, 0.28], rot: [0.12, -0.28, -1.72], length: 0.46, width: 0.155, thickness: 0.09, curveY: -0.02, curveZ: -0.03, baseColor: '#171127', tipColor: '#3A3054' },

  // Soft silver-lavender inner/lower cheek flare peeking out cleanly beneath obsidian
  { pos: [0.86, -0.05, 0.10], rot: [0.04, -0.20, -1.40], length: 0.56, width: 0.165, thickness: 0.09, curveY: 0.02, curveZ: -0.03, baseColor: '#8E84A8', tipColor: '#ECE7F6' },
  { pos: [0.78, -0.21, 0.16], rot: [0.08, -0.22, -1.62], length: 0.48, width: 0.15, thickness: 0.085, curveY: -0.01, curveZ: -0.02, baseColor: '#A69DC0', tipColor: '#F3EFFB' },
];

export function KenCheekRuffs({
  visible,
  furBumpMap,
  furRoughnessMap,
}: KenCheekRuffsProps) {
  const geometries = useMemo(
    () =>
      CHEEK_TUFTS.map((spec) =>
        createFurTuftGeometry({
          length: spec.length,
          width: spec.width,
          thickness: spec.thickness,
          curveY: spec.curveY,
          curveZ: spec.curveZ,
          baseColor: spec.baseColor,
          tipColor: spec.tipColor,
          ridgeSharpness: 0.24,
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
      {CHEEK_TUFTS.map((spec, idx) => (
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
            roughness={0.84}
            metalness={0.02}
            sheen={0.38}
            sheenRoughness={0.60}
            sheenColor="#6B5A8E"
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
