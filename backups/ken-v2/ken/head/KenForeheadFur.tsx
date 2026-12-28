import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createFurTuftGeometry } from '../../shared/geometry/sculptUtils';

interface KenForeheadFurProps {
  visible: boolean;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
}

interface CrownLock {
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
 * Redesigned Ken Forehead Fur (v2):
 * Controlled, elegant, slightly untamed arrangement of short sculpted obsidian
 * fur locks hugging the crown and brow contour naturally.
 * ZERO chaotic curling loops or stray dark nubs above the eyes!
 */
const FOREHEAD_LOCKS: CrownLock[] = [
  // Gentle central swept forehead lock (sleek big-cat crest)
  { pos: [0.0, 0.72, 0.42], rot: [-0.95, 0.0, 0.04], length: 0.48, width: 0.14, thickness: 0.075, curveY: 0.02, curveZ: -0.05, baseColor: '#120D1F', tipColor: '#2A2338' },
  // Flanking slight natural crown sweep locks
  { pos: [-0.14, 0.70, 0.36], rot: [-0.98, 0.14, 0.20], length: 0.42, width: 0.13, thickness: 0.07, curveY: -0.02, curveZ: -0.04, baseColor: '#120D1F', tipColor: '#241E30' },
  { pos: [0.14, 0.70, 0.36], rot: [-0.98, -0.14, -0.20], length: 0.42, width: 0.13, thickness: 0.07, curveY: 0.02, curveZ: -0.04, baseColor: '#120D1F', tipColor: '#241E30' },

  // Short refined wispy front forehead bangs resting subtly on top brow edge
  { pos: [0.02, 0.68, 0.58], rot: [2.42, 0.06, -0.08], length: 0.28, width: 0.11, thickness: 0.055, curveY: 0.02, curveZ: 0.02, baseColor: '#120D1F', tipColor: '#2E273D' },
  { pos: [-0.12, 0.67, 0.56], rot: [2.38, -0.08, 0.18], length: 0.24, width: 0.095, thickness: 0.05, curveY: -0.01, curveZ: 0.02, baseColor: '#120D1F', tipColor: '#262033' },

  // Sleek rear crown sweep blending smoothly down the back of the head
  { pos: [0.0, 0.66, -0.18], rot: [-1.32, 0.0, 0.0], length: 0.48, width: 0.16, thickness: 0.08, curveY: 0.0, curveZ: -0.05, baseColor: '#120D1F', tipColor: '#251F32' },
  { pos: [-0.18, 0.63, -0.16], rot: [-1.26, 0.16, 0.22], length: 0.42, width: 0.14, thickness: 0.072, curveY: -0.02, curveZ: -0.04, baseColor: '#120D1F', tipColor: '#221C2E' },
  { pos: [0.18, 0.63, -0.16], rot: [-1.26, -0.16, -0.22], length: 0.42, width: 0.14, thickness: 0.072, curveY: 0.02, curveZ: -0.04, baseColor: '#120D1F', tipColor: '#221C2E' },
];

export function KenForeheadFur({
  visible,
  furBumpMap,
  furRoughnessMap,
}: KenForeheadFurProps) {
  const geometries = useMemo(
    () =>
      FOREHEAD_LOCKS.map((b) =>
        createFurTuftGeometry({
          length: b.length,
          width: b.width,
          thickness: b.thickness,
          curveY: b.curveY,
          curveZ: b.curveZ,
          baseColor: b.baseColor,
          tipColor: b.tipColor,
          ridgeSharpness: 0.20,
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
      {FOREHEAD_LOCKS.map((spec, idx) => (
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
            sheen={0.36}
            sheenRoughness={0.62}
            sheenColor="#5E5278"
            bumpMap={furBumpMap}
            bumpScale={0.011}
            roughnessMap={furRoughnessMap}
          />
        </mesh>
      ))}
    </group>
  );
}
