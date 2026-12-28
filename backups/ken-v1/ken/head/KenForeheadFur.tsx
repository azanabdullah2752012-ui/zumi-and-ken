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
 * Messy, spiky obsidian forehead bangs sweeping sharply forward & slightly diagonally
 * across Ken's brow, with crisp violet rim sheen + sleek swept-back crown locks.
 */
const BANG_LOCKS: BangSpec[] = [
  // Center dramatic diagonal obsidian spike sweeping cleanly over the front brow & nose bridge
  { pos: [-0.04, 0.72, 0.72], rot: [2.72, 0.16, 0.18], length: 0.66, width: 0.165, thickness: 0.095, curveY: 0.09, curveZ: 0.09, baseColor: '#120D1F', tipColor: '#5B3FA2' },
  // Left sharp layered messy forehead lock framing left eye
  { pos: [-0.28, 0.66, 0.74], rot: [2.66, -0.22, 0.42], length: 0.56, width: 0.15, thickness: 0.085, curveY: -0.06, curveZ: 0.08, baseColor: '#140F24', tipColor: '#48317E' },
  // Right sharp layered messy forehead lock framing right eye
  { pos: [0.26, 0.67, 0.74], rot: [2.68, 0.20, -0.38], length: 0.58, width: 0.15, thickness: 0.085, curveY: 0.06, curveZ: 0.08, baseColor: '#140F24', tipColor: '#52388E' },
  // Secondary center-right tousled bang for rich asymmetrical layered silhouette
  { pos: [0.09, 0.71, 0.76], rot: [2.78, -0.10, -0.14], length: 0.48, width: 0.125, thickness: 0.075, curveY: 0.05, curveZ: 0.07, baseColor: '#1B1430', tipColor: '#7C5AC8' },

  // Sleek wild crown spikes rising above brow (kept below y=1.28 so halo clears cleanly above!)
  { pos: [-0.10, 0.74, 0.18], rot: [-0.32, 0.08, 0.22], length: 0.44, width: 0.14, thickness: 0.08, curveY: -0.04, curveZ: -0.06, baseColor: '#120D1F', tipColor: '#5B3FA2' },
  { pos: [0.12, 0.73, 0.16], rot: [-0.38, -0.10, -0.24], length: 0.42, width: 0.135, thickness: 0.078, curveY: 0.04, curveZ: -0.06, baseColor: '#120D1F', tipColor: '#51378C' },
  { pos: [0.0, 0.76, 0.24], rot: [-0.14, 0.0, -0.08], length: 0.46, width: 0.125, thickness: 0.075, curveY: 0.04, curveZ: -0.04, baseColor: '#161026', tipColor: '#7350C0' },

  // Sleek side-temple framing obsidian wisps hugging temples outside ear bases
  { pos: [-0.48, 0.56, 0.46], rot: [1.95, -0.45, 0.72], length: 0.42, width: 0.13, thickness: 0.072, curveY: -0.04, curveZ: 0.04, baseColor: '#120D1F', tipColor: '#48317E' },
  { pos: [0.48, 0.56, 0.46], rot: [1.95, 0.45, -0.72], length: 0.42, width: 0.13, thickness: 0.072, curveY: 0.04, curveZ: 0.04, baseColor: '#120D1F', tipColor: '#48317E' },

  // Rear crown mane sweep tucked smoothly along back contour
  { pos: [0.0, 0.68, -0.24], rot: [-1.18, 0.0, 0.0], length: 0.48, width: 0.165, thickness: 0.09, curveY: 0.0, curveZ: -0.04, baseColor: '#120D1F', tipColor: '#4E3488' },
  { pos: [-0.22, 0.64, -0.20], rot: [-1.12, 0.22, 0.30], length: 0.42, width: 0.145, thickness: 0.08, curveY: -0.03, curveZ: -0.04, baseColor: '#120D1F', tipColor: '#442E78' },
  { pos: [0.22, 0.64, -0.20], rot: [-1.12, -0.22, -0.30], length: 0.42, width: 0.145, thickness: 0.08, curveY: 0.03, curveZ: -0.04, baseColor: '#120D1F', tipColor: '#442E78' },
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
            roughness={0.72}
            metalness={0.05}
            sheen={0.78}
            sheenRoughness={0.48}
            sheenColor="#9F7AF8"
            bumpMap={furBumpMap}
            bumpScale={0.012}
            roughnessMap={furRoughnessMap}
          />
        </mesh>
      ))}
    </group>
  );
}
