import { useEffect, useMemo } from 'react';
import { createFourPointStarGeometry } from '../../shared/geometry/sculptUtils';

interface ZumiForeheadStarProps {
  visible: boolean;
  starScale: number;
}

/**
 * Sharp, vertical four-point white star marking centered snugly on Zumi's forehead.
 */
export function ZumiForeheadStar({ visible, starScale }: ZumiForeheadStarProps) {
  const starGeo = useMemo(() => createFourPointStarGeometry(), []);

  useEffect(() => {
    return () => {
      starGeo.dispose();
    };
  }, [starGeo]);

  if (!visible) return null;

  return (
    <group
      name="ZumiForeheadStar"
      position={[0, 0.34, 0.835]}
      rotation={[-0.26, 0, 0]}
      scale={starScale}
    >
      <mesh geometry={starGeo} castShadow>
        <meshPhysicalMaterial
          color="#FAF6FF"
          roughness={0.42}
          metalness={0.0}
          sheen={0.35}
          sheenColor="#FFFFFF"
          emissive="#DDD1F7"
          emissiveIntensity={0.32}
        />
      </mesh>
    </group>
  );
}
