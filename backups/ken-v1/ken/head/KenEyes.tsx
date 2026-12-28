import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  createKenEyelidShellGeometry,
  createKenUpperLashGeometry,
} from '../../shared/geometry/kenSculptUtils';
import { createKenEyeTexture } from '../../shared/materials/kenTextures';

interface KenEyesProps {
  visible: boolean;
  eyelidOpen: number; // 0 = closed, 1 = fierce half-open feline default
  lookX: number;
  lookY: number;
  furBumpMap: THREE.CanvasTexture;
}

const EYE_RADIUS = 0.235;

/**
 * Ken's sharp, narrow, glowing electric-violet feline eyes.
 * Confident slightly half-lidded expression with clear corneal reflections,
 * subtle emissive glow, and sharp winged obsidian upper eyeliner.
 */
export function KenEyes({
  visible,
  eyelidOpen,
  lookX,
  lookY,
  furBumpMap,
}: KenEyesProps) {
  const eyeTex = useMemo(() => createKenEyeTexture(), []);
  const upperLidGeo = useMemo(() => createKenEyelidShellGeometry(EYE_RADIUS + 0.018, true), []);
  const lowerLidGeo = useMemo(() => createKenEyelidShellGeometry(EYE_RADIUS + 0.016, false), []);
  const lashGeo = useMemo(() => createKenUpperLashGeometry(EYE_RADIUS + 0.011), []);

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
  // Naturally narrow confident half-lidded feline posture showing electric-violet iris clearly
  const upperLidPitch = THREE.MathUtils.lerp(0.62, -0.34, clampedOpen);
  const lowerLidPitch = THREE.MathUtils.lerp(-0.24, 0.14, clampedOpen);

  const gazeYaw = lookX * 0.22;
  const gazePitch = -lookY * 0.14;

  const renderEye = (side: -1 | 1) => {
    const isLeft = side === -1;
    return (
      <group
        key={side}
        name={isLeft ? 'KenEyeLeft' : 'KenEyeRight'}
        position={[side * 0.355, -0.01, 0.675]}
        rotation={[0.04, side * 0.30, side * 0.10]} // subtle upward outer feline slant
        scale={[1.08, 0.78, 0.96]}
      >
        {/* Glowing electric-violet feline eyeball */}
        <group rotation={[gazePitch, gazeYaw, 0]}>
          <mesh rotation={[0, -Math.PI / 2, 0]}>
            <sphereGeometry args={[EYE_RADIUS, 36, 28]} />
            <meshPhysicalMaterial
              map={eyeTex}
              emissiveMap={eyeTex}
              emissive="#A66BFF"
              emissiveIntensity={0.95}
              roughness={0.14}
              metalness={0.0}
              clearcoat={0.9}
              clearcoatRoughness={0.05}
              reflectivity={0.8}
            />
          </mesh>

          {/* Clear glossy cornea shell */}
          <mesh>
            <sphereGeometry args={[EYE_RADIUS + 0.007, 28, 22]} />
            <meshPhysicalMaterial
              color="#FFFFFF"
              transparent
              opacity={0.12}
              roughness={0.04}
              clearcoat={1.0}
              clearcoatRoughness={0.02}
              depthWrite={false}
            />
          </mesh>

          {/* Crisp primary white catchlight */}
          <mesh position={[-0.06, 0.052, EYE_RADIUS - 0.01]}>
            <sphereGeometry args={[0.028, 12, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>

        {/* Obsidian upper eyelid shell */}
        <group rotation={[upperLidPitch, 0, side * 0.06]}>
          <mesh geometry={upperLidGeo} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#120D1F"
              roughness={0.8}
              metalness={0.02}
              sheen={0.55}
              sheenRoughness={0.55}
              sheenColor="#6B4BB3"
              bumpMap={furBumpMap}
              bumpScale={0.01}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Sharp winged obsidian feline upper lash line */}
        <group
          position={[0, THREE.MathUtils.lerp(-0.11, 0.042, clampedOpen), -0.01]}
          rotation={[THREE.MathUtils.lerp(0.38, -0.06, clampedOpen), 0, side * 0.06]}
          scale={[side, 1, 1]}
        >
          <mesh geometry={lashGeo}>
            <meshStandardMaterial color="#0A0614" roughness={0.5} />
          </mesh>
        </group>

        {/* Subtle sleek lower eyelid rim */}
        <group rotation={[lowerLidPitch, 0, side * -0.04]}>
          <mesh geometry={lowerLidGeo}>
            <meshPhysicalMaterial
              color="#1A122C"
              roughness={0.82}
              sheen={0.45}
              sheenColor="#6A4BAE"
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </group>
    );
  };

  return (
    <group name="KenEyesGroup">
      {renderEye(-1)}
      {renderEye(1)}
    </group>
  );
}
