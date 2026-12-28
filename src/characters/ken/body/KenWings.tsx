import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createCurvedFurLockGeometry } from '../features/kenFurUtils';

interface KenWingsProps {
  visible?: boolean;
  animate?: boolean;
  wingMode?: 'idle' | 'walk' | 'run' | 'play' | 'eat' | 'sleep' | 'look';
}

interface FeatherSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  length: number;
  width: number;
  bendX: number;
  bendZ: number;
  opacity: number;
  color: string;
  emissive: string;
  emissiveIntensity: number;
}

// BIG, sweeping, multi-layered divine angelic violet energy wings!
const FEATHER_SPECS: FeatherSpec[] = [
  // Primary soaring angelic tip quill
  { pos: [0.06, 0.22, 0.0],   rot: [-0.26, 0.18, -0.62], length: 2.85, width: 0.30, bendX: 0.34, bendZ: -0.44, opacity: 0.84, color: '#EADFFF', emissive: '#9B5CFF', emissiveIntensity: 1.05 },
  // Second soaring primary
  { pos: [0.08, 0.16, -0.02], rot: [-0.22, 0.20, -0.82], length: 2.48, width: 0.28, bendX: 0.28, bendZ: -0.40, opacity: 0.78, color: '#DFCEFF', emissive: '#8E4DFF', emissiveIntensity: 0.98 },
  // Third sweeping wing feather
  { pos: [0.08, 0.10, -0.03], rot: [-0.18, 0.20, -1.04], length: 2.10, width: 0.26, bendX: 0.22, bendZ: -0.34, opacity: 0.72, color: '#D3BAFF', emissive: '#8442F5', emissiveIntensity: 0.92 },
  // Fourth mid-wing plume
  { pos: [0.06, 0.04, -0.04], rot: [-0.14, 0.18, -1.26], length: 1.72, width: 0.23, bendX: 0.16, bendZ: -0.28, opacity: 0.66, color: '#C5A6FF', emissive: '#7C3BE8', emissiveIntensity: 0.86 },
  // Fifth trailing feather
  { pos: [0.04, -0.02, -0.05], rot: [-0.10, 0.16, -1.48], length: 1.38, width: 0.20, bendX: 0.12, bendZ: -0.22, opacity: 0.58, color: '#B792FA', emissive: '#7334DE', emissiveIntensity: 0.80 },
  // Inner upper luminous silver-white covert feather (adds celestial depth!)
  { pos: [0.04, 0.14, 0.03],  rot: [-0.28, 0.14, -0.76], length: 1.52, width: 0.22, bendX: 0.16, bendZ: -0.26, opacity: 0.88, color: '#F7F2FF', emissive: '#C3A6FF', emissiveIntensity: 1.12 },
  // Inner lower luminous covert feather
  { pos: [0.04, 0.04, 0.02],  rot: [-0.20, 0.16, -1.08], length: 1.18, width: 0.18, bendX: 0.12, bendZ: -0.20, opacity: 0.78, color: '#EFE6FF', emissive: '#B18EFF', emissiveIntensity: 1.00 },
];

/**
 * KEN — BIG, SWEEPING, DIVINE ANGELIC VIOLET ENERGY WINGS
 */
export function KenWings({
  visible = true,
  animate = true,
  wingMode = 'idle',
}: KenWingsProps) {
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);

  const geometries = useMemo(
    () =>
      FEATHER_SPECS.map((f) =>
        createCurvedFurLockGeometry({
          length: f.length,
          baseWidth: f.width,
          baseThickness: 0.045,
          bendX: f.bendX,
          bendZ: f.bendZ,
          tipPinch: 0.01,
          ridgeAmp: 0.10,
        })
      ),
    []
  );

  useEffect(() => {
    return () => {
      geometries.forEach((g) => g.dispose());
    };
  }, [geometries]);

  useFrame((state, rawDelta) => {
    if (!animate || !leftRef.current || !rightRef.current) return;
    const k = Math.min(1, Math.min(rawDelta, 0.05) * 7.5);
    const t = state.clock.getElapsedTime();
    let flap = Math.sin(t * 1.35) * 0.10;
    let tuckZ = 0;
    if (wingMode === 'play') {
      flap = Math.sin(t * 5.6) * 0.40;
      tuckZ = -0.12;
    } else if (wingMode === 'run') {
      flap = Math.sin(t * 6.4) * 0.34;
      tuckZ = -0.06;
    } else if (wingMode === 'walk') {
      flap = Math.sin(t * 2.8) * 0.20;
    } else if (wingMode === 'eat') {
      flap = -0.12 + Math.sin(t * 2.2) * 0.05;
      tuckZ = 0.08;
    } else if (wingMode === 'sleep') {
      flap = -0.44 + Math.sin(t * 1.2) * 0.04;
      tuckZ = 0.28;
    }
    leftRef.current.rotation.y = THREE.MathUtils.lerp(leftRef.current.rotation.y, -0.22 - flap, k);
    rightRef.current.rotation.y = THREE.MathUtils.lerp(rightRef.current.rotation.y, 0.22 + flap, k);
    leftRef.current.rotation.z = THREE.MathUtils.lerp(leftRef.current.rotation.z, tuckZ, k);
    rightRef.current.rotation.z = THREE.MathUtils.lerp(rightRef.current.rotation.z, -tuckZ, k);
  });

  if (!visible) return null;

  const renderWing = (side: -1 | 1) => (
    <group
      ref={side === -1 ? leftRef : rightRef}
      name={side === -1 ? 'KenEnergyWingLeft' : 'KenEnergyWingRight'}
      position={[side * 0.28, 0.04, 0.12]}
      scale={[side, 1, 1]}
    >
      {FEATHER_SPECS.map((f, i) => (
        <mesh key={i} geometry={geometries[i]} position={f.pos} rotation={f.rot}>
          <meshStandardMaterial
            color={f.color}
            emissive={f.emissive}
            emissiveIntensity={f.emissiveIntensity}
            transparent
            opacity={f.opacity}
            roughness={0.22}
            metalness={0.12}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );

  return (
    <group name="KenWings">
      {renderWing(-1)}
      {renderWing(1)}
    </group>
  );
}
