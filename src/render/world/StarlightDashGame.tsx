import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../game/world/TerrainHeightfield';
import type { SimulationEngine } from '../../game/core/SimulationEngine';

export interface StarlightDashGameProps {
  sim: SimulationEngine;
  active: boolean;
  currentIndex: number;
  onPassGate: (nextIndex: number, finished: boolean) => void;
}

/** 12 glowing golden sky-race hoops sweeping through the valley landmarks! */
export const DASH_GATES: readonly [number, number, number][] = [
  [0, 1.4, -7],      // 1. Meadow North
  [8, 1.8, -12],     // 2. Trail to Woodland
  [18, 2.2, -16],    // 3. Woodland Bend
  [28, 2.6, -21],    // 4. Approach Crystal Arch
  [35, 3.0, -26],    // 5. Through Crystal Arch!
  [30, 3.2, -6],     // 6. East Valley Run
  [22, 2.4, 8],      // 7. Skim Crystal Lake East
  [16, 2.0, 22],     // 8. South Lake Meadow
  [4, 2.0, 28],      // 9. Toward Wishing Well
  [-12, 2.0, 22],    // 10. West Garden Sweep
  [-24, 2.4, 10],    // 11. Cocoa Trail Return
  [-10, 1.8, -2],    // 12. Home Stretch!
];

export function StarlightDashGame({ sim, active, currentIndex, onPassGate }: StarlightDashGameProps) {
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lastPassAt = useRef(0);

  const gatePos = useMemo(
    () =>
      DASH_GATES.map(([x, h, z]) => {
        const y = getTerrainHeight(x, z) + h;
        return new THREE.Vector3(x, y, z);
      }),
    []
  );

  useFrame((state) => {
    if (!active || currentIndex >= gatePos.length) return;
    const t = state.clock.getElapsedTime();

    // Animate current & next gate pulse
    ringRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const isCur = i === currentIndex;
      const isNext = i === currentIndex + 1;
      mesh.visible = i >= currentIndex && i <= currentIndex + 2;
      if (!mesh.visible) return;
      const s = isCur ? 1 + Math.sin(t * 6.0) * 0.08 : isNext ? 0.85 : 0.7;
      mesh.scale.setScalar(s);
      mesh.rotation.y += isCur ? 0.028 : 0.008;
    });

    // Check player pass-through radius (works on foot OR flying on Ken!)
    const target = gatePos[currentIndex];
    const px = sim.player.x;
    const pz = sim.player.z;
    const py = sim.player.y + sim.player.hopY + 1.0;
    const dXZ = Math.hypot(px - target.x, pz - target.z);
    const dY = Math.abs(py - target.y);

    if (dXZ < 3.6 && dY < 4.5 && t - lastPassAt.current > 0.35) {
      lastPassAt.current = t;
      const next = currentIndex + 1;
      onPassGate(next, next >= gatePos.length);
    }
  });

  if (!active) return null;

  return (
    <group name="StarlightDashGame">
      {gatePos.map((pos, i) => {
        const isCur = i === currentIndex;
        return (
          <mesh
            key={i}
            ref={(el) => { ringRefs.current[i] = el; }}
            position={[pos.x, pos.y, pos.z]}
            visible={i >= currentIndex && i <= currentIndex + 2}
          >
            <torusGeometry args={[2.15, isCur ? 0.16 : 0.1, 10, 32]} />
            <meshStandardMaterial
              color={isCur ? '#FFE478' : '#C8A8FF'}
              emissive={isCur ? '#FFAE2B' : '#9670F5'}
              emissiveIntensity={isCur ? 1.55 : 0.65}
              transparent
              opacity={isCur ? 0.96 : 0.55}
              roughness={0.2}
            />
          </mesh>
        );
      })}
    </group>
  );
}
