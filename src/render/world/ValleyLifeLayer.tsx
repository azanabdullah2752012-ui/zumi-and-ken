import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight, LAKE_CENTER_X, LAKE_CENTER_Z } from '../../game/world/TerrainHeightfield';
import type { SimulationEngine } from '../../game/core/SimulationEngine';
import { getBarkPBR, getStonePBR, getWalnutPBR } from './pbrTextures';

interface ValleyLifeLayerProps {
  sim: SimulationEngine;
}

const GROVE_TREE_COUNT = 78;
const BUSH_COUNT = 96;
const BOULDER_COUNT = 64;
const BUTTERFLY_COUNT = 28;
const BIRD_COUNT = 14;
const MOTE_COUNT = 110;

// Outer trail guide lanterns leading the eye from the core valley to the 4 grand outer zones
const TRAIL_LANTERNS: [number, number][] = [
  [31.0, 17.5],  // Toward Cloudberry Hill
  [44.5, 22.0],
  [-32.0, -5.5], // Toward Moonlight Falls
  [-44.0, -9.5],
  [4.8, 30.0],   // Toward Blossom Grove
  [7.6, 44.0],
  [2.2, -38.0],  // Toward Starlight Ridge
  [-2.2, -50.0],
];

function isBlockedForScenery(x: number, z: number): boolean {
  // Lake & sandy shore
  if (Math.hypot(x - LAKE_CENTER_X, z - LAKE_CENTER_Z) < 13.5) return true;
  // Core landmarks & structures
  if (Math.hypot(x, z) < 12.5) return true; // Open Meadow
  if (Math.hypot(x + 14, z + 11.5) < 9.5) return true; // Cozy Home
  if (Math.hypot(x - 16.5, z + 14.5) < 9.0) return true; // Woodland Cottage
  if (Math.hypot(x + 11.2, z - 14.0) < 9.0) return true; // Garden & Shelter
  if (Math.hypot(x, z + 22.5) < 9.5) return true; // Scenic Lookout
  // Inner expanded magical zones
  if (Math.hypot(x + 34, z - 24) < 13.5) return true; // Cocoa Meadow
  if (Math.hypot(x - 35, z + 26) < 12.5) return true; // Crystal Arch
  if (Math.hypot(x + 28, z + 32) < 12.5) return true; // Starlight Orchard
  if (Math.hypot(x + 6, z - 22) < 6.0) return true; // Wishing Well
  // 4 Grand Outer zones
  if (Math.hypot(x - 60, z - 26) < 13.5) return true; // Cloudberry Hill
  if (Math.hypot(x + 58, z + 14) < 13.0) return true; // Moonlight Falls
  if (Math.hypot(x - 10, z - 62) < 13.5) return true; // Blossom Grove
  if (Math.hypot(x, z + 68) < 13.5) return true; // Starlight Ridge
  // Keep main N/S/E/W trail corridors readable
  if (Math.abs(x) < 3.6 && z < 0 && z > -60) return true;
  if (Math.abs(x - 6) < 3.6 && z > 18 && z < 56) return true;
  return false;
}

/**
 * Dense GPU-instanced storybook world-fill layer for the expanded 88m valley:
 * - 78 layered mid-ground grove trees (emerald oak, sage pine, wisteria, sakura)
 * - 96 rounded shrub / bush clusters hugging hills & slopes
 * - 64 PBR stone boulders breaking up wide green expanses
 * - 28 fluttering pastel butterflies + 14 gliding flock birds + 110 drifting air motes
 * - 8 trail guide lanterns leading the eye toward all 4 outer landmarks
 */
export function ValleyLifeLayer({ sim }: ValleyLifeLayerProps) {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const canopyMainRef = useRef<THREE.InstancedMesh>(null);
  const canopySideARef = useRef<THREE.InstancedMesh>(null);
  const canopySideBRef = useRef<THREE.InstancedMesh>(null);
  const bushRef = useRef<THREE.InstancedMesh>(null);
  const boulderRef = useRef<THREE.InstancedMesh>(null);
  const butterflyLRef = useRef<THREE.InstancedMesh>(null);
  const butterflyRRef = useRef<THREE.InstancedMesh>(null);
  const birdRef = useRef<THREE.InstancedMesh>(null);
  const moteRef = useRef<THREE.InstancedMesh>(null);
  const lanternBulbsRef = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const bark = useMemo(() => getBarkPBR(), []);
  const stone = useMemo(() => getStonePBR(), []);
  const walnut = useMemo(() => getWalnutPBR(), []);

  // ── 78 mid-ground grove trees placed strictly in open bands between landmarks ──
  const groves = useMemo(() => {
    const pal = [
      new THREE.Color('#5DA458'), // Emerald oak
      new THREE.Color('#4B8C52'), // Deep sage pine
      new THREE.Color('#74B864'), // Sunlit meadow tree
      new THREE.Color('#E8C4DC'), // Blossom accent
      new THREE.Color('#C4B2EA'), // Soft wisteria
    ];
    const out: { x: number; y: number; z: number; s: number; yaw: number; col: THREE.Color }[] = [];
    let seed = 9091;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    let tries = 0;
    while (out.length < GROVE_TREE_COUNT && tries < 900) {
      tries++;
      const a = rand() * Math.PI * 2;
      const r = 24 + Math.sqrt(rand()) * 56;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (isBlockedForScenery(x, z)) continue;
      // Avoid stacking two trees right on top of each other
      if (out.some((t) => Math.hypot(t.x - x, t.z - z) < 4.6)) continue;
      out.push({
        x,
        y: getTerrainHeight(x, z),
        z,
        s: 0.92 + rand() * 0.68,
        yaw: rand() * Math.PI * 2,
        col: pal[out.length % pal.length],
      });
    }
    return out;
  }, []);

  // ── 96 rounded shrub / bush clusters ──
  const bushes = useMemo(() => {
    const pal = [
      new THREE.Color('#589C52'),
      new THREE.Color('#6BB25E'),
      new THREE.Color('#4A864C'),
      new THREE.Color('#9F8AD6'),
      new THREE.Color('#E5A6C8'),
    ];
    const out: { x: number; y: number; z: number; sx: number; sy: number; sz: number; yaw: number; col: THREE.Color }[] = [];
    let seed = 6262;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    let tries = 0;
    while (out.length < BUSH_COUNT && tries < 900) {
      tries++;
      const a = rand() * Math.PI * 2;
      const r = 14 + Math.sqrt(rand()) * 67;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (isBlockedForScenery(x, z)) continue;
      const s = 0.6 + rand() * 0.65;
      out.push({
        x,
        y: getTerrainHeight(x, z) + s * 0.24,
        z,
        sx: s * (1.1 + rand() * 0.35),
        sy: s * (0.68 + rand() * 0.25),
        sz: s * (1.0 + rand() * 0.35),
        yaw: rand() * Math.PI * 2,
        col: pal[out.length % pal.length],
      });
    }
    return out;
  }, []);

  // ── 64 PBR stone boulders breaking up wide meadow slopes ──
  const boulders = useMemo(() => {
    const out: { x: number; y: number; z: number; sx: number; sy: number; sz: number; yaw: number }[] = [];
    let seed = 3737;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    let tries = 0;
    while (out.length < BOULDER_COUNT && tries < 800) {
      tries++;
      const a = rand() * Math.PI * 2;
      const r = 18 + Math.sqrt(rand()) * 63;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (isBlockedForScenery(x, z)) continue;
      const s = 0.45 + rand() * 0.85;
      out.push({
        x,
        y: getTerrainHeight(x, z) + s * 0.18,
        z,
        sx: s * (1.1 + rand() * 0.4),
        sy: s * (0.55 + rand() * 0.3),
        sz: s * (1.0 + rand() * 0.4),
        yaw: rand() * Math.PI * 2,
      });
    }
    return out;
  }, []);

  // ── 28 fluttering pastel butterflies ──
  const butterflies = useMemo(() => {
    const pal = [
      new THREE.Color('#FFD6EC'),
      new THREE.Color('#FFE896'),
      new THREE.Color('#D8B8FF'),
      new THREE.Color('#B8F0FF'),
    ];
    const out: { bx: number; bz: number; by: number; speed: number; phase: number; r: number; col: THREE.Color }[] = [];
    let seed = 1818;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < BUTTERFLY_COUNT; i++) {
      const a = rand() * Math.PI * 2;
      const dist = 4 + rand() * 58;
      const bx = Math.cos(a) * dist;
      const bz = Math.sin(a) * dist;
      out.push({
        bx,
        bz,
        by: Math.max(0.8, getTerrainHeight(bx, bz) + 1.1 + rand() * 1.4),
        speed: 0.7 + rand() * 0.7,
        phase: rand() * Math.PI * 2,
        r: 1.8 + rand() * 2.8,
        col: pal[i % pal.length],
      });
    }
    return out;
  }, []);

  // ── 14 gliding birds soaring gently across the sky ──
  const birds = useMemo(() => {
    const out: { cx: number; cz: number; alt: number; rad: number; speed: number; phase: number }[] = [];
    for (let i = 0; i < BIRD_COUNT; i++) {
      const flock = i % 3;
      out.push({
        cx: flock === 0 ? 0 : flock === 1 ? 38 : -34,
        cz: flock === 0 ? -12 : flock === 1 ? 18 : -16,
        alt: 18 + (i % 4) * 3.5,
        rad: 18 + (i % 5) * 6.5,
        speed: 0.14 + (i % 3) * 0.04,
        phase: i * 0.9,
      });
    }
    return out;
  }, []);

  // ── 110 gentle drifting sunbeam / pollen motes across the whole valley ──
  const motes = useMemo(() => {
    const out: { bx: number; by: number; bz: number; phase: number; speed: number }[] = [];
    let seed = 7171;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < MOTE_COUNT; i++) {
      const a = rand() * Math.PI * 2;
      const dist = 3 + Math.sqrt(rand()) * 72;
      const bx = Math.cos(a) * dist;
      const bz = Math.sin(a) * dist;
      out.push({
        bx,
        by: getTerrainHeight(bx, bz) + 0.9 + rand() * 6.5,
        bz,
        phase: rand() * Math.PI * 2,
        speed: 0.35 + rand() * 0.45,
      });
    }
    return out;
  }, []);

  // Populate static instanced transforms & per-instance colors once
  useEffect(() => {
    if (trunkRef.current && canopyMainRef.current && canopySideARef.current && canopySideBRef.current) {
      groves.forEach((tr, i) => {
        // Trunk
        dummy.position.set(tr.x, tr.y + 1.15 * tr.s, tr.z);
        dummy.rotation.set(0, tr.yaw, 0);
        dummy.scale.set(tr.s, tr.s, tr.s);
        dummy.updateMatrix();
        trunkRef.current!.setMatrixAt(i, dummy.matrix);

        // Main crown
        dummy.position.set(tr.x, tr.y + 2.95 * tr.s, tr.z);
        dummy.rotation.set(0.15, tr.yaw, 0.08);
        dummy.scale.set(tr.s * 1.12, tr.s * 0.92, tr.s * 1.12);
        dummy.updateMatrix();
        canopyMainRef.current!.setMatrixAt(i, dummy.matrix);
        canopyMainRef.current!.setColorAt(i, tr.col);

        // Side lobe A
        const ca = Math.cos(tr.yaw);
        const sa = Math.sin(tr.yaw);
        dummy.position.set(tr.x - ca * 0.95 * tr.s, tr.y + 2.5 * tr.s, tr.z - sa * 0.95 * tr.s);
        dummy.scale.set(tr.s * 0.72, tr.s * 0.68, tr.s * 0.72);
        dummy.updateMatrix();
        canopySideARef.current!.setMatrixAt(i, dummy.matrix);
        canopySideARef.current!.setColorAt(i, tr.col);

        // Side lobe B
        dummy.position.set(tr.x + ca * 0.9 * tr.s, tr.y + 2.6 * tr.s, tr.z + sa * 0.85 * tr.s);
        dummy.scale.set(tr.s * 0.68, tr.s * 0.65, tr.s * 0.68);
        dummy.updateMatrix();
        canopySideBRef.current!.setMatrixAt(i, dummy.matrix);
        canopySideBRef.current!.setColorAt(i, tr.col);
      });
      trunkRef.current.instanceMatrix.needsUpdate = true;
      canopyMainRef.current.instanceMatrix.needsUpdate = true;
      canopySideARef.current.instanceMatrix.needsUpdate = true;
      canopySideBRef.current.instanceMatrix.needsUpdate = true;
      if (canopyMainRef.current.instanceColor) canopyMainRef.current.instanceColor.needsUpdate = true;
      if (canopySideARef.current.instanceColor) canopySideARef.current.instanceColor.needsUpdate = true;
      if (canopySideBRef.current.instanceColor) canopySideBRef.current.instanceColor.needsUpdate = true;
    }

    if (bushRef.current) {
      bushes.forEach((b, i) => {
        dummy.position.set(b.x, b.y, b.z);
        dummy.rotation.set(0, b.yaw, 0);
        dummy.scale.set(b.sx, b.sy, b.sz);
        dummy.updateMatrix();
        bushRef.current!.setMatrixAt(i, dummy.matrix);
        bushRef.current!.setColorAt(i, b.col);
      });
      bushRef.current.instanceMatrix.needsUpdate = true;
      if (bushRef.current.instanceColor) bushRef.current.instanceColor.needsUpdate = true;
    }

    if (boulderRef.current) {
      boulders.forEach((r, i) => {
        dummy.position.set(r.x, r.y, r.z);
        dummy.rotation.set(0.1, r.yaw, 0.08);
        dummy.scale.set(r.sx, r.sy, r.sz);
        dummy.updateMatrix();
        boulderRef.current!.setMatrixAt(i, dummy.matrix);
      });
      boulderRef.current.instanceMatrix.needsUpdate = true;
    }

    if (butterflyLRef.current && butterflyRRef.current) {
      butterflies.forEach((bf, i) => {
        butterflyLRef.current!.setColorAt(i, bf.col);
        butterflyRRef.current!.setColorAt(i, bf.col);
      });
      if (butterflyLRef.current.instanceColor) butterflyLRef.current.instanceColor.needsUpdate = true;
      if (butterflyRRef.current.instanceColor) butterflyRRef.current.instanceColor.needsUpdate = true;
    }
  }, [boulders, bushes, butterflies, dummy, groves]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const L = sim.clock.sampleLighting();

    // Trail lanterns gently glow as twilight/night approaches
    lanternBulbsRef.current.forEach((m) => {
      if (m) m.emissiveIntensity = 0.25 + L.lanternIntensity * 1.45;
    });

    // Fluttering butterflies
    if (butterflyLRef.current && butterflyRRef.current) {
      for (let i = 0; i < butterflies.length; i++) {
        const bf = butterflies[i];
        const ang = t * bf.speed + bf.phase;
        const x = bf.bx + Math.sin(ang) * bf.r;
        const z = bf.bz + Math.sin(ang * 2) * (bf.r * 0.55);
        const y = bf.by + Math.sin(ang * 2.4 + bf.phase) * 0.35;
        const flap = Math.sin(t * 14 + bf.phase) * 0.85;
        const yaw = Math.atan2(Math.cos(ang), Math.cos(ang * 2));

        dummy.position.set(x, y, z);
        dummy.rotation.set(0, yaw, flap);
        dummy.scale.set(0.16, 0.02, 0.12);
        dummy.updateMatrix();
        butterflyLRef.current.setMatrixAt(i, dummy.matrix);

        dummy.rotation.set(0, yaw, -flap);
        dummy.updateMatrix();
        butterflyRRef.current.setMatrixAt(i, dummy.matrix);
      }
      butterflyLRef.current.instanceMatrix.needsUpdate = true;
      butterflyRRef.current.instanceMatrix.needsUpdate = true;
    }

    // Gliding flock birds
    if (birdRef.current) {
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        const ang = t * b.speed + b.phase;
        const x = b.cx + Math.cos(ang) * b.rad;
        const z = b.cz + Math.sin(ang) * b.rad;
        const y = b.alt + Math.sin(t * 1.2 + b.phase) * 0.9;
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, -ang, Math.sin(t * 5.2 + b.phase) * 0.18);
        dummy.scale.set(1.15, 0.12, 0.38);
        dummy.updateMatrix();
        birdRef.current.setMatrixAt(i, dummy.matrix);
      }
      birdRef.current.instanceMatrix.needsUpdate = true;
    }

    // Drifting ambient pollen / starlight motes
    if (moteRef.current) {
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        dummy.position.set(
          m.bx + Math.sin(t * m.speed + m.phase) * 1.4,
          m.by + Math.cos(t * m.speed * 0.7 + m.phase) * 0.65,
          m.bz + Math.cos(t * m.speed + m.phase) * 1.4
        );
        dummy.rotation.set(0, 0, 0);
        const s = 0.7 + Math.sin(t * 2.1 + m.phase) * 0.35;
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        moteRef.current.setMatrixAt(i, dummy.matrix);
      }
      moteRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="ValleyLifeLayer">
      {/* 78 Mid-Ground Multi-Cluster Grove Trees (instanced for smooth 60fps) */}
      <instancedMesh ref={trunkRef} args={[undefined, undefined, groves.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.19, 0.36, 2.4, 8]} />
        <meshStandardMaterial color="#734E36" bumpMap={bark.bumpMap} bumpScale={0.04} roughnessMap={bark.roughnessMap} roughness={0.94} />
      </instancedMesh>
      <instancedMesh ref={canopyMainRef} args={[undefined, undefined, groves.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.62, 1]} />
        <meshStandardMaterial roughness={0.86} />
      </instancedMesh>
      <instancedMesh ref={canopySideARef} args={[undefined, undefined, groves.length]} castShadow>
        <dodecahedronGeometry args={[1.38, 1]} />
        <meshStandardMaterial roughness={0.86} />
      </instancedMesh>
      <instancedMesh ref={canopySideBRef} args={[undefined, undefined, groves.length]} castShadow>
        <dodecahedronGeometry args={[1.35, 1]} />
        <meshStandardMaterial roughness={0.86} />
      </instancedMesh>

      {/* 96 Layered Shrub & Bush Clusters */}
      <instancedMesh ref={bushRef} args={[undefined, undefined, bushes.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial roughness={0.88} />
      </instancedMesh>

      {/* 64 PBR Stone Boulders */}
      <instancedMesh ref={boulderRef} args={[undefined, undefined, boulders.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.0, 1]} />
        <meshStandardMaterial color="#A9A398" map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.04} roughness={0.9} />
      </instancedMesh>

      {/* 28 Fluttering Pastel Butterflies */}
      <instancedMesh ref={butterflyLRef} args={[undefined, undefined, BUTTERFLY_COUNT]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial />
      </instancedMesh>
      <instancedMesh ref={butterflyRRef} args={[undefined, undefined, BUTTERFLY_COUNT]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial />
      </instancedMesh>

      {/* 14 Gliding Sky Birds */}
      <instancedMesh ref={birdRef} args={[undefined, undefined, BIRD_COUNT]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#FAF6F0" roughness={0.85} />
      </instancedMesh>

      {/* 110 Drifting Ambient Pollen / Starlight Motes */}
      <instancedMesh ref={moteRef} args={[undefined, undefined, MOTE_COUNT]}>
        <sphereGeometry args={[0.065, 6, 5]} />
        <meshBasicMaterial color="#FFF6C4" transparent opacity={0.62} depthWrite={false} />
      </instancedMesh>

      {/* 8 Wooden Trail Guide Lanterns pointing outward to Cloudberry Hill, Moonlight Falls, Blossom Grove & Starlight Ridge */}
      {TRAIL_LANTERNS.map(([lx, lz], i) => {
        const ly = getTerrainHeight(lx, lz);
        return (
          <group key={i} position={[lx, ly, lz]}>
            <mesh position={[0, 1.0, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.085, 2.0, 7]} />
              <meshStandardMaterial map={walnut.map} roughness={0.86} />
            </mesh>
            <mesh position={[0, 2.05, 0]}>
              <boxGeometry args={[0.28, 0.34, 0.28]} />
              <meshStandardMaterial
                ref={(el) => { lanternBulbsRef.current[i] = el; }}
                color="#FFF5D4"
                emissive="#FFBE66"
                emissiveIntensity={0.45}
              />
            </mesh>
            <mesh position={[0, 2.28, 0]}>
              <coneGeometry args={[0.26, 0.18, 4]} />
              <meshPhysicalMaterial color="#DFB86C" metalness={0.88} roughness={0.28} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
