import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioPreviewAnim } from '../../shared/types/characterTypes';

interface KenHaloProps {
  visible: boolean;
  previewAnim: StudioPreviewAnim;
}

/**
 * Ken's thin, tilted, glowing silver-white celestial elliptical halo
 * floating cleanly above the baby feline head.
 */
export function KenHalo({ visible, previewAnim }: KenHaloProps) {
  const haloRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const group = haloRef.current;
    if (!group || !visible) return;
    const t = state.clock.elapsedTime;
    if (previewAnim === 'static') {
      group.position.y = 1.38;
      group.rotation.z = -0.19;
      group.rotation.x = Math.PI * 0.5 + 0.16;
    } else {
      group.position.y = 1.38 + Math.sin(t * 1.7) * 0.036;
      group.rotation.z = -0.19 + Math.sin(t * 1.05) * 0.028;
      group.rotation.x = Math.PI * 0.5 + 0.16 + Math.cos(t * 1.15) * 0.02;
    }
  });

  if (!visible) return null;

  return (
    <group
      ref={haloRef}
      name="KenHalo"
      position={[0.02, 1.38, -0.02]}
      rotation={[Math.PI * 0.5 + 0.16, 0.04, -0.19]}
      scale={[1.08, 0.84, 1]}
    >
      {/* Slender metallic silver-white elliptical halo ring */}
      <mesh>
        <torusGeometry args={[0.56, 0.012, 20, 96]} />
        <meshPhysicalMaterial
          color="#F8F6FD"
          emissive="#D5CBEB"
          emissiveIntensity={0.72}
          roughness={0.14}
          metalness={0.85}
          clearcoat={0.9}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* Delicate celestial aura veil */}
      <mesh>
        <torusGeometry args={[0.56, 0.028, 12, 72]} />
        <meshBasicMaterial
          color="#DDD6F2"
          transparent
          opacity={0.20}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
