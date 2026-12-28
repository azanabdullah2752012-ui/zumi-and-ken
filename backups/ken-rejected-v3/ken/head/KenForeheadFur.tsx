import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createFurTuftGeometry } from '../../shared/geometry/sculptUtils';

interface KenForeheadFurProps {
  visible: boolean;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
}

interface BangSpec {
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
 * Ken's messy, playful, spiky obsidian forehead bangs & crown crest
 * (reconstructed from ken-reference.jpg). Hugs the forehead cleanly forward
 * over the upper brow margin without chunky curling loops or stray dark nubs.
 */
const BANG_LOCKS: BangSpec[] = [
  // Primary central diagonal spiky obsidian bang dipping gently between brows
  { pos: [-0.02, 0.68, 0.62], rot: [2.66, 0.14, 0.16], length: 0.48, width: 0.145, thickness: 0.08, curveY: 0.05, curveZ: 0.05, baseColor: '#120D1F', tipColor: '#362B4E' },
  // Left tousled framing bang resting cleanly above left eye
  { pos: [-0.22, 0.64, 0.64], rot: [2.60, -0.18, 0.36], length: 0.40, width: 0.13, thickness: 0.072, curveY: -0.04, curveZ: 0.05, baseColor: '#120D1F', tipColor: '#2E2544' },
  // Right tousled framing bang resting cleanly above right eye
  { pos: [0.20, 0.64, 0.64], rot: [2.60, 0.18, -0.34], length: 0.42, width: 0.13, thickness: 0.072, curveY: 0.04, curveZ: 0.05, baseColor: '#120D1F', tipColor: '#2E2544' },
  // Secondary playful center-right wispy bang
  { pos: [0.08, 0.68, 0.66], rot: [2.72, -0.08, -0.14], length: 0.34, width: 0.11, thickness: 0.062, curveY: 0.03, curveZ: 0.04, baseColor: '#171127', tipColor: '#483868' },

  // Compact playful crown crest rising slightly at top of skull
  { pos: [0.0, 0.72, 0.22], rot: [-0.52, 0.0, -0.06], length: 0.38, width: 0.13, thickness: 0.07, curveY: 0.02, curveZ: -0.05, baseColor: '#120D1F', tipColor: '#352A4D' },
  { pos: [-0.14, 0.70, 0.18], rot: [-0.58, 0.14, 0.22], length: 0.34, width: 0.12, thickness: 0.065, curveY: -0.02, curveZ: -0.04, baseColor: '#120D1F', tipColor: '#2C2240' },
  { pos: [0.14, 0.70, 0.18], rot: [-0.58, -0.14, -0.22], length: 0.34, width: 0.12, thickness: 0.065, curveY: 0.02, curveZ: -0.04, baseColor: '#120D1F', tipColor: '#2C2240' },

  // Sleek rear crown flow blending cleanly down back of skull
  { pos: [0.0, 0.66, -0.20], rot: [-1.26, 0.0, 0.0], length: 0.44, width: 0.15, thickness: 0.078, curveY: 0.0, curveZ: -0.04, baseColor: '#120D1F', tipColor: '#2A213D' },
  { pos: [-0.18, 0.63, -0.18], rot: [-1.20, 0.18, 0.22], length: 0.38, width: 0.135, thickness: 0.07, curveY: -0.02, curveZ: -0.03, baseColor: '#120D1F', tipColor: '#251D36' },
  { pos: [0.18, 0.63, -0.18], rot: [-1.20, -0.18, -0.22], length: 0.38, width: 0.135, thickness: 0.07, curveY: 0.02, curveZ: -0.03, baseColor: '#120D1F', tipColor: '#251D36' },
];

export function KenForeheadFur({
  visible,
  furBumpMap,
  furRoughnessMap,
}: KenForeheadFurProps) {
  const geometries = useMemo(
    () =>
      BANG_LOCKS.map((b) =>
        createFurTuftGeometry({
          length: b.length,
          width: b.width,
          thickness: b.thickness,
          curveY: b.curveY,
          curveZ: b.curveZ,
          baseColor: b.baseColor,
          tipColor: b.tipColor,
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

  return (
    <group name="KenForeheadFur">
      {BANG_LOCKS.map((spec, idx) => (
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
            roughness={0.82}
            metalness={0.02}
            sheen={0.38}
            sheenRoughness={0.60}
            sheenColor="#665688"
            bumpMap={furBumpMap}
            bumpScale={0.011}
            roughnessMap={furRoughnessMap}
          />
        </mesh>
      ))}
    </group>
  );
}
