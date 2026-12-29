import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SimulationEngine } from '../../game/core/SimulationEngine';
import { getTerrainHeight, LAKE_CENTER_X, LAKE_CENTER_Z } from '../../game/world/TerrainHeightfield';

interface EnchantedLandmarksProps {
  sim: SimulationEngine;
}

/**
 * Enchanted Magical World Landmarks:
 * - Crystal Arch & glowing rune circle (35, -26)
 * - 7 Giant glowing pastel toadstools in Starlight Orchard (-28, -32)
 * - Stone Wishing Well (-6, 22) with glowing water & sparkle burst
 * - Pastel Rainbow Mist arching over CrystalLake (morning/day/rain)
 * - 12 gentle rising floating paper wish lanterns at dusk/night
 * - 2 graceful shooting star streaks crossing the night sky dome
 */
export function EnchantedLandmarks({ sim }: EnchantedLandmarksProps) {
  const runeRef = useRef<THREE.Mesh>(null);
  const rainbowRef = useRef<THREE.Group>(null);
  const lanternsRef = useRef<THREE.Group>(null);
  const star1Ref = useRef<THREE.Mesh>(null);
  const star2Ref = useRef<THREE.Mesh>(null);
  const wishBurstRef = useRef<THREE.Group>(null);
  const gillMatsRef = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  const giantMushrooms: [number, number, number, string][] = [
    [-28.0, -32.0, 1.85, '#C8A0F5'],
    [-24.2, -34.2, 1.45, '#F5A8CA'],
    [-31.8, -29.8, 1.55, '#9EC8F8'],
    [-32.5, -35.2, 1.32, '#E2B4F8'],
    [-25.2, -28.0, 1.15, '#F8C4D8'],
    [-29.5, -37.2, 1.5,  '#B4A8F8'],
    [-21.8, -31.8, 1.25, '#A8E2E0'],
  ];

  const wishLanterns = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        bx: i < 6 ? -28 + Math.cos(i * 1.1) * 8 : LAKE_CENTER_X + Math.cos(i * 1.2) * 9,
        bz: i < 6 ? -32 + Math.sin(i * 1.1) * 8 : LAKE_CENTER_Z + Math.sin(i * 1.2) * 9,
        phase: i * 0.85,
      })),
    []
  );

  const archY = getTerrainHeight(35, -26);
  const wellY = getTerrainHeight(-6, 22);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const isNight = sim.clock.phaseId === 'night' || sim.clock.phaseId === 'twilight';
    const isDusk = isNight || sim.clock.phaseId === 'sunset' || sim.clock.phaseId === 'golden';
    const showRainbow = !isNight && (sim.weather.state.rainIntensity > 0.08 || sim.clock.phaseId === 'morning' || sim.clock.phaseId === 'day');

    if (runeRef.current) {
      runeRef.current.rotation.z = t * 0.25;
      (runeRef.current.material as THREE.MeshBasicMaterial).opacity = 0.35 + Math.sin(t * 2.1) * 0.16;
    }

    gillMatsRef.current.forEach((m, i) => {
      if (m) m.emissiveIntensity = (isDusk ? 1.1 : 0.32) + Math.sin(t * 1.8 + i) * 0.14;
    });

    if (rainbowRef.current) {
      rainbowRef.current.visible = showRainbow;
    }

    if (lanternsRef.current) {
      lanternsRef.current.visible = isDusk;
      if (isDusk) {
        wishLanterns.forEach((wl, i) => {
          const g = lanternsRef.current!.children[i];
          if (!g) return;
          const cyc = (t * 0.08 + wl.phase * 0.15) % 1;
          g.position.set(
            wl.bx + Math.sin(t * 0.6 + wl.phase) * 0.9,
            1.6 + cyc * 14.0,
            wl.bz + Math.cos(t * 0.5 + wl.phase) * 0.9
          );
          g.scale.setScalar(Math.sin(cyc * Math.PI) * 1.05);
        });
      }
    }

    // Two gentle shooting stars arching across the night sky dome
    [star1Ref.current, star2Ref.current].forEach((m, idx) => {
      if (!m) return;
      m.visible = isNight;
      if (!isNight) return;
      const cyc = (t * 0.14 + idx * 0.5) % 1;
      const active = cyc < 0.28;
      m.visible = active;
      if (active) {
        const u = cyc / 0.28;
        m.position.set(-42 + u * 84, 38 - u * 16 + idx * 5, -52 + idx * 14);
      }
    });

    if (wishBurstRef.current) {
      const active = sim.wishBurstTimer > 0;
      wishBurstRef.current.visible = active;
      if (active) {
        wishBurstRef.current.children.forEach((c, idx) => {
          const cyc = (t * 1.8 + idx * 0.2) % 1;
          const a = idx * (Math.PI / 3) + t * 2;
          c.position.set(Math.cos(a) * 0.9, 1.2 + cyc * 2.2, Math.sin(a) * 0.9);
          c.scale.setScalar(Math.sin(cyc * Math.PI) * 1.2);
        });
      }
    }
  });

  const rainbowColors = ['#FF9BB0', '#FFC88C', '#FFF09E', '#9CE6B4', '#98CEFF', '#C9A8FF'];

  return (
    <group name="EnchantedLandmarks">
      {/* 1. CRYSTAL ARCH & RUNE CIRCLE (35, -26) */}
      <group position={[35, archY, -26]}>
        {/* Pulsing glowing ground rune circle */}
        <mesh ref={runeRef} position={[0, 0.08, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
          <ringGeometry args={[3.2, 3.65, 36]} />
          <meshBasicMaterial color="#D6B0FF" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
        {/* Towering left & right crystal pillars */}
        {[-3.4, 3.4].map((side, i) => (
          <group key={i} position={[side, 0, 0]}>
            <mesh position={[0, 2.3, 0]} rotation={[0, i * 0.4, side < 0 ? -0.22 : 0.22]} castShadow>
              <coneGeometry args={[0.95, 5.2, 6]} />
              <meshStandardMaterial color="#B892F8" emissive="#7C52D8" emissiveIntensity={0.65} roughness={0.22} metalness={0.18} />
            </mesh>
            <mesh position={[side < 0 ? -0.85 : 0.85, 1.4, 0.55]} rotation={[0.1, 0, side < 0 ? -0.35 : 0.35]}>
              <coneGeometry args={[0.58, 3.1, 6]} />
              <meshStandardMaterial color="#90E0F8" emissive="#48B8E0" emissiveIntensity={0.55} roughness={0.2} />
            </mesh>
          </group>
        ))}
        {/* Shimmering arch crown */}
        <mesh position={[0, 3.4, 0]}>
          <torusGeometry args={[3.2, 0.22, 10, 32, Math.PI]} />
          <meshStandardMaterial color="#E6C8FF" emissive="#B47CFF" emissiveIntensity={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 6.8, 0]}>
          <octahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial color="#FFF6DA" emissive="#FFD470" emissiveIntensity={1.5} />
        </mesh>
        <pointLight position={[0, 4.4, 0]} color="#D2AAFF" distance={16} decay={2} intensity={0.8} />
      </group>

      {/* 2. STARLIGHT ORCHARD GIANT GLOWING MUSHROOMS (-28, -32) */}
      <group>
        {giantMushrooms.map(([mx, mz, s, col], i) => (
          <group key={i} position={[mx, getTerrainHeight(mx, mz), mz]} scale={s}>
            <mesh position={[0, 1.1, 0]} castShadow>
              <cylinderGeometry args={[0.32, 0.48, 2.2, 10]} />
              <meshStandardMaterial color="#F8EFE2" roughness={0.85} />
            </mesh>
            <mesh position={[0, 2.2, 0]} castShadow>
              <sphereGeometry args={[1.45, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
              <meshStandardMaterial color={col} roughness={0.62} />
            </mesh>
            <mesh position={[0, 2.15, 0]} rotation={[Math.PI * 0.5, 0, 0]}>
              <circleGeometry args={[1.38, 14]} />
              <meshStandardMaterial
                ref={(el) => { gillMatsRef.current[i] = el; }}
                color="#FFF6E8"
                emissive={col}
                emissiveIntensity={0.45}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* 3. STONE WISHING WELL (-6, 22) */}
      <group position={[-6, wellY, 22]}>
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.05, 1.15, 1.04, 12]} />
          <meshStandardMaterial color="#B5AFA4" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.94, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
          <circleGeometry args={[0.84, 12]} />
          <meshStandardMaterial color="#72D8F2" emissive="#48B8E8" emissiveIntensity={0.65} roughness={0.18} />
        </mesh>
        {[-0.95, 0.95].map((px, i) => (
          <mesh key={i} position={[px, 1.65, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.1, 2.2, 6]} />
            <meshStandardMaterial color="#7A5236" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 2.85, 0]} rotation={[0, Math.PI * 0.25, 0]} castShadow>
          <coneGeometry args={[1.65, 0.95, 4]} />
          <meshStandardMaterial color="#8A5C6A" roughness={0.86} />
        </mesh>
        <group ref={wishBurstRef} visible={false}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <mesh key={i}>
              <octahedronGeometry args={[0.14, 0]} />
              <meshBasicMaterial color={i % 2 === 0 ? '#FFE894' : '#B8EAFF'} />
            </mesh>
          ))}
        </group>
      </group>

      {/* 4. PASTEL RAINBOW MIST ARCH over CrystalLake */}
      <group ref={rainbowRef} position={[LAKE_CENTER_X, 0.2, LAKE_CENTER_Z - 3.5]} rotation={[0, -0.35, 0]}>
        {rainbowColors.map((c, i) => (
          <mesh key={i}>
            <torusGeometry args={[12.8 - i * 0.36, 0.16, 6, 48, Math.PI]} />
            <meshBasicMaterial color={c} transparent opacity={0.28} depthWrite={false} />
          </mesh>
        ))}
      </group>

      {/* 5. RISING PAPER WISH LANTERNS at Dusk & Night */}
      <group ref={lanternsRef} visible={false}>
        {wishLanterns.map((_, i) => (
          <mesh key={i}>
            <cylinderGeometry args={[0.24, 0.18, 0.42, 8]} />
            <meshBasicMaterial color="#FFE29E" transparent opacity={0.88} />
          </mesh>
        ))}
      </group>

      {/* 6. SHOOTING STARS across the night sky */}
      <mesh ref={star1Ref} visible={false} rotation={[0, 0, -0.22]}>
        <boxGeometry args={[3.6, 0.14, 0.14]} />
        <meshBasicMaterial color="#FFFCE0" />
      </mesh>
      <mesh ref={star2Ref} visible={false} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[2.8, 0.12, 0.12]} />
        <meshBasicMaterial color="#E6D6FF" />
      </mesh>
    </group>
  );
}
