import { Suspense, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../game/world/TerrainHeightfield';
import { GlbProp } from './GlbProps';

interface GlbHeroSpec {
  file: string;
  x: number;
  z: number;
  h: number;
  yaw?: number;
  tint?: string;
}

const HERO_TREES: GlbHeroSpec[] = [
  // Framing Open Meadow & Cozy Home
  { file: 'CommonTree_1.glb', x: 14.5, z: -11.0, h: 6.4, yaw: 0.4 },
  { file: 'BirchTree_1.glb', x: 21.5, z: -8.5, h: 6.2, yaw: 1.8 },
  { file: 'PineTree_1.glb', x: 11.2, z: -16.8, h: 7.4, yaw: 0.2 },
  { file: 'CommonTree_3.glb', x: 22.8, z: -17.0, h: 6.8, yaw: 2.3 },
  { file: 'BirchTree_1.glb', x: 23.2, z: -13.0, h: 5.8, yaw: 0.9 },
  { file: 'PineTree_1.glb', x: 9.4, z: -18.5, h: 6.9, yaw: 1.1 },
  { file: 'CommonTree_1.glb', x: -22.0, z: -16.0, h: 7.0, yaw: 0.6 },
  { file: 'BirchTree_1.glb', x: -25.0, z: -8.0, h: 6.2, yaw: 2.1 },
  { file: 'CommonTree_3.glb', x: -21.5, z: 2.5, h: 6.0, yaw: 1.5, tint: '#FFDFF0' },
  { file: 'BirchTree_1.glb', x: -19.0, z: 16.0, h: 6.4, yaw: 0.3, tint: '#F8D8EC' },
  { file: 'CommonTree_1.glb', x: 24.0, z: 14.0, h: 6.6, yaw: 1.2 },
  { file: 'Willow_1.glb', x: 22.5, z: 2.0, h: 6.8, yaw: 2.6 },
  { file: 'Willow_1.glb', x: 10.6, z: 15.8, h: 6.2, yaw: 0.5 },
  { file: 'PineTree_1.glb', x: -8.5, z: -24.0, h: 7.2, yaw: 0.8 },
  { file: 'PineTree_1.glb', x: 8.5, z: -24.0, h: 7.2, yaw: 2.4 },
  { file: 'CommonTree_3.glb', x: -16.5, z: -5.5, h: 5.6, yaw: 1.1, tint: '#FFE4F0' },
  // Background village grove silhouettes
  { file: 'CommonTree_1.glb', x: -30, z: -22, h: 7.2, yaw: 0.3 },
  { file: 'PineTree_1.glb', x: 32, z: -10, h: 8.2, yaw: 1.4 },
  { file: 'CommonTree_3.glb', x: 36, z: 4, h: 6.8, yaw: 2.0 },
  { file: 'BirchTree_1.glb', x: -32, z: 10, h: 6.6, yaw: 0.7 },
  { file: 'Willow_1.glb', x: 26, z: 24, h: 6.5, yaw: 1.9 },
];

const HERO_BUSHES: GlbHeroSpec[] = [
  { file: 'BushBerries_1.glb', x: -8.6, z: -13.0, h: 1.05, yaw: 0.4 },
  { file: 'Bush_1.glb', x: -18.5, z: -10.0, h: 1.2, yaw: 1.2 },
  { file: 'BushBerries_1.glb', x: -5.4, z: -10.5, h: 0.95, yaw: 2.0 },
  { file: 'Bush_1.glb', x: 6.2, z: -8.0, h: 1.15, yaw: 0.8 },
  { file: 'BushBerries_1.glb', x: 7.8, z: -4.2, h: 1.0, yaw: 1.7 },
  { file: 'Bush_1.glb', x: -7.5, z: 5.2, h: 1.1, yaw: 2.5 },
  { file: 'BushBerries_1.glb', x: -15.2, z: 7.2, h: 1.1, yaw: 0.2 },
  { file: 'Bush_1.glb', x: 5.4, z: 14.5, h: 1.15, yaw: 1.1 },
  { file: 'BushBerries_1.glb', x: -3.2, z: -18.8, h: 1.0, yaw: 2.2 },
  { file: 'Bush_1.glb', x: 4.4, z: -17.6, h: 1.1, yaw: 0.5 },
  { file: 'BushBerries_1.glb', x: 14.0, z: -6.4, h: 1.15, yaw: 1.9 },
  { file: 'Bush_1.glb', x: 19.2, z: -5.2, h: 1.2, yaw: 2.9 },
];

const HERO_ROCKS: GlbHeroSpec[] = [
  { file: 'Rock_Moss_1.glb', x: 12.4, z: -10.4, h: 0.85, yaw: 0.3 },
  { file: 'Rock_Moss_2.glb', x: 18.4, z: -10.6, h: 1.05, yaw: 1.4 },
  { file: 'Rock_Moss_1.glb', x: -18.2, z: 8.4, h: 0.95, yaw: 2.2 },
  { file: 'Rock_Moss_2.glb', x: -5.6, z: 16.8, h: 0.82, yaw: 0.8 },
  { file: 'Rock_Moss_1.glb', x: 3.6, z: 16.2, h: 1.1, yaw: 1.7 },
  { file: 'Rock_Moss_2.glb', x: -8.2, z: -18.5, h: 0.95, yaw: 2.6 },
  { file: 'Rock_Moss_1.glb', x: 8.8, z: -19.2, h: 1.15, yaw: 0.5 },
  { file: 'Rock_Moss_2.glb', x: 6.8, z: 7.6, h: 0.78, yaw: 1.9 },
  { file: 'Rock_Moss_1.glb', x: 18.8, z: 6.8, h: 0.92, yaw: 0.1 },
];

const VILLAGE_PROPS: GlbHeroSpec[] = [
  // Sculpted cozy medieval village landmarks framing the meadow & valley!
  { file: 'House_1.glb', x: -24.5, z: -13.5, h: 6.8, yaw: 0.65 },
  { file: 'House_2.glb', x: 25.0, z: -20.5, h: 6.6, yaw: -0.9 },
  { file: 'MarketStand_1.glb', x: -6.8, z: 1.2, h: 2.75, yaw: 0.45 },
  { file: 'Cart.glb', x: -18.8, z: -6.4, h: 1.65, yaw: 0.9 },
  { file: 'Barrel.glb', x: -18.0, z: -11.4, h: 0.88, yaw: 0.2 },
  { file: 'Barrel.glb', x: -17.3, z: -11.8, h: 0.82, yaw: 1.1 },
  { file: 'WoodLog_Moss.glb', x: 15.2, z: -11.4, h: 0.78, yaw: 0.65 },
  { file: 'TreeStump_Moss.glb', x: -6.2, z: -15.4, h: 0.55, yaw: 0.4 },
  { file: 'TreeStump_Moss.glb', x: -3.1, z: -15.9, h: 0.52, yaw: 1.8 },
  { file: 'Bonfire_Lit.glb', x: -4.6, z: -15.6, h: 0.92, yaw: 0.0 },
  { file: 'Well.glb', x: -6.0, z: 22.0, h: 2.9, yaw: 0.2 },
  { file: 'Bench_1.glb', x: 6.1, z: 10.6, h: 0.92, yaw: 1.1 },
  { file: 'Bench_1.glb', x: -9.0, z: -11.2, h: 0.92, yaw: 1.2 },
  { file: 'Bench_1.glb', x: -2.0, z: -20.8, h: 0.92, yaw: 0.4 },
  { file: 'Mill.glb', x: 60.0, z: 26.0, h: 9.8, yaw: -0.85 },
  { file: 'Gazebo.glb', x: 10.0, z: 62.0, h: 4.8, yaw: 0.0 },
];

function RoamingDeer({ cx, cz, radius, speed, phase }: { cx: number; cz: number; radius: number; speed: number; phase: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime() * speed + phase;
    const x = cx + Math.cos(t) * radius;
    const z = cz + Math.sin(t) * radius;
    ref.current.position.set(x, getTerrainHeight(x, z), z);
    ref.current.rotation.y = -t;
  });
  return (
    <group ref={ref}>
      <GlbProp file="Deer.glb" position={[0, 0, 0]} targetHeight={0.95} />
    </group>
  );
}

/**
 * Option 1: Real authored CC0 stylized 3D `.glb` world layer (Quaternius Nature + Medieval Village + Deer).
 * Replaces raw cylinder/sphere/box primitive scenery while keeping Zumi & Ken 100% locked!
 */
export function GlbWorldLayer() {
  return (
    <Suspense fallback={null}>
      <group name="GlbWorldLayer">
        {HERO_TREES.map((t, i) => (
          <GlbProp
            key={`gt-${i}`}
            file={t.file}
            position={[t.x, getTerrainHeight(t.x, t.z), t.z]}
            rotation={[0, t.yaw ?? 0, 0]}
            targetHeight={t.h}
            tint={t.tint}
          />
        ))}
        {HERO_BUSHES.map((b, i) => (
          <GlbProp
            key={`gb-${i}`}
            file={b.file}
            position={[b.x, getTerrainHeight(b.x, b.z), b.z]}
            rotation={[0, b.yaw ?? 0, 0]}
            targetHeight={b.h}
          />
        ))}
        {HERO_ROCKS.map((r, i) => (
          <GlbProp
            key={`gr-${i}`}
            file={r.file}
            position={[r.x, getTerrainHeight(r.x, r.z), r.z]}
            rotation={[0, r.yaw ?? 0, 0]}
            targetHeight={r.h}
          />
        ))}
        {VILLAGE_PROPS.map((p, i) => (
          <GlbProp
            key={`vp-${i}`}
            file={p.file}
            position={[p.x, getTerrainHeight(p.x, p.z) + (p.x === -2.0 ? 0.36 : 0), p.z]}
            rotation={[0, p.yaw ?? 0, 0]}
            targetHeight={p.h}
          />
        ))}
        {/* Gentle roaming forest deer out in the peaceful outer meadows (never on the picnic mat!) */}
        <RoamingDeer cx={34} cz={-8} radius={7} speed={0.13} phase={0.0} />
        <RoamingDeer cx={-34} cz={-12} radius={8} speed={0.11} phase={2.1} />
        <RoamingDeer cx={8} cz={42} radius={9} speed={0.12} phase={4.0} />
      </group>
    </Suspense>
  );
}
