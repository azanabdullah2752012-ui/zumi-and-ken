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
  uniform float uSunGlint;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float r = length(centered);

    // Subtle organic wave caustics pattern
    float w1 = sin(vWorldPos.x * 1.9 + uTime * 1.35 + sin(vWorldPos.z * 1.2 + uTime * 0.7));
    float w2 = cos(vWorldPos.z * 2.1 - uTime * 1.15 + cos(vWorldPos.x * 1.5 - uTime * 0.6));
    float caustic = pow(max(0.0, (w1 * w2) * 0.5 + 0.5), 3.0);

    // Depth gradient: rich deep teal center -> bright crystal shallow aqua near bank
    float depthT = smoothstep(0.92, 0.22, r);
    vec3 col = mix(uShallowColor, uDeepColor, depthT);
    col += uShallowColor * caustic * 0.16 * depthT;

    // Gentle animated shoreline foam rings hugging the carved rim
    float foamWave = sin(r * 26.0 - uTime * 2.1 + w1 * 0.9) * 0.5 + 0.5;
    float outerFoam = smoothstep(0.79, 0.93, r) * smoothstep(1.02, 0.95, r);
    float innerRipple = smoothstep(0.70, 0.77, r) * smoothstep(0.84, 0.77, r) * foamWave * 0.45;
    float foam = clamp(outerFoam * (0.55 + foamWave * 0.45) + innerRipple, 0.0, 1.0);
    col = mix(col, uFoamColor, foam * 0.62);

    // Soft organic ripple sheen (zero regular polka-dot grid!)
    float g1 = sin(vWorldPos.x * 1.35 + vWorldPos.z * 0.9 + uTime * 1.1);
    float g2 = sin(vWorldPos.x * 0.7 - vWorldPos.z * 1.6 - uTime * 0.85);
    float shimmer = pow(max(0.0, (g1 + g2) * 0.5), 4.0) * smoothstep(0.95, 0.25, r);
    col += uSunColor * shimmer * uSunGlint * 0.16;

    float alpha = mix(0.82, 0.94, depthT);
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
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#B5AFA4" roughness={0.86} />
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

      {/* Notched Green Lily Pads & Layered Pastel Lotus Blooms */}
      {lilyPads.map(([lx, lz, s, flowerCol], i) => (
        <group key={i} position={[lx, LAKE_WATER_Y + 0.03, lz]}>
          <mesh rotation={[-Math.PI * 0.5, 0, i * 1.4]}>
            <circleGeometry args={[s, 18, 0.28, Math.PI * 2 - 0.56]} />
            <meshStandardMaterial color="#4FA85E" roughness={0.76} />
          </mesh>
          <mesh position={[0.06, 0.09, 0]}>
            <dodecahedronGeometry args={[s * 0.28, 1]} />
            <meshStandardMaterial color={flowerCol} roughness={0.58} />
          </mesh>
        </group>
      ))}

      {/* Swimming Koi Fish beneath surface */}
      <group ref={koiGroupRef}>
        {['#FF9A5C', '#FFF0D8', '#FF7868', '#FFD068', '#FF9A5C', '#FFF4E4'].map((c, i) => (
          <mesh key={i} scale={[1.65, 0.36, 0.62]}>
            <sphereGeometry args={[0.16, 8, 6]} />
            <meshStandardMaterial color={c} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Solid Grounded Wooden Pier extending from dry bank out over deep water */}
      <group position={[11.2, 0.14, 12.1]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.14, 3.2]} />
          <meshStandardMaterial color="#B07A4D" roughness={0.88} />
        </mesh>
        {[[-0.68, -1.25], [0.68, -1.25], [-0.68, 0], [0.68, 0], [-0.68, 1.25], [0.68, 1.25]].map(([px, pz], i) => (
          <mesh key={i} position={[px, -0.65, pz]} castShadow>
            <cylinderGeometry args={[0.09, 0.1, 1.85, 6]} />
            <meshStandardMaterial color="#734E34" roughness={0.92} />
          </mesh>
        ))}
        {/* Pier mooring bollard */}
        <mesh position={[0.68, 0.38, 1.25]} castShadow>
          <cylinderGeometry args={[0.09, 0.1, 0.5, 6]} />
          <meshStandardMaterial color="#6D4830" roughness={0.9} />
        </mesh>
      </group>

      {/* Curved Wooden Arch Footbridge anchored cleanly on the NW cove bank */}
      <group position={[7.4, 0.24, 5.2]} rotation={[0, -0.58, 0]}>
        {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((bx, i) => {
          const archY = Math.cos((bx / 1.8) * Math.PI * 0.45) * 0.44;
          return (
            <mesh key={i} position={[bx, archY, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.56, 0.13, 1.9]} />
              <meshStandardMaterial color="#B58152" roughness={0.88} />
            </mesh>
          );
        })}
        {/* Arched handrails + grounded vertical corner posts on all 4 ends */}
        {[-0.85, 0.85].map((rz, i) => (
          <group key={i}>
            <mesh position={[0, -0.5, rz]} rotation={[0, 0, Math.PI * 0.14]} castShadow>
              <torusGeometry args={[1.76, 0.06, 8, 28, Math.PI * 0.72]} />
              <meshStandardMaterial color="#8A5C3C" roughness={0.9} />
            </mesh>
            {[-1.55, 1.55].map((px, j) => (
              <mesh key={j} position={[px, 0.22, rz]} castShadow>
                <cylinderGeometry args={[0.06, 0.075, 0.9, 6]} />
                <meshStandardMaterial color="#734E34" roughness={0.92} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Solid Planked Wooden Rowboat parked beside pier in open water */}
      <group ref={boatRef} position={[13.2, LAKE_WATER_Y + 0.08, 10.6]} rotation={[0, 0.65, 0]}>
        <mesh position={[0, 0.04, 0]} receiveShadow castShadow>
          <boxGeometry args={[1.32, 0.14, 2.38]} />
          <meshStandardMaterial color="#8F5D38" roughness={0.9} />
        </mesh>
        {[-0.64, 0.64].map((sx, i) => (
          <mesh key={`hull-${i}`} position={[sx, 0.18, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.14, 0.42, 2.42]} />
            <meshStandardMaterial color="#B0784B" roughness={0.86} />
          </mesh>
        ))}
        <mesh position={[0, 0.18, 1.24]} castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.42, 0.24]} />
          <meshStandardMaterial color="#B0784B" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.2, -1.24]} castShadow receiveShadow>
          <boxGeometry args={[1.26, 0.44, 0.2]} />
          <meshStandardMaterial color="#9E6A40" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.24, -0.18]} castShadow receiveShadow>
          <boxGeometry args={[1.22, 0.09, 0.42]} />
          <meshStandardMaterial color="#CFA06A" roughness={0.84} />
        </mesh>
        <group ref={leftOarRef} position={[-0.72, 0.36, 0.06]}>
          <mesh position={[-0.48, -0.1, 0]} rotation={[0, 0, Math.PI * 0.42]} castShadow>
            <cylinderGeometry args={[0.028, 0.028, 1.25, 6]} />
            <meshStandardMaterial color="#7C5234" roughness={0.9} />
          </mesh>
          <mesh position={[-0.98, -0.22, 0]} rotation={[0, 0, Math.PI * 0.42]}>
            <boxGeometry args={[0.16, 0.36, 0.04]} />
            <meshStandardMaterial color="#C8945C" roughness={0.84} />
          </mesh>
        </group>
        <group ref={rightOarRef} position={[0.72, 0.36, 0.06]}>
          <mesh position={[0.48, -0.1, 0]} rotation={[0, 0, -Math.PI * 0.42]} castShadow>
            <cylinderGeometry args={[0.028, 0.028, 1.25, 6]} />
            <meshStandardMaterial color="#7C5234" roughness={0.9} />
          </mesh>
          <mesh position={[0.98, -0.22, 0]} rotation={[0, 0, -Math.PI * 0.42]}>
            <boxGeometry args={[0.16, 0.36, 0.04]} />
            <meshStandardMaterial color="#C8945C" roughness={0.84} />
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
