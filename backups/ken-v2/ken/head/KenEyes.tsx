import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  createKenEyelidShellGeometry,
  createKenUpperLashGeometry,
} from '../../shared/geometry/kenSculptUtils';
import { createKenEyeTexture } from '../../shared/materials/kenTextures';

interface KenEyesProps {
  visible: boolean;
  eyelidOpen: number;
  lookX: number;
  lookY: number;
  furBumpMap: THREE.CanvasTexture;
}

const EYE_RADIUS = 0.228;

/**
 * Redesigned Ken Eyes (v2):
 * Calm, intelligent, confident feline eyes with electric-violet irises,
 * dark vertical-oval pupils, realistic corneal reflections, and sleek
 * thin obsidian eyelids. Zero stray geometry above the brow!
 */
export function KenEyes({
  visible,
  eyelidOpen,
  lookX,
  lookY,
  furBumpMap,
}: KenEyesProps) {
  const eyeTex = useMemo(() => createKenEyeTexture(), []);
  const upperLidGeo = useMemo(() => createKenEyelidShellGeometry(EYE_RADIUS + 0.015, true), []);
  const lowerLidGeo = useMemo(() => createKenEyelidShellGeometry(EYE_RADIUS + 0.013, false), []);
  const lashGeo = useMemo(() => createKenUpperLashGeometry(EYE_RADIUS + 0.009), []);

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
  // Narrow, clearly visible almond feline eye opening
  const upperLidPitch = THREE.MathUtils.lerp(0.62, -0.38, clampedOpen);
  const lowerLidPitch = THREE.MathUtils.lerp(-0.24, 0.16, clampedOpen);

  const gazeYaw = lookX * 0.20;
  const gazePitch = -lookY * 0.12;

  const renderEye = (side: -1 | 1) => (
    <group
      key={side}
      name={side === -1 ? 'KenEyeLeft' : 'KenEyeRight'}
      position={[side * 0.325, 0.01, 0.69]}
      rotation={[0.02, side * 0.28, side * 0.075]}
      scale={[1.05, 0.84, 0.96]}
    >
      {/* Painted glowing electric-violet feline eyeball */}
      <group rotation={[gazePitch, gazeYaw, 0]}>
        <mesh rotation={[0, -Math.PI / 2, 0]}>
          <sphereGeometry args={[EYE_RADIUS, 36, 28]} />
          <meshPhysicalMaterial
            map={eyeTex}
            emissiveMap={eyeTex}
            emissive="#7E42F5"
            emissiveIntensity={0.42}
            roughness={0.14}
            metalness={0.0}
            clearcoat={0.92}
            clearcoatRoughness={0.05}
            reflectivity={0.85}
          />
        </mesh>

        {/* Wet glossy cornea layer for real depth */}
        <mesh>
          <sphereGeometry args={[EYE_RADIUS + 0.006, 28, 22]} />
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

        {/* Crisp specular corneal reflection dot */}
        <mesh position={[-0.052, 0.048, EYE_RADIUS - 0.009]}>
          <sphereGeometry args={[0.022, 12, 10]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      </group>

      {/* Sleek obsidian upper eyelid */}
      <group rotation={[upperLidPitch, 0, side * 0.04]}>
        <mesh geometry={upperLidGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#120D1F"
            roughness={0.84}
            metalness={0.02}
            sheen={0.34}
            sheenRoughness={0.62}
            sheenColor="#4E4266"
            bumpMap={furBumpMap}
            bumpScale={0.009}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Subtle thin dark upper eyeliner curve */}
      <group
        position={[0, THREE.MathUtils.lerp(-0.10, 0.052, clampedOpen), -0.012]}
        rotation={[THREE.MathUtils.lerp(0.36, -0.08, clampedOpen), 0, side * 0.04]}
        scale={[side, 1, 1]}
      >
        <mesh geometry={lashGeo}>
          <meshStandardMaterial color="#0A0712" roughness={0.55} />
        </mesh>
      </group>

      {/* Subtle lower eyelid rim */}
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
    <group name="KenEyesGroup">
      {renderEye(-1)}
      {renderEye(1)}
    </group>
  );
}
