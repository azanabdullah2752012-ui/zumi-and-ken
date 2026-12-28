import { useEffect, useMemo } from 'react';
import { createKenFlushStarGeometry, sampleKenHeadSurface } from '../kenGeometry';

interface KenStarMarkingsProps {
  visible: boolean;
}

/**
 * Crisp silver-lavender 4-point star markings projected mathematically flush
 * onto Ken's exact head surface normals — impossible to bury or float!
 */
export function KenStarMarkings({ visible }: KenStarMarkingsProps) {
  const { templeGeo, cheekGeo, placements } = useMemo(() => {
    const templeGeo = createKenFlushStarGeometry(0.14, 0.07);
    const cheekGeo = createKenFlushStarGeometry(0.10, 0.05);

    const placements = [
      // Left & right temple stars
      { geo: templeGeo, anchor: sampleKenHeadSurface(-0.62, 0.28, 0.66, 0.012) },
      { geo: templeGeo, anchor: sampleKenHeadSurface(0.62, 0.28, 0.66, 0.012) },
      // Left & right outer cheek stars projected onto the sculpted cheek-ruff topology
      { geo: cheekGeo, anchor: sampleKenHeadSurface(-0.74, -0.14, 0.54, 0.015, true) },
      { geo: cheekGeo, anchor: sampleKenHeadSurface(0.74, -0.14, 0.54, 0.015, true) },
    ];
    return { templeGeo, cheekGeo, placements };
  }, []);

  useEffect(() => {
    return () => {
      templeGeo.dispose();
      cheekGeo.dispose();
    };
  }, [templeGeo, cheekGeo]);

  if (!visible) return null;

  return (
    <group name="KenStarMarkings">
      {placements.map((item, idx) => (
        <mesh
          key={idx}
          geometry={item.geo}
          position={item.anchor.position}
          quaternion={item.anchor.quaternion}
        >
          <meshPhysicalMaterial
            color="#ECE7F7"
            emissive="#A68AD6"
            emissiveIntensity={0.44}
            roughness={0.34}
            metalness={0.14}
          />
        </mesh>
      ))}
    </group>
  );
}
