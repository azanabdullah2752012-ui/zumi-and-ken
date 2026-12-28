import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioPreviewAnim } from '../../shared/types/characterTypes';

interface KenHaloProps {
  visible: boolean;
  previewAnim: StudioPreviewAnim;
}

/**
 * Thin, elegant, tilted elliptical silver-white celestial halo
 * floating cleanly above Ken's head.
 */
export function KenHalo({ visible, previewAnim }: KenHaloProps) {
  const haloRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const group = haloRef.current;
    if (!group || !visible) return;
    const t = state.clock.elapsedTime;
    if (previewAnim === 'static') {
      group.position.y = 1.44;
      group.rotation.z = -0.22;
      group.rotation.x = Math.PI * 0.5 + 0.18;
    } else {
      // Gentle serene celestial bob & subtle breathing tilt well clear above crown spikes
      group.position.y = 1.44 + Math.sin(t * 1.8) * 0.04;
      group.rotation.z = -0.22 + Math.sin(t * 1.1) * 0.032;
      group.rotation.x = Math.PI * 0.5 + 0.18 + Math.cos(t * 1.2) * 0.022;
    }
  });

  if (!visible) return null;

  return (
    <group
      ref={haloRef}
      name="KenHalo"
      position={[0.04, 1.44, -0.02]}
      rotation={[Math.PI * 0.5 + 0.18, 0.06, -0.22]}
      scale={[1.1, 0.88, 1]}
    >
      {/* Crisp thin silver-white primary celestial ring */}
      <mesh>
        <torusGeometry args={[0.58, 0.020, 16, 72]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          emissive="#E2D6FF"
          emissiveIntensity={1.35}
          roughness={0.14}
          metalness={0.6}
          clearcoat={0.85}
        />
      </mesh>

      {/* Whisper-thin inner celestial aura filament */}
      <mesh scale={0.995}>
        <torusGeometry args={[0.58, 0.042, 12, 64]} />
        <meshBasicMaterial
          color="#C4B5FD"
          transparent
          opacity={0.30}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
