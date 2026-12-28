import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createCurvedFurLockGeometry } from './kenFurUtils';

interface KenCheekRuffsProps {
  visible?: boolean;
  furBumpMap?: THREE.CanvasTexture;
  furRoughnessMap?: THREE.CanvasTexture;
}

interface RuffSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  length: number;
  width: number;
  bendZ: number;
  color: string;
}

const RUFF_SPECS: RuffSpec[] = [
  // Proud sweeping upper-cheek feline flare
  { pos: [0.54, 0.14, 0.18], rot: [-0.14, 0.30, -1.14], length: 0.96, width: 0.19, bendZ: -0.34, color: '#140E22' },
  // Primary regal lion-cub mid-cheek sweep
  { pos: [0.56, -0.02, 0.12], rot: [-0.08, 0.26, -1.36], length: 1.12, width: 0.22, bendZ: -0.32, color: '#120D1F' },
  // Shimmering silver-lavender accent crest visible in Front & 3/4!
  { pos: [0.62, 0.06, 0.28], rot: [-0.12, 0.30, -1.26], length: 0.78, width: 0.115, bendZ: -0.24, color: '#D3C6F7' },
  // Lower-cheek swept-back mane lock
  { pos: [0.52, -0.22, 0.08], rot: [0.02, 0.22, -1.62], length: 0.86, width: 0.185, bendZ: -0.28, color: '#181129' },
  // Lower luminous silver-lavender wisp framing the royal jaw
  { pos: [0.58, -0.14, 0.26], rot: [-0.04, 0.28, -1.48], length: 0.64, width: 0.098, bendZ: -0.20, color: '#B8A6E8' },
  // Regal lower-chin collar mantle fluff swept cleanly backward (no tiny feet in Rear view!)
  { pos: [0.36, -0.40, 0.04], rot: [0.12, 0.24, -1.96], length: 0.64, width: 0.19, bendZ: -0.26, color: '#140E22' },
];

/**
 * KEN — HORIZONTAL SWEPT-OUT FELINE CHEEK RUFFS
 * Layered curved sculpted obsidian locks framing the cheeks and jaw corners.
 */
export function KenCheekRuffs({
  visible = true,
  furBumpMap,
  furRoughnessMap,
}: KenCheekRuffsProps) {
  const geometries = useMemo(
    () =>
      RUFF_SPECS.map((r) =>
        createCurvedFurLockGeometry({
          length: r.length,
          baseWidth: r.width,
          baseThickness: r.width * 0.52,
          bendX: 0.06,
          bendZ: r.bendZ,
          tipPinch: 0.02,
          ridgeAmp: 0.12,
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
    <group key={side} name={side === -1 ? 'KenCheekRuffLeft' : 'KenCheekRuffRight'} scale={[side, 1, 1]}>
      {RUFF_SPECS.map((r, i) => (
        <mesh
          key={i}
          geometry={geometries[i]}
          position={r.pos}
          rotation={r.rot}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={r.color}
            roughness={0.82}
            metalness={0.04}
            sheen={0.75}
            sheenColor="#7652D6"
            sheenRoughness={0.56}
            bumpMap={furBumpMap}
            bumpScale={0.014}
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
