import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight, WORLD_HALF_SIZE } from '../../game/world/TerrainHeightfield';
import type { SimulationEngine } from '../../game/core/SimulationEngine';
import { ExplorableStructures } from './ExplorableStructures';
import { CrystalLake } from './CrystalLake';
import { ValleyRichness } from './ValleyRichness';
import { CocoaMagic } from './CocoaMagic';
import { EnchantedLandmarks } from './EnchantedLandmarks';
import { GrandOuterZones } from './GrandOuterZones';
import { ValleyLifeLayer } from './ValleyLifeLayer';
import { SkyDomeShader } from './SkyDomeShader';
import { StylizedGrassField } from './StylizedGrassField';
import { GroundContactShadows } from './GroundContactShadows';
import { GlbWorldLayer } from './GlbWorldLayer';
import { preloadWorldModels } from './GlbProps';
import { getBarkPBR, getCedarPBR, getMeadowPBR, getStonePBR, getWalnutPBR } from './pbrTextures';
import type { ChocolateDef } from '../../game/world/InteractablesRegistry';

const GRASS_COUNT = 520;
const FLOWER_COUNT = 140;
const RAIN_COUNT = 220;
const FIREFLY_COUNT = 14;
const STAR_COUNT = 520;

interface LivingValleyProps {
  sim: SimulationEngine;
  perspective?: import('../camera/HybridCamera').CameraPerspective;
  onChocolateCollect: (choco: ChocolateDef, count: number) => void;
}

/**
 * Phase R3 — "Soft Storybook Sanctuary" Valley:
 * - Natural rolling valley bowl + distant layered horizon hills
 * - Cobblestone paths linking all 6 zones + curved wooden pond arch bridge
 * - Recessed sandy-pebble Pond with visible lily pads, lotus blooms, river boulders & reeds
 * - Multi-cluster fluffy tree canopies (blended greens + wisteria/blossom accents)
 * - Crossed multi-blade instanced grass tufts (wind-responsive, zero per-frame allocations)
 * - Warm path lantern posts & richer 520-star deep indigo night sky
 */
export function LivingValley({ sim, perspective = 'third', onChocolateCollect }: LivingValleyProps) {
  useEffect(() => {
    preloadWorldModels();
  }, []);
  const skyColor = useRef(new THREE.Color());
  const fogColor = useRef(new THREE.Color());
  const sunCol = useRef(new THREE.Color());
  const hemiTopCol = useRef(new THREE.Color());
  const hemiBotCol = useRef(new THREE.Color());

  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const moonRef = useRef<THREE.DirectionalLight>(null);
  const bgRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const sunMeshRef = useRef<THREE.Mesh>(null);
  const moonMeshRef = useRef<THREE.Mesh>(null);
  const starsMatRef = useRef<THREE.PointsMaterial>(null);

  const grassARef = useRef<THREE.InstancedMesh>(null);
  const grassBRef = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);
  const stonesRef = useRef<THREE.InstancedMesh>(null);
  const rainRef = useRef<THREE.InstancedMesh>(null);
  const fireflyRef = useRef<THREE.InstancedMesh>(null);
  const fireflyMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const rainMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const cloudsRef = useRef<THREE.Group>(null);
  const treesGroupRef = useRef<THREE.Group>(null);
  const lanternBulbRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const gardenBloomRefs = useRef<(THREE.Group | null)[]>([]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const meadow = useMemo(() => getMeadowPBR(), []);
  const stone = useMemo(() => getStonePBR(), []);
  const walnut = useMemo(() => getWalnutPBR(), []);
  const cedar = useMemo(() => getCedarPBR(), []);
  const bark = useMemo(() => getBarkPBR(), []);

  // Smoothly blended terrain matching the Soft Storybook 60-30-10 palette
  const terrainGeo = useMemo(() => {
    const size = WORLD_HALF_SIZE * 2;
    const g = new THREE.PlaneGeometry(size, size, 128, 128);
    g.rotateX(-Math.PI * 0.5);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const grassSage = new THREE.Color('#478A40');
    const grassClover = new THREE.Color('#579E46');
    const grassWarm = new THREE.Color('#6BB050');
    const sandShore = new THREE.Color('#D4C19C');
    const pathEarth = new THREE.Color('#BFA378');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, getTerrainHeight(x, z));

      const n = Math.sin(x * 0.14 + z * 0.11) * 0.5 + 0.5;
      tmp.copy(n > 0.66 ? grassWarm : n > 0.3 ? grassClover : grassSage);

      // Gentle sandy shore hugging the carved lake rim (9.0m..11.2m)
      const pondD = Math.hypot(x - 15.5, z - 9.5);
      if (pondD < 11.4) {
        const blend = Math.max(0, 1 - Math.max(0, pondD - 8.6) / 2.8);
        tmp.lerp(sandShore, blend * 0.85);
      }

      // Soft warm packed-earth trails linking all zones
      const onHomePath = x < 1 && x > -14.5 && z < 1 && z > -10 && Math.abs(z + 0.64 * x) / 1.19 < 1.35;
      const onLookoutPath = Math.abs(x) < 1.4 && z < 0.5 && z > -21.5;
      const onGardenPath = x < 0.5 && x > -11.5 && z > -0.5 && z < 10.5 && Math.abs(z + 0.9 * x) < 1.4;
      const onPondPath = x > 0 && x < 10.5 && z > -0.5 && z < 7.5 && Math.abs(z - 0.55 * x) < 1.35;
      if (onHomePath || onLookoutPath || onGardenPath || onPondPath) {
        tmp.lerp(pathEarth, 0.62);
      }

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  // Winding cobblestone stepping-stones connecting zones + Lookout stone steps
  const steppingStones = useMemo(() => {
    const out: { x: number; y: number; z: number; sx: number; sz: number; yaw: number }[] = [];
    const addTrail = (ax: number, az: number, bx: number, bz: number, count: number, wobble = 0.25) => {
      for (let i = 0; i < count; i++) {
        const t = i / Math.max(1, count - 1);
        const x = ax + (bx - ax) * t + Math.sin(t * Math.PI * 2) * wobble;
        const z = az + (bz - az) * t;
        // Never place stepping stones through the central meadow picnic blanket!
        if (Math.abs(x) < 3.0 && Math.abs(z) < 2.3) continue;
        out.push({ x, y: getTerrainHeight(x, z) + 0.04, z, sx: 0.62 + (i % 3) * 0.12, sz: 0.48 + ((i + 1) % 3) * 0.1, yaw: i * 0.7 });
      }
    };
    addTrail(-1.8, -1.2, -11.5, -7.8, 9, 0.4);   // Meadow → Cozy Home
    addTrail(0, -1.8, 0, -19.2, 12, 0.12);       // Meadow → Lookout stone steps
    addTrail(-1.5, 1.4, -9.2, 8.6, 8, 0.35);     // Meadow → Garden
    addTrail(1.8, 0.8, 7.6, 4.6, 6, 0.28);       // Meadow → Lake Bridge
    addTrail(-14.5, 13.0, -30.5, 22.8, 12, 0.6); // Garden → Cocoa Meadow
    addTrail(18.5, -14.5, 32.0, -23.5, 11, 0.5); // Woodland → Crystal Arch
    addTrail(-16.5, -14.5, -25.5, -28.5, 11, 0.5); // Home → Starlight Orchard
    addTrail(-2.2, 4.5, -5.8, 19.5, 10, 0.4);    // Meadow → Wishing Well
    addTrail(24.0, 14.0, 53.5, 25.5, 14, 0.7);   // Lake → Cloudberry Hill
    addTrail(-26.0, -4.0, -51.0, -11.5, 13, 0.65); // West → Moonlight Falls
    addTrail(2.5, 20.0, 9.5, 55.5, 16, 0.65);    // South → Blossom Grove
    addTrail(0.0, -27.0, 0.0, -59.0, 15, 0.3);   // Lookout → Starlight Ridge
    return out;
  }, []);

  // Crossed multi-blade grass tufts (kept off cobblestone paths & pond)
  const grassData = useMemo(() => {
    const out: { x: number; y: number; z: number; s: number; phase: number; yaw: number }[] = [];
    let s = 1337;
    const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < GRASS_COUNT; i++) {
      const a = rand() * Math.PI * 2;
      const r = 2.0 + Math.sqrt(rand()) * 27.5;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (Math.hypot(x - 15.5, z - 9.5) < 10.6) continue;
      if (Math.hypot(x + 14, z + 11.5) < 4.2) continue;
      if (Math.abs(x) < 1.6 && z < 0.5 && z > -20.5) continue;
      if (x < 0.5 && x > -12.5 && z < 0.5 && z > -9 && Math.abs(z + 0.64 * x) / 1.19 < 1.55) continue;
      if (x < 0.5 && x > -10.5 && z > 0 && z < 9.5 && Math.abs(z + 0.9 * x) < 1.6) continue;
      if (x > 0 && x < 9.5 && z > -0.5 && z < 6.5 && Math.abs(z - 0.55 * x) < 1.5) continue;
      out.push({ x, y: getTerrainHeight(x, z), z, s: 0.72 + rand() * 0.62, phase: rand() * 6.28, yaw: rand() * Math.PI });
    }
    return out;
  }, []);

  const flowerData = useMemo(() => {
    const pal = [
      new THREE.Color('#FFFDF5'),
      new THREE.Color('#FFE27A'),
      new THREE.Color('#C4A2FF'),
      new THREE.Color('#FFB8D8'),
    ];
    const out: { x: number; y: number; z: number; s: number; phase: number; col: THREE.Color }[] = [];
    let s = 4242;
    const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < FLOWER_COUNT; i++) {
      const a = rand() * Math.PI * 2;
      const r = 2.2 + Math.sqrt(rand()) * 22.5;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (Math.hypot(x - 15.5, z - 9.5) < 10.8) continue;
      if (Math.hypot(x + 14, z + 11.5) < 4.1) continue;
      out.push({ x, y: getTerrainHeight(x, z), z, s: 0.45 + rand() * 0.25, phase: rand() * 6.28, col: pal[i % pal.length] });
    }
    return out;
  }, []);

  const rainData = useMemo(() => {
    const out: { x: number; y: number; z: number; speed: number }[] = [];
    let s = 9001;
    const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < RAIN_COUNT; i++) {
      out.push({ x: (rand() - 0.5) * 44, y: rand() * 18, z: (rand() - 0.5) * 44, speed: 14 + rand() * 6 });
    }
    return out;
  }, []);

  const fireflyData = useMemo(() => {
    const out: { bx: number; by: number; bz: number; phase: number }[] = [];
    let s = 777;
    const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < FIREFLY_COUNT; i++) {
      const nearPond = i % 2 === 0;
      const bx = nearPond ? 13 + (rand() - 0.5) * 14 : (rand() - 0.5) * 28;
      const bz = nearPond ? 8 + (rand() - 0.5) * 14 : (rand() - 0.5) * 24;
      out.push({ bx, by: getTerrainHeight(bx, bz) + 0.9 + rand() * 2.2, bz, phase: rand() * 6.28 });
    }
    return out;
  }, []);

  // Brighter, denser 520-star night sky dome
  const starsGeo = useMemo(() => {
    const pos = new Float32Array(STAR_COUNT * 3);
    let s = 555;
    const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < STAR_COUNT; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = 0.08 + rand() * Math.PI * 0.42;
      const r = 64;
      pos[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
      pos[i * 3 + 1] = Math.cos(phi) * r + 4;
      pos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, []);

  const cloudSpecs = useMemo<[number, number, number, number][]>(
    () => [
      [-26, 17, -28, 2.2], [-10, 19, -32, 2.6], [10, 16, -26, 2.1],
      [28, 18, -22, 2.3], [-22, 16, 4, 1.9], [22, 17, 6, 2.0],
      [-6, 20, -14, 2.4], [14, 19, -12, 1.8], [-18, 18, 22, 2.0],
    ],
    []
  );

  // Soft layered storybook trees (mix of fluffy oaks, wisteria blossoms & pines)
  const trees = useMemo<[number, number, number, 'oak' | 'blossom' | 'pine'][]>(
    () => [
      [14.5, -11, 1.25, 'oak'], [21.5, -8.5, 1.15, 'pine'], [11.2, -16.8, 1.2, 'oak'],
      [22.8, -17.0, 1.32, 'pine'], [23.2, -13.0, 1.1, 'blossom'], [9.4, -18.5, 1.15, 'oak'],
      [-22, -16, 1.25, 'pine'], [-25, -8, 1.14, 'oak'], [-21.5, 2.5, 1.12, 'blossom'],
      [-19, 16, 1.18, 'oak'], [24, 14, 1.2, 'pine'], [22.5, 2.0, 1.08, 'blossom'],
      [-8.5, -24, 1.22, 'oak'], [8.5, -24, 1.22, 'pine'], [-16.5, -5.5, 0.92, 'blossom'],
    ],
    []
  );

  // 3 tasteful lantern posts (clean, calm nighttime ambience without clutter!)
  const lanternPosts: [number, number][] = useMemo(
    () => [
      [-6.8, -4.6],  // Cozy Home trail
      [5.8, 1.8],    // Lake Bridge trail
      [-2.3, -13.4], // Lookout steps
    ],
    []
  );

  const horizonHills: [number, number, number, number, number][] = useMemo(
    () => [
      [0, -122, 62, 22, 34], [-86, -104, 52, 18, 32], [88, -102, 54, 19, 34],
      [-124, -12, 46, 17, 42], [124, -10, 48, 18, 42], [-88, 104, 54, 17, 34],
      [88, 102, 56, 18, 34], [0, 124, 66, 17, 34],
    ],
    []
  );

  // Distant pine & oak silhouettes perched cleanly on top of the horizon hills
  const hillTrees = useMemo(() => {
    const out: { x: number; y: number; z: number; s: number; pine: boolean; col: string }[] = [];
    let seed = 31415;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    horizonHills.forEach(([cx, cz, rx, ry, rz], hi) => {
      const count = hi % 2 === 0 ? 7 : 6;
      for (let j = 0; j < count; j++) {
        const u = (rand() - 0.5) * 1.15;
        const v = (rand() - 0.5) * 0.9;
        const sq = u * u + v * v;
        if (sq > 0.78) continue;
        const y = -2.2 + ry * Math.sqrt(Math.max(0.05, 1 - sq)) - 0.25;
        const x = cx + u * rx;
        const z = cz + v * rz;
        const pine = (hi + j) % 2 === 0;
        const col = pine
          ? (j % 3 === 0 ? '#4B8652' : '#56945A')
          : (j % 4 === 0 ? '#9EC8A0' : j % 3 === 0 ? '#6EA864' : '#5F995B');
        out.push({ x, y, z, s: 1.5 + rand() * 1.15, pine, col });
      }
    });
    return out;
  }, [horizonHills]);

  // Shrub / bush clusters tucked around trees, rocks, fences & empty valley pockets
  const shrubs = useMemo<[number, number, number, string][]>(
    () => [
      [-10.4, -13.2, 0.95, '#5FA354'], [-17.4, -10.8, 1.05, '#6DB360'], [-16.5, -13.2, 0.85, '#E4C2EC'],
      [13.4, -9.2, 1.05, '#579A52'], [16.8, -11.4, 0.9, '#69AD5C'], [10.8, -12.6, 0.82, '#5FA354'],
      [-14.2, 8.8, 1.0, '#62A858'], [-8.2, 12.6, 0.9, '#D8B2EC'], [-15.4, 14.0, 0.95, '#589D50'],
      [4.5, -11.5, 0.88, '#66AC5C'], [-6.2, -16.8, 0.95, '#5EA254'], [5.8, -17.2, 1.0, '#6FB462'],
      [2.2, 11.4, 0.92, '#68AE5E'], [-1.8, 13.8, 0.85, '#F0CBE4'], [6.4, 15.8, 1.0, '#599C50'],
      [-7.8, 18.2, 1.05, '#65A85A'], [18.5, -2.5, 0.95, '#5E9F54'], [-19.5, -2.2, 1.0, '#6CB260'],
      [15.8, 16.5, 0.9, '#62A658'], [-14.8, 17.5, 0.95, '#E5C6EE'],
    ],
    []
  );

  // Mossy Woodland boulders & south-meadow resting stones to anchor empty expanses
  const scatterRocks = useMemo<[number, number, number][]>(
    () => [
      [12.4, -10.4, 0.72], [18.4, -10.6, 0.85], [-18.2, 8.4, 0.76],
      [-5.6, 16.8, 0.65], [3.6, 16.2, 0.8], [16.8, 17.8, 0.74],
      [-8.2, -18.5, 0.7], [8.8, -19.2, 0.82], [19.8, -1.5, 0.62],
    ],
    []
  );

  // Wooden fairy-ring mushroom spots for Woodland & south-west grove
  const mushroomSpots = useMemo<[number, number][]>(
    () => [[14.2, -13.2], [15.8, -12.6], [14.9, -14.4], [-18.8, 10.6], [-17.8, 11.2], [5.2, -13.2]],
    []
  );

  useEffect(() => {
    if (flowerRef.current) {
      flowerData.forEach((f, i) => flowerRef.current!.setColorAt(i, f.col));
      if (flowerRef.current.instanceColor) flowerRef.current.instanceColor.needsUpdate = true;
    }
    if (stonesRef.current) {
      steppingStones.forEach((s, i) => {
        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(0, s.yaw, 0);
        dummy.scale.set(s.sx, 0.14, s.sz);
        dummy.updateMatrix();
        stonesRef.current!.setMatrixAt(i, dummy.matrix);
      });
      stonesRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [dummy, flowerData, steppingStones]);

  useEffect(() => () => {
    terrainGeo.dispose();
    starsGeo.dispose();
  }, [terrainGeo, starsGeo]);

  useFrame((state, rawDelta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(rawDelta, 0.05);
    const L = sim.clock.sampleLighting();
    const W = sim.weather.state;

    const overcast = 1 - W.cloudCover * 0.28;
    skyColor.current.setRGB(
      L.sky.r * overcast,
      L.sky.g * overcast,
      L.sky.b * (0.94 + (overcast - 0.94) * 0.6),
      THREE.SRGBColorSpace
    );
    fogColor.current.setRGB(L.fog.r * overcast, L.fog.g * overcast, L.fog.b * overcast, THREE.SRGBColorSpace);
    sunCol.current.setRGB(L.sunColor.r, L.sunColor.g, L.sunColor.b, THREE.SRGBColorSpace);
    hemiTopCol.current.setRGB(L.hemiTop.r * overcast, L.hemiTop.g * overcast, L.hemiTop.b * overcast, THREE.SRGBColorSpace);
    hemiBotCol.current.setRGB(L.hemiBot.r, L.hemiBot.g, L.hemiBot.b, THREE.SRGBColorSpace);

    if (bgRef.current) bgRef.current.copy(skyColor.current);
    if (fogRef.current) fogRef.current.color.copy(fogColor.current);
    if (hemiRef.current) {
      hemiRef.current.color.copy(hemiTopCol.current);
      hemiRef.current.groundColor.copy(hemiBotCol.current);
      hemiRef.current.intensity = L.hemiIntensity * 0.56;
    }
    if (sunRef.current) {
      sunRef.current.position.set(L.sunPos[0], L.sunPos[1], L.sunPos[2]);
      sunRef.current.color.copy(sunCol.current);
      sunRef.current.intensity = Math.max(0.35, L.sunIntensity * 1.28 * (1 - W.cloudCover * 0.34));
    }
    if (moonRef.current) {
      moonRef.current.position.set(L.moonPos[0], L.moonPos[1], L.moonPos[2]);
      moonRef.current.intensity = L.moonIntensity;
    }
    if (sunMeshRef.current) {
      sunMeshRef.current.position.set(L.sunPos[0] * 1.6, L.sunPos[1] * 1.5, L.sunPos[2] * 1.6);
      sunMeshRef.current.visible = L.sunPos[1] > -2;
    }
    if (moonMeshRef.current) {
      moonMeshRef.current.position.set(L.moonPos[0] * 1.6, L.moonPos[1] * 1.5, L.moonPos[2] * 1.6);
      moonMeshRef.current.visible = L.moonPos[1] > -2;
    }
    if (starsMatRef.current) {
      starsMatRef.current.opacity = Math.max(0, L.fireflyAlpha * 0.98 * (1 - W.cloudCover * 0.65));
    }
    lanternBulbRefs.current.forEach((m, i) => {
      if (!m) return;
      const on = sim.lanternsOn[i] !== false;
      m.emissiveIntensity = on ? 0.22 + L.lanternIntensity * 0.65 : 0.0;
      m.color.set(on ? '#FFF6D6' : '#96928A');
    });
    gardenBloomRefs.current.forEach((g, i) => {
      if (!g) return;
      const stage = sim.gardenGrowth[i] ?? 1;
      const s = 0.52 + stage * 0.32;
      g.scale.set(s, s, s);
    });

    // Wind-responsive crossed multi-blade grass tufts
    if (grassARef.current && grassBRef.current) {
      const swayAmp = 0.09 + W.windStrength * 0.34;
      for (let i = 0; i < grassData.length; i++) {
        const g = grassData[i];
        const rx = Math.sin(t * (1.8 + W.windStrength * 2.2) + g.phase) * swayAmp;
        dummy.position.set(g.x, g.y + 0.16 * g.s, g.z);
        dummy.rotation.set(rx, g.yaw, 0.14);
        dummy.scale.set(g.s, g.s, g.s);
        dummy.updateMatrix();
        grassARef.current.setMatrixAt(i, dummy.matrix);
        dummy.rotation.set(rx * 0.85, g.yaw + Math.PI * 0.45, -0.14);
        dummy.updateMatrix();
        grassBRef.current.setMatrixAt(i, dummy.matrix);
      }
      grassARef.current.instanceMatrix.needsUpdate = true;
      grassBRef.current.instanceMatrix.needsUpdate = true;
    }

    if (flowerRef.current) {
      const swayAmp = 0.05 + W.windStrength * 0.22;
      for (let i = 0; i < flowerData.length; i++) {
        const f = flowerData[i];
        dummy.position.set(f.x, f.y + 0.04, f.z);
        dummy.rotation.set(Math.sin(t * 2.0 + f.phase) * swayAmp, 0, Math.cos(t * 1.7 + f.phase) * swayAmp);
        dummy.scale.set(f.s * 0.65, f.s * 0.32, f.s * 0.65);
        dummy.updateMatrix();
        flowerRef.current.setMatrixAt(i, dummy.matrix);
      }
      flowerRef.current.instanceMatrix.needsUpdate = true;
    }

    if (treesGroupRef.current) {
      const wAmp = 0.012 + W.windStrength * 0.04;
      treesGroupRef.current.children.forEach((child, idx) => {
        child.rotation.z = Math.sin(t * 1.25 + idx * 0.9) * wAmp;
      });
    }

    if (cloudsRef.current) {
      const cSpeed = 0.25 + W.windStrength * 0.85;
      cloudsRef.current.children.forEach((c, idx) => {
        c.position.x += cSpeed * dt;
        if (c.position.x > 42) c.position.x = -42;
        const sc = cloudSpecs[idx][3] * (0.75 + W.cloudCover * 0.65);
        c.scale.set(sc, sc * 0.72, sc * 0.9);
      });
    }

    if (rainRef.current && rainMatRef.current) {
      rainMatRef.current.opacity = W.rainIntensity * 0.55;
      rainRef.current.visible = W.rainIntensity > 0.04;
      if (rainRef.current.visible) {
        const px = sim.player.x;
        const pz = sim.player.z;
        for (let i = 0; i < rainData.length; i++) {
          const r = rainData[i];
          r.y -= r.speed * dt;
          if (r.y < 0) r.y = 18;
          dummy.position.set(px + r.x, r.y, pz + r.z);
          dummy.rotation.set(0, 0, W.windStrength * 0.14);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          rainRef.current.setMatrixAt(i, dummy.matrix);
        }
        rainRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (fireflyRef.current && fireflyMatRef.current) {
      fireflyMatRef.current.opacity = L.fireflyAlpha * (1 - W.rainIntensity * 0.7);
      fireflyRef.current.visible = fireflyMatRef.current.opacity > 0.04;
      if (fireflyRef.current.visible) {
        for (let i = 0; i < fireflyData.length; i++) {
          const f = fireflyData[i];
          dummy.position.set(
            f.bx + Math.sin(t * 0.7 + f.phase) * 1.1,
            f.by + Math.sin(t * 1.5 + f.phase) * 0.35,
            f.bz + Math.cos(t * 0.6 + f.phase) * 1.1
          );
          dummy.scale.setScalar(0.75 + Math.sin(t * 3.8 + f.phase) * 0.35);
          dummy.updateMatrix();
          fireflyRef.current.setMatrixAt(i, dummy.matrix);
        }
        fireflyRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group name="LivingValleyR3">
      <color ref={bgRef} attach="background" args={['#C2E6FF']} />
      <fog ref={fogRef} attach="fog" args={['#D6EEFF', 56, 230]} />
      <SkyDomeShader sim={sim} />

      <hemisphereLight ref={hemiRef} args={['#94CBFF', '#3A6B30', 0.58]} />
      <directionalLight
        ref={sunRef}
        position={[18, 20, 14]}
        intensity={2.65}
        color="#FFF0CC"
        castShadow
        shadow-mapSize-width={typeof window !== 'undefined' && window.innerWidth <= 768 ? 1024 : 1536}
        shadow-mapSize-height={typeof window !== 'undefined' && window.innerWidth <= 768 ? 1024 : 1536}
        shadow-camera-near={2}
        shadow-camera-far={90}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
      />
      <directionalLight ref={moonRef} position={[-14, 18, -14]} intensity={0} color="#A8B8FF" />

      {/* Sun, Moon & Brighter 520-Star Sky Dome */}
      <mesh ref={sunMeshRef} position={[20, 22, -26]}>
        <sphereGeometry args={[2.9, 18, 14]} />
        <meshBasicMaterial color="#FFF6CC" />
      </mesh>
      <mesh ref={moonMeshRef} position={[-20, 22, -26]} visible={false}>
        <sphereGeometry args={[2.3, 18, 14]} />
        <meshBasicMaterial color="#ECE8FF" />
      </mesh>
      <points geometry={starsGeo}>
        <pointsMaterial ref={starsMatRef} color="#FFFCEB" size={0.62} transparent opacity={0} sizeAttenuation />
      </points>

      {/* Distant Rolling Valley Horizon Hills + Stylized Trees & Boulders */}
      <group>
        {horizonHills.map(([x, z, rx, ry, rz], i) => (
          <mesh key={i} position={[x, -2.2, z]} scale={[rx, ry, rz]}>
            <sphereGeometry args={[1, 20, 14]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#69A46B' : '#73AE74'} roughness={0.96} />
          </mesh>
        ))}
        {hillTrees.map((ht, i) => (
          <group key={i} position={[ht.x, ht.y, ht.z]} scale={ht.s}>
            <mesh position={[0, 0.7, 0]}>
              <cylinderGeometry args={[0.16, 0.24, 1.5, 5]} />
              <meshStandardMaterial color="#684A38" roughness={0.95} />
            </mesh>
            {ht.pine ? (
              <>
                <mesh position={[0, 1.9, 0]}>
                  <coneGeometry args={[1.05, 2.2, 6]} />
                  <meshStandardMaterial color={ht.col} roughness={0.94} />
                </mesh>
                <mesh position={[0, 3.0, 0]}>
                  <coneGeometry args={[0.78, 1.8, 6]} />
                  <meshStandardMaterial color={ht.col} roughness={0.92} />
                </mesh>
              </>
            ) : (
              <mesh position={[0, 2.0, 0]} scale={[1.15, 0.9, 1.1]}>
                <dodecahedronGeometry args={[1.18, 1]} />
                <meshStandardMaterial color={ht.col} roughness={0.92} />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* Drifting Sunlit Multi-Puff Storybook Clouds */}
      <group ref={cloudsRef}>
        {cloudSpecs.map(([x, y, z, s], i) => (
          <group key={i} position={[x, y, z]} scale={s}>
            <mesh><sphereGeometry args={[1.6, 14, 10]} /><meshStandardMaterial color="#FFFFFF" roughness={0.94} /></mesh>
            <mesh position={[-1.35, -0.26, 0.1]} scale={[0.82, 0.68, 0.85]}><sphereGeometry args={[1.38, 12, 10]} /><meshStandardMaterial color="#F2F7FF" roughness={0.95} /></mesh>
            <mesh position={[1.4, -0.22, -0.1]} scale={[0.85, 0.7, 0.84]}><sphereGeometry args={[1.34, 12, 10]} /><meshStandardMaterial color="#FFFDF8" roughness={0.95} /></mesh>
            <mesh position={[0.15, 0.58, 0]} scale={[0.76, 0.6, 0.72]}><sphereGeometry args={[1.15, 12, 10]} /><meshStandardMaterial color="#FFFFFF" roughness={0.92} /></mesh>
          </group>
        ))}
      </group>

      {/* Connected Valley Terrain & Cobblestone Paths with PBR micro-relief */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          vertexColors
          bumpMap={meadow.bumpMap}
          bumpScale={0.045}
          roughnessMap={meadow.roughnessMap}
          roughness={0.94}
        />
      </mesh>
      <instancedMesh ref={stonesRef} args={[undefined, undefined, steppingStones.length]} receiveShadow castShadow>
        <cylinderGeometry args={[0.7, 0.76, 1, 9]} />
        <meshStandardMaterial
          color="#D6CCB9"
          map={stone.map}
          bumpMap={stone.bumpMap}
          bumpScale={0.035}
          roughnessMap={stone.roughnessMap}
          roughness={0.9}
        />
      </instancedMesh>

      {/* Wind-Swaying Curved GLSL Grass Blades with Root-to-Tip Ambient Occlusion */}
      <StylizedGrassField
        sim={sim}
        count={typeof window !== 'undefined' && window.innerWidth <= 768 ? 720 : 1350}
      />
      <instancedMesh ref={flowerRef} args={[undefined, undefined, flowerData.length]}>
        <dodecahedronGeometry args={[0.12, 1]} />
        <meshStandardMaterial roughness={0.72} />
      </instancedMesh>

      {/* Cozy Path Lantern Posts */}
      {lanternPosts.map(([lx, lz], i) => (
        <group key={i} position={[lx, getTerrainHeight(lx, lz), lz]}>
          <mesh position={[0, 0.95, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.085, 1.9, 7]} />
            <meshStandardMaterial color="#7A5236" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.95, 0]}>
            <boxGeometry args={[0.26, 0.3, 0.26]} />
            <meshStandardMaterial
              ref={(el) => { lanternBulbRefs.current[i] = el; }}
              color="#FFF6D6"
              emissive="#FFBE55"
              emissiveIntensity={0.4}
            />
          </mesh>
          <mesh position={[0, 2.16, 0]}>
            <coneGeometry args={[0.24, 0.16, 4]} />
            <meshStandardMaterial color="#6D4958" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Phase R4 — 4 Real Explorable Hollow Structures with Furnished Interiors */}
      <ExplorableStructures sim={sim} perspective={perspective} />
      {/* Dense Instanced Soft Storybook Valley Richness */}
      <ValleyRichness sim={sim} />
      {/* Cocoa Meadow, Fountain & 16 Artisanal Chocolates */}
      <CocoaMagic sim={sim} onChocolateCollect={onChocolateCollect} />
      {/* Crystal Arch, Giant Glowing Mushrooms, Wishing Well, Rainbow Mist, Wish Lanterns & Shooting Stars */}
      <EnchantedLandmarks sim={sim} />
      {/* Four Grand Outer Magical Zones: Cloudberry Hill, Moonlight Falls, Blossom Grove, Starlight Ridge */}
      <GrandOuterZones sim={sim} />
      {/* Dense Instanced Mid-Ground Groves, Shrubs, Boulders, Butterflies, Birds, Motes & Trail Lanterns */}
      <ValleyLifeLayer sim={sim} />
      {/* Soft radial contact AO shadows grounding structures, benches, landmarks & key trees */}
      <GroundContactShadows />
      {/* Real authored CC0 stylized 3D GLB assets (trees, willows, bushes, rocks, village houses, well, market stand, cart & roaming deer) */}
      <GlbWorldLayer />

      {/* 2. OPEN MEADOW — cozy woven picnic mat, basket, teapot & crossroads signpost */}
      <group position={[0, getTerrainHeight(0, 0) + 0.04, 0]}>
        <mesh rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[4.4, 3.0]} />
          <meshStandardMaterial color="#FFF5E6" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[3.9, 2.5]} />
          <meshStandardMaterial color="#E6C2DE" roughness={0.92} />
        </mesh>
        {/* Woven Picnic Basket */}
        <group position={[1.45, 0.16, -0.78]} rotation={[0, -0.35, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.56, 0.3, 0.38]} />
            <meshStandardMaterial color="#C89458" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[0.6, 0.06, 0.42]} />
            <meshStandardMaterial color="#A87640" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.27, 0]} rotation={[0, 0, Math.PI * 0.5]}>
            <torusGeometry args={[0.14, 0.022, 6, 16, Math.PI]} />
            <meshStandardMaterial color="#8A5C36" roughness={0.9} />
          </mesh>
        </group>
        {/* Cozy Ceramic Teapot */}
        <mesh position={[0.92, 0.11, -0.62]} castShadow>
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshStandardMaterial color="#FFF6E8" roughness={0.55} />
        </mesh>
      </group>

      {/* Directional Wooden Crossroads Signpost (clearly off the paths) */}
      <group position={[2.6, getTerrainHeight(2.6, -2.8), -2.8]} rotation={[0, -0.42, 0]}>
        <mesh position={[0, 0.95, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.095, 1.9, 7]} />
          <meshStandardMaterial color="#7C543A" roughness={0.92} />
        </mesh>
        <mesh position={[0.32, 1.62, 0]} rotation={[0, 0.18, 0]} castShadow>
          <boxGeometry args={[0.95, 0.2, 0.07]} />
          <meshStandardMaterial color="#D8BC94" roughness={0.88} />
        </mesh>
        <mesh position={[-0.28, 1.32, 0.02]} rotation={[0, -0.25, 0]} castShadow>
          <boxGeometry args={[0.88, 0.2, 0.07]} />
          <meshStandardMaterial color="#CBB088" roughness={0.88} />
        </mesh>
        <mesh position={[0.22, 1.05, -0.02]} rotation={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[0.78, 0.18, 0.07]} />
          <meshStandardMaterial color="#DFC6A0" roughness={0.88} />
        </mesh>
      </group>

      {/* 3. CRYSTAL LAKE — ground-up GLSL shader water, grounded pier, rowboat, reeds & koi */}
      <CrystalLake sim={sim} />

      {/* 4. GARDEN — raised beds, lavender hedges & wooden perimeter fence */}
      <group position={[-11, getTerrainHeight(-11, 10), 10]}>
        {[[-2.1, 0], [2.1, 0]].map(([ox, oz], i) => (
          <group key={i} position={[ox, 0.14, oz]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[3.2, 0.28, 1.8]} />
              <meshStandardMaterial color="#B58152" roughness={0.92} />
            </mesh>
            <mesh position={[0, 0.15, 0]}>
              <boxGeometry args={[2.8, 0.06, 1.4]} />
              <meshStandardMaterial color="#5E4028" roughness={0.96} />
            </mesh>
            <group ref={(el) => { gardenBloomRefs.current[i] = el; }} position={[0, 0.16, 0]}>
              {[-0.85, 0, 0.85].map((sx, j) => (
                <mesh key={j} position={[sx, 0.22, 0]} castShadow>
                  <dodecahedronGeometry args={[0.28, 1]} />
                  <meshStandardMaterial color={j === 1 ? '#FFE17D' : j === 0 ? '#B794F6' : '#6CC05E'} roughness={0.8} />
                </mesh>
              ))}
            </group>
          </group>
        ))}
        {/* Rustic Storybook Low Fence bordering back & side of Garden */}
        {[[-4.2, -2.1], [-2.1, -2.1], [0, -2.1], [2.1, -2.1], [4.2, -2.1]].map(([fx, fz], i) => (
          <mesh key={i} position={[fx, 0.42, fz]} castShadow>
            <boxGeometry args={[0.14, 0.84, 0.14]} />
            <meshStandardMaterial color="#9C724E" roughness={0.92} />
          </mesh>
        ))}
        <mesh position={[0, 0.62, -2.1]} castShadow>
          <boxGeometry args={[8.5, 0.1, 0.08]} />
          <meshStandardMaterial color="#B0845C" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.36, -2.1]} castShadow>
          <boxGeometry args={[8.5, 0.1, 0.08]} />
          <meshStandardMaterial color="#B0845C" roughness={0.9} />
        </mesh>
      </group>

      {/* Cozy Wooden Benches (replaced by sculpted Bench_1.glb in GlbWorldLayer) */}
      <group visible={false}>
      {([
        [6.1, 10.6, 1.1, 0],
        [-2.0, -20.8, 0.4, 0.36],
        [-9.0, -11.2, 1.2, 0],
      ] as [number, number, number, number][]).map(([bx, bz, yaw, yBoost], i) => (
        <group key={i} position={[bx, getTerrainHeight(bx, bz) + yBoost, bz]} rotation={[0, yaw, 0]}>
          <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.55, 0.09, 0.5]} />
            <meshPhysicalMaterial
              map={cedar.map}
              bumpMap={cedar.bumpMap}
              bumpScale={0.025}
              roughness={0.62}
              clearcoat={0.32}
              clearcoatRoughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0.68, -0.22]} rotation={[0.12, 0, 0]} castShadow>
            <boxGeometry args={[1.55, 0.32, 0.08]} />
            <meshPhysicalMaterial
              map={cedar.map}
              bumpMap={cedar.bumpMap}
              bumpScale={0.025}
              roughness={0.64}
              clearcoat={0.28}
              clearcoatRoughness={0.3}
            />
          </mesh>
          {[-0.6, 0.6].map((lx, j) => (
            <mesh key={j} position={[lx, 0.17, 0]} castShadow>
              <boxGeometry args={[0.12, 0.34, 0.42]} />
              <meshStandardMaterial map={walnut.map} roughness={0.84} />
            </mesh>
          ))}
        </group>
      ))}
      </group>

      {/* Rounded Shrub / Bush Clusters (replaced by Bush_1.glb & BushBerries_1.glb in GlbWorldLayer) */}
      <group visible={false}>
        {shrubs.map(([sx, sz, s, col], i) => (
          <group key={i} position={[sx, getTerrainHeight(sx, sz), sz]} scale={s}>
            <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
              <dodecahedronGeometry args={[0.58, 1]} />
              <meshStandardMaterial color={col} roughness={0.9} />
            </mesh>
            <mesh position={[0.42, 0.28, 0.18]} castShadow>
              <dodecahedronGeometry args={[0.4, 1]} />
              <meshStandardMaterial color={col} roughness={0.9} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Mossy Woodland Boulders, Fallen Log & Fairy-Ring Mushrooms (replaced by Rock_Moss & WoodLog GLBs) */}
      <group visible={false}>
        {scatterRocks.map(([rx, rz, s], i) => (
          <mesh key={i} position={[rx, getTerrainHeight(rx, rz) + s * 0.26, rz]} scale={[1.25, 0.72, 1.0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[s, 1]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#ADA89E' : '#9C9890'} roughness={0.94} />
          </mesh>
        ))}
        {/* Fallen Mossy Log in Woodland */}
        <group position={[15.2, getTerrainHeight(15.2, -11.4) + 0.24, -11.4]} rotation={[0.04, 0.65, Math.PI * 0.5]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.26, 0.32, 2.8, 8]} />
            <meshStandardMaterial color="#7A5238" roughness={0.94} />
          </mesh>
        </group>
        {/* Whimsical Toadstool Mushrooms */}
        {mushroomSpots.map(([mx, mz], i) => (
          <group key={i} position={[mx, getTerrainHeight(mx, mz), mz]} scale={0.75 + (i % 3) * 0.22}>
            <mesh position={[0, 0.16, 0]}>
              <cylinderGeometry args={[0.06, 0.085, 0.32, 6]} />
              <meshStandardMaterial color="#F8EFE0" roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <sphereGeometry args={[0.2, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#D96A7A' : '#B589E0'} roughness={0.76} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 5. MULTI-CLUSTER FLUFFY STORYBOOK TREES (replaced by real CC0 Nature GLB trees in GlbWorldLayer) */}
      <group ref={treesGroupRef} visible={false}>
        {trees.map(([x, z, s, kind], i) => (
          <group key={i} position={[x, getTerrainHeight(x, z), z]} scale={s}>
            {/* Tapered bark-textured trunk with root flare */}
            <mesh position={[0, 1.05, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.38, 2.2, 8]} />
              <meshStandardMaterial
                color="#785136"
                bumpMap={bark.bumpMap}
                bumpScale={0.04}
                roughnessMap={bark.roughnessMap}
                roughness={0.94}
              />
            </mesh>
            {kind === 'pine' ? (
              <>
                <mesh position={[0, 2.45, 0]} scale={[1.25, 0.9, 1.25]} castShadow><dodecahedronGeometry args={[1.45, 1]} /><meshStandardMaterial color="#4D9652" roughness={0.88} /></mesh>
                <mesh position={[0, 3.6, 0]} scale={[1.0, 0.9, 1.0]} castShadow><dodecahedronGeometry args={[1.2, 1]} /><meshStandardMaterial color="#5CA85E" roughness={0.86} /></mesh>
                <mesh position={[0, 4.55, 0]} castShadow><dodecahedronGeometry args={[0.85, 1]} /><meshStandardMaterial color="#6DB868" roughness={0.84} /></mesh>
              </>
            ) : kind === 'blossom' ? (
              <>
                <mesh position={[0, 2.8, 0]} castShadow><dodecahedronGeometry args={[1.65, 1]} /><meshStandardMaterial color="#F2D0E8" roughness={0.85} /></mesh>
                <mesh position={[-0.95, 2.45, 0.45]} castShadow><dodecahedronGeometry args={[1.08, 1]} /><meshStandardMaterial color="#E2BFF5" roughness={0.85} /></mesh>
                <mesh position={[0.92, 2.55, -0.35]} castShadow><dodecahedronGeometry args={[1.12, 1]} /><meshStandardMaterial color="#FADAE8" roughness={0.85} /></mesh>
              </>
            ) : (
              <>
                <mesh position={[0, 2.85, 0]} castShadow><dodecahedronGeometry args={[1.7, 1]} /><meshStandardMaterial color="#72B460" roughness={0.86} /></mesh>
                <mesh position={[-0.95, 2.45, 0.45]} castShadow><dodecahedronGeometry args={[1.12, 1]} /><meshStandardMaterial color="#83C46D" roughness={0.86} /></mesh>
                <mesh position={[0.95, 2.55, -0.3]} castShadow><dodecahedronGeometry args={[1.1, 1]} /><meshStandardMaterial color="#63A453" roughness={0.86} /></mesh>
              </>
            )}
          </group>
        ))}
      </group>

      {/* Scenic Lookout is now rendered inside ExplorableStructures */}

      {/* Environmental Particles */}
      <instancedMesh ref={rainRef} args={[undefined, undefined, RAIN_COUNT]} visible={false}>
        <cylinderGeometry args={[0.014, 0.014, 0.85, 4]} />
        <meshBasicMaterial ref={rainMatRef} color="#CFEAFF" transparent opacity={0} depthWrite={false} />
      </instancedMesh>
      <instancedMesh ref={fireflyRef} args={[undefined, undefined, FIREFLY_COUNT]} visible={false}>
        <sphereGeometry args={[0.085, 8, 8]} />
        <meshBasicMaterial ref={fireflyMatRef} color="#FFF4A6" transparent opacity={0} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}
