import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioPreviewAnim } from '../../shared/types/characterTypes';

interface KenHaloProps {
  visible: boolean;
  previewAnim: StudioPreviewAnim;
}

/**
 * Slender tilted silver-white elliptical 3D celestial halo floating above Ken's crown.
 */
export function KenHalo({ visible, previewAnim }: KenHaloProps) {
  const haloRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const g = haloRef.current;
    if (!g || !visible) return;
    const t = state.clock.elapsedTime;
    if (previewAnim === 'static') {
      g.position.y = 1.38;
      g.rotation.z = -0.19;
      g.rotation.x = Math.PI * 0.5 + 0.16;
    } else {
      g.position.y = 1.38 + Math.sin(t * 1.65) * 0.036;
      g.rotation.z = -0.19 + Math.sin(t * 1.05) * 0.026;
      g.rotation.x = Math.PI * 0.5 + 0.16 + Math.cos(t * 1.15) * 0.02;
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
      <mesh>
        <torusGeometry args={[0.56, 0.028, 12, 72]} />
        <meshBasicMaterial color="#DDD6F2" transparent opacity={0.20} depthWrite={false} />
      </mesh>
    </group>
  );
}
