import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createZumiTorsoGeometry } from '../../shared/geometry/bodySculptUtils';

interface ZumiBodyProps {
  visible: boolean;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
  furRoughness: number;
  furSheen: number;
}

/**
 * Zumi's compact, squat, slightly pear-shaped seated torso.
 * Local origin is the ground plane (y = 0); top neck sits around y = 1.04.
 */
export function ZumiBody({
  visible,
  furBumpMap,
  furRoughnessMap,
  furRoughness,
  furSheen,
}: ZumiBodyProps) {
  const torsoGeo = useMemo(() => createZumiTorsoGeometry(), []);

  useEffect(() => {
    return () => {
      torsoGeo.dispose();
    };
  }, [torsoGeo]);

  if (!visible) return null;

  return (
    <group name="ZumiBodyTorso">
      <mesh geometry={torsoGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={furRoughness}
          metalness={0.0}
          sheen={furSheen}
          sheenRoughness={0.68}
          sheenColor="#C6B4E8"
          bumpMap={furBumpMap}
          bumpScale={0.018}
          roughnessMap={furRoughnessMap}
        />
      </mesh>
    </group>
  );
}
