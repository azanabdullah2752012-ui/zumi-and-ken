import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createFreshKenEyeTexture } from '../kenEyeTexture';
import { createKenLashRibbonGeometry, createKenLidGeometry } from '../kenGeometry';

interface KenEyesProps {
  visible: boolean;
  eyelidOpen: number;
  lookX: number;
  lookY: number;
  furBumpMap: THREE.CanvasTexture;
}

const EYE_RADIUS = 0.252;

/**
 * Expressive narrow-almond electric-violet baby feline eyes.
 */
export function KenEyes({
  visible,
  eyelidOpen,
  lookX,
  lookY,
  furBumpMap,
}: KenEyesProps) {
  const eyeTex = useMemo(() => createFreshKenEyeTexture(), []);
  const upperLidGeo = useMemo(() => createKenLidGeometry(EYE_RADIUS + 0.015, true), []);
  const lowerLidGeo = useMemo(() => createKenLidGeometry(EYE_RADIUS + 0.013, false), []);
  const lashGeo = useMemo(() => createKenLashRibbonGeometry(EYE_RADIUS + 0.008), []);

  useEffect(() => {
    return () => {
      eyeTex.dispose();
      upperLidGeo.dispose();
      lowerLidGeo.dispose();
      lashGeo.dispose();
    };
  }, [eyeTex, upperLidGeo, lowerLidGeo, lashGeo]);

  if (!visible) return null;

  const clampedOpen = Math.max(0, Math.min(1, eyelidOpen));
  const upperLidPitch = THREE.MathUtils.lerp(0.62, -0.44, clampedOpen);
  const lowerLidPitch = THREE.MathUtils.lerp(-0.24, 0.22, clampedOpen);
  const gazeYaw = lookX * 0.22;
  const gazePitch = -lookY * 0.14;

  const renderEye = (side: -1 | 1) => (
    <group
      key={side}
      name={side === -1 ? 'KenEyeLeft' : 'KenEyeRight'}
      position={[side * 0.365, -0.02, 0.625]}
      rotation={[0.02, side * 0.28, side * 0.065]}
      scale={[1.06, 0.90, 0.95]}
    >
      <group rotation={[gazePitch, gazeYaw, 0]}>
        <mesh rotation={[0, -Math.PI / 2, 0]}>
          <sphereGeometry args={[EYE_RADIUS, 36, 28]} />
          <meshPhysicalMaterial
            map={eyeTex}
            emissiveMap={eyeTex}
            emissive="#8C4FFF"
            emissiveIntensity={0.46}
            roughness={0.14}
            clearcoat={0.94}
            clearcoatRoughness={0.04}
            reflectivity={0.85}
          />
        </mesh>

        <mesh>
          <sphereGeometry args={[EYE_RADIUS + 0.007, 28, 22]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            transparent
            opacity={0.10}
            roughness={0.03}
            clearcoat={1.0}
            clearcoatRoughness={0.02}
            depthWrite={false}
          />
        </mesh>

        <mesh position={[-0.062, 0.07, EYE_RADIUS - 0.011]}>
          <sphereGeometry args={[0.028, 12, 10]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      </group>

      <group rotation={[upperLidPitch, 0, side * 0.03]}>
        <mesh geometry={upperLidGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#120D1F"
            roughness={0.84}
            sheen={0.34}
            sheenColor="#4E4266"
            bumpMap={furBumpMap}
            bumpScale={0.009}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      <group
        position={[0, THREE.MathUtils.lerp(-0.11, 0.056, clampedOpen), -0.01]}
        rotation={[THREE.MathUtils.lerp(0.36, -0.10, clampedOpen), 0, side * 0.03]}
        scale={[side, 1, 1]}
      >
        <mesh geometry={lashGeo}>
          <meshStandardMaterial color="#0A0612" roughness={0.55} />
        </mesh>
      </group>

      <group rotation={[lowerLidPitch, 0, side * -0.02]}>
        <mesh geometry={lowerLidGeo}>
          <meshPhysicalMaterial
            color="#1A1526"
            roughness={0.86}
            sheen={0.28}
            sheenColor="#4B4060"
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );

  return (
    <group name="KenEyes">
      {renderEye(-1)}
      {renderEye(1)}
    </group>
  );
}
