import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface KenHaloProps {
  visible?: boolean;
  animate?: boolean;
}

/**
 * KEN — MAJESTIC DUAL CELESTIAL HALO
 * Tilted silver-white primary halo ring paired with a whisper-thin inner
 * electric-violet orbital ring and 4 delicate orbiting star accents.
 */
export function KenHalo({ visible = true, animate = true }: KenHaloProps) {
  const haloRef = useRef<THREE.Group>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const starsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!haloRef.current || !animate) return;
    const t = state.clock.getElapsedTime();
    haloRef.current.position.y = 1.44 + Math.sin(t * 1.3) * 0.032;
    haloRef.current.rotation.z = -0.11 + Math.sin(t * 0.65) * 0.022;
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = t * 0.18;
    }
    if (starsRef.current) {
      starsRef.current.rotation.z = -t * 0.24;
    }
  });

  if (!visible) return null;

  return (
    <group
      ref={haloRef}
      name="KenHalo"
      position={[0, 1.44, -0.08]}
      rotation={[Math.PI * 0.5 + 0.18, 0, -0.11]}
    >
      {/* Primary luminous silver-white elliptical halo */}
      <mesh scale={[1.22, 0.92, 1]}>
        <torusGeometry args={[0.60, 0.024, 20, 80]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#A682FF"
          emissiveIntensity={1.08}
          roughness={0.14}
          metalness={0.65}
        />
      </mesh>

      {/* Secondary whisper-thin inner celestial ring */}
      <mesh ref={innerRingRef} scale={[1.22, 0.92, 1]}>
        <torusGeometry args={[0.48, 0.009, 12, 72]} />
        <meshStandardMaterial
          color="#E6DDFF"
          emissive="#8A5CFF"
          emissiveIntensity={0.85}
          roughness={0.22}
          metalness={0.55}
        />
      </mesh>

      {/* Delicate celestial aura bloom */}
      <mesh scale={[1.22, 0.92, 1]}>
        <torusGeometry args={[0.60, 0.052, 12, 72]} />
        <meshBasicMaterial
          color="#A178FF"
          transparent
          opacity={0.24}
          depthWrite={false}
        />
      </mesh>

      {/* 4 delicate orbiting diamond star finials along the halo perimeter */}
      <group ref={starsRef} scale={[1.22, 0.92, 1]}>
        {[0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].map((a, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(a) * 0.60, Math.sin(a) * 0.60, 0]}
            rotation={[0, 0, a + Math.PI * 0.25]}
            scale={[idx % 2 === 0 ? 1.15 : 0.78, idx % 2 === 0 ? 1.15 : 0.78, 0.65]}
          >
            <octahedronGeometry args={[0.044, 0]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#C8B2FF"
              emissiveIntensity={1.15}
              roughness={0.12}
              metalness={0.5}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
