import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SimulationEngine } from '../../game/core/SimulationEngine';
import {
  getTerrainHeight,
  LAKE_CENTER_X,
  LAKE_CENTER_Z,
  LAKE_SHORE_RADIUS,
  LAKE_WATER_Y,
} from '../../game/world/TerrainHeightfield';
import { getCedarPBR, getStonePBR, getWalnutPBR } from './pbrTextures';

interface CrystalLakeProps {
  sim: SimulationEngine;
}

const WATER_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float r = length(uv - 0.5) * 2.0;
    float wave = sin(pos.x * 1.15 + uTime * 1.4) * cos(pos.y * 1.05 - uTime * 1.1) * 0.025;
    wave += sin(pos.x * 2.3 - uTime * 1.9 + pos.y * 1.6) * 0.012;
    pos.z += wave * smoothstep(1.0, 0.25, r);
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uFoamColor;
  uniform vec3 uSunColor;
  uniform vec3 uSkyReflect;
  uniform float uSunGlint;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float r = length(centered);

    // Subtle animated surface wave perturbation for Fresnel & caustics
    float w1 = sin(vWorldPos.x * 1.9 + uTime * 1.35 + sin(vWorldPos.z * 1.2 + uTime * 0.7));
    float w2 = cos(vWorldPos.z * 2.1 - uTime * 1.15 + cos(vWorldPos.x * 1.5 - uTime * 0.6));
    float caustic = pow(max(0.0, (w1 * w2) * 0.5 + 0.5), 2.8);

    // Depth gradient: rich deep teal center -> bright crystal shallow aqua near bank
    float depthT = smoothstep(0.92, 0.22, r);
    vec3 col = mix(uShallowColor, uDeepColor, depthT);
    col += uShallowColor * caustic * 0.18 * depthT;

    // Physical Fresnel sky reflection (reflects zenith/horizon strongly at grazing angles)
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 n = normalize(vec3(w1 * 0.055, 1.0, w2 * 0.055));
    float fresnel = pow(1.0 - max(0.0, dot(viewDir, n)), 3.2);
    col = mix(col, uSkyReflect, clamp(fresnel * 0.72, 0.06, 0.62));

    // Gentle animated shoreline foam rings hugging the carved rim
    float foamWave = sin(r * 26.0 - uTime * 2.1 + w1 * 0.9) * 0.5 + 0.5;
    float outerFoam = smoothstep(0.79, 0.93, r) * smoothstep(1.02, 0.95, r);
    float innerRipple = smoothstep(0.70, 0.77, r) * smoothstep(0.84, 0.77, r) * foamWave * 0.45;
    float foam = clamp(outerFoam * (0.55 + foamWave * 0.45) + innerRipple, 0.0, 1.0);
    col = mix(col, uFoamColor, foam * 0.58);

    // Soft organic ripple sheen (zero regular polka-dot grid!)
    float g1 = sin(vWorldPos.x * 1.35 + vWorldPos.z * 0.9 + uTime * 1.1);
    float g2 = sin(vWorldPos.x * 0.7 - vWorldPos.z * 1.6 - uTime * 0.85);
    float shimmer = pow(max(0.0, (g1 + g2) * 0.5), 4.0) * smoothstep(0.95, 0.25, r);
    col += uSunColor * shimmer * uSunGlint * 0.22;

    float alpha = mix(0.76, 0.94, depthT);
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Ground-up remade Crystal Valley Lake:
 * - Animated custom GLSL ShaderMaterial water (depth gradient, caustics, shoreline foam, day/night shimmer)
 * - Mathematically tucked inside the carved dry basin (ZERO flooding onto paths or ankles!)
 * - Grounded timber pier with deep pilings, solid planked rowboat with sweeping oars & wake
 * - 30 instanced wet river stones hugging the rim, cattail reeds, notched lily pads & lotus blooms
 * - 6 koi fish swimming smoothly beneath the water surface
 */
export function CrystalLake({ sim }: CrystalLakeProps) {
  const boatRef = useRef<THREE.Group>(null);
  const leftOarRef = useRef<THREE.Group>(null);
  const rightOarRef = useRef<THREE.Group>(null);
  const wakeRef = useRef<THREE.Mesh>(null);
  const koiGroupRef = useRef<THREE.Group>(null);
  const stonesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const walnut = useMemo(() => getWalnutPBR(), []);
  const cedar = useMemo(() => getCedarPBR(), []);
  const stone = useMemo(() => getStonePBR(), []);

  // Precomputed continuous arched bridge handrail curve (cleanly seated into all 4 end posts)
  const bridgeRailGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = -1.6 + t * 3.2;
      const y = 0.68 + Math.sin(t * Math.PI) * 0.42;
      pts.push(new THREE.Vector3(x, y, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 24, 0.055, 8, false);
  }, []);

  useEffect(() => () => bridgeRailGeo.dispose(), [bridgeRailGeo]);

  const waterMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uDeepColor: { value: new THREE.Color('#1B7FA8') },
          uShallowColor: { value: new THREE.Color('#5FD3E8') },
          uFoamColor: { value: new THREE.Color('#F2FCFF') },
          uSunColor: { value: new THREE.Color('#FFF4D0') },
          uSkyReflect: { value: new THREE.Color('#BFE4FF') },
          uSunGlint: { value: 1.0 },
        },
      }),
    []
  );

  // Smooth ring of 30 shoreline river pebbles & boulders hugging the carved rim
  const shoreStones = useMemo(() => {
    const out: { x: number; y: number; z: number; sx: number; sy: number; sz: number; yaw: number }[] = [];
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2 + (i % 3) * 0.04;
      // Leave small openings for the west pier & NW bridge landing
      if (Math.abs(a - 2.65) < 0.25 || Math.abs(a - 3.6) < 0.22) continue;
      const r = LAKE_SHORE_RADIUS - 0.15 + (i % 3) * 0.42;
      const x = LAKE_CENTER_X + Math.cos(a) * r;
      const z = LAKE_CENTER_Z + Math.sin(a) * r;
      const s = 0.34 + (i % 4) * 0.14;
      out.push({
        x,
        y: getTerrainHeight(x, z) + s * 0.14,
        z,
        sx: s * 1.35,
        sy: s * 0.62,
        sz: s * 1.05,
        yaw: a + i * 0.7,
      });
    }
    return out;
  }, []);

  // Reeds & cattails seated cleanly along the rim
  const cattails = useMemo<[number, number, number][]>(() => {
    const pts: [number, number, number][] = [];
    const angles = [0.2, 0.35, 0.9, 1.02, 1.7, 1.85, 2.25, 4.1, 4.25, 4.9, 5.5, 5.65];
    angles.forEach((a, i) => {
      const r = LAKE_SHORE_RADIUS - 0.25;
      pts.push([LAKE_CENTER_X + Math.cos(a) * r, LAKE_CENTER_Z + Math.sin(a) * r, 0.9 + (i % 3) * 0.22]);
    });
    return pts;
  }, []);

  // Notched lily pads & layered lotus blooms floating cleanly at WATER_Y + 0.025
  const lilyPads = useMemo<[number, number, number, string][]>(
    () => [
      [13.0, 6.2, 0.68, '#FFB8DE'],
      [13.9, 6.9, 0.54, '#FFF6FA'],
      [17.8, 6.4, 0.72, '#FFB8DE'],
      [18.6, 12.2, 0.66, '#E2C6FF'],
      [17.6, 12.9, 0.5, '#FFF6FA'],
      [12.2, 12.8, 0.62, '#FFB8DE'],
    ],
    []
  );

  useEffect(() => {
    if (!stonesRef.current) return;
    shoreStones.forEach((s, i) => {
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, s.yaw, 0);
      dummy.scale.set(s.sx, s.sy, s.sz);
      dummy.updateMatrix();
      stonesRef.current!.setMatrixAt(i, dummy.matrix);
    });
    stonesRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy, shoreStones]);

  useEffect(() => () => waterMat.dispose(), [waterMat]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const L = sim.clock.sampleLighting();

    waterMat.uniforms.uTime.value = t;
    const isNight = sim.clock.phaseId === 'night' || sim.clock.phaseId === 'twilight';
    const isGolden = sim.clock.phaseId === 'golden' || sim.clock.phaseId === 'sunset';
    waterMat.uniforms.uDeepColor.value.set(isNight ? '#102A58' : isGolden ? '#2B5B7D' : '#1B7FA8');
    waterMat.uniforms.uShallowColor.value.set(isNight ? '#285A8C' : isGolden ? '#6BAAB8' : '#5FD3E8');
    waterMat.uniforms.uFoamColor.value.set(isNight ? '#90B8DC' : isGolden ? '#FFE6CE' : '#F2FCFF');
    waterMat.uniforms.uSkyReflect.value.set(isNight ? '#283D78' : isGolden ? '#FFCF9E' : '#BFE6FF');
    waterMat.uniforms.uSunColor.value.setRGB(L.sunColor.r, L.sunColor.g, L.sunColor.b, THREE.SRGBColorSpace);
    waterMat.uniforms.uSunGlint.value = isNight ? 0.55 : 1.0;

    // Animated Rowboat & Sweeping Oars synced with player rowing
    if (boatRef.current) {
      const b = sim.boat;
      const moving = b.speed > 0.2;
      boatRef.current.position.set(b.x, LAKE_WATER_Y + 0.08 + Math.sin(t * (moving ? 3.2 : 1.15)) * 0.025, b.z);
      boatRef.current.rotation.set(moving ? -0.028 : 0, b.yaw, Math.sin(t * 0.9) * 0.03);
      const stroke = moving ? Math.sin(t * (b.speed > 6 ? 8.2 : 5.4)) : 0;
      if (leftOarRef.current) {
        leftOarRef.current.rotation.y = stroke * 0.58;
        leftOarRef.current.rotation.x = moving ? Math.cos(t * (b.speed > 6 ? 8.2 : 5.4)) * 0.14 : 0;
      }
      if (rightOarRef.current) {
        rightOarRef.current.rotation.y = -stroke * 0.58;
        rightOarRef.current.rotation.x = moving ? Math.cos(t * (b.speed > 6 ? 8.2 : 5.4)) * 0.14 : 0;
      }
      if (wakeRef.current) {
        wakeRef.current.visible = moving;
        const pulse = (t * 1.8) % 1;
        wakeRef.current.scale.setScalar(0.85 + pulse * 0.95);
        (wakeRef.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.48 - pulse * 0.48);
      }
    }

    // Swimming koi fish gliding beneath the water surface
    if (koiGroupRef.current) {
      koiGroupRef.current.children.forEach((fish, i) => {
        const ang = t * (0.36 + i * 0.08) + i * 1.05;
        const r = 2.6 + (i % 3) * 1.45;
        fish.position.set(
          LAKE_CENTER_X + Math.cos(ang) * r,
          LAKE_WATER_Y - 0.08 + Math.sin(t * 2 + i) * 0.02,
          LAKE_CENTER_Z + Math.sin(ang) * r
        );
        fish.rotation.y = -ang;
      });
    }
  });

  return (
    <group name="CrystalLake">
      {/* Animated GLSL Shader Water Disc (tucked neatly inside carved basin rim!) */}
      <mesh
        position={[LAKE_CENTER_X, LAKE_WATER_Y, LAKE_CENTER_Z]}
        rotation={[-Math.PI * 0.5, 0, 0]}
        material={waterMat}
        receiveShadow
      >
        <circleGeometry args={[LAKE_SHORE_RADIUS + 0.18, 84, 0, Math.PI * 2]} />
      </mesh>

      {/* Instanced Wet River Pebbles & Boulders hugging 360° Shoreline */}
      <instancedMesh ref={stonesRef} args={[undefined, undefined, shoreStones.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 2]} />
        <meshPhysicalMaterial
          color="#ADA69A"
          map={stone.map}
          bumpMap={stone.bumpMap}
          bumpScale={0.04}
          roughnessMap={stone.roughnessMap}
          roughness={0.56}
          clearcoat={0.22}
          clearcoatRoughness={0.38}
        />
      </instancedMesh>

      {/* Grounded Shoreline Reeds & Cattails */}
      {cattails.map(([rx, rz, h], i) => (
        <group key={i} position={[rx, Math.max(LAKE_WATER_Y - 0.05, getTerrainHeight(rx, rz)), rz]}>
          <mesh position={[0, h * 0.5, 0]}>
            <cylinderGeometry args={[0.025, 0.042, h, 5]} />
            <meshStandardMaterial color="#5E9144" roughness={0.9} />
          </mesh>
          <mesh position={[0, h * 0.88, 0]}>
            <cylinderGeometry args={[0.052, 0.052, 0.24, 6]} />
            <meshStandardMaterial color="#6D4830" roughness={0.92} />
          </mesh>
        </group>
      ))}

      {/* Notched Green Lily Pads & Sculpted Multi-Petal Lotus Blooms */}
      {lilyPads.map(([lx, lz, s, flowerCol], i) => (
        <group key={i} position={[lx, LAKE_WATER_Y + 0.03, lz]}>
          <mesh rotation={[-Math.PI * 0.5, 0, i * 1.4]}>
            <circleGeometry args={[s, 22, 0.28, Math.PI * 2 - 0.56]} />
            <meshPhysicalMaterial color="#469653" roughness={0.42} clearcoat={0.25} clearcoatRoughness={0.32} />
          </mesh>
          {/* Outer + inner petal ring + golden stamen */}
          <group position={[0.05, 0.045, 0]}>
            {[0, 1, 2, 3, 4, 5].map((p) => {
              const a = (p / 6) * Math.PI * 2;
              return (
                <mesh
                  key={p}
                  position={[Math.cos(a) * s * 0.16, 0.035, Math.sin(a) * s * 0.16]}
                  rotation={[0.45, -a, 0]}
                  scale={[0.55, 1.15, 0.28]}
                >
                  <sphereGeometry args={[s * 0.22, 7, 6]} />
                  <meshStandardMaterial color={flowerCol} roughness={0.52} />
                </mesh>
              );
            })}
            <mesh position={[0, 0.055, 0]}>
              <sphereGeometry args={[s * 0.09, 8, 6]} />
              <meshStandardMaterial color="#FFE082" emissive="#FFB84D" emissiveIntensity={0.25} roughness={0.48} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Swimming Koi Fish beneath surface */}
      <group ref={koiGroupRef}>
        {['#FF9A5C', '#FFF0D8', '#FF7868', '#FFD068', '#FF9A5C', '#FFF4E4'].map((c, i) => (
          <mesh key={i} scale={[1.65, 0.36, 0.62]}>
            <sphereGeometry args={[0.16, 10, 8]} />
            <meshPhysicalMaterial color={c} roughness={0.28} clearcoat={0.6} clearcoatRoughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Solid Grounded Cedar Wooden Pier extending from dry bank out over deep water */}
      <group position={[11.2, 0.14, 12.1]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.68, 0.14, 3.24]} />
          <meshPhysicalMaterial
            map={cedar.map}
            bumpMap={cedar.bumpMap}
            bumpScale={0.03}
            roughnessMap={cedar.roughnessMap}
            roughness={0.78}
            clearcoat={0.24}
            clearcoatRoughness={0.34}
          />
        </mesh>
        {/* Crossbeams under decking */}
        {[-1.25, 0, 1.25].map((bz, i) => (
          <mesh key={`beam-${i}`} position={[0, -0.05, bz]} castShadow>
            <boxGeometry args={[1.62, 0.12, 0.14]} />
            <meshStandardMaterial map={walnut.map} bumpMap={walnut.bumpMap} bumpScale={0.03} roughness={0.86} />
          </mesh>
        ))}
        {[[-0.68, -1.25], [0.68, -1.25], [-0.68, 0], [0.68, 0], [-0.68, 1.25], [0.68, 1.25]].map(([px, pz], i) => (
          <mesh key={i} position={[px, -0.65, pz]} castShadow>
            <cylinderGeometry args={[0.095, 0.11, 1.85, 8]} />
            <meshStandardMaterial map={walnut.map} bumpMap={walnut.bumpMap} bumpScale={0.035} roughness={0.88} />
          </mesh>
        ))}
        {/* Pier mooring bollard with brushed brass cap */}
        <mesh position={[0.68, 0.38, 1.25]} castShadow>
          <cylinderGeometry args={[0.09, 0.105, 0.5, 8]} />
          <meshStandardMaterial map={walnut.map} roughness={0.84} />
        </mesh>
        <mesh position={[0.68, 0.64, 1.25]}>
          <cylinderGeometry args={[0.098, 0.098, 0.04, 12]} />
          <meshPhysicalMaterial color="#D8AE63" metalness={0.94} roughness={0.24} />
        </mesh>
      </group>

      {/* Seamless Curved Cedar Arch Footbridge anchored cleanly on all 4 corners */}
      <group position={[7.4, 0.24, 5.2]} rotation={[0, -0.58, 0]}>
        {/* Continuous solid arch stringer beams underneath the deck planks */}
        {[-0.78, 0.78].map((sz, i) => (
          <mesh key={`str-${i}`} position={[0, -0.74, sz]} castShadow>
            <boxGeometry args={[3.35, 0.18, 0.16]} />
            <meshStandardMaterial map={walnut.map} roughness={0.88} />
          </mesh>
        ))}
        {[-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5].map((bx, i) => {
          const t = (bx + 1.6) / 3.2;
          const archY = Math.sin(t * Math.PI) * 0.42;
          const slope = Math.cos(t * Math.PI) * 0.42 * (Math.PI / 3.2);
          return (
            <mesh key={i} position={[bx, archY, 0]} rotation={[0, 0, slope * 0.75]} castShadow receiveShadow>
              <boxGeometry args={[0.54, 0.14, 1.94]} />
              <meshPhysicalMaterial
                map={cedar.map}
                bumpMap={cedar.bumpMap}
                bumpScale={0.03}
                roughnessMap={cedar.roughnessMap}
                roughness={0.76}
                clearcoat={0.2}
                clearcoatRoughness={0.35}
              />
            </mesh>
          );
        })}
        {/* Seamless CatmullRom handrails seated squarely into all 4 grounded posts */}
        {[-0.85, 0.85].map((rz, i) => (
          <group key={i}>
            <mesh geometry={bridgeRailGeo} position={[0, 0, rz]} castShadow>
              <meshPhysicalMaterial
                map={walnut.map}
                bumpMap={walnut.bumpMap}
                bumpScale={0.025}
                roughness={0.58}
                clearcoat={0.35}
                clearcoatRoughness={0.24}
              />
            </mesh>
            {[-1.6, -0.55, 0.55, 1.6].map((px, j) => {
              const t = (px + 1.6) / 3.2;
              const topY = 0.68 + Math.sin(t * Math.PI) * 0.42;
              const h = topY + 0.18;
              return (
                <group key={j} position={[px, h * 0.5 - 0.18, rz]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.06, 0.075, h, 8]} />
                    <meshStandardMaterial map={walnut.map} roughness={0.86} />
                  </mesh>
                  {(j === 0 || j === 3) && (
                    <mesh position={[0, h * 0.5 + 0.035, 0]}>
                      <sphereGeometry args={[0.075, 10, 8]} />
                      <meshPhysicalMaterial color="#D8AE63" metalness={0.93} roughness={0.25} />
                    </mesh>
                  )}
                </group>
              );
            })}
          </group>
        ))}
      </group>

      {/* Solid Varnished Clearcoat Walnut Rowboat with Brass Oarlocks & Inner Floor Ribs */}
      <group ref={boatRef} position={[13.2, LAKE_WATER_Y + 0.08, 10.6]} rotation={[0, 0.65, 0]}>
        {/* Thick solid bottom hull floor */}
        <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
          <boxGeometry args={[1.38, 0.18, 2.48]} />
          <meshPhysicalMaterial
            color="#7B4E2D"
            map={walnut.map}
            bumpMap={walnut.bumpMap}
            bumpScale={0.03}
            roughnessMap={walnut.roughnessMap}
            roughness={0.55}
            clearcoat={0.58}
            clearcoatRoughness={0.16}
          />
        </mesh>
        {/* Interior wooden floor ribbing slats */}
        {[-0.85, -0.42, 0, 0.42, 0.85].map((rz, i) => (
          <mesh key={`rib-${i}`} position={[0, 0.125, rz]} receiveShadow>
            <boxGeometry args={[1.18, 0.04, 0.14]} />
            <meshStandardMaterial map={cedar.map} roughness={0.8} />
          </mesh>
        ))}
        {/* Thick clinker gunwale side walls */}
        {[-0.66, 0.66].map((sx, i) => (
          <mesh key={`hull-${i}`} position={[sx, 0.21, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.16, 0.46, 2.5]} />
            <meshPhysicalMaterial
              color="#9B653D"
              map={walnut.map}
              bumpMap={walnut.bumpMap}
              bumpScale={0.03}
              roughnessMap={walnut.roughnessMap}
              roughness={0.46}
              clearcoat={0.68}
              clearcoatRoughness={0.14}
            />
          </mesh>
        ))}
        {/* Tapered bow & solid transom stern */}
        <mesh position={[0, 0.22, 1.26]} castShadow receiveShadow>
          <boxGeometry args={[1.28, 0.46, 0.28]} />
          <meshPhysicalMaterial
            color="#9B653D"
            map={walnut.map}
            bumpMap={walnut.bumpMap}
            bumpScale={0.03}
            roughness={0.48}
            clearcoat={0.65}
            clearcoatRoughness={0.15}
          />
        </mesh>
        <mesh position={[0, 0.22, -1.26]} castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.48, 0.22]} />
          <meshPhysicalMaterial
            color="#8D5A36"
            map={walnut.map}
            bumpMap={walnut.bumpMap}
            bumpScale={0.03}
            roughness={0.5}
            clearcoat={0.62}
            clearcoatRoughness={0.16}
          />
        </mesh>
        {/* Solid Cedar bench seat */}
        <mesh position={[0, 0.28, -0.18]} castShadow receiveShadow>
          <boxGeometry args={[1.26, 0.1, 0.44]} />
          <meshPhysicalMaterial
            map={cedar.map}
            bumpMap={cedar.bumpMap}
            bumpScale={0.025}
            roughness={0.54}
            clearcoat={0.45}
            clearcoatRoughness={0.2}
          />
        </mesh>
        {/* Brushed Brass Oarlock Sockets */}
        {[-0.72, 0.72].map((ox, i) => (
          <mesh key={`lock-${i}`} position={[ox, 0.44, 0.06]}>
            <cylinderGeometry args={[0.048, 0.055, 0.11, 10]} />
            <meshPhysicalMaterial color="#DFB86C" metalness={0.95} roughness={0.22} />
          </mesh>
        ))}
        {/* Joined Oars (properly anchored inside oarlock sockets!) */}
        <group ref={leftOarRef} position={[-0.72, 0.46, 0.06]}>
          <mesh position={[-0.44, -0.09, 0]} rotation={[0, 0, Math.PI * 0.42]} castShadow>
            <cylinderGeometry args={[0.03, 0.032, 1.32, 8]} />
            <meshPhysicalMaterial map={walnut.map} roughness={0.52} clearcoat={0.45} clearcoatRoughness={0.18} />
          </mesh>
          <mesh position={[-0.98, -0.23, 0]} rotation={[0, 0, Math.PI * 0.42]} castShadow>
            <boxGeometry args={[0.18, 0.42, 0.045]} />
            <meshPhysicalMaterial map={cedar.map} roughness={0.5} clearcoat={0.4} clearcoatRoughness={0.22} />
          </mesh>
        </group>
        <group ref={rightOarRef} position={[0.72, 0.46, 0.06]}>
          <mesh position={[0.44, -0.09, 0]} rotation={[0, 0, -Math.PI * 0.42]} castShadow>
            <cylinderGeometry args={[0.03, 0.032, 1.32, 8]} />
            <meshPhysicalMaterial map={walnut.map} roughness={0.52} clearcoat={0.45} clearcoatRoughness={0.18} />
          </mesh>
          <mesh position={[0.98, -0.23, 0]} rotation={[0, 0, -Math.PI * 0.42]} castShadow>
            <boxGeometry args={[0.18, 0.42, 0.045]} />
            <meshPhysicalMaterial map={cedar.map} roughness={0.5} clearcoat={0.4} clearcoatRoughness={0.22} />
          </mesh>
        </group>
        <mesh ref={wakeRef} position={[0, -0.06, -1.55]} rotation={[-Math.PI * 0.5, 0, 0]} visible={false}>
          <ringGeometry args={[0.58, 0.76, 24]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.45} />
        </mesh>
      </group>
    </group>
  );
}
