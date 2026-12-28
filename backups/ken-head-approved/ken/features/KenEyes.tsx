import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createKenV1IrisTexture } from './kenIrisTexture';

interface KenEyesProps {
  visible?: boolean;
  eyelidOpen?: number; // 0 = closed, 1 = open
  lookX?: number;
  lookY?: number;
  furBumpMap?: THREE.CanvasTexture;
  furRoughnessMap?: THREE.CanvasTexture;
}

const EYE_RADIUS = 0.255;

/**
 * KEN — SOLID 3D FELINE EYES & SLEEK OBSIDIAN EYELID SHELLS
 *
 * Uses Zumi's proven artifact-free architecture (solid 3D eyeball + fitted curved
 * eyelid shells — ZERO carved skull holes, ZERO flat decal stickers, ZERO z-fighting),
 * tailored specifically for Ken's sharp, narrow, glowing electric-violet feline eyes.
 */
export function KenEyes({
  visible = true,
  eyelidOpen = 1,
  lookX = 0,
  lookY = 0,
  furBumpMap,
  furRoughnessMap,
}: KenEyesProps) {
  const eyeTex = useMemo(() => createKenV1IrisTexture(), []);

  // Fitted dark obsidian spherical lid caps hugging the eyeball cleanly (zero gap, zero z-fighting!)
  const { upperLidGeo, lowerLidGeo, lashGeo } = useMemo(() => {
    const upperLidGeo = new THREE.SphereGeometry(
      EYE_RADIUS + 0.022,
      40,
      24,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.48
    );
    const lowerLidGeo = new THREE.SphereGeometry(
      EYE_RADIUS + 0.018,
      40,
      20,
      0,
      Math.PI * 2,
      Math.PI * 0.62,
      Math.PI * 0.38
    );

    // Sleek tapered dark lash arc hugging the upper eyelid equator
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.235, -0.028, 0.145),
      new THREE.Vector3(-0.125, 0.052, 0.246),
      new THREE.Vector3(0.0, 0.072, 0.272),
      new THREE.Vector3(0.135, 0.056, 0.244),
      new THREE.Vector3(0.248, 0.022, 0.138),
    ]);
    const lashGeo = new THREE.TubeGeometry(curve, 24, 0.017, 10, false);

    return { upperLidGeo, lowerLidGeo, lashGeo };
  }, []);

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
  // Alert, confident, mischievous baby-feline gaze (zero sleepy/sad droop!)
  const upperPitch = THREE.MathUtils.lerp(0.88, -0.82, clampedOpen);
  const lowerPitch = THREE.MathUtils.lerp(-0.18, 0.28, clampedOpen);

  const gazeYaw = lookX * 0.18;
  const gazePitch = -lookY * 0.12;

  const renderEye = (side: -1 | 1) => {
    const isLeft = side === -1;
    return (
      <group
        key={side}
        name={isLeft ? 'KenEyeLeft' : 'KenEyeRight'}
        // Raised cleanly above the muzzle bridge so the full violet iris shows!
        position={[side * 0.39, 0.215, 0.595]}
        // Focused straight forward & subtly upward at the viewer (no downward stare!)
        rotation={[-0.08, side * 0.20, side * 0.14]}
        scale={[1.10, 0.88, 0.92]}
      >
        {/* Solid glossy 3D eyeball */}
        <group rotation={[gazePitch, gazeYaw, 0]}>
          <mesh rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow>
            <sphereGeometry args={[EYE_RADIUS, 44, 36]} />
            <meshPhysicalMaterial
              map={eyeTex}
              emissiveMap={eyeTex}
              emissive="#7D3EFF"
              emissiveIntensity={0.44}
              roughness={0.14}
              metalness={0.0}
              clearcoat={0.95}
              clearcoatRoughness={0.05}
              reflectivity={0.85}
            />
          </mesh>

          {/* Subtle wet cornea sheen */}
          <mesh>
            <sphereGeometry args={[EYE_RADIUS + 0.008, 32, 24]} />
            <meshPhysicalMaterial
              color="#FFFFFF"
              transparent
              opacity={0.09}
              roughness={0.04}
              clearcoat={1.0}
              clearcoatRoughness={0.02}
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* Sleek obsidian upper eyelid shell tilted UP at outer corner (confident feline angle!) */}
        <group rotation={[upperPitch, 0, side * 0.12]}>
          <mesh geometry={upperLidGeo} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#150F24"
              roughness={0.86}
              metalness={0.0}
              sheen={0.62}
              sheenColor="#6B4DC4"
              sheenRoughness={0.62}
              bumpMap={furBumpMap}
              bumpScale={0.012}
              roughnessMap={furRoughnessMap}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Crisp winged dark-violet upper lash hugging the upper eyelid cleanly */}
        <group
          position={[0, THREE.MathUtils.lerp(-0.11, 0.072, clampedOpen), 0.004]}
          rotation={[THREE.MathUtils.lerp(0.45, -0.44, clampedOpen), 0, side * 0.10]}
          scale={[side, 1, 1]}
        >
          <mesh geometry={lashGeo} castShadow>
            <meshPhysicalMaterial
              color="#0B0714"
              roughness={0.55}
              metalness={0.0}
              sheen={0.35}
              sheenColor="#5B3CA6"
            />
          </mesh>
        </group>

        {/* Subtle obsidian lower eyelid cradle framing bottom of sclera */}
        <group rotation={[lowerPitch, 0, side * 0.04]}>
          <mesh geometry={lowerLidGeo} receiveShadow>
            <meshPhysicalMaterial
              color="#181129"
              roughness={0.86}
              metalness={0.0}
              sheen={0.55}
              sheenColor="#5E45A8"
              sheenRoughness={0.68}
              bumpMap={furBumpMap}
              bumpScale={0.01}
              roughnessMap={furRoughnessMap}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </group>
    );
  };

  return (
    <group name="KenEyes">
      {renderEye(-1)}
      {renderEye(1)}
    </group>
  );
}
