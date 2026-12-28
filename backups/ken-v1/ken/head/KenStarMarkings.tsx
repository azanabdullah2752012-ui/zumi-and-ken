import { useEffect, useMemo } from 'react';
import { createKenStarMarkingGeometry } from '../../shared/geometry/kenSculptUtils';

interface KenStarMarkingsProps {
  visible: boolean;
}

/**
 * Crisp silver-lavender elongated 4-point star markings integrated cleanly
 * onto Ken's temples and angular cheekbones (never floating stickers).
 */
export function KenStarMarkings({ visible }: KenStarMarkingsProps) {
  const { templeStarGeo, cheekStarGeo } = useMemo(() => {
    return {
      templeStarGeo: createKenStarMarkingGeometry(0.18, 0.088, 0.28),
      cheekStarGeo: createKenStarMarkingGeometry(0.135, 0.068, 0.32),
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
      {/* Elongated temple star seated flush outside outer brow */}
      <mesh
        geometry={templeStarGeo}
        position={[side * 0.68, 0.25, 0.72]}
        rotation={[-0.18, side * 0.62, side * -0.14]}
      >
        <meshPhysicalMaterial
          color="#F3EFFF"
          emissive="#C4A8FF"
          emissiveIntensity={0.78}
          roughness={0.30}
          metalness={0.12}
        />
      </mesh>

      {/* Sharp smaller cheek accent star clearly visible on angular cheekbone plane */}
      <mesh
        geometry={cheekStarGeo}
        position={[side * 0.87, -0.12, 0.64]}
        rotation={[0.06, side * 0.82, side * 0.18]}
      >
        <meshPhysicalMaterial
          color="#ECE5FF"
          emissive="#AC88FF"
          emissiveIntensity={0.68}
          roughness={0.32}
          metalness={0.1}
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
