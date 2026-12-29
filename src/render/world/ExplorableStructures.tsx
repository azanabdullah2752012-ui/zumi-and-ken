import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SimulationEngine } from '../../game/core/SimulationEngine';
import type { CameraPerspective } from '../camera/HybridCamera';
import { getTerrainHeight } from '../../game/world/TerrainHeightfield';
import { STRUCTURES, type StructureDef } from '../../game/world/StructureRegistry';
import { getCedarPBR, getStonePBR, getWalnutPBR } from './pbrTextures';

interface ExplorableStructuresProps {
  sim: SimulationEngine;
  perspective?: CameraPerspective;
}

/**
 * Phase R4 — 4 Real Explorable Hollow Structures with Furnished Interiors:
 * 1. Cozy Home       (-14, -11.5)  — open south door, hearth, rug, tea table, bookshelf, pet cushions
 * 2. Woodland Cottage (16.5, -13.5) — open south door, herb shelf, mushroom lamp table, stool, forest rug
 * 3. Garden Shelter  (-11.2, 14.0) — open pergola facing Garden, bench, planters, watering can stand
 * 4. Scenic Lookout  (0, -22.5)    — open pavilion facing valley, brass telescope, bench, beacon lantern
 *
 * Each roof gracefully fades translucent when the player steps inside so the camera
 * always keeps a clear view of the interior without clipping.
 */
export function ExplorableStructures({ sim, perspective = 'third' }: ExplorableStructuresProps) {
  const homeRoofRef = useRef<THREE.MeshStandardMaterial>(null);
  const cottageRoofRef = useRef<THREE.MeshStandardMaterial>(null);
  const shelterRoofRef = useRef<THREE.MeshStandardMaterial>(null);
  const lookoutRoofRef = useRef<THREE.MeshStandardMaterial>(null);
  const homeLintelRef = useRef<THREE.MeshStandardMaterial>(null);
  const cottageLintelRef = useRef<THREE.MeshStandardMaterial>(null);

  const homeLightRef = useRef<THREE.PointLight>(null);
  const cottageLightRef = useRef<THREE.PointLight>(null);
  const lookoutLightRef = useRef<THREE.PointLight>(null);
  const smokeHomeRef = useRef<THREE.Group>(null);
  const smokeCottageRef = useRef<THREE.Group>(null);

  const walnut = useMemo(() => getWalnutPBR(), []);
  const cedar = useMemo(() => getCedarPBR(), []);
  const stone = useMemo(() => getStonePBR(), []);
  const hearthGlowRef = useRef<THREE.MeshStandardMaterial>(null);
  const mushroomCapRef = useRef<THREE.MeshStandardMaterial>(null);

  const home = STRUCTURES[0];
  const cottage = STRUCTURES[1];
  const shelter = STRUCTURES[2];
  const lookout = STRUCTURES[3];

  const homeY = getTerrainHeight(home.cx, home.cz);
  const cottageY = getTerrainHeight(cottage.cx, cottage.cz);
  const shelterY = getTerrainHeight(shelter.cx, shelter.cz);
  const lookoutY = getTerrainHeight(lookout.cx, lookout.cz);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const k = Math.min(1, dt * 6);
    const px = sim.player.x;
    const pz = sim.player.z;
    const L = sim.clock.sampleLighting();

    const fade = (mat: THREE.MeshStandardMaterial | null, s: StructureDef) => {
      if (!mat) return;
      const inside = Math.abs(px - s.cx) <= s.width * 0.5 + 0.65 && Math.abs(pz - s.cz) <= s.depth * 0.5 + 0.65;
      // Keep ceilings & doorway lintels solid in 1st Person for a fully enclosed room;
      // fade them translucent in 3rd / 2nd Person so the camera has a clear cutaway view.
      const target = inside && perspective !== 'first' ? 0.12 : 1.0;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, target, k);
      const wantTrans = mat.opacity < 0.99;
      if (mat.transparent !== wantTrans) {
        mat.transparent = wantTrans;
        mat.needsUpdate = true;
      }
      mat.depthWrite = mat.opacity > 0.6;
    };

    fade(homeRoofRef.current, home);
    fade(cottageRoofRef.current, cottage);
    fade(shelterRoofRef.current, shelter);
    fade(lookoutRoofRef.current, lookout);
    fade(homeLintelRef.current, home);
    fade(cottageLintelRef.current, cottage);

    if (homeLightRef.current) homeLightRef.current.intensity = (sim.hearthLit ? 0.65 : 0.22) + L.lanternIntensity * 0.9;
    if (cottageLightRef.current) cottageLightRef.current.intensity = sim.mushroomLampOn ? 0.55 + L.lanternIntensity * 0.85 : 0.08;
    if (lookoutLightRef.current) lookoutLightRef.current.intensity = 0.4 + L.lanternIntensity * 0.8;
    if (hearthGlowRef.current) hearthGlowRef.current.emissiveIntensity = sim.hearthLit ? 0.95 + Math.sin(sim.elapsedSec * 4.2) * 0.2 : 0.04;
    if (mushroomCapRef.current) mushroomCapRef.current.emissiveIntensity = sim.mushroomLampOn ? 0.8 : 0.04;

    // Gentle rising storybook chimney smoke puffs
    const t = sim.elapsedSec;
    [smokeHomeRef.current, smokeCottageRef.current].forEach((grp, idx) => {
      if (!grp) return;
      grp.children.forEach((child, i) => {
        const phase = (t * 0.32 + i * 0.25 + idx * 0.4) % 1;
        child.position.y = phase * 3.1;
        child.position.x = Math.sin(t * 0.8 + i * 1.4) * (0.12 + phase * 0.42);
        child.scale.setScalar(0.28 + phase * 0.65);
        const m = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
        m.opacity = (1 - phase) * 0.45;
      });
    });
  });

  const renderWallMeshes = (s: StructureDef, floorY: number, color: string, height = s.wallHeight) =>
    s.walls.map((w, i) => (
      <mesh
        key={i}
        position={[w.x - s.cx, height * 0.5, w.z - s.cz]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w.halfW * 2, height, w.halfD * 2]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
    )).concat(
      // Ensure lintel beam sits above open front door on enclosed cottages
      s.id === 'cozy_home' || s.id === 'woodland_cottage'
        ? [
            <mesh
              key="lintel"
              position={[0, height - 0.35, s.depth * 0.5 - s.wallThick * 0.5]}
              castShadow
            >
              <boxGeometry args={[s.doorWidth + 0.16, 0.7, s.wallThick + 0.04]} />
              <meshStandardMaterial
                ref={s.id === 'cozy_home' ? homeLintelRef : cottageLintelRef}
                color="#8A5C3C"
                roughness={0.88}
              />
            </mesh>,
            <mesh
              key="step"
              position={[0, Math.max(-0.08, -floorY * 0.02 + 0.02), s.depth * 0.5 + 0.4]}
              receiveShadow
            >
              <boxGeometry args={[s.doorWidth + 0.5, 0.12, 0.8]} />
              <meshStandardMaterial color="#C8C0B4" roughness={0.92} />
            </mesh>,
          ]
        : []
    );

  return (
    <group name="ExplorableStructuresR4">
      {/* 1. COZY HOME — hollow cream plaster house + furnished interior */}
      <group position={[home.cx, homeY, home.cz]}>
        {/* Raised stone-edged warm wooden floor */}
        <mesh position={[0, -0.06, 0]} receiveShadow>
          <boxGeometry args={[home.width + 0.3, 0.22, home.depth + 0.3]} />
          <meshStandardMaterial color="#C5BAA8" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[home.width - 0.3, 0.04, home.depth - 0.3]} />
          <meshStandardMaterial color="#B58458" roughness={0.86} />
        </mesh>

        {renderWallMeshes(home, homeY, '#F6EBDC')}

        {/* Exterior side window accents */}
        {[-3.72, 3.72].map((wx, i) => (
          <group key={i} position={[wx, 1.65, 0]}>
            {/* Glowing multi-pane window glass */}
            <mesh>
              <boxGeometry args={[0.08, 1.05, 1.35]} />
              <meshStandardMaterial color="#FFF0C4" emissive="#FFB84D" emissiveIntensity={0.45} />
            </mesh>
            {/* Outer walnut window frame & shutters */}
            <mesh position={[0, 0.56, 0]}>
              <boxGeometry args={[0.14, 0.09, 1.5]} />
              <meshStandardMaterial map={walnut.map} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.56, 0]}>
              <boxGeometry args={[0.18, 0.11, 1.55]} />
              <meshStandardMaterial map={walnut.map} roughness={0.82} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.11, 1.08, 0.06]} />
              <meshStandardMaterial map={walnut.map} roughness={0.84} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.11, 0.06, 1.38]} />
              <meshStandardMaterial map={walnut.map} roughness={0.84} />
            </mesh>
            {/* Cute flower box beneath window */}
            <mesh position={[wx > 0 ? 0.16 : -0.16, -0.68, 0]}>
              <boxGeometry args={[0.26, 0.18, 1.36]} />
              <meshStandardMaterial map={cedar.map} roughness={0.84} />
            </mesh>
          </group>
        ))}

        {/* Exposed Walnut Corner Timber Beams framing Cozy Home */}
        {[[-3.68, -2.95], [3.68, -2.95], [-3.68, 2.95], [3.68, 2.95]].map(([cx, cz], i) => (
          <mesh key={`beam-h-${i}`} position={[cx, 1.55, cz]} castShadow>
            <boxGeometry args={[0.22, 3.15, 0.22]} />
            <meshStandardMaterial map={walnut.map} bumpMap={walnut.bumpMap} bumpScale={0.03} roughness={0.82} />
          </mesh>
        ))}

        {/* Stone Chimney with Rising Smoke Puffs */}
        <group position={[2.25, 4.45, -1.65]}>
          <mesh castShadow>
            <boxGeometry args={[0.78, 1.85, 0.78]} />
            <meshStandardMaterial color="#B5AEA2" map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.04} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.96, 0]}>
            <boxGeometry args={[0.94, 0.18, 0.94]} />
            <meshStandardMaterial color="#8A8276" map={stone.map} roughness={0.9} />
          </mesh>
          <group ref={smokeHomeRef} position={[0, 1.12, 0]}>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i}>
                <sphereGeometry args={[0.38, 10, 8]} />
                <meshStandardMaterial color="#F8F5F0" transparent opacity={0.35} roughness={1.0} depthWrite={false} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Interior: Soft woven rug */}
        <mesh position={[0, 0.09, 0.2]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[4.2, 3.0]} />
          <meshStandardMaterial color="#E6C9E8" roughness={0.96} />
        </mesh>

        {/* Interior: Stone hearth fireplace on north back wall */}
        <group position={[0, 0.08, -2.55]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <boxGeometry args={[2.1, 1.8, 0.72]} />
            <meshStandardMaterial color="#9E978D" roughness={0.94} />
          </mesh>
          <mesh position={[0, 0.45, 0.28]}>
            <boxGeometry args={[1.05, 0.76, 0.28]} />
            <meshStandardMaterial ref={hearthGlowRef} color="#FFBE66" emissive="#FF8430" emissiveIntensity={1.0} />
          </mesh>
          <mesh position={[0, 1.84, 0.08]}>
            <boxGeometry args={[2.35, 0.14, 0.9]} />
            <meshStandardMaterial color="#7C543A" roughness={0.88} />
          </mesh>
        </group>

        {/* Interior: Tea table & cozy teapot */}
        <group position={[-1.4, 0.08, -0.1]}>
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.72, 0.72, 0.08, 16]} />
            <meshStandardMaterial color="#A87448" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.14, 0.24, 0.4, 10]} />
            <meshStandardMaterial color="#7C543A" roughness={0.9} />
          </mesh>
          <mesh position={[0.12, 0.54, 0.04]}>
            <sphereGeometry args={[0.11, 10, 8]} />
            <meshStandardMaterial color="#FFF6E8" roughness={0.5} />
          </mesh>
        </group>

        {/* Interior: Two plush pet bed cushions for Zumi & Ken */}
        <mesh position={[2.25, 0.18, -1.25]} receiveShadow>
          <cylinderGeometry args={[0.68, 0.74, 0.2, 16]} />
          <meshStandardMaterial color="#D6B8F2" roughness={0.94} />
        </mesh>
        <mesh position={[2.25, 0.18, 0.35]} receiveShadow>
          <cylinderGeometry args={[0.68, 0.74, 0.2, 16]} />
          <meshStandardMaterial color="#6D5894" roughness={0.94} />
        </mesh>

        {/* Interior: Bookshelf along west wall */}
        <group position={[-3.2, 0.08, -0.6]}>
          <mesh position={[0, 1.05, 0]} castShadow>
            <boxGeometry args={[0.45, 2.1, 1.9]} />
            <meshStandardMaterial color="#8A5C3C" roughness={0.9} />
          </mesh>
          {[-0.5, 0, 0.5].map((bz, i) => (
            <mesh key={i} position={[0.24, 1.35 - i * 0.42, bz * 0.6]}>
              <boxGeometry args={[0.06, 0.28, 0.45]} />
              <meshStandardMaterial color={i === 0 ? '#D48AA0' : i === 1 ? '#8BB6A8' : '#C8B0E8'} roughness={0.8} />
            </mesh>
          ))}
        </group>

        {/* Interior warm lighting */}
        <pointLight ref={homeLightRef} position={[0, 2.7, -0.4]} color="#FFD08A" distance={15} decay={2} intensity={0.78} />

        {/* Fading Pitched Plum-Terracotta Roof */}
        <mesh position={[0, 4.15, 0]} rotation={[0, Math.PI * 0.25, 0]} castShadow>
          <coneGeometry args={[5.95, 2.35, 4]} />
          <meshStandardMaterial ref={homeRoofRef} color="#8A5C6A" roughness={0.86} />
        </mesh>
      </group>

      {/* 2. WOODLAND COTTAGE — hollow mossy timber cabin + apothecary interior */}
      <group position={[cottage.cx, cottageY, cottage.cz]}>
        <mesh position={[0, -0.05, 0]} receiveShadow>
          <boxGeometry args={[cottage.width + 0.25, 0.2, cottage.depth + 0.25]} />
          <meshStandardMaterial color="#9C9588" roughness={0.94} />
        </mesh>
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[cottage.width - 0.3, 0.04, cottage.depth - 0.3]} />
          <meshStandardMaterial color="#8A603E" roughness={0.9} />
        </mesh>

        {renderWallMeshes(cottage, cottageY, '#D9C3A3')}

        {/* Interior: Mossy round rug */}
        <mesh position={[0, 0.09, 0.1]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <circleGeometry args={[1.65, 20]} />
          <meshStandardMaterial color="#7FA86E" roughness={0.95} />
        </mesh>

        {/* Interior: Herb shelf on north wall */}
        <group position={[-0.9, 0.08, -2.1]}>
          <mesh position={[0, 0.95, 0]} castShadow>
            <boxGeometry args={[2.2, 1.9, 0.45]} />
            <meshStandardMaterial color="#785036" roughness={0.9} />
          </mesh>
          {[-0.6, 0, 0.6].map((hx, i) => (
            <mesh key={i} position={[hx, 1.25, 0.24]}>
              <dodecahedronGeometry args={[0.18, 0]} />
              <meshStandardMaterial color={i === 1 ? '#B894F2' : '#7EC472'} roughness={0.8} />
            </mesh>
          ))}
        </group>

        {/* Interior: Mushroom glow lamp table */}
        <group position={[1.65, 0.08, -1.25]}>
          <mesh position={[0, 0.38, 0]} castShadow>
            <cylinderGeometry args={[0.52, 0.52, 0.08, 12]} />
            <meshStandardMaterial color="#9E6E46" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.1, 0.18, 0.36, 8]} />
            <meshStandardMaterial color="#7C543A" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.56, 0]}>
            <cylinderGeometry args={[0.05, 0.07, 0.28, 6]} />
            <meshStandardMaterial color="#F8EFE0" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <sphereGeometry args={[0.2, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial ref={mushroomCapRef} color="#C892F8" emissive="#9B6CE0" emissiveIntensity={0.65} />
          </mesh>
        </group>

        <pointLight ref={cottageLightRef} position={[0.4, 2.5, -0.4]} color="#E6C8FF" distance={12} decay={2} intensity={0.62} />

        {/* Exposed dark corner timbers & mossy stone chimney with smoke */}
        {[[-2.95, -2.55], [2.95, -2.55], [-2.95, 2.55], [2.95, 2.55]].map(([cx, cz], i) => (
          <mesh key={`beam-c-${i}`} position={[cx, 1.4, cz]} castShadow>
            <boxGeometry args={[0.2, 2.85, 0.2]} />
            <meshStandardMaterial map={walnut.map} roughness={0.86} />
          </mesh>
        ))}
        <group position={[-1.65, 3.95, -1.35]}>
          <mesh castShadow>
            <boxGeometry args={[0.64, 1.55, 0.64]} />
            <meshStandardMaterial color="#9E9A90" map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.04} roughness={0.9} />
          </mesh>
          <group ref={smokeCottageRef} position={[0, 0.92, 0]}>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i}>
                <sphereGeometry args={[0.32, 10, 8]} />
                <meshStandardMaterial color="#F4F0FA" transparent opacity={0.32} roughness={1.0} depthWrite={false} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Fading Forest-Green Gable Cone Roof */}
        <mesh position={[0, 3.85, 0]} rotation={[0, Math.PI * 0.25, 0]} castShadow>
          <coneGeometry args={[4.95, 2.15, 4]} />
          <meshStandardMaterial ref={cottageRoofRef} color="#4F7A52" roughness={0.88} />
        </mesh>
      </group>

      {/* 3. GARDEN SHELTER — open-sided wisteria pergola facing the Garden */}
      <group position={[shelter.cx, shelterY, shelter.cz]}>
        <mesh position={[0, -0.02, 0]} receiveShadow>
          <boxGeometry args={[shelter.width, 0.14, shelter.depth]} />
          <meshStandardMaterial color="#D8CFC0" roughness={0.92} />
        </mesh>

        {/* Back lattice wall */}
        <mesh position={[0, 1.35, shelter.depth * 0.5 - 0.13]} castShadow>
          <boxGeometry args={[shelter.width, 2.5, 0.24]} />
          <meshStandardMaterial color="#E6DEC8" roughness={0.9} />
        </mesh>
        {/* 4 Corner Posts */}
        {[[-2.7, -2.0], [2.7, -2.0], [-2.7, 2.0], [2.7, 2.0]].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.35, pz]} castShadow>
            <boxGeometry args={[0.24, 2.7, 0.24]} />
            <meshStandardMaterial color="#9C724E" roughness={0.9} />
          </mesh>
        ))}

        {/* Interior: Garden bench & watering can stand */}
        <mesh position={[0, 0.4, 1.45]} castShadow>
          <boxGeometry args={[2.6, 0.1, 0.58]} />
          <meshStandardMaterial color="#B58152" roughness={0.88} />
        </mesh>
        {[-1.7, 1.7].map((px, i) => (
          <group key={i} position={[px, 0.28, 1.35]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.38, 0.3, 0.48, 8]} />
              <meshStandardMaterial color="#C88264" roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.38, 0]}>
              <dodecahedronGeometry args={[0.34, 1]} />
              <meshStandardMaterial color={i === 0 ? '#B794F6' : '#7BC468'} roughness={0.82} />
            </mesh>
          </group>
        ))}

        {/* Decorative Timber Pergola Rafters + Cascading Wisteria Blossoms */}
        {[-2.2, -1.1, 0, 1.1, 2.2].map((rx, i) => (
          <mesh key={`raf-${i}`} position={[rx, 2.94, 0]} castShadow>
            <boxGeometry args={[0.14, 0.14, shelter.depth + 0.72]} />
            <meshStandardMaterial map={walnut.map} roughness={0.84} />
          </mesh>
        ))}
        {[-2.3, -1.2, 0, 1.2, 2.3].map((wx, i) => (
          <mesh key={`wist-${i}`} position={[wx, 2.52 - (i % 2) * 0.18, -2.05]}>
            <sphereGeometry args={[0.26, 8, 6]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#D4B0F6' : '#F2C4E4'} roughness={0.82} />
          </mesh>
        ))}

        {/* Fading Wisteria-Covered Pergola Roof */}
        <mesh position={[0, 2.78, 0]} castShadow>
          <boxGeometry args={[shelter.width + 0.5, 0.22, shelter.depth + 0.5]} />
          <meshStandardMaterial ref={shelterRoofRef} color="#B898D8" roughness={0.88} />
        </mesh>
      </group>

      {/* 4. SCENIC LOOKOUT — open timber gazebo pavilion + brass telescope */}
      <group position={[lookout.cx, lookoutY, lookout.cz]}>
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <cylinderGeometry args={[3.9, 4.35, 0.56, 8]} />
          <meshStandardMaterial color="#D8D0C0" roughness={0.92} />
        </mesh>

        {/* Low back & side balustrades leaving front wide open toward the valley */}
        <mesh position={[0, 0.65, -2.78]} castShadow>
          <boxGeometry args={[6.5, 0.9, 0.22]} />
          <meshStandardMaterial color="#B8B0A4" roughness={0.92} />
        </mesh>
        {[-3.28, 3.28].map((rx, i) => (
          <mesh key={i} position={[rx, 0.65, 0]} castShadow>
            <boxGeometry args={[0.22, 0.9, 5.4]} />
            <meshStandardMaterial color="#B8B0A4" roughness={0.92} />
          </mesh>
        ))}

        {/* 4 Pavilion Corner Pillars + Hanging Brushed Brass Lanterns */}
        {[[-3.0, -2.5], [3.0, -2.5], [-3.0, 2.5], [3.0, 2.5]].map(([px, pz], i) => (
          <group key={i} position={[px, 0, pz]}>
            <mesh position={[0, 1.65, 0]} castShadow>
              <cylinderGeometry args={[0.16, 0.2, 3.1, 8]} />
              <meshStandardMaterial map={walnut.map} roughness={0.84} />
            </mesh>
            <mesh position={[0, 2.75, 0]}>
              <sphereGeometry args={[0.18, 10, 8]} />
              <meshStandardMaterial color="#FFF4D2" emissive="#FFBE58" emissiveIntensity={0.6} />
            </mesh>
            <mesh position={[0, 2.96, 0]}>
              <coneGeometry args={[0.2, 0.12, 6]} />
              <meshPhysicalMaterial color="#DFB86C" metalness={0.93} roughness={0.24} />
            </mesh>
          </group>
        ))}

        {/* Interior: Brass Sky Telescope on Tripod */}
        <group position={[1.1, 0.22, -1.35]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.07, 1.3, 8]} />
            <meshStandardMaterial map={walnut.map} roughness={0.82} />
          </mesh>
          <mesh position={[0, 1.38, 0.1]} rotation={[Math.PI * 0.36, 0, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.06, 0.95, 12]} />
            <meshPhysicalMaterial color="#DFB86C" metalness={0.94} roughness={0.22} />
          </mesh>
        </group>

        {/* Interior: Lookout Glowing Beacon Pedestal */}
        <mesh position={[-1.4, 0.72, -1.5]} castShadow>
          <cylinderGeometry args={[0.3, 0.4, 1.0, 8]} />
          <meshStandardMaterial color="#C6BFB2" roughness={0.9} />
        </mesh>
        <mesh position={[-1.4, 1.48, -1.5]}>
          <octahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color="#FFF6CE" emissive="#FFD470" emissiveIntensity={1.25} />
        </mesh>

        <pointLight ref={lookoutLightRef} position={[0, 2.6, -0.4]} color="#FFE29A" distance={16} decay={2} intensity={0.55} />

        {/* Fading Gazebo Roof */}
        <mesh position={[0, 3.9, 0]} rotation={[0, Math.PI * 0.25, 0]} castShadow>
          <coneGeometry args={[5.2, 1.85, 8]} />
          <meshStandardMaterial ref={lookoutRoofRef} color="#7A5A6E" roughness={0.86} />
        </mesh>
      </group>
    </group>
  );
}
