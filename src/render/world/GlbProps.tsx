import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const MODEL_BASE = `${((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL) ?? '/'}models/`;

export interface GlbPropProps {
  file: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  /** Desired world-space height in meters — auto-scales & grounds bottom (`min.y`) cleanly to `position[1]`! */
  targetHeight?: number;
  scale?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  tint?: string;
}

/**
 * Reusable cached CC0 GLB model loader using `@react-three/drei` `useGLTF`.
 * Automatically:
 *  1. Resolves `import.meta.env.BASE_URL` for both localhost & GitHub Pages.
 *  2. Computes `Box3` once to normalize scale to `targetHeight` AND ground `min.y` flush at `y = 0`!
 *  3. Applies shadow flags & optional soft tint without mutating cached scene geometry.
 */
export function GlbProp({
  file,
  position,
  rotation = [0, 0, 0],
  targetHeight,
  scale = 1,
  castShadow = true,
  receiveShadow = true,
  tint,
}: GlbPropProps) {
  const { scene } = useGLTF(`${MODEL_BASE}${file}`);

  const { clone, normScale, yOffset } = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;
        if (tint) {
          const tintMat = (m: THREE.Material) => {
            const next = m.clone();
            if ('color' in next && (next as THREE.MeshStandardMaterial).color) {
              (next as THREE.MeshStandardMaterial).color.multiply(new THREE.Color(tint));
            }
            return next;
          };
          mesh.material = Array.isArray(mesh.material)
            ? mesh.material.map(tintMat)
            : tintMat(mesh.material);
        }
      }
    });
    const box = new THREE.Box3().setFromObject(c);
    const size = new THREE.Vector3();
    box.getSize(size);
    const rawH = Math.max(0.01, size.y);
    const s = targetHeight ? (targetHeight / rawH) * scale : scale;
    const offset = -box.min.y * s;
    return { clone: c, normScale: s, yOffset: offset };
  }, [scene, castShadow, receiveShadow, tint, targetHeight, scale]);

  return (
    <group position={[position[0], position[1] + yOffset, position[2]]} rotation={rotation} scale={normScale}>
      <primitive object={clone} />
    </group>
  );
}

/** Preload the curated CC0 village & nature GLB pack for zero pop-in. */
export function preloadWorldModels() {
  [
    'CommonTree_1.glb',
    'CommonTree_3.glb',
    'BirchTree_1.glb',
    'PineTree_1.glb',
    'Willow_1.glb',
    'Bush_1.glb',
    'BushBerries_1.glb',
    'Rock_Moss_1.glb',
    'Rock_Moss_2.glb',
    'TreeStump_Moss.glb',
    'WoodLog_Moss.glb',
    'House_1.glb',
    'House_2.glb',
    'Gazebo.glb',
    'Well.glb',
    'Mill.glb',
    'Bench_1.glb',
    'Bonfire_Lit.glb',
    'MarketStand_1.glb',
    'Barrel.glb',
    'Cart.glb',
    'Deer.glb',
  ].forEach((f) => useGLTF.preload(`${MODEL_BASE}${f}`));
}
