import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../game/world/TerrainHeightfield';
import type { SimulationEngine } from '../../game/core/SimulationEngine';

const EXTRA_GRASS = 480;
const EXTRA_FLOWERS = 240;
const PETAL_COUNT = 64;

interface ValleyRichnessProps {
  sim: SimulationEngine;
}

function isOnClearZone(x: number, z: number): boolean {
  if (Math.hypot(x - 15.5, z - 9.5) < 10.8) return true;      // Massive Lake
  if (Math.abs(x + 14) < 4.5 && Math.abs(z + 11.5) < 4.0) return true; // Cozy Home
  if (Math.abs(x - 16.5) < 3.9 && Math.abs(z + 13.5) < 3.5) return true; // Woodland Cottage
  if (Math.abs(x + 11.2) < 3.6 && Math.abs(z - 14.0) < 3.0) return true; // Garden Shelter
  if (Math.hypot(x, z + 22.5) < 4.8) return true;            // Scenic Lookout
  if (Math.abs(x) < 1.8 && z < 0.8 && z > -20) return true;  // Lookout path
  if (Math.hypot(x, z) < 2.8) return true;                   // Picnic blanket center
  return false;
}

/**
 * High-density instanced Soft Storybook details filling every empty pocket:
 * - 480 low meadow grass tufts + 240 pastel wildflower clusters
 * - 38 perimeter forest ring pines/oaks wrapping all 360°
 * - Cozy stargazing campfire circle with stump seats
 * - Pond wooden pier, gently bobbing rowboat & circling koi fish
 * - Cozy Home yard mailbox, firewood stack & warm glowing fairy-light strings
 * - 64 drifting blossom/wisteria petals on the breeze
 */
export function ValleyRichness({ sim }: ValleyRichnessProps) {
  const grassRef = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);
  const petalRef = useRef<THREE.InstancedMesh>(null);
  const boatRef = useRef<THREE.Group>(null);
  const koiGroupRef = useRef<THREE.Group>(null);
  const campEmberRef = useRef<THREE.MeshStandardMaterial>(null);
  const campLightRef = useRef<THREE.PointLight>(null);
  const fairyBulbRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const grassItems = useMemo(() => {
    const out: { x: number; y: number; z: number; s: number; yaw: number }[] = [];
    let s = 2027;
    const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < EXTRA_GRASS; i++) {
      const a = rand() * Math.PI * 2;
      const r = 2.6 + Math.sqrt(rand()) * 27.5;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (isOnClearZone(x, z)) continue;
      out.push({ x, y: getTerrainHeight(x, z), z, s: 0.65 + rand() * 0.7, yaw: rand() * Math.PI });
    }
    return out;
  }, []);

  const flowerItems = useMemo(() => {
    const palette = [
      new THREE.Color('#FFF8E4'),
      new THREE.Color('#FFD8EC'),
      new THREE.Color('#D4B6FF'),
      new THREE.Color('#FFE478'),
      new THREE.Color('#B8ECFF'),
    ];
    const out: { x: number; y: number; z: number; s: number; col: THREE.Color }[] = [];
    let s = 8080;
    const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < EXTRA_FLOWERS; i++) {
      const a = rand() * Math.PI * 2;
      const r = 3.0 + Math.sqrt(rand()) * 26.0;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (isOnClearZone(x, z)) continue;
      out.push({
        x,
        y: getTerrainHeight(x, z) + 0.08,
        z,
        s: 0.75 + rand() * 0.6,
        col: palette[i % palette.length],
      });
    }
    return out;
  }, []);

  const perimeterTrees = useMemo(() => {
    const out: { x: number; y: number; z: number; s: number; pine: boolean; col: string }[] = [];
    const cols = ['#569C58', '#68AD60', '#4A8C50', '#E8C6E8', '#78B86A'];
    for (let i = 0; i < 38; i++) {
      const ang = (i / 38) * Math.PI * 2 + (i % 2) * 0.05;
      const r = 27.5 + (i % 3) * 2.1;
      const x = Math.cos(ang) * r;
      const z = Math.sin(ang) * r;
      if (Math.hypot(x, z + 22.5) < 7.2) continue; // Keep Scenic Lookout sky view open!
      out.push({
        x,
        y: getTerrainHeight(x, z),
        z,
        s: 0.95 + (i % 4) * 0.2,
        pine: i % 2 === 0,
        col: cols[i % cols.length],
      });
    }
    return out;
  }, []);

  const petals = useMemo(() => {
    const out: { x: number; y: number; z: number; speed: number; phase: number }[] = [];
    let s = 4444;
    const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < PETAL_COUNT; i++) {
      out.push({
        x: (rand() - 0.5) * 38,
        y: 0.8 + rand() * 7.5,
        z: (rand() - 0.5) * 38,
        speed: 0.4 + rand() * 0.45,
        phase: rand() * 6.28,
      });
    }
    return out;
  }, []);

  const fairyBulbs = useMemo<[number, number, number][]>(() => {
    const pts: [number, number, number][] = [];
    // Cozy Home front eave fairy string
    const hy = getTerrainHeight(-14, -11.5);
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      pts.push([-17.2 + t * 6.4, hy + 2.85 - Math.sin(t * Math.PI) * 0.35, -8.1]);
    }
    // Garden Shelter front wisteria string
    const sy = getTerrainHeight(-11.2, 14.0);
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      pts.push([-13.8 + t * 5.2, sy + 2.55 - Math.sin(t * Math.PI) * 0.28, 11.75]);
    }
    return pts;
  }, []);

  useEffect(() => {
    if (grassRef.current) {
      grassItems.forEach((g, i) => {
        dummy.position.set(g.x, g.y + 0.14 * g.s, g.z);
        dummy.rotation.set(0.08, g.yaw, 0.1);
        dummy.scale.set(g.s, g.s, g.s);
        dummy.updateMatrix();
        grassRef.current!.setMatrixAt(i, dummy.matrix);
      });
      grassRef.current.instanceMatrix.needsUpdate = true;
    }
    if (flowerRef.current) {
      flowerItems.forEach((f, i) => {
        dummy.position.set(f.x, f.y, f.z);
        dummy.rotation.set(0, i * 0.9, 0);
        dummy.scale.set(f.s, f.s * 0.55, f.s);
        dummy.updateMatrix();
        flowerRef.current!.setMatrixAt(i, dummy.matrix);
        flowerRef.current!.setColorAt(i, f.col);
      });
      flowerRef.current.instanceMatrix.needsUpdate = true;
      if (flowerRef.current.instanceColor) flowerRef.current.instanceColor.needsUpdate = true;
    }
  }, [dummy, flowerItems, grassItems]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const L = sim.clock.sampleLighting();

    if (boatRef.current) {
      const b = sim.boat;
      const moving = b.speed > 0.2;
      boatRef.current.position.set(b.x, 0.14 + Math.sin(t * (moving ? 3.2 : 1.1)) * 0.035, b.z);
      boatRef.current.rotation.set(moving ? -0.04 : 0, b.yaw, Math.sin(t * 0.85) * 0.04);
    }
    if (koiGroupRef.current) {
      koiGroupRef.current.children.forEach((fish, i) => {
        const ang = t * (0.42 + i * 0.1) + i * 1.5;
        const r = 3.2 + (i % 3) * 1.4;
        fish.position.set(15.5 + Math.cos(ang) * r, 0.105, 9.5 + Math.sin(ang) * r);
        fish.rotation.y = -ang;
      });
    }
    if (campEmberRef.current) {
      campEmberRef.current.emissiveIntensity = 1.1 + Math.sin(t * 6.5) * 0.35;
    }
    if (campLightRef.current) {
      campLightRef.current.intensity = 0.6 + L.lanternIntensity * 1.2 + Math.sin(t * 7) * 0.12;
    }
    fairyBulbRefs.current.forEach((m) => {
      if (m) m.emissiveIntensity = 0.4 + L.lanternIntensity * 1.45;
    });

    if (petalRef.current) {
      const wind = 0.35 + sim.weather.state.windStrength * 1.1;
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        const px = ((p.x + t * p.speed * wind + 19) % 38) - 19;
        const py = ((p.y - t * 0.38 * p.speed + 8.5) % 8.5) + 0.35;
        const pz = p.z + Math.sin(t * 0.9 + p.phase) * 0.8;
        dummy.position.set(px, py, pz);
        dummy.rotation.set(t * 1.4 + p.phase, t * 0.8, p.phase);
        dummy.scale.set(0.11, 0.02, 0.07);
        dummy.updateMatrix();
        petalRef.current.setMatrixAt(i, dummy.matrix);
      }
      petalRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const campY = getTerrainHeight(-4.6, -15.6);
  const mailY = getTerrainHeight(-11.0, -7.8);
  const woodY = getTerrainHeight(-17.9, -10.8);

  return (
    <group name="ValleyRichness">
      {/* Lush Low Grass Carpet & 240 Pastel Wildflower Clusters */}
      <instancedMesh ref={grassRef} args={[undefined, undefined, grassItems.length]}>
        <coneGeometry args={[0.048, 0.28, 3]} />
        <meshStandardMaterial color="#66AE54" roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={flowerRef} args={[undefined, undefined, flowerItems.length]}>
        <dodecahedronGeometry args={[0.13, 0]} />
        <meshStandardMaterial roughness={0.76} />
      </instancedMesh>

      {/* 360° Perimeter Forest Ring tying valley smoothly into horizon hills */}
      <group>
        {perimeterTrees.map((tr, i) => (
          <group key={i} position={[tr.x, tr.y, tr.z]} scale={tr.s}>
            <mesh position={[0, 1.2, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.34, 2.4, 6]} />
              <meshStandardMaterial color="#734E36" roughness={0.94} />
            </mesh>
            {tr.pine ? (
              <>
                <mesh position={[0, 2.7, 0]} castShadow>
                  <coneGeometry args={[1.65, 2.6, 6]} />
                  <meshStandardMaterial color={tr.col} roughness={0.9} />
                </mesh>
                <mesh position={[0, 4.1, 0]} castShadow>
                  <coneGeometry args={[1.25, 2.1, 6]} />
                  <meshStandardMaterial color={tr.col} roughness={0.88} />
                </mesh>
              </>
            ) : (
              <mesh position={[0, 3.0, 0]} castShadow>
                <dodecahedronGeometry args={[1.65, 1]} />
                <meshStandardMaterial color={tr.col} roughness={0.88} />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* Cozy Stargazing Campfire Circle with Stump Seats (-4.6, -15.6) */}
      <group position={[-4.6, campY, -15.6]}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = (i / 7) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.85, 0.14, Math.sin(a) * 0.85]} receiveShadow>
              <dodecahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial color="#9E9A92" roughness={0.94} />
            </mesh>
          );
        })}
        <mesh position={[0, 0.12, 0]} rotation={[0.1, 0.4, Math.PI * 0.5]}>
          <cylinderGeometry args={[0.09, 0.09, 0.9, 6]} />
          <meshStandardMaterial color="#6D4830" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[0.1, -0.5, Math.PI * 0.5]}>
          <cylinderGeometry args={[0.09, 0.09, 0.9, 6]} />
          <meshStandardMaterial color="#6D4830" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial ref={campEmberRef} color="#FFD478" emissive="#FF7C2E" emissiveIntensity={1.2} />
        </mesh>
        <pointLight ref={campLightRef} position={[0, 0.7, 0]} color="#FFA95C" distance={10} intensity={0.8} />
        {/* Two Cozy Log Stump Seats */}
        {[[-1.55, 0.2], [1.45, -0.3]].map(([sx, sz], i) => (
          <mesh key={i} position={[sx, 0.24, sz]} castShadow receiveShadow>
            <cylinderGeometry args={[0.32, 0.36, 0.48, 8]} />
            <meshStandardMaterial color="#8A5C3C" roughness={0.92} />
          </mesh>
        ))}
      </group>

      {/* Cozy Home Yard Mailbox & Firewood Rack */}
      <group position={[-11.0, mailY, -7.8]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.07, 1.1, 6]} />
          <meshStandardMaterial color="#8A5C3C" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.12, 0]} castShadow>
          <boxGeometry args={[0.42, 0.28, 0.56]} />
          <meshStandardMaterial color="#C88296" roughness={0.78} />
        </mesh>
      </group>
      <group position={[-17.9, woodY, -10.8]}>
        {[0, 0.22, 0.44].map((ly, i) => (
          <mesh key={i} position={[0, 0.14 + ly, 0]} rotation={[0, 0, Math.PI * 0.5]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 1.2, 6]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#7C5036' : '#966444'} roughness={0.92} />
          </mesh>
        ))}
      </group>

      {/* Warm Glowing Fairy-Light Strings on Cozy Home & Garden Shelter */}
      {fairyBulbs.map(([fx, fy, fz], i) => (
        <mesh key={i} position={[fx, fy, fz]}>
          <sphereGeometry args={[0.075, 8, 8]} />
          <meshStandardMaterial
            ref={(el) => { fairyBulbRefs.current[i] = el; }}
            color="#FFF6D6"
            emissive="#FFBE55"
            emissiveIntensity={0.8}
          />
        </mesh>
      ))}

      {/* Pond Wooden Pier, Bobbing Rowboat & Circling Koi Fish */}
      <group position={[11.2, 0.22, 12.1]} rotation={[0, -0.45, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.6, 0.12, 2.8]} />
          <meshStandardMaterial color="#B58152" roughness={0.88} />
        </mesh>
        {[[-0.65, -1.1], [0.65, -1.1], [-0.65, 1.1], [0.65, 1.1]].map(([px, pz], i) => (
          <mesh key={i} position={[px, -0.22, pz]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.72, 6]} />
            <meshStandardMaterial color="#7C5236" roughness={0.92} />
          </mesh>
        ))}
      </group>
      {/* Drivable Wooden Rowboat parked beside the Lake Pier */}
      <group ref={boatRef} position={[12.4, 0.14, 11.4]} rotation={[0, 0.65, 0]}>
        <mesh scale={[1.08, 0.44, 2.05]} castShadow>
          <sphereGeometry args={[0.72, 12, 8, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52]} />
          <meshStandardMaterial color="#A86E42" roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[0.98, 0.08, 0.36]} />
          <meshStandardMaterial color="#C89460" roughness={0.86} />
        </mesh>
        {/* Twin wooden oars */}
        {[-0.68, 0.68].map((ox, i) => (
          <mesh key={i} position={[ox, 0.16, -0.1]} rotation={[0.1, 0, ox < 0 ? 0.5 : -0.5]}>
            <cylinderGeometry args={[0.03, 0.03, 1.35, 5]} />
            <meshStandardMaterial color="#8A5C36" roughness={0.9} />
          </mesh>
        ))}
      </group>
      <group ref={koiGroupRef}>
        {['#FF9A5C', '#FFF0D8', '#FF7868', '#FFD068', '#FF9A5C'].map((c, i) => (
          <mesh key={i} scale={[1.6, 0.4, 0.65]}>
            <sphereGeometry args={[0.16, 8, 6]} />
            <meshStandardMaterial color={c} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Drifting Cherry / Wisteria Petals */}
      <instancedMesh ref={petalRef} args={[undefined, undefined, PETAL_COUNT]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#FFD8EC" transparent opacity={0.82} side={THREE.DoubleSide} />
      </instancedMesh>
    </group>
  );
}
