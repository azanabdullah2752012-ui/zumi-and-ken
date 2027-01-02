import { Suspense } from 'react';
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
  { file: 'PineTree_1.glb', x: 14.5, z: -15.5, h: 7.4, yaw: 0.2 },
  { file: 'CommonTree_1.glb', x: 22.0, z: -9.5, h: 6.6, yaw: 0.8 },
  { file: 'BirchTree_1.glb', x: -22.5, z: -14.0, h: 6.4, yaw: 2.1 },
  { file: 'CommonTree_3.glb', x: -20.5, z: 6.0, h: 6.0, yaw: 1.5, tint: '#FFE2F0' },
  { file: 'Willow_1.glb', x: 23.0, z: 6.5, h: 6.8, yaw: 2.6 },
  { file: 'PineTree_1.glb', x: -10.5, z: -24.5, h: 7.6, yaw: 0.8 },
  { file: 'PineTree_1.glb', x: 9.5, z: -24.5, h: 7.4, yaw: 2.4 },
  { file: 'CommonTree_1.glb', x: -26.0, z: 20.0, h: 6.6, yaw: 0.3 },
  { file: 'BirchTree_1.glb', x: 26.0, z: 20.5, h: 6.4, yaw: 1.2 },
];

const HERO_BUSHES: GlbHeroSpec[] = [];
const HERO_ROCKS: GlbHeroSpec[] = [];

const VILLAGE_PROPS: GlbHeroSpec[] = [
  { file: 'Bench_1.glb', x: 6.1, z: 10.6, h: 0.92, yaw: 1.1 },
];

/**
 * Option 1: Real authored CC0 stylized 3D `.glb` world layer (Quaternius Nature + Medieval Village).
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
      </group>
    </Suspense>
  );
}
