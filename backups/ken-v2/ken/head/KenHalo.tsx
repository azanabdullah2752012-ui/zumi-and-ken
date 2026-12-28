import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioPreviewAnim } from '../../shared/types/characterTypes';

interface KenHaloProps {
  visible: boolean;
  previewAnim: StudioPreviewAnim;
}

/**
 * Redesigned Ken Halo (v2):
 * Whisper-thin sculpted 3D elliptical silver-white ring floating serenely
 * above the crown. Elegant metallic sheen + restrained celestial glow.
 */
export function KenHalo({ visible, previewAnim }: KenHaloProps) {
  const haloRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const group = haloRef.current;
    if (!group || !visible) return;
    const t = state.clock.elapsedTime;
    if (previewAnim === 'static') {
      group.position.y = 1.34;
      group.rotation.z = -0.18;
      group.rotation.x = Math.PI * 0.5 + 0.16;
    } else {
      group.position.y = 1.34 + Math.sin(t * 1.6) * 0.032;
      group.rotation.z = -0.18 + Math.sin(t * 1.0) * 0.024;
      group.rotation.x = Math.PI * 0.5 + 0.16 + Math.cos(t * 1.1) * 0.018;
    }
  });

  if (!visible) return null;

  return (
    <group
      ref={haloRef}
      name="KenHalo"
      position={[0.02, 1.34, -0.02]}
      rotation={[Math.PI * 0.5 + 0.16, 0.04, -0.18]}
      scale={[1.08, 0.84, 1]}
    >
      {/* Whisper-thin crisp metallic silver-white elliptical ring */}
      <mesh>
        <torusGeometry args={[0.54, 0.011, 20, 96]} />
        <meshPhysicalMaterial
          color="#F7F5FC"
          emissive="#CFC6E8"
          emissiveIntensity={0.62}
          roughness={0.14}
          metalness={0.88}
          clearcoat={0.9}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* Ultra-subtle soft celestial halo veil */}
      <mesh>
        <torusGeometry args={[0.54, 0.024, 12, 72]} />
        <meshBasicMaterial
          color="#DDD6F0"
          transparent
          opacity={0.18}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
