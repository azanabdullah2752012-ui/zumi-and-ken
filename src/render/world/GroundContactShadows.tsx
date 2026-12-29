import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getTerrainHeight } from '../../game/world/TerrainHeightfield';

function makeRadialShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, 'rgba(18, 28, 22, 0.52)');
  grad.addColorStop(0.52, 'rgba(18, 28, 22, 0.24)');
  grad.addColorStop(1.0, 'rgba(18, 28, 22, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const SHADOW_SPOTS: [number, number, number, number][] = [
  // Structures
  [-14, -11.5, 9.6, 8.2],   // Cozy Home
  [16.5, -14.5, 7.6, 6.8],  // Woodland Cottage
  [-11.2, 14.0, 6.8, 5.6],  // Garden Shelter
  [0, -22.5, 9.2, 8.6],     // Scenic Lookout
  // Key landmarks
  [-34.0, 24.0, 6.8, 6.8],  // Chocolate Fountain
  [-31.2, 21.8, 3.2, 3.2],  // Tasting Table
  [-6.0, 22.0, 3.8, 3.8],   // Wishing Well
  [31.6, -26.0, 3.4, 3.4],  // Crystal Arch L
  [38.4, -26.0, 3.4, 3.4],  // Crystal Arch R
  [60.0, 26.0, 8.4, 8.4],   // Cloudberry Windmill
  [0.0, -68.0, 17.6, 17.6], // Starlight Ridge Terrace
  // Benches & Campfire
  [6.1, 10.6, 2.8, 1.8],
  [-2.0, -20.8, 2.8, 1.8],
  [-9.0, -11.2, 2.8, 1.8],
  [-4.6, -15.6, 3.4, 3.4],
  // Core storytelling trees
  [14.5, -11.0, 4.6, 4.6],
  [21.5, -8.5, 4.4, 4.4],
  [-22.0, -16.0, 4.8, 4.8],
  [-21.5, 2.5, 4.2, 4.2],
  [24.0, 14.0, 4.6, 4.6],
];

/**
 * Lightweight radial ambient-occlusion contact shadow decals under buildings,
 * landmarks, benches, and key trees so nothing looks pasted or floating.
 */
export function GroundContactShadows() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const shadowTex = useMemo(() => makeRadialShadowTexture(), []);

  useEffect(() => {
    if (!meshRef.current) return;
    SHADOW_SPOTS.forEach(([x, z, sx, sz], i) => {
      const y = getTerrainHeight(x, z) + 0.035;
      dummy.position.set(x, y, z);
      dummy.rotation.set(-Math.PI * 0.5, 0, 0);
      dummy.scale.set(sx, sz, 1);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  useEffect(() => () => shadowTex.dispose(), [shadowTex]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, SHADOW_SPOTS.length]}
      name="GroundContactShadows"
      renderOrder={1}
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={shadowTex}
        transparent
        opacity={0.78}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-1}
      />
    </instancedMesh>
  );
}
