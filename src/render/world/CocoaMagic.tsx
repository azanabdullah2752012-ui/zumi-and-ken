import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SimulationEngine } from '../../game/core/SimulationEngine';
import { getTerrainHeight } from '../../game/world/TerrainHeightfield';
import { CHOCOLATES, type ChocolateDef } from '../../game/world/InteractablesRegistry';

interface CocoaMagicProps {
  sim: SimulationEngine;
  onChocolateCollect: (choco: ChocolateDef, count: number) => void;
}

/**
 * Cocoa Meadow & 16 Collectible Artisanal Chocolates:
 * - Animated tiered Chocolate Fountain (-34, 24) with warm pouring cocoa
 * - Chocolate Tasting Table (-31.2, 21.8)
 * - 6 whimsical Candy-Blossom / Cocoa-Swirl trees
 * - 16 gently bobbing chocolates scattered across all 9 zones
 */
export function CocoaMagic({ sim, onChocolateCollect }: CocoaMagicProps) {
  const chocoRefs = useRef<(THREE.Group | null)[]>([]);
  const cascadeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const steamRef = useRef<THREE.Group>(null);

  const candyTrees: [number, number, number, string][] = [
    [-39.5, 21.5, 1.25, '#F5B8CE'],
    [-37.8, 29.2, 1.32, '#E8C2E8'],
    [-29.2, 28.8, 1.18, '#FFD0C0'],
    [-28.0, 19.2, 1.12, '#F5B8CE'],
    [-35.0, 17.5, 1.22, '#E2B8D8'],
    [-41.5, 27.0, 1.35, '#F8C6DA'],
  ];

  const fy = getTerrainHeight(-34, 24);
  const ty = getTerrainHeight(-31.2, 21.8);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const px = sim.player.x;
    const pz = sim.player.z;

    // 1. Animate & auto-collect nearby Chocolates
    for (let i = 0; i < CHOCOLATES.length; i++) {
      const c = CHOCOLATES[i];
      const g = chocoRefs.current[i];
      const found = sim.collectedChocolates.has(c.id);
      if (!found && Math.hypot(px - c.x, pz - c.z) < 1.45) {
        sim.collectedChocolates.add(c.id);
        onChocolateCollect(c, sim.collectedChocolates.size);
      }
      if (!g) continue;
      g.visible = !sim.collectedChocolates.has(c.id);
      if (g.visible) {
        g.position.y = getTerrainHeight(c.x, c.z) + 0.68 + Math.sin(t * 2.5 + i * 0.9) * 0.14;
        g.rotation.y = t * 1.4 + i * 0.6;
      }
    }

    // 2. Subtle glossy pulse on pouring cocoa cascades
    cascadeRefs.current.forEach((m, i) => {
      if (!m) return;
      m.scale.set(1 + Math.sin(t * 4 + i) * 0.03, 1, 1 + Math.cos(t * 4 + i) * 0.03);
    });

    // 3. Rising warm hot-cocoa steam when sipped
    if (steamRef.current) {
      const active = sim.chocoSteamTimer > 0;
      steamRef.current.visible = active;
      if (active) {
        steamRef.current.children.forEach((child, idx) => {
          const cyc = (t * 0.85 + idx * 0.33) % 1;
          child.position.y = 2.6 + cyc * 1.45;
          child.scale.setScalar(0.6 + cyc * 1.1);
        });
      }
    }
  });

  return (
    <group name="CocoaMagic">
      {/* Warm Pastel Ground Plaza under Cocoa Meadow */}
      <mesh position={[-34, fy + 0.03, 24]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
        <circleGeometry args={[6.4, 32]} />
        <meshStandardMaterial color="#EBD6C8" roughness={0.94} />
      </mesh>

      {/* Tiered Chocolate Fountain (-34, 24) */}
      <group position={[-34, fy, 24]}>
        {/* Gold-trimmed stone basin */}
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.1, 2.35, 0.7, 20]} />
          <meshStandardMaterial color="#F8EFE4" roughness={0.78} />
        </mesh>
        {/* Warm melted chocolate pool */}
        <mesh position={[0, 0.66, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
          <circleGeometry args={[1.86, 20]} />
          <meshStandardMaterial color="#5A301F" roughness={0.18} metalness={0.12} />
        </mesh>
        {/* Tier 1 */}
        <mesh
          ref={(el) => { cascadeRefs.current[0] = el; }}
          position={[0, 1.15, 0]}
          castShadow
        >
          <cylinderGeometry args={[1.15, 1.32, 0.78, 18]} />
          <meshStandardMaterial color="#6B3A24" roughness={0.16} metalness={0.15} />
        </mesh>
        {/* Tier 2 */}
        <mesh
          ref={(el) => { cascadeRefs.current[1] = el; }}
          position={[0, 1.78, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.72, 0.88, 0.62, 16]} />
          <meshStandardMaterial color="#7C442A" roughness={0.15} metalness={0.15} />
        </mesh>
        {/* Top Cocoa Crown */}
        <mesh position={[0, 2.32, 0]}>
          <sphereGeometry args={[0.42, 14, 12]} />
          <meshStandardMaterial color="#8E5032" roughness={0.14} metalness={0.18} />
        </mesh>
        <mesh position={[0, 2.66, 0]}>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color="#FFE296" emissive="#FFBA55" emissiveIntensity={0.9} />
        </mesh>
        {/* Steam puffs when sipped */}
        <group ref={steamRef} visible={false}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[i * 0.14 - 0.14, 2.8, 0]}>
              <sphereGeometry args={[0.18, 8, 8]} />
              <meshBasicMaterial color="#FFF6EC" transparent opacity={0.5} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Chocolate Tasting Table (-31.2, 21.8) */}
      <group position={[-31.2, ty, 21.8]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.92, 0.92, 0.1, 16]} />
          <meshStandardMaterial color="#FFF5EC" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.26, 0.44, 10]} />
          <meshStandardMaterial color="#9C6B4C" roughness={0.9} />
        </mesh>
        {/* Plate of mini chocolates */}
        <mesh position={[0, 0.53, 0]}>
          <cylinderGeometry args={[0.48, 0.42, 0.05, 14]} />
          <meshStandardMaterial color="#F2C86E" metalness={0.4} roughness={0.4} />
        </mesh>
        {[[-0.16, -0.08, '#4E2A1E'], [0.16, -0.06, '#E88AA8'], [0, 0.15, '#D89A4E']].map(([ox, oz, col], i) => (
          <mesh key={i} position={[ox as number, 0.61, oz as number]}>
            <boxGeometry args={[0.16, 0.12, 0.16]} />
            <meshStandardMaterial color={col as string} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* 6 Whimsical Candy-Blossom / Cocoa-Swirl Trees */}
      {candyTrees.map(([x, z, s, col], i) => (
        <group key={i} position={[x, getTerrainHeight(x, z), z]} scale={s}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.34, 2.3, 8]} />
            <meshStandardMaterial color="#6D4332" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.9, 0]} castShadow>
            <dodecahedronGeometry args={[1.65, 1]} />
            <meshStandardMaterial color={col} roughness={0.82} />
          </mesh>
          <mesh position={[0.85, 2.45, 0.4]} castShadow>
            <dodecahedronGeometry args={[1.05, 1]} />
            <meshStandardMaterial color="#FFF0F5" roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* 16 Collectible Artisanal Chocolates */}
      {CHOCOLATES.map((c, i) => (
        <group
          key={c.id}
          ref={(el) => { chocoRefs.current[i] = el; }}
          position={[c.x, getTerrainHeight(c.x, c.z) + 0.68, c.z]}
        >
          {c.flavor === 'dark' || c.flavor === 'hazelnut' ? (
            <mesh castShadow>
              <sphereGeometry args={[0.24, 12, 10]} />
              <meshStandardMaterial color={c.color} roughness={0.28} metalness={0.12} />
            </mesh>
          ) : (
            <mesh castShadow>
              <boxGeometry args={[0.38, 0.2, 0.28]} />
              <meshStandardMaterial color={c.color} roughness={0.32} />
            </mesh>
          )}
          {/* Golden wrapper sparkle ring */}
          <mesh rotation={[Math.PI * 0.35, 0, i]}>
            <torusGeometry args={[0.36, 0.022, 6, 18]} />
            <meshBasicMaterial color={c.accent} transparent opacity={0.82} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
