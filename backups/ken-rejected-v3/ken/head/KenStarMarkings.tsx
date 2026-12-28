import { useEffect, useMemo } from 'react';
import { createKenStarMarkingGeometry } from '../../shared/geometry/kenSculptUtils';

interface KenStarMarkingsProps {
  visible: boolean;
}

/**
 * Crisp silver-lavender 4-point star markings integrated cleanly onto
 * Ken's temples and outer cheeks (Original Reconstruction).
 */
export function KenStarMarkings({ visible }: KenStarMarkingsProps) {
  const { templeStarGeo, cheekStarGeo } = useMemo(() => {
    return {
      templeStarGeo: createKenStarMarkingGeometry(0.145, 0.072, 0.28),
      cheekStarGeo: createKenStarMarkingGeometry(0.105, 0.052, 0.30),
    };
  }, []);

  useEffect(() => {
    return () => {
      templeStarGeo.dispose();
      cheekStarGeo.dispose();
    };
  }, [templeStarGeo, cheekStarGeo]);

  if (!visible) return null;

  const renderSide = (side: -1 | 1) => (
    <group key={side} name={side === -1 ? 'KenMarkingsLeft' : 'KenMarkingsRight'}>
      {/* Crisp silver-lavender temple 4-point star */}
      <mesh
        geometry={templeStarGeo}
        position={[side * 0.69, 0.25, 0.63]}
        rotation={[-0.18, side * 0.72, side * -0.14]}
      >
        <meshPhysicalMaterial
          color="#EAE4F5"
          emissive="#A68AD6"
          emissiveIntensity={0.45}
          roughness={0.34}
          metalness={0.14}
        />
      </mesh>

      {/* Smaller delicate cheek 4-point star */}
      <mesh
        geometry={cheekStarGeo}
        position={[side * 0.85, -0.11, 0.56]}
        rotation={[0.06, side * 0.84, side * 0.16]}
      >
        <meshPhysicalMaterial
          color="#E1DAEE"
          emissive="#9376C6"
          emissiveIntensity={0.40}
          roughness={0.36}
          metalness={0.12}
        />
      </mesh>
    </group>
  );

  return (
    <group name="KenStarMarkings">
      {renderSide(-1)}
      {renderSide(1)}
    </group>
  );
}
