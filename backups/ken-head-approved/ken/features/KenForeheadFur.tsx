import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createCurvedFurLockGeometry } from './kenFurUtils';

interface KenForeheadFurProps {
  visible?: boolean;
  furBumpMap?: THREE.CanvasTexture;
  furRoughnessMap?: THREE.CanvasTexture;
}

interface BangSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  length: number;
  width: number;
  bendX: number;
  bendZ: number;
  color: string;
}

// Solid, continuous 360-degree royal obsidian crown, bangs & overlapping nape mane!
const BANG_SPECS: BangSpec[] = [
  // --- FRONT BANGS (framing centered forehead star cleanly) ---
  { pos: [-0.20, 0.80, 0.34], rot: [1.94, 0.24, 0.32], length: 0.68, width: 0.145, bendX: -0.10, bendZ: 0.14, color: '#140E22' },
  { pos: [0.22, 0.80, 0.33], rot: [1.92, -0.22, -0.34], length: 0.66, width: 0.14, bendX: 0.12, bendZ: 0.14, color: '#140E22' },
  { pos: [-0.42, 0.72, 0.26], rot: [1.72, 0.44, 0.48], length: 0.56, width: 0.125, bendX: -0.12, bendZ: -0.06, color: '#171128' },
  { pos: [0.42, 0.72, 0.26], rot: [1.72, -0.44, -0.48], length: 0.56, width: 0.125, bendX: 0.12, bendZ: -0.06, color: '#171128' },

  // --- UPPER CROWN (bridging smoothly from bangs into rear mane) ---
  { pos: [0.0, 0.84, 0.22], rot: [-0.88, 0.0, 0.0], length: 0.90, width: 0.28, bendX: 0.0, bendZ: -0.28, color: '#120D1F' },
  { pos: [-0.26, 0.82, 0.14], rot: [-0.94, 0.18, 0.24], length: 0.84, width: 0.25, bendX: -0.08, bendZ: -0.26, color: '#150F24' },
  { pos: [0.26, 0.82, 0.14], rot: [-0.94, -0.18, -0.24], length: 0.84, width: 0.25, bendX: 0.08, bendZ: -0.26, color: '#150F24' },
  { pos: [0.06, 0.86, 0.18], rot: [-0.90, -0.06, -0.08], length: 0.62, width: 0.10, bendX: 0.04, bendZ: -0.22, color: '#C7B8EE' },

  // --- UPPER-REAR BRIDGE LAYER (eliminates glossy bare band between crown & back!) ---
  { pos: [0.0, 0.78, -0.08], rot: [-1.42, 0.0, 0.0], length: 0.92, width: 0.34, bendX: 0.0, bendZ: -0.26, color: '#130E20' },
  { pos: [-0.30, 0.74, -0.12], rot: [-1.44, 0.24, 0.18], length: 0.86, width: 0.30, bendX: -0.08, bendZ: -0.24, color: '#161026' },
  { pos: [0.30, 0.74, -0.12], rot: [-1.44, -0.24, -0.18], length: 0.86, width: 0.30, bendX: 0.08, bendZ: -0.24, color: '#161026' },

  // --- MID-BACK OVERLAPPING ROYAL MANE ---
  { pos: [0.0, 0.64, -0.30], rot: [-1.78, 0.0, 0.0], length: 0.88, width: 0.34, bendX: 0.0, bendZ: -0.26, color: '#120D1F' },
  { pos: [-0.32, 0.58, -0.32], rot: [-1.76, 0.28, 0.20], length: 0.84, width: 0.30, bendX: -0.08, bendZ: -0.22, color: '#150F24' },
  { pos: [0.32, 0.58, -0.32], rot: [-1.76, -0.28, -0.20], length: 0.84, width: 0.30, bendX: 0.08, bendZ: -0.22, color: '#150F24' },
  { pos: [-0.52, 0.44, -0.34], rot: [-1.86, 0.44, 0.28], length: 0.76, width: 0.26, bendX: -0.10, bendZ: -0.18, color: '#140E22' },
  { pos: [0.52, 0.44, -0.34], rot: [-1.86, -0.44, -0.28], length: 0.76, width: 0.26, bendX: 0.10, bendZ: -0.18, color: '#140E22' },

  // --- LOWER-BACK NAPE CASCADE (plush seamless coverage, zero pale "eye" dots!) ---
  { pos: [0.0, 0.36, -0.58], rot: [-2.18, 0.0, 0.0], length: 0.82, width: 0.32, bendX: 0.0, bendZ: -0.24, color: '#110C1D' },
  { pos: [-0.26, 0.30, -0.54], rot: [-2.14, 0.24, 0.16], length: 0.74, width: 0.26, bendX: -0.06, bendZ: -0.20, color: '#171128' },
  { pos: [0.26, 0.30, -0.54], rot: [-2.14, -0.24, -0.16], length: 0.74, width: 0.26, bendX: 0.06, bendZ: -0.20, color: '#171128' },
  // Single sleek central silver-lavender highlight streak sweeping down the nape
  { pos: [0.02, 0.56, -0.46], rot: [-1.96, 0.04, -0.04], length: 0.68, width: 0.10, bendX: 0.02, bendZ: -0.24, color: '#C8B9EE' },
];

/**
 * KEN — SOLID, COHESIVE ROYAL OBSIDIAN CROWN, BANGS & NAPE MANE
 * Full 360-degree sculpted fur silhouette from Front, 3/4, Side, AND Rear.
 */
export function KenForeheadFur({
  visible = true,
  furBumpMap,
  furRoughnessMap,
}: KenForeheadFurProps) {
  const geometries = useMemo(
    () =>
      BANG_SPECS.map((b) =>
        createCurvedFurLockGeometry({
          length: b.length,
          baseWidth: b.width,
          baseThickness: b.width * 0.62,
          bendX: b.bendX,
          bendZ: b.bendZ,
          tipPinch: 0.03,
          ridgeAmp: 0.06,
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
      {BANG_SPECS.map((b, i) => (
        <mesh
          key={i}
          geometry={geometries[i]}
          position={b.pos}
          rotation={b.rot}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={b.color}
            roughness={0.82}
            metalness={0.04}
            sheen={0.72}
            sheenColor="#7A56DC"
            sheenRoughness={0.58}
            bumpMap={furBumpMap}
            bumpScale={0.015}
            roughnessMap={furRoughnessMap}
          />
        </mesh>
      ))}
    </group>
  );
}
