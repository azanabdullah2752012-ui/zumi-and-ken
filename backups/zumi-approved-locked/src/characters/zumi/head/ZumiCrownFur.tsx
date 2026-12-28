import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createFurTuftGeometry } from '../../shared/geometry/sculptUtils';

interface ZumiCrownFurProps {
  visible: boolean;
  crownScale: number;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
  furRoughness: number;
  furSheen: number;
}

interface TuftSpec {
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

const CROWN_TUFTS: TuftSpec[] = [
  // Central tall pale-lavender crown spikes right between the two horns (iconic silhouette!)
  {
    pos: [0.0, 0.65, 0.16],
    rot: [-0.25, 0.0, 0.05],
    length: 0.48,
    width: 0.15,
    thickness: 0.11,
    curveY: 0.04,
    curveZ: -0.09,
    baseColor: '#4A396F',
    tipColor: '#DDD2F2',
  },
  {
    pos: [-0.12, 0.64, 0.19],
    rot: [-0.2, 0.12, 0.34],
    length: 0.42,
    width: 0.135,
    thickness: 0.095,
    curveY: -0.06,
    curveZ: -0.06,
    baseColor: '#45356A',
    tipColor: '#D6C9EC',
  },
  {
    pos: [0.13, 0.63, 0.18],
    rot: [-0.18, -0.1, -0.32],
    length: 0.39,
    width: 0.13,
    thickness: 0.09,
    curveY: 0.05,
    curveZ: -0.05,
    baseColor: '#433367',
    tipColor: '#D3C5EA',
  },
  // Softer dark-indigo forehead bangs hugging crown behind upper star edge
  {
    pos: [-0.22, 0.65, 0.35],
    rot: [-0.18, -0.16, 0.56],
    length: 0.28,
    width: 0.13,
    thickness: 0.08,
    curveY: -0.03,
    curveZ: -0.05,
    baseColor: '#251B3B',
    tipColor: '#3C2D5D',
  },
  {
    pos: [0.22, 0.65, 0.35],
    rot: [-0.18, 0.16, -0.56],
    length: 0.28,
    width: 0.13,
    thickness: 0.08,
    curveY: 0.03,
    curveZ: -0.05,
    baseColor: '#251B3B',
    tipColor: '#3C2D5D',
  },
  // Swept side-crown dark indigo cushion tufts framing horn bases
  {
    pos: [-0.48, 0.60, 0.20],
    rot: [0.05, 0.25, 0.72],
    length: 0.36,
    width: 0.145,
    thickness: 0.095,
    curveY: -0.05,
    curveZ: -0.08,
    baseColor: '#261C3C',
    tipColor: '#4E3D76',
  },
  {
    pos: [0.48, 0.60, 0.20],
    rot: [0.05, -0.25, -0.72],
    length: 0.36,
    width: 0.145,
    thickness: 0.095,
    curveY: 0.05,
    curveZ: -0.08,
    baseColor: '#261C3C',
    tipColor: '#4E3D76',
  },
  // Rear crown crest for full 360-degree plush silhouette from side & rear views
  {
    pos: [0.0, 0.58, -0.22],
    rot: [-0.95, 0.0, 0.0],
    length: 0.48,
    width: 0.19,
    thickness: 0.12,
    curveY: 0.0,
    curveZ: -0.09,
    baseColor: '#2B2044',
    tipColor: '#7B67A8',
  },
  {
    pos: [-0.24, 0.55, -0.18],
    rot: [-0.88, 0.24, 0.38],
    length: 0.42,
    width: 0.16,
    thickness: 0.10,
    curveY: -0.04,
    curveZ: -0.06,
    baseColor: '#261C3D',
    tipColor: '#5B4982',
  },
  {
    pos: [0.24, 0.55, -0.18],
    rot: [-0.88, -0.24, -0.38],
    length: 0.42,
    width: 0.16,
    thickness: 0.10,
    curveY: 0.04,
    curveZ: -0.06,
    baseColor: '#261C3D',
    tipColor: '#5B4982',
  },
  // Extra small pale lavender accent wisps inside the crown crest
  {
    pos: [-0.04, 0.67, 0.06],
    rot: [-0.46, -0.1, -0.14],
    length: 0.38,
    width: 0.10,
    thickness: 0.07,
    curveY: 0.05,
    curveZ: -0.08,
    baseColor: '#7A67A7',
    tipColor: '#EFE8FA',
  },
];

export function ZumiCrownFur({
  visible,
  crownScale,
  furBumpMap,
  furRoughnessMap,
  furRoughness,
  furSheen,
}: ZumiCrownFurProps) {
  const geometries = useMemo(
    () =>
      CROWN_TUFTS.map((t) =>
        createFurTuftGeometry({
          length: t.length,
          width: t.width,
          thickness: t.thickness,
          curveY: t.curveY,
          curveZ: t.curveZ,
          baseColor: t.baseColor,
          tipColor: t.tipColor,
          ridgeSharpness: 0.28,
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

  return (
    <group name="ZumiCrownFur" scale={crownScale}>
      {CROWN_TUFTS.map((spec, idx) => (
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
            sheenRoughness={0.68}
            sheenColor="#D5C8F2"
            bumpMap={furBumpMap}
            bumpScale={0.015}
            roughnessMap={furRoughnessMap}
          />
        </mesh>
      ))}
    </group>
  );
}
