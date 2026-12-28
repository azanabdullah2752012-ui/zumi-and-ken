import { useEffect, useMemo } from 'react';
import { createKenStarMarkingGeometry } from '../../shared/geometry/kenSculptUtils';

interface KenStarMarkingsProps {
  visible: boolean;
}

/**
 * Refined silver-lavender celestial star markings integrated subtly onto
 * Ken's sleek obsidian temples and cheek planes.
 */
export function KenStarMarkings({ visible }: KenStarMarkingsProps) {
  const { templeStarGeo, cheekStarGeo } = useMemo(() => {
    return {
      templeStarGeo: createKenStarMarkingGeometry(0.13, 0.064, 0.30),
      cheekStarGeo: createKenStarMarkingGeometry(0.095, 0.048, 0.32),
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
      {/* Subtle elongated silver-lavender temple star */}
      <mesh
        geometry={templeStarGeo}
        position={[side * 0.65, 0.24, 0.725]}
        rotation={[-0.18, side * 0.64, side * -0.14]}
      >
        <meshPhysicalMaterial
          color="#E7E2F2"
          emissive="#A189D1"
          emissiveIntensity={0.44}
          roughness={0.36}
          metalness={0.14}
        />
      </mesh>

      {/* Delicate smaller cheek star integrated along cheekbone contour */}
      <mesh
        geometry={cheekStarGeo}
        position={[side * 0.80, -0.10, 0.655]}
        rotation={[0.06, side * 0.80, side * 0.16]}
      >
        <meshPhysicalMaterial
          color="#DDD7EA"
          emissive="#8F76C4"
          emissiveIntensity={0.38}
          roughness={0.38}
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
