import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SimulationEngine } from '../../game/core/SimulationEngine';
import { getTerrainHeight } from '../../game/world/TerrainHeightfield';
import { STAR_SHARDS } from '../../game/world/InteractablesRegistry';

interface WorldInteractablesFXProps {
  sim: SimulationEngine;
  onShardCollect: (count: number) => void;
}

/**
 * Phase R5 live 3D interactive visuals:
 * - 12 bobbing, twinkling Star Shards (collect smoothly on approach!)
 * - Interactive bouncing Lavender Fetch Ball
 * - Rising warm lavender tea steam puffs over Cozy Home's tea table when brewed
 */
export function WorldInteractablesFX({ sim, onShardCollect }: WorldInteractablesFXProps) {
  const shardRefs = useRef<(THREE.Group | null)[]>([]);
  const ballRef = useRef<THREE.Mesh>(null);
  const steamRef = useRef<THREE.Group>(null);
  const motesRef = useRef<THREE.Group>(null);
  const prevShardCount = useRef(sim.collectedShards.size);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const px = sim.player.x;
    const pz = sim.player.z;

    // 1. Animate & auto-collect nearby Star Shards
    for (let i = 0; i < STAR_SHARDS.length; i++) {
      const sh = STAR_SHARDS[i];
      const g = shardRefs.current[i];
      const collected = sim.collectedShards.has(sh.id);
      if (!collected && Math.hypot(px - sh.x, pz - sh.z) < 1.35) {
        sim.collectedShards.add(sh.id);
        onShardCollect(sim.collectedShards.size);
        prevShardCount.current = sim.collectedShards.size;
      }
      if (!g) continue;
      g.visible = !sim.collectedShards.has(sh.id);
      if (g.visible) {
        g.position.y = getTerrainHeight(sh.x, sh.z) + sh.yOffset + Math.sin(t * 2.8 + i) * 0.16;
        g.rotation.y = t * 1.6 + i * 0.7;
      }
    }

    // 2. Sync glowing Lavender Fetch Ball
    if (ballRef.current) {
      ballRef.current.visible = sim.ball.active;
      if (sim.ball.active) {
        ballRef.current.position.set(sim.ball.x, sim.ball.y, sim.ball.z);
        ballRef.current.rotation.x += 0.12;
        ballRef.current.rotation.z += 0.08;
      }
    }

    // 3. Tea steam puffs rising over Cozy Home tea table (-15.4, -11.6)
    if (steamRef.current) {
      const active = sim.teaSteamTimer > 0;
      steamRef.current.visible = active;
      if (active) {
        steamRef.current.children.forEach((child, idx) => {
          const cyc = (t * 0.9 + idx * 0.33) % 1;
          child.position.y = 0.75 + cyc * 1.15;
          child.scale.setScalar(0.55 + cyc * 0.95);
        });
      }
    }

    // 4. Special floating golden/lavender motes + warm local glow when sitting on a bench OR riding Ken!
    if (motesRef.current) {
      const active = Boolean(sim.player.sittingBenchId || sim.player.ridingKen);
      motesRef.current.visible = active;
      if (active) {
        motesRef.current.position.set(sim.player.x, sim.player.y + 0.55, sim.player.z);
        const radius = sim.player.ridingKen ? 1.45 : 2.15;
        const count = motesRef.current.children.length;
        motesRef.current.children.forEach((child, idx) => {
          if (child instanceof THREE.PointLight) return;
          const ang = t * (sim.player.ridingKen ? 3.2 : 0.72) + idx * ((Math.PI * 2) / Math.max(1, count - 1));
          const cyc = (t * (sim.player.ridingKen ? 0.65 : 0.34) + idx * 0.13) % 1;
          child.position.set(Math.cos(ang) * radius, cyc * 2.1, Math.sin(ang) * radius);
          child.scale.setScalar(Math.sin(cyc * Math.PI) * (sim.player.ridingKen ? 1.2 : 1.05));
        });
      }
    }
  });

  const teaY = getTerrainHeight(-15.4, -11.6);

  return (
    <group name="WorldInteractablesFX">
      {/* 12 Collectible Star Shards */}
      {STAR_SHARDS.map((sh, i) => (
        <group
          key={sh.id}
          ref={(el) => { shardRefs.current[i] = el; }}
          position={[sh.x, getTerrainHeight(sh.x, sh.z) + sh.yOffset, sh.z]}
        >
          <mesh>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color="#FFF7C8" emissive="#FFD55C" emissiveIntensity={1.6} roughness={0.2} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI * 0.25]}>
            <torusGeometry args={[0.36, 0.02, 6, 20]} />
            <meshBasicMaterial color="#E6D2FF" transparent opacity={0.75} />
          </mesh>
        </group>
      ))}

      {/* Interactive Bright Coral-Gold Fetch Ball (pops clearly over grass & flowers) */}
      <mesh ref={ballRef} visible={false} castShadow>
        <sphereGeometry args={[0.25, 14, 12]} />
        <meshStandardMaterial color="#FF9666" emissive="#FF7A38" emissiveIntensity={0.45} roughness={0.35} />
      </mesh>

      {/* Rising Tea Steam Puffs above Cozy Home Tea Table */}
      <group ref={steamRef} position={[-15.28, teaY, -11.56]} visible={false}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[i * 0.05 - 0.05, 0.8 + i * 0.3, 0]}>
            <sphereGeometry args={[0.11, 8, 8]} />
            <meshBasicMaterial color="#FFF9F0" transparent opacity={0.5} />
          </mesh>
        ))}
      </group>

      {/* Special Cozy Trio Motes (bench sitting) & Violet Starlight Trail (riding Ken!) */}
      <group ref={motesRef} visible={false}>
        <pointLight color="#FFE09E" distance={10} decay={2} intensity={0.75} position={[0, 1.5, 0]} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <mesh key={i}>
            <octahedronGeometry args={[0.055, 0]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#FFE694' : '#D9B8FF'} transparent opacity={0.9} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
