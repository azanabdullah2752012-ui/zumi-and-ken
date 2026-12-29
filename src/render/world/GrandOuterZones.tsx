import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../game/world/TerrainHeightfield';
import type { SimulationEngine } from '../../game/core/SimulationEngine';
import { getBarkPBR, getCedarPBR, getStonePBR, getWalnutPBR } from './pbrTextures';

interface GrandOuterZonesProps {
  sim: SimulationEngine;
}

const SAKURA_TREES: [number, number, number][] = [
  [4.2, 58.4, 1.15],
  [15.8, 58.8, 1.2],
  [4.0, 65.6, 1.1],
  [16.0, 65.2, 1.25],
  [7.4, 69.2, 1.05],
  [12.8, 69.4, 1.12],
];

/**
 * Four Grand Outer Magical Zones expanding the valley to 88m play radius (~2.9× larger):
 * 1. Cloudberry Hill (60, 26) — Wooden & Pastel-Sail Sky Windmill
 * 2. Moonlight Falls (-58, -14) — Tiered Glowing Waterfall & Plunge Pool
 * 3. Blossom Grove (10, 62) — Cherry-Blossom Boardwalk & Warm Paper Lanterns
 * 4. Starlight Ridge (0, -68) — Elevated Terrace & Rotating Crystal Sundial / Astrolabe
 */
export function GrandOuterZones({ sim }: GrandOuterZonesProps) {
  const sailsRef = useRef<THREE.Group>(null);
  const fallMainRef = useRef<THREE.MeshStandardMaterial>(null);
  const mistRef = useRef<THREE.Mesh>(null);
  const astroOuterRef = useRef<THREE.Mesh>(null);
  const astroInnerRef = useRef<THREE.Mesh>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const lanternBulbRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  const stone = useMemo(() => getStonePBR(), []);
  const walnut = useMemo(() => getWalnutPBR(), []);
  const cedar = useMemo(() => getCedarPBR(), []);
  const bark = useMemo(() => getBarkPBR(), []);

  const windmillY = useMemo(() => getTerrainHeight(60, 26), []);
  const waterfallY = useMemo(() => getTerrainHeight(-58, -14), []);
  const blossomY = useMemo(() => getTerrainHeight(10, 62), []);
  const ridgeY = useMemo(() => getTerrainHeight(0, -68), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const L = sim.clock.sampleLighting();
    const wind = 0.55 + sim.weather.state.windStrength * 1.15;

    // Animated Sky Windmill sails
    if (sailsRef.current) {
      sailsRef.current.rotation.z -= dt * 0.42 * wind;
    }

    // Animated Moonlight Falls shimmer & mist ring pulse
    if (fallMainRef.current) {
      fallMainRef.current.emissiveIntensity = 0.38 + L.lanternIntensity * 0.45 + Math.sin(t * 4.2) * 0.08;
    }
    if (mistRef.current) {
      const s = 1 + Math.sin(t * 1.6) * 0.14;
      mistRef.current.scale.set(s, s, 1);
      (mistRef.current.material as THREE.MeshBasicMaterial).opacity = 0.28 + Math.sin(t * 1.6) * 0.08;
    }

    // Counter-rotating brass & crystal astrolabe rings on Starlight Ridge
    if (astroOuterRef.current) {
      astroOuterRef.current.rotation.y += dt * 0.24;
      astroOuterRef.current.rotation.x = Math.sin(t * 0.3) * 0.22;
    }
    if (astroInnerRef.current) {
      astroInnerRef.current.rotation.z -= dt * 0.38;
    }
    if (beaconRef.current) {
      beaconRef.current.position.y = 4.35 + Math.sin(t * 1.8) * 0.22;
      beaconRef.current.rotation.y += dt * 0.65;
    }

    // Warm paper lantern glow responding to day/night cycle
    lanternBulbRefs.current.forEach((m) => {
      if (m) m.emissiveIntensity = 0.35 + L.lanternIntensity * 1.35;
    });
  });

  return (
    <group name="GrandOuterZones">
      {/* ══════════════════════════════════════════════════════════════════
          1. CLOUDBERRY HILL — Wooden & Pastel-Sail Sky Windmill (60, 26)
          ══════════════════════════════════════════════════════════════════ */}
      <group position={[60, windmillY, 26]} rotation={[0, -0.85, 0]}>
        {/* Tapered Stone Foundation */}
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.55, 3.05, 2.3, 12]} />
          <meshStandardMaterial
            color="#C9C0B2"
            map={stone.map}
            bumpMap={stone.bumpMap}
            bumpScale={0.04}
            roughnessMap={stone.roughnessMap}
            roughness={0.88}
          />
        </mesh>
        {/* Warm Plaster Tower Body */}
        <mesh position={[0, 4.1, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.85, 2.48, 3.9, 12]} />
          <meshStandardMaterial color="#FBF2E4" roughness={0.86} />
        </mesh>
        {/* Shingled Timber Cap Roof */}
        <mesh position={[0, 6.75, 0]} castShadow>
          <coneGeometry args={[2.45, 2.25, 12]} />
          <meshPhysicalMaterial
            color="#9C6148"
            map={walnut.map}
            bumpMap={walnut.bumpMap}
            bumpScale={0.03}
            roughness={0.62}
            clearcoat={0.28}
            clearcoatRoughness={0.34}
          />
        </mesh>
        {/* Grounded Walnut Doorway */}
        <mesh position={[0, 0.95, 2.75]} castShadow>
          <boxGeometry args={[1.05, 1.85, 0.24]} />
          <meshPhysicalMaterial map={walnut.map} bumpMap={walnut.bumpMap} bumpScale={0.03} roughness={0.58} clearcoat={0.4} clearcoatRoughness={0.22} />
        </mesh>
        {/* Warm Upstairs Window */}
        <mesh position={[0, 4.3, 2.15]}>
          <circleGeometry args={[0.45, 14]} />
          <meshStandardMaterial color="#FFF3C8" emissive="#FFBF66" emissiveIntensity={0.6} />
        </mesh>
        {/* Rotating 4-Blade Cloth Sail Hub */}
        <group position={[0, 5.25, 2.25]}>
          <mesh rotation={[Math.PI * 0.5, 0, 0]}>
            <cylinderGeometry args={[0.36, 0.42, 0.52, 12]} />
            <meshPhysicalMaterial color="#DFB86C" metalness={0.92} roughness={0.26} />
          </mesh>
          <group ref={sailsRef}>
            {[0, 1, 2, 3].map((i) => (
              <group key={i} rotation={[0, 0, (i * Math.PI) / 2]}>
                <mesh position={[0, 2.35, 0.08]} castShadow>
                  <boxGeometry args={[0.16, 4.6, 0.14]} />
                  <meshStandardMaterial map={walnut.map} roughness={0.82} />
                </mesh>
                <mesh position={[0.46, 2.65, 0.12]} castShadow>
                  <boxGeometry args={[0.82, 3.25, 0.05]} />
                  <meshStandardMaterial color={i % 2 === 0 ? '#FFF6EC' : '#EED8EC'} roughness={0.9} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
        {/* Cloudberry Shrubs + Cozy Picnic Blanket Overlook */}
        {[[-3.4, 2.2], [3.6, 1.8], [-2.8, -3.2], [3.2, -2.8]].map(([bx, bz], i) => (
          <group key={i} position={[bx, 0.25, bz]}>
            <mesh castShadow>
              <dodecahedronGeometry args={[0.78, 1]} />
              <meshStandardMaterial color="#6EA968" roughness={0.88} />
            </mesh>
            <mesh position={[0.25, 0.35, 0.45]}>
              <sphereGeometry args={[0.14, 8, 6]} />
              <meshStandardMaterial color="#E588B4" roughness={0.48} />
            </mesh>
          </group>
        ))}
        <group position={[0.4, 0.08, 6.2]}>
          <mesh rotation={[-Math.PI * 0.5, 0, 0.22]} receiveShadow>
            <planeGeometry args={[3.4, 2.4]} />
            <meshStandardMaterial color="#FBF0E6" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI * 0.5, 0, 0.22]} receiveShadow>
            <planeGeometry args={[2.9, 1.9]} />
            <meshStandardMaterial color="#EBBED8" roughness={0.94} />
          </mesh>
          <mesh position={[0.85, 0.16, -0.4]} castShadow>
            <boxGeometry args={[0.56, 0.3, 0.38]} />
            <meshStandardMaterial map={cedar.map} roughness={0.86} />
          </mesh>
        </group>
      </group>

      {/* ══════════════════════════════════════════════════════════════════
          2. MOONLIGHT FALLS — Tiered Glowing Waterfall & Pool (-58, -14)
          ══════════════════════════════════════════════════════════════════ */}
      <group position={[-58, waterfallY, -14]} rotation={[0, 1.15, 0]}>
        {/* Multi-tier Mossy Stone Cliff Wall */}
        <mesh position={[0, 3.2, -3.2]} scale={[1.35, 1.0, 0.82]} castShadow receiveShadow>
          <dodecahedronGeometry args={[3.6, 1]} />
          <meshStandardMaterial color="#7C858C" map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.05} roughness={0.86} />
        </mesh>
        <mesh position={[-3.0, 2.2, -2.0]} scale={[1.05, 0.88, 0.9]} castShadow receiveShadow>
          <dodecahedronGeometry args={[2.7, 1]} />
          <meshStandardMaterial color="#6E7880" map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.05} roughness={0.88} />
        </mesh>
        <mesh position={[3.1, 2.0, -2.1]} scale={[1.0, 0.82, 0.85]} castShadow receiveShadow>
          <dodecahedronGeometry args={[2.5, 1]} />
          <meshStandardMaterial color="#737D85" map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.05} roughness={0.88} />
        </mesh>
        {/* Cascading Glowing Waterfall Ribbons */}
        <mesh position={[0, 2.6, -0.35]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[2.35, 5.2, 0.24]} />
          <meshStandardMaterial
            ref={fallMainRef}
            color="#8BE6F8"
            emissive="#8B9CFF"
            emissiveIntensity={0.42}
            transparent
            opacity={0.82}
            roughness={0.2}
          />
        </mesh>
        {/* Calm Shimmering Plunge Pool */}
        <mesh position={[0, 0.12, 1.85]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <circleGeometry args={[3.9, 32]} />
          <meshPhysicalMaterial
            color="#49B4D4"
            roughness={0.14}
            clearcoat={0.85}
            clearcoatRoughness={0.1}
            transparent
            opacity={0.88}
          />
        </mesh>
        {/* Soft Rising Mist Halo */}
        <mesh ref={mistRef} position={[0, 0.24, 0.4]} rotation={[-Math.PI * 0.5, 0, 0]}>
          <ringGeometry args={[1.1, 2.4, 28]} />
          <meshBasicMaterial color="#EAF8FF" transparent opacity={0.32} depthWrite={false} />
        </mesh>
        {/* Wooden Viewing Deck with Lantern Posts overlooking Moonlight Falls */}
        <group position={[0, 0.16, 5.95]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4.4, 0.22, 2.1]} />
            <meshPhysicalMaterial map={cedar.map} bumpMap={cedar.bumpMap} bumpScale={0.03} roughness={0.72} clearcoat={0.22} clearcoatRoughness={0.34} />
          </mesh>
          {[-1.95, 1.95].map((lx, i) => (
            <group key={`vd-${i}`} position={[lx, 0.85, -0.8]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.07, 0.08, 1.7, 8]} />
                <meshStandardMaterial map={walnut.map} roughness={0.86} />
              </mesh>
              <mesh position={[0, 0.92, 0]}>
                <sphereGeometry args={[0.18, 10, 8]} />
                <meshStandardMaterial color="#E8F6FF" emissive="#9EC8FF" emissiveIntensity={0.85} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* ══════════════════════════════════════════════════════════════════
          3. BLOSSOM GROVE — Sakura Boardwalk & Paper Lanterns (10, 62)
          ══════════════════════════════════════════════════════════════════ */}
      <group>
        {/* Curved Stone Entrance Arch greeting visitors into Blossom Grove */}
        <group position={[10, blossomY, 55.0]}>
          <mesh position={[0, 2.35, 0]} castShadow>
            <torusGeometry args={[2.35, 0.28, 10, 28, Math.PI]} />
            <meshStandardMaterial color="#CEC6C8" map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.04} roughness={0.82} />
          </mesh>
          {[-2.35, 2.35].map((px, i) => (
            <mesh key={`ga-${i}`} position={[px, 1.15, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.36, 2.35, 8]} />
              <meshStandardMaterial color="#C8BFC2" map={stone.map} roughness={0.84} />
            </mesh>
          ))}
        </group>
        {/* Raised Cedar Boardwalk leading through Blossom Grove */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const bx = 10 + Math.sin(i * 0.45) * 0.65;
          const bz = 56.5 + i * 2.15;
          const by = getTerrainHeight(bx, bz);
          return (
            <mesh key={`bw-${i}`} position={[bx, by + 0.1, bz]} receiveShadow castShadow>
              <boxGeometry args={[2.6, 0.16, 1.9]} />
              <meshPhysicalMaterial
                map={cedar.map}
                bumpMap={cedar.bumpMap}
                bumpScale={0.03}
                roughness={0.72}
                clearcoat={0.24}
                clearcoatRoughness={0.32}
              />
            </mesh>
          );
        })}
        {/* 6 Lush Sakura Cherry-Blossom Trees */}
        {SAKURA_TREES.map(([sx, sz, sc], i) => {
          const sy = getTerrainHeight(sx, sz);
          return (
            <group key={`sak-${i}`} position={[sx, sy, sz]} scale={sc}>
              <mesh position={[0, 1.3, 0]} castShadow>
                <cylinderGeometry args={[0.2, 0.36, 2.6, 8]} />
                <meshStandardMaterial color="#6D4B3B" bumpMap={bark.bumpMap} bumpScale={0.04} roughness={0.92} />
              </mesh>
              <mesh position={[0, 3.0, 0]} castShadow>
                <dodecahedronGeometry args={[1.85, 1]} />
                <meshStandardMaterial color="#F7C9DF" roughness={0.84} />
              </mesh>
              <mesh position={[-1.05, 2.55, 0.4]} castShadow>
                <dodecahedronGeometry args={[1.18, 1]} />
                <meshStandardMaterial color="#FCE0EE" roughness={0.84} />
              </mesh>
              <mesh position={[1.0, 2.65, -0.35]} castShadow>
                <dodecahedronGeometry args={[1.22, 1]} />
                <meshStandardMaterial color="#EBB8D8" roughness={0.84} />
              </mesh>
            </group>
          );
        })}
        {/* Warm Hanging Paper Lanterns arching above the boardwalk */}
        {[-3.4, -1.7, 0, 1.7, 3.4].map((ox, i) => {
          const ly = blossomY + 3.05 - Math.abs(ox) * 0.14;
          return (
            <mesh key={`bl-${i}`} position={[10 + ox, ly, 61.8]}>
              <sphereGeometry args={[0.22, 12, 10]} />
              <meshStandardMaterial
                ref={(el) => { lanternBulbRefs.current[i] = el; }}
                color="#FFEFD4"
                emissive="#FFB668"
                emissiveIntensity={0.45}
                roughness={0.55}
              />
            </mesh>
          );
        })}
      </group>

      {/* ══════════════════════════════════════════════════════════════════
          4. STARLIGHT RIDGE — Elevated Terrace & Crystal Sundial (0, -68)
          ══════════════════════════════════════════════════════════════════ */}
      <group position={[0, ridgeY, -68]}>
        {/* Elevated Circular Stone Terrace */}
        <mesh position={[0, 0.18, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[8.2, 8.8, 0.42, 24]} />
          <meshStandardMaterial
            color="#D2CBD8"
            map={stone.map}
            bumpMap={stone.bumpMap}
            bumpScale={0.035}
            roughnessMap={stone.roughnessMap}
            roughness={0.78}
          />
        </mesh>
        {/* Central Carved Plinth */}
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.25, 1.58, 1.9, 10]} />
          <meshStandardMaterial color="#B8B0C8" map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.03} roughness={0.72} />
        </mesh>
        {/* Counter-Rotating Brushed Brass & Amethyst Astrolabe Rings */}
        <mesh ref={astroOuterRef} position={[0, 4.35, 0]}>
          <torusGeometry args={[2.05, 0.11, 12, 48]} />
          <meshPhysicalMaterial color="#DFB86C" metalness={0.94} roughness={0.22} />
        </mesh>
        <mesh ref={astroInnerRef} position={[0, 4.35, 0]} rotation={[0.6, 0.4, 0]}>
          <torusGeometry args={[1.42, 0.085, 10, 40]} />
          <meshPhysicalMaterial color="#C8A2FF" metalness={0.45} roughness={0.18} clearcoat={0.85} clearcoatRoughness={0.12} />
        </mesh>
        {/* Floating Starlight Crystal Beacon */}
        <mesh ref={beaconRef} position={[0, 4.35, 0]}>
          <octahedronGeometry args={[0.58, 0]} />
          <meshPhysicalMaterial
            color="#E8D8FF"
            emissive="#A878FF"
            emissiveIntensity={0.85}
            roughness={0.12}
            clearcoat={1.0}
          />
        </mesh>
        {/* 4 Corner Observatory Pillars */}
        {[[-6.8, 4.6], [6.8, 4.6], [-6.8, -4.6], [6.8, -4.6]].map(([px, pz], i) => (
          <group key={i} position={[px, 0, pz]}>
            <mesh position={[0, 1.4, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.56, 2.8, 8]} />
              <meshStandardMaterial color="#BEB6CE" map={stone.map} roughness={0.8} />
            </mesh>
            <mesh position={[0, 2.95, 0]}>
              <sphereGeometry args={[0.28, 12, 10]} />
              <meshStandardMaterial color="#FFF3D6" emissive="#C8A8FF" emissiveIntensity={0.65} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
