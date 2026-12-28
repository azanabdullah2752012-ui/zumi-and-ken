import { useEffect, useMemo } from 'react';
import { createZumiHornGeometry } from '../../shared/geometry/sculptUtils';
import { createCrystalBumpMap } from '../../shared/materials/furTextures';

interface ZumiHornsProps {
  visible: boolean;
  hornScale: number;
  hornTilt: number; // degrees
}

/**
 * Pair of short, thick, slightly curved dusky-violet crystalline horns
 * positioned cleanly inside Zumi's crown fur.
 */
export function ZumiHorns({ visible, hornScale, hornTilt }: ZumiHornsProps) {
  const hornGeo = useMemo(() => createZumiHornGeometry(), []);
  const crystalBump = useMemo(() => createCrystalBumpMap(), []);

  useEffect(() => {
    return () => {
      hornGeo.dispose();
      crystalBump.dispose();
    };
  }, [hornGeo, crystalBump]);

  if (!visible) return null;

  const tiltRad = (hornTilt * Math.PI) / 180;

  return (
    <group name="ZumiHorns">
      {/* Left horn */}
      <group
        name="ZumiHornLeft"
        position={[-0.36, 0.59, 0.30]}
        rotation={[0.32, 0.16, 0.25 + tiltRad]}
        scale={hornScale}
      >
        <mesh geometry={hornGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            vertexColors
            roughness={0.28}
            metalness={0.08}
            clearcoat={0.72}
            clearcoatRoughness={0.18}
            sheen={0.35}
            sheenColor="#C6B1F0"
            bumpMap={crystalBump}
            bumpScale={0.015}
            emissive="#4A3478"
            emissiveIntensity={0.14}
          />
        </mesh>
      </group>

      {/* Right horn */}
      <group
        name="ZumiHornRight"
        position={[0.36, 0.59, 0.30]}
        rotation={[0.32, -0.16, -0.25 - tiltRad]}
        scale={[-hornScale, hornScale, hornScale]}
      >
        <mesh geometry={hornGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            vertexColors
            roughness={0.28}
            metalness={0.08}
            clearcoat={0.72}
            clearcoatRoughness={0.18}
            sheen={0.35}
            sheenColor="#C6B1F0"
            bumpMap={crystalBump}
            bumpScale={0.015}
            emissive="#4A3478"
            emissiveIntensity={0.14}
          />
        </mesh>
      </group>
    </group>
  );
}
