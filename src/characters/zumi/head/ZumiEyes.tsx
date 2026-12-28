import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  createEyelidShellGeometry,
  createUpperLashGeometry,
} from '../../shared/geometry/sculptUtils';
import { createZumiEyeTexture } from '../../shared/materials/furTextures';

interface ZumiEyesProps {
  showEyes: boolean;
  showEyelids: boolean;
  eyeScale: number;
  eyeSpacing: number;
  eyelidOpen: number; // 0 = closed, 1 = open
  lookX: number; // -1..1
  lookY: number; // -1..1
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
}

const EYE_RADIUS = 0.305;

export function ZumiEyes({
  showEyes,
  showEyelids,
  eyeScale,
  eyeSpacing,
  eyelidOpen,
  lookX,
  lookY,
  furBumpMap,
  furRoughnessMap,
}: ZumiEyesProps) {
  const eyeTexture = useMemo(() => createZumiEyeTexture(), []);
  const upperLidGeo = useMemo(() => createEyelidShellGeometry(EYE_RADIUS + 0.022, true), []);
  const lowerLidGeo = useMemo(() => createEyelidShellGeometry(EYE_RADIUS + 0.018, false), []);
  const lashGeo = useMemo(() => createUpperLashGeometry(EYE_RADIUS + 0.014), []);

  useEffect(() => {
    return () => {
      eyeTexture.dispose();
      upperLidGeo.dispose();
      lowerLidGeo.dispose();
      lashGeo.dispose();
    };
  }, [eyeTexture, upperLidGeo, lowerLidGeo, lashGeo]);

  if (!showEyes && !showEyelids) return null;

  const clampedOpen = Math.max(0.0, Math.min(1.0, eyelidOpen));
  // Upper lid swings down smoothly over the eye as clampedOpen approaches 0
  // Default open posture gives big, friendly, curious Lumori eyes
  const upperLidPitch = THREE.MathUtils.lerp(0.56, -0.62, clampedOpen);
  const lowerLidPitch = THREE.MathUtils.lerp(-0.24, 0.30, clampedOpen);

  // Subtle natural eye tracking rotation
  const gazeYaw = lookX * 0.22;
  const gazePitch = -lookY * 0.16;

  const xOffset = 0.455 * eyeSpacing;

  const renderSingleEye = (side: -1 | 1) => {
    const isLeft = side === -1;
    // Slight outward wrap following the curved skull face
    const eyeYawBase = side * 0.30;

    return (
      <group
        key={side}
        name={isLeft ? 'ZumiEyeLeft' : 'ZumiEyeRight'}
        position={[side * xOffset, -0.025, 0.61]}
        rotation={[0.04, eyeYawBase, side * -0.03]}
        scale={[eyeScale, eyeScale * 1.03, eyeScale * 0.96]}
      >
        {showEyes && (
          <group name={isLeft ? 'EyeballPivotLeft' : 'EyeballPivotRight'} rotation={[gazePitch, gazeYaw, 0]}>
            {/* Main painted eyeball sphere rotated so UV u=0.5 faces +Z */}
            <mesh rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow>
              <sphereGeometry args={[EYE_RADIUS, 40, 32]} />
              <meshPhysicalMaterial
                map={eyeTexture}
                roughness={0.14}
                metalness={0.0}
                clearcoat={0.85}
                clearcoatRoughness={0.06}
                reflectivity={0.75}
                sheen={0.0}
              />
            </mesh>

            {/* Clear glossy cornea shell for authentic wet-eye depth */}
            <mesh>
              <sphereGeometry args={[EYE_RADIUS + 0.008, 32, 24]} />
              <meshPhysicalMaterial
                color="#ffffff"
                transparent
                opacity={0.11}
                roughness={0.04}
                metalness={0.0}
                clearcoat={1.0}
                clearcoatRoughness={0.02}
                depthWrite={false}
              />
            </mesh>

            {/* Primary crisp specular highlight catchlight */}
            <mesh position={[-0.085, 0.095, EYE_RADIUS - 0.015]} rotation={[0.25, -0.22, 0]}>
              <sphereGeometry args={[0.046, 16, 12]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>

            {/* Secondary small lavender highlight orb */}
            <mesh position={[0.075, -0.085, EYE_RADIUS - 0.022]}>
              <sphereGeometry args={[0.022, 12, 10]} />
              <meshBasicMaterial color="#F1E6FF" transparent opacity={0.9} />
            </mesh>
          </group>
        )}

        {showEyelids && (
          <group name={isLeft ? 'EyelidsLeft' : 'EyelidsRight'}>
            {/* Upper eyelid shell — plush dark indigo fur matching brow */}
            <group rotation={[upperLidPitch, 0, side * -0.04]}>
              <mesh geometry={upperLidGeo} castShadow receiveShadow>
                <meshPhysicalMaterial
                  color="#261C3D"
                  roughness={0.88}
                  metalness={0.0}
                  sheen={0.62}
                  sheenRoughness={0.65}
                  sheenColor="#6B5694"
                  bumpMap={furBumpMap}
                  bumpScale={0.012}
                  roughnessMap={furRoughnessMap}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>

            {/* Thick dark indigo upper lash ribbon tightly hugging the eyeball */}
            <group
              position={[0, THREE.MathUtils.lerp(-0.14, 0.065, clampedOpen), -0.015]}
              rotation={[THREE.MathUtils.lerp(0.32, -0.14, clampedOpen), 0, side * -0.03]}
              scale={[side, 1, 1]}
            >
              <mesh geometry={lashGeo} castShadow>
                <meshPhysicalMaterial
                  color="#160E28"
                  roughness={0.62}
                  metalness={0.0}
                  sheen={0.25}
                  sheenColor="#4A3474"
                />
              </mesh>
            </group>

            {/* Subtle lower eyelid cradle blending into pale lilac cheek */}
            <group rotation={[lowerLidPitch, 0, side * 0.02]}>
              <mesh geometry={lowerLidGeo} receiveShadow>
                <meshPhysicalMaterial
                  color="#D6CBE9"
                  roughness={0.86}
                  metalness={0.0}
                  sheen={0.55}
                  sheenRoughness={0.7}
                  sheenColor="#F3EEFC"
                  bumpMap={furBumpMap}
                  bumpScale={0.008}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          </group>
        )}
      </group>
    );
  };

  return (
    <group name="ZumiEyesGroup">
      {renderSingleEye(-1)}
      {renderSingleEye(1)}
    </group>
  );
}
