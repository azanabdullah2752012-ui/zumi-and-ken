import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SimulationEngine } from '../../game/core/SimulationEngine';

export interface SkyRingDef {
  id: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
}

export const SKY_RINGS: readonly SkyRingDef[] = [
  { id: 0, x: 0,     y: 7.5,  z: -6,    yaw: 0.0 },
  { id: 1, x: 8.5,   y: 10.2, z: -10,   yaw: -0.7 },
  { id: 2, x: 11.5,  y: 12.2, z: 2.5,   yaw: 0.3 },
  { id: 3, x: 0,     y: 13.8, z: 9.5,   yaw: 1.5 },
  { id: 4, x: -11.5, y: 11.6, z: 1.5,   yaw: 0.4 },
  { id: 5, x: -8.5,  y: 9.8,  z: -11.5, yaw: -0.8 },
];

interface SkyMagicProps {
  sim: SimulationEngine;
  onRingPass: (count: number) => void;
}

/**
 * Floating Sky Islands, 6 glowing Sky Rings to fly Ken through,
 * and 8 gentle fluttering meadow butterflies.
 */
export function SkyMagic({ sim, onRingPass }: SkyMagicProps) {
  const islandRefs = useRef<(THREE.Group | null)[]>([]);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const passedRef = useRef<Set<number>>(new Set());
  const butterflyRefs = useRef<(THREE.Group | null)[]>([]);

  const islands = useMemo<[number, number, number, number, string][]>(
    () => [
      [0, 11.5, -18, 1.35, '#F2D0E8'],
      [16, 13.2, -3, 1.15, '#D2B8F8'],
      [-15, 12.4, 2, 1.1, '#FFE2B8'],
    ],
    []
  );

  const butterflies = useMemo(
    () => [
      { bx: -2.2, bz: 2.5, phase: 0.2, col: '#FFE27A' },
      { bx: 3.1, bz: 3.8, phase: 1.4, col: '#FFB8E0' },
      { bx: -8.5, bz: 9.5, phase: 2.3, col: '#C8A8FF' },
      { bx: -11.2, bz: 11.5, phase: 3.6, col: '#FFF5B8' },
      { bx: 8.2, bz: 6.5, phase: 4.1, col: '#A8E4FF' },
      { bx: 0.5, bz: -4.2, phase: 5.0, col: '#FFD0E8' },
      { bx: -5.4, bz: -4.8, phase: 0.9, col: '#FFE27A' },
      { bx: 12.2, bz: -6.5, phase: 2.9, col: '#D4B8FF' },
    ],
    []
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // Gentle floating island bobbing
    islands.forEach((isl, i) => {
      const g = islandRefs.current[i];
      if (g) g.position.y = isl[1] + Math.sin(t * 0.48 + i * 1.9) * 0.45;
    });

    // Check flying Ken passing through glowing Sky Rings
    const px = sim.player.x;
    const py = sim.player.y;
    const pz = sim.player.z;
    SKY_RINGS.forEach((ring, i) => {
      const m = ringRefs.current[i];
      if (!m) return;
      const done = passedRef.current.has(ring.id);
      if (!done && sim.player.ridingKen && Math.hypot(px - ring.x, py - ring.y, pz - ring.z) < 2.9) {
        passedRef.current.add(ring.id);
        onRingPass(passedRef.current.size);
      }
      const mat = m.material as THREE.MeshStandardMaterial;
      m.rotation.z = t * (done ? 0.35 : 0.9) + i;
      mat.emissiveIntensity = done ? 0.35 : 1.15 + Math.sin(t * 3 + i) * 0.35;
      mat.color.set(done ? '#A8F0C8' : '#FFE89E');
      mat.emissive.set(done ? '#5CE09C' : '#C88EFF');
    });

    // Fluttering meadow butterflies
    butterflies.forEach((b, i) => {
      const g = butterflyRefs.current[i];
      if (!g) return;
      const ang = t * 0.6 + b.phase;
      g.position.set(
        b.bx + Math.cos(ang) * 1.9,
        1.15 + Math.sin(t * 2.4 + b.phase) * 0.42,
        b.bz + Math.sin(ang * 1.3) * 1.5
      );
      g.rotation.y = -ang;
      const flap = Math.sin(t * 16 + b.phase) * 0.72;
      if (g.children[0]) g.children[0].rotation.z = flap;
      if (g.children[1]) g.children[1].rotation.z = -flap;
    });
  });

  return (
    <group name="SkyMagic">
      {/* 3 Floating Story Islands high above the valley */}
      {islands.map(([x, y, z, s, treeCol], i) => (
        <group
          key={i}
          ref={(el) => { islandRefs.current[i] = el; }}
          position={[x, y, z]}
          scale={s}
        >
          {/* Floating rock underside cone */}
          <mesh position={[0, -1.6, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[3.4, 3.2, 7]} />
            <meshStandardMaterial color="#8E8696" roughness={0.95} />
          </mesh>
          {/* Lush mossy top */}
          <mesh position={[0, 0.1, 0]} receiveShadow>
            <cylinderGeometry args={[3.6, 3.3, 0.45, 7]} />
            <meshStandardMaterial color="#7BC46E" roughness={0.9} />
          </mesh>
          {/* Mini blossom tree on island */}
          <mesh position={[-0.9, 1.15, -0.5]}>
            <cylinderGeometry args={[0.16, 0.24, 1.7, 6]} />
            <meshStandardMaterial color="#7A5238" roughness={0.92} />
          </mesh>
          <mesh position={[-0.9, 2.25, -0.5]}>
            <dodecahedronGeometry args={[1.15, 1]} />
            <meshStandardMaterial color={treeCol} roughness={0.85} />
          </mesh>
          {/* Glowing sky crystal landmark */}
          <mesh position={[1.1, 1.05, 0.6]}>
            <octahedronGeometry args={[0.48, 0]} />
            <meshStandardMaterial color="#FFF6D6" emissive="#C89EFF" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}

      {/* 6 Glowing Sky Rings to fly Ken through */}
      {SKY_RINGS.map((r, i) => (
        <mesh
          key={r.id}
          ref={(el) => { ringRefs.current[i] = el; }}
          position={[r.x, r.y, r.z]}
          rotation={[0, r.yaw, 0]}
        >
          <torusGeometry args={[2.1, 0.12, 10, 32]} />
          <meshStandardMaterial color="#FFE89E" emissive="#C88EFF" emissiveIntensity={1.2} roughness={0.3} />
        </mesh>
      ))}

      {/* 8 Fluttering Meadow Butterflies */}
      {butterflies.map((b, i) => (
        <group key={i} ref={(el) => { butterflyRefs.current[i] = el; }}>
          <mesh position={[-0.08, 0, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
            <circleGeometry args={[0.11, 5]} />
            <meshBasicMaterial color={b.col} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.08, 0, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
            <circleGeometry args={[0.11, 5]} />
            <meshBasicMaterial color={b.col} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
