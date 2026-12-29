import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SimulationEngine } from '../../game/core/SimulationEngine';

interface PetBondFXProps {
  sim: SimulationEngine;
}

/**
 * Floating 3D sparkle & heart bursts rising gently above Zumi and Ken
 * whenever you pet, cuddle, treat, play tag, or share chocolates with them.
 */
export function PetBondFX({ sim }: PetBondFXProps) {
  const zumiRef = useRef<THREE.Group>(null);
  const kenRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const updateBurst = (group: THREE.Group | null, id: 'zumi' | 'ken') => {
      if (!group) return;
      const left = sim.heartBurst[id];
      group.visible = left > 0;
      if (left <= 0) return;
      const a = sim.agents[id];
      group.position.set(a.x, a.y + (id === 'ken' && sim.player.ridingKen ? 2.4 : 1.5), a.z);
      group.children.forEach((child, i) => {
        const cyc = (t * 1.15 + i * 0.18) % 1;
        const ang = i * ((Math.PI * 2) / 5) + t * 1.4;
        const r = 0.42 + cyc * 0.48;
        child.position.set(Math.cos(ang) * r, cyc * 1.55, Math.sin(ang) * r);
        child.rotation.y = t * 2.5 + i;
        child.scale.setScalar(Math.sin(cyc * Math.PI) * 1.15 * Math.min(1, left));
      });
    };
    updateBurst(zumiRef.current, 'zumi');
    updateBurst(kenRef.current, 'ken');
  });

  const colors = ['#FF7CA8', '#FFE488', '#C6A2FF', '#FF9EC2', '#FFF2B8'];

  return (
    <group name="PetBondFX">
      <group ref={zumiRef} visible={false}>
        {colors.map((col, i) => (
          <mesh key={i}>
            <octahedronGeometry args={[0.13, 0]} />
            <meshBasicMaterial color={col} transparent opacity={0.92} />
          </mesh>
        ))}
      </group>
      <group ref={kenRef} visible={false}>
        {colors.map((col, i) => (
          <mesh key={i}>
            <octahedronGeometry args={[0.13, 0]} />
            <meshBasicMaterial color={col} transparent opacity={0.92} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
