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

const EYE_RADIUS = 0.255;

/**
 * Ken's expressive, curious, mischievous baby feline eyes (Original Reconstruction).
 * Sharp narrow-almond outer corners with electric-violet glowing irises,
 * vertical-oval pupils, glossy corneal reflections, and sleek obsidian eyelids.
 */
export function KenEyes({
  visible,
  eyelidOpen,
  lookX,
  lookY,
  furBumpMap,
}: KenEyesProps) {
  const eyeTex = useMemo(() => createKenEyeTexture(), []);
  const upperLidGeo = useMemo(() => createKenEyelidShellGeometry(EYE_RADIUS + 0.016, true), []);
  const lowerLidGeo = useMemo(() => createKenEyelidShellGeometry(EYE_RADIUS + 0.014, false), []);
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
  // Curious mischievous baby feline opening (narrower than Zumi's round eyes, never sleepy)
  const upperLidPitch = THREE.MathUtils.lerp(0.62, -0.44, clampedOpen);
  const lowerLidPitch = THREE.MathUtils.lerp(-0.24, 0.22, clampedOpen);

  const gazeYaw = lookX * 0.22;
  const gazePitch = -lookY * 0.14;

  const renderEye = (side: -1 | 1) => (
    <group
      key={side}
      name={side === -1 ? 'KenEyeLeft' : 'KenEyeRight'}
      position={[side * 0.375, -0.015, 0.62]}
      rotation={[0.02, side * 0.28, side * 0.065]}
      scale={[1.06, 0.90, 0.95]}
    >
      {/* Glowing electric-violet feline eyeball */}
      <group rotation={[gazePitch, gazeYaw, 0]}>
        <mesh rotation={[0, -Math.PI / 2, 0]}>
          <sphereGeometry args={[EYE_RADIUS, 36, 28]} />
          <meshPhysicalMaterial
            map={eyeTex}
            emissiveMap={eyeTex}
            emissive="#8C4FFF"
            emissiveIntensity={0.48}
            roughness={0.14}
            metalness={0.0}
            clearcoat={0.94}
            clearcoatRoughness={0.04}
            reflectivity={0.85}
          />
        </mesh>

        {/* Wet glossy cornea layer */}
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

        {/* Crisp specular catchlight */}
        <mesh position={[-0.065, 0.072, EYE_RADIUS - 0.011]}>
          <sphereGeometry args={[0.029, 12, 10]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      </group>

      {/* Sleek obsidian upper eyelid */}
      <group rotation={[upperLidPitch, 0, side * 0.03]}>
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

      {/* Crisp thin winged obsidian eyeliner/lash */}
      <group
        position={[0, THREE.MathUtils.lerp(-0.11, 0.056, clampedOpen), -0.01]}
        rotation={[THREE.MathUtils.lerp(0.36, -0.10, clampedOpen), 0, side * 0.03]}
        scale={[side, 1, 1]}
      >
        <mesh geometry={lashGeo}>
          <meshStandardMaterial color="#0A0612" roughness={0.55} />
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
