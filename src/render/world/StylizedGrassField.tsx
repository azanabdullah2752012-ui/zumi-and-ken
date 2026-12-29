import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight, LAKE_CENTER_X, LAKE_CENTER_Z } from '../../game/world/TerrainHeightfield';
import type { SimulationEngine } from '../../game/core/SimulationEngine';

interface StylizedGrassFieldProps {
  sim: SimulationEngine;
  count?: number;
}

const GRASS_VERT = /* glsl */ `
  varying float vHeight;
  uniform float uTime;
  uniform float uWind;

  void main() {
    vHeight = uv.y;
    vec3 pos = position;

    // World origin of this blade instance
    vec4 instOrigin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float gust = sin(instOrigin.x * 0.22 + uTime * 1.85) * cos(instOrigin.z * 0.19 + uTime * 1.35);
    float micro = sin(instOrigin.x * 0.9 - uTime * 2.6 + instOrigin.z * 0.7) * 0.35;
    float bend = (gust + micro) * (0.09 + uWind * 0.22) * (uv.y * uv.y);

    pos.x += bend;
    pos.z += bend * 0.45;
    // Slight natural arch droop near tip
    pos.y -= abs(bend) * 0.16;

    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(pos, 1.0);
  }
`;

const GRASS_FRAG = /* glsl */ `
  varying float vHeight;
  uniform vec3 uBaseColor;
  uniform vec3 uTipColor;
  uniform float uDayFactor;

  void main() {
    // Rich root-to-tip AO shading (deep emerald base -> sunlit golden-green tip)
    vec3 col = mix(uBaseColor, uTipColor, smoothstep(0.0, 0.95, vHeight));
    col *= mix(0.46, 1.0, uDayFactor);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function buildCurvedBladeGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.11, 0.46, 1, 3);
  geo.translate(0, 0.23, 0);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, y / 0.46));
    // Taper smoothly to a soft tip
    const widthScale = 1 - t * t * 0.88;
    pos.setX(i, pos.getX(i) * widthScale);
    // Gentle forward curve
    pos.setZ(i, t * t * 0.08);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * 1,800 GPU-instanced curved, wind-swaying GLSL grass blades with root-to-tip ambient occlusion.
 * Replaces sharp spiky low-poly cone triangles across the entire living valley!
 */
export function StylizedGrassField({ sim, count = 1800 }: StylizedGrassFieldProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const bladeGeo = useMemo(() => buildCurvedBladeGeometry(), []);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: GRASS_VERT,
        fragmentShader: GRASS_FRAG,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uWind: { value: 0.35 },
          uBaseColor: { value: new THREE.Color('#2E6E38') },
          uTipColor: { value: new THREE.Color('#9ED96B') },
          uDayFactor: { value: 1.0 },
        },
      }),
    []
  );

  const placements = useMemo(() => {
    const out: { x: number; y: number; z: number; s: number; yaw: number }[] = [];
    let seed = 202612;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    let tries = 0;
    while (out.length < count && tries < count * 2) {
      tries++;
      const a = rand() * Math.PI * 2;
      const r = 2.0 + Math.sqrt(rand()) * 78.0;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      // Keep out of Crystal Lake & building interiors
      if (Math.hypot(x - LAKE_CENTER_X, z - LAKE_CENTER_Z) < 10.6) continue;
      if (Math.hypot(x + 14, z + 11.5) < 4.4) continue;
      if (Math.hypot(x - 16.5, z + 14.5) < 3.6) continue;
      if (Math.hypot(x, z) < 2.8) continue;
      // Clear main central north-south stone trail
      if (Math.abs(x) < 1.35 && z < 0 && z > -22) continue;
      out.push({
        x,
        y: getTerrainHeight(x, z),
        z,
        s: 0.72 + rand() * 0.78,
        yaw: rand() * Math.PI * 2,
      });
    }
    return out;
  }, [count]);

  useEffect(() => {
    if (!meshRef.current) return;
    placements.forEach((p, i) => {
      dummy.position.set(p.x, p.y - 0.02, p.z);
      dummy.rotation.set(0, p.yaw, 0);
      dummy.scale.set(p.s, p.s, p.s);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy, placements]);

  useEffect(
    () => () => {
      bladeGeo.dispose();
      mat.dispose();
    },
    [bladeGeo, mat]
  );

  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.getElapsedTime();
    mat.uniforms.uWind.value = sim.weather.state.windStrength;
    const p = sim.clock.phaseId;
    mat.uniforms.uDayFactor.value =
      p === 'night' ? 0.36 : p === 'twilight' ? 0.62 : p === 'golden' || p === 'sunset' ? 0.92 : 1.0;
    if (p === 'golden' || p === 'sunset') {
      mat.uniforms.uTipColor.value.set('#C9CE66');
    } else if (p === 'night') {
      mat.uniforms.uTipColor.value.set('#6BA892');
    } else {
      mat.uniforms.uTipColor.value.set('#9ED96B');
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[bladeGeo, mat, placements.length]}
      name="StylizedGrassField"
      frustumCulled={false}
    />
  );
}
