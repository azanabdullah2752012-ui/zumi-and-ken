import { useEffect, useMemo } from 'react';
import { createFivePointStarGeometry } from '../../shared/geometry/bodySculptUtils';

interface ZumiCollarProps {
  visible: boolean;
}

/**
 * Zumi's warm metallic gold collar band and clearly visible beveled 5-point gold star pendant.
 * Seated right between the lower chin of the approved head and the top tier of the chest ruff.
 */
export function ZumiCollar({ visible }: ZumiCollarProps) {
  const starGeo = useMemo(() => createFivePointStarGeometry(0.185, 0.086, 0.042, 0.016), []);

  useEffect(() => {
    return () => {
      starGeo.dispose();
    };
  }, [starGeo]);

  if (!visible) return null;

  return (
    <group name="ZumiCollar" position={[0, 0.88, 0.14]} rotation={[0.24, 0, 0]}>
      {/* Warm metallic gold collar band seated clearly around the neck */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.48, 0.044, 16, 48]} />
        <meshPhysicalMaterial
          color="#E2B254"
          roughness={0.26}
          metalness={0.9}
          clearcoat={0.5}
          clearcoatRoughness={0.2}
          emissive="#54380C"
          emissiveIntensity={0.12}
        />
      </mesh>

      {/* Gold jump ring sitting proudly in front of the collar strap */}
      <mesh position={[0, -0.055, 0.53]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <torusGeometry args={[0.048, 0.015, 12, 24]} />
        <meshPhysicalMaterial
          color="#EEC86C"
          roughness={0.22}
          metalness={0.94}
        />
      </mesh>

      {/* Clearly visible beveled 5-point metallic gold star pendant in front of the chest ruff */}
      <group position={[0, -0.175, 0.63]} rotation={[-0.24, 0, 0]}>
        <mesh geometry={starGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#F5CD6A"
            roughness={0.22}
            metalness={0.92}
            clearcoat={0.6}
            clearcoatRoughness={0.16}
            emissive="#7A5212"
            emissiveIntensity={0.2}
          />
        </mesh>
      </group>
    </group>
  );
}
