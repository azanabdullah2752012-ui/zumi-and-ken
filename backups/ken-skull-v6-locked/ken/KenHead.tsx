import { useEffect, useMemo } from 'react';
import { createKenRegalSkullGeometry } from './kenSkullGeometry';

/**
 * KEN — V5 SILHOUETTE REWORK (PURE BARE GREY CLAY)
 *
 * No facial features, fur, ears, or accessories.
 * Focused strictly on breaking the oval/egg silhouette into a true
 * young lion-tiger hybrid head structure.
 */
export function KenHead() {
  const skullGeo = useMemo(() => createKenRegalSkullGeometry(), []);

  useEffect(() => {
    return () => {
      skullGeo.dispose();
    };
  }, [skullGeo]);

  return (
    <group name="KenRegalSkullV5" position={[0, 0.10, 0]}>
      <mesh name="KenBareSkullMesh" geometry={skullGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#8F9298"
          roughness={0.82}
          metalness={0.0}
        />
      </mesh>
    </group>
  );
}
