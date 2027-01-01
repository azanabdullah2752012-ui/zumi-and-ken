import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SkyLanternReleaseProps {
  /** Monotonically incremented trigger timestamp (`Date.now()`) to release a fresh wave. */
  releaseId: number;
  originX: number;
  originZ: number;
}

const LANTERN_COUNT = 28;

/**
 * Releases 28 warm glowing floating paper wish lanterns rising gently into the valley sky.
 * Zero per-frame allocations — pure GPU-friendly transform updates.
 */
export function SkyLanternRelease({ releaseId, originX, originZ }: SkyLanternReleaseProps) {
  const grpRef = useRef<THREE.Group>(null);
  const startRef = useRef<number | null>(null);
  const lastIdRef = useRef(0);

  const specs = useMemo(() => {
    let s = 5511;
    const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    return Array.from({ length: LANTERN_COUNT }, (_, i) => ({
      ox: (rand() - 0.5) * 18,
      oz: (rand() - 0.5) * 18,
      speed: 1.4 + rand() * 1.15,
      delay: (i / LANTERN_COUNT) * 3.8 + rand() * 0.6,
      phase: rand() * Math.PI * 2,
      scale: 0.72 + rand() * 0.45,
      col: i % 3 === 0 ? '#FFE29C' : i % 3 === 1 ? '#FFC28C' : '#FFD4C0',
    }));
  }, []);

  useFrame((state) => {
    if (releaseId !== lastIdRef.current) {
      lastIdRef.current = releaseId;
      startRef.current = state.clock.getElapsedTime();
    }
    const g = grpRef.current;
    if (!g || startRef.current === null) return;
    const elapsed = state.clock.getElapsedTime() - startRef.current;
    if (elapsed > 26) {
      g.visible = false;
      return;
    }
    g.visible = true;
    g.children.forEach((child, i) => {
      const sp = specs[i];
      const age = elapsed - sp.delay;
      if (age < 0) {
        child.visible = false;
        return;
      }
      child.visible = true;
      const y = 1.2 + age * sp.speed;
      const x = originX + sp.ox + Math.sin(age * 0.65 + sp.phase) * 2.1;
      const z = originZ + sp.oz + Math.cos(age * 0.5 + sp.phase) * 1.8;
      child.position.set(x, y, z);
      child.scale.setScalar(sp.scale);
      child.rotation.y = age * 0.35 + sp.phase;
    });
  });

  if (releaseId === 0) return null;

  return (
    <group ref={grpRef} name="SkyLanternRelease">
      {specs.map((sp, i) => (
        <mesh key={i} visible={false}>
          <cylinderGeometry args={[0.24, 0.19, 0.52, 8]} />
          <meshStandardMaterial
            color={sp.col}
            emissive="#FFAD52"
            emissiveIntensity={1.45}
            transparent
            opacity={0.94}
            roughness={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}
