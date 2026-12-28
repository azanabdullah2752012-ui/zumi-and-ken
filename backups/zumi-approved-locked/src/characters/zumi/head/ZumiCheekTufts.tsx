import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createFurTuftGeometry } from '../../shared/geometry/sculptUtils';

interface ZumiCheekTuftsProps {
  visible: boolean;
  cheekSpread: number;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
  furRoughness: number;
  furSheen: number;
}

interface CheekTuftSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  length: number;
  width: number;
  thickness: number;
  curveY: number;
  curveZ: number;
  baseColor: string;
  tipColor: string;
}

/**
 * Designed for the RIGHT side (+X) and mirrored symmetrically for the LEFT side (-X).
 * Combines dramatic pale lilac-white jagged outer flares with dark indigo-plum inner
 * framing locks so the cheeks read as plush, layered fur rather than stuck-on triangles.
 */
const SIDE_TUFT_SPECS: CheekTuftSpec[] = [
  // Huge upper-mid dramatic pale lilac-white outer flare (signature Zumi silhouette!)
  {
    pos: [1.02, 0.16, 0.06],
    rot: [0.02, -0.06, -1.28],
    length: 0.68,
    width: 0.23,
    thickness: 0.12,
    curveY: 0.06,
    curveZ: -0.06,
    baseColor: '#BFAFE0',
    tipColor: '#F3EEFC',
  },
  // Secondary wide sweeping lower-mid pale lilac plume
  {
    pos: [1.08, -0.05, 0.14],
    rot: [0.04, -0.08, -1.56],
    length: 0.62,
    width: 0.21,
    thickness: 0.115,
    curveY: -0.05,
    curveZ: -0.05,
    baseColor: '#C9BBE6',
    tipColor: '#F6F2FE',
  },
  // Lower jagged cheek spike sweeping slightly downward & out
  {
    pos: [1.00, -0.25, 0.20],
    rot: [0.10, -0.14, -1.84],
    length: 0.50,
    width: 0.18,
    thickness: 0.105,
    curveY: -0.04,
    curveZ: -0.04,
    baseColor: '#D6CBEB',
    tipColor: '#F7F3FF',
  },
  // Soft forward-hugging chin-cheek transition fluff (pale lilac-white)
  {
    pos: [0.80, -0.35, 0.36],
    rot: [0.16, -0.32, -1.78],
    length: 0.40,
    width: 0.155,
    thickness: 0.09,
    curveY: -0.02,
    curveZ: -0.02,
    baseColor: '#DDD3F0',
    tipColor: '#F5F0FC',
  },
  // Dark indigo-plum upper temple spike layering OVER the pale cheek flare
  {
    pos: [0.98, 0.26, 0.18],
    rot: [0.04, -0.12, -1.12],
    length: 0.48,
    width: 0.18,
    thickness: 0.10,
    curveY: 0.05,
    curveZ: -0.04,
    baseColor: '#241A39',
    tipColor: '#48376D',
  },
  // Dark indigo mid-cheek accent tuft creating layered depth
  {
    pos: [1.02, 0.04, 0.24],
    rot: [0.06, -0.18, -1.46],
    length: 0.40,
    width: 0.15,
    thickness: 0.088,
    curveY: 0.02,
    curveZ: -0.04,
    baseColor: '#291E41',
    tipColor: '#56437F',
  },
  // Rear-cheek voluminous pale lilac flare anchored well outside the skull contour
  {
    pos: [0.98, -0.06, -0.10],
    rot: [-0.08, 0.14, -1.42],
    length: 0.52,
    width: 0.19,
    thickness: 0.105,
    curveY: 0.02,
    curveZ: -0.05,
    baseColor: '#695794',
    tipColor: '#E6DDF7',
  },
];

export function ZumiCheekTufts({
  visible,
  cheekSpread,
  furBumpMap,
  furRoughnessMap,
  furRoughness,
  furSheen,
}: ZumiCheekTuftsProps) {
  const geometries = useMemo(
    () =>
      SIDE_TUFT_SPECS.map((t) =>
        createFurTuftGeometry({
          length: t.length,
          width: t.width,
          thickness: t.thickness,
          curveY: t.curveY,
          curveZ: t.curveZ,
          baseColor: t.baseColor,
          tipColor: t.tipColor,
          ridgeSharpness: 0.3,
        })
      ),
    []
  );

  useEffect(() => {
    return () => {
      geometries.forEach((g) => g.dispose());
    };
  }, [geometries]);

  if (!visible) return null;

  const renderSide = (side: -1 | 1) => (
    <group
      key={side}
      name={side === 1 ? 'ZumiCheekTuftsRight' : 'ZumiCheekTuftsLeft'}
      scale={[side * cheekSpread, 1, 1]}
    >
      {SIDE_TUFT_SPECS.map((spec, idx) => (
        <mesh
          key={idx}
          geometry={geometries[idx]}
          position={spec.pos}
          rotation={spec.rot}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            vertexColors
            roughness={furRoughness}
            metalness={0.0}
            sheen={furSheen}
            sheenRoughness={0.62}
            sheenColor="#EBE3FC"
            bumpMap={furBumpMap}
            bumpScale={0.014}
            roughnessMap={furRoughnessMap}
          />
        </mesh>
      ))}
    </group>
  );

  return (
    <group name="ZumiCheekTufts">
      {renderSide(-1)}
      {renderSide(1)}
    </group>
  );
}
