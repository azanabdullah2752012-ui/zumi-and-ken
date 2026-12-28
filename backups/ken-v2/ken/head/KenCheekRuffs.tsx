import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createFurTuftGeometry } from '../../shared/geometry/sculptUtils';

interface KenCheekRuffsProps {
  visible: boolean;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
}

interface RuffLock {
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
 * Redesigned Ken Cheek Ruffs (v2):
 * Naturally layered, swept-back feline cheek fur following the skull contour
 * (regal lion/lynx silhouette). NO sideways 90-degree triangular armour fins!
 */
const SWEPT_CHEEK_LOCKS: RuffLock[] = [
  // Upper cheek fur lock sweeping smoothly backward & slightly downward along temple
  { pos: [0.80, 0.04, 0.24], rot: [0.18, -0.92, -1.78], length: 0.56, width: 0.16, thickness: 0.09, curveY: -0.05, curveZ: -0.08, baseColor: '#120D1F', tipColor: '#252030' },
  // Mid main swept-back lion-lynx cheek ruff lock
  { pos: [0.82, -0.10, 0.28], rot: [0.22, -0.88, -1.94], length: 0.62, width: 0.175, thickness: 0.095, curveY: -0.06, curveZ: -0.08, baseColor: '#120D1F', tipColor: '#2B2538' },
  // Lower jawline sweeping lock hugging neck transition
  { pos: [0.72, -0.26, 0.34], rot: [0.28, -0.82, -2.14], length: 0.52, width: 0.155, thickness: 0.088, curveY: -0.05, curveZ: -0.06, baseColor: '#181424', tipColor: '#3A334A' },

  // Soft silver-lavender under-jaw accent lock blending naturally into chin
  { pos: [0.64, -0.32, 0.38], rot: [0.26, -0.78, -2.22], length: 0.42, width: 0.135, thickness: 0.075, curveY: -0.04, curveZ: -0.05, baseColor: '#5B536E', tipColor: '#CFC8DD' },

  // Subtle rear cheek blend lock so profile & rear silhouettes flow smoothly
  { pos: [0.76, -0.14, 0.02], rot: [0.10, -1.24, -1.86], length: 0.46, width: 0.155, thickness: 0.085, curveY: -0.04, curveZ: -0.06, baseColor: '#120D1F', tipColor: '#241F30' },
];

export function KenCheekRuffs({
  visible,
  furBumpMap,
  furRoughnessMap,
}: KenCheekRuffsProps) {
  const geometries = useMemo(
    () =>
      SWEPT_CHEEK_LOCKS.map((spec) =>
        createFurTuftGeometry({
          length: spec.length,
          width: spec.width,
          thickness: spec.thickness,
          curveY: spec.curveY,
          curveZ: spec.curveZ,
          baseColor: spec.baseColor,
          tipColor: spec.tipColor,
          ridgeSharpness: 0.22,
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
      {SWEPT_CHEEK_LOCKS.map((spec, idx) => (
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
            sheen={0.36}
            sheenRoughness={0.62}
            sheenColor="#5B4E75"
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
