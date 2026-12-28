import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createKenHairLockGeometry } from '../kenGeometry';

interface KenForeheadBangsProps {
  visible: boolean;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
}

interface RibbonSpec {
  points: [number, number, number][];
  width: number;
  thickness: number;
  baseColor: string;
  tipColor: string;
}

/**
 * Continuous curved hair-lock ribbons emerging smoothly from Ken's crown
 * and sweeping organically forward over the brow (zero floating cone spikes!).
 */
const HAIR_RIBBONS: RibbonSpec[] = [
  // Primary central diagonal messy bang sweeping gently across brow bridge
  {
    points: [
      [-0.02, 0.72, 0.16],
      [-0.04, 0.74, 0.44],
      [-0.02, 0.56, 0.76],
      [0.06, 0.30, 0.90],
    ],
    width: 0.155,
    thickness: 0.062,
    baseColor: '#120D1F',
    tipColor: '#2E2544',
  },
  // Left tousled framing lock resting naturally above left eye
  {
    points: [
      [-0.14, 0.69, 0.18],
      [-0.22, 0.69, 0.44],
      [-0.30, 0.49, 0.72],
      [-0.36, 0.28, 0.80],
    ],
    width: 0.135,
    thickness: 0.055,
    baseColor: '#120D1F',
    tipColor: '#2A223D',
  },
  // Right tousled framing lock resting naturally above right eye
  {
    points: [
      [0.14, 0.69, 0.18],
      [0.21, 0.69, 0.44],
      [0.28, 0.50, 0.72],
      [0.34, 0.29, 0.80],
    ],
    width: 0.135,
    thickness: 0.055,
    baseColor: '#120D1F',
    tipColor: '#2A223D',
  },
  // Short playful asymmetrical center-right fringe lock
  {
    points: [
      [0.05, 0.72, 0.22],
      [0.10, 0.72, 0.50],
      [0.15, 0.54, 0.77],
      [0.18, 0.36, 0.85],
    ],
    width: 0.105,
    thickness: 0.048,
    baseColor: '#161126',
    tipColor: '#3E325C',
  },
  // Small sweeping top crown cowlick/crest adding charming baby silhouette
  {
    points: [
      [0.0, 0.68, -0.02],
      [0.0, 0.86, -0.06],
      [-0.02, 0.96, -0.20],
    ],
    width: 0.125,
    thickness: 0.055,
    baseColor: '#120D1F',
    tipColor: '#2F2645',
  },
  {
    points: [
      [0.0, 0.66, -0.14],
      [0.0, 0.79, -0.28],
      [0.02, 0.76, -0.48],
    ],
    width: 0.12,
    thickness: 0.05,
    baseColor: '#120D1F',
    tipColor: '#28203B',
  },
];

export function KenForeheadBangs({
  visible,
  furBumpMap,
  furRoughnessMap,
}: KenForeheadBangsProps) {
  const geos = useMemo(
    () =>
      HAIR_RIBBONS.map((r) =>
        createKenHairLockGeometry(r.points, r.width, r.thickness, r.baseColor, r.tipColor)
      ),
    []
  );

  useEffect(() => {
    return () => {
      geos.forEach((g) => g.dispose());
    };
  }, [geos]);

  if (!visible) return null;

  return (
    <group name="KenForeheadBangs">
      {geos.map((geo, idx) => (
        <mesh key={idx} geometry={geo} castShadow receiveShadow>
          <meshPhysicalMaterial
            vertexColors
            roughness={0.82}
            metalness={0.02}
            sheen={0.38}
            sheenRoughness={0.60}
            sheenColor="#635384"
            bumpMap={furBumpMap}
            bumpScale={0.011}
            roughnessMap={furRoughnessMap}
          />
        </mesh>
      ))}
    </group>
  );
}
