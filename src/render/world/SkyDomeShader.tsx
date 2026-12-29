import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SimulationEngine } from '../../game/core/SimulationEngine';

interface SkyDomeShaderProps {
  sim: SimulationEngine;
}

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = /* glsl */ `
  varying vec3 vWorldDir;
  uniform vec3 uZenith;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uSunGlow;
  uniform float uNightAmount;

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y, 0.0, 1.0);

    // Smooth 3-stop atmospheric sky gradient
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.34, h));
    col = mix(col, uZenith, smoothstep(0.28, 0.92, h));

    // Soft Mie scattering halo around sun/moon direction
    float sunDot = max(0.0, dot(dir, normalize(uSunDir)));
    float wideHalo = pow(sunDot, 5.0) * 0.28 * uSunGlow;
    float tightHalo = pow(sunDot, 48.0) * 0.55 * uSunGlow;
    col += uSunColor * (wideHalo + tightHalo);

    // Subtle soft Milky Way band at night / twilight
    if (uNightAmount > 0.02) {
      float band = exp(-pow((dir.x * 0.6 + dir.z * 0.5 - dir.y * 0.45) * 3.8, 2.0));
      float wisps = sin(dir.x * 14.0 + dir.z * 11.0) * cos(dir.y * 16.0 - dir.x * 9.0) * 0.5 + 0.5;
      col += vec3(0.22, 0.24, 0.44) * band * (0.35 + wisps * 0.45) * uNightAmount * smoothstep(0.05, 0.45, h);
    }

    // Below-horizon soft bounce prevents stark clipping beneath distant hills
    float below = smoothstep(0.02, -0.18, dir.y);
    col = mix(col, uHorizon * 0.88, below);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Full-sphere GLSL 3-stop atmospheric sky dome with smooth 8-phase day/night transitions,
 * Mie sun scattering halo, and subtle night Milky Way band.
 */
export function SkyDomeShader({ sim }: SkyDomeShaderProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const zenithTmp = useMemo(() => new THREE.Color(), []);
  const midTmp = useMemo(() => new THREE.Color(), []);
  const horizonTmp = useMemo(() => new THREE.Color(), []);
  const sunColTmp = useMemo(() => new THREE.Color(), []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uZenith: { value: new THREE.Color('#5CA8EE') },
          uMid: { value: new THREE.Color('#9ED2FA') },
          uHorizon: { value: new THREE.Color('#E8F5FF') },
          uSunDir: { value: new THREE.Vector3(0.5, 0.48, -0.7).normalize() },
          uSunColor: { value: new THREE.Color('#FFF4D0') },
          uSunGlow: { value: 1.0 },
          uNightAmount: { value: 0.0 },
        },
      }),
    []
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    const m = matRef.current;
    if (!m) return;
    const p = sim.clock.phaseId;
    const L = sim.clock.sampleLighting();

    if (p === 'night') {
      zenithTmp.set('#0B1028');
      midTmp.set('#18244E');
      horizonTmp.set('#2B3D70');
      sunColTmp.set('#C8D4FF');
    } else if (p === 'twilight') {
      zenithTmp.set('#28285E');
      midTmp.set('#644E8C');
      horizonTmp.set('#D88FA8');
      sunColTmp.set('#FFC2B8');
    } else if (p === 'sunset') {
      zenithTmp.set('#3F5494');
      midTmp.set('#B87CA2');
      horizonTmp.set('#FFD09A');
      sunColTmp.set('#FFBC70');
    } else if (p === 'golden') {
      zenithTmp.set('#4D90CC');
      midTmp.set('#9AC4DC');
      horizonTmp.set('#FFE4B8');
      sunColTmp.set('#FFD68A');
    } else if (p === 'dawn' || p === 'morning') {
      zenithTmp.set('#5C9EE0');
      midTmp.set('#A8D2F4');
      horizonTmp.set('#FCE6DC');
      sunColTmp.set('#FFEAC4');
    } else {
      zenithTmp.set('#4D9CE8');
      midTmp.set('#9AD2FA');
      horizonTmp.set('#E6F5FF');
      sunColTmp.set('#FFF8DC');
    }

    m.uniforms.uZenith.value.lerp(zenithTmp, 0.04);
    m.uniforms.uMid.value.lerp(midTmp, 0.04);
    m.uniforms.uHorizon.value.lerp(horizonTmp, 0.04);
    m.uniforms.uSunColor.value.lerp(sunColTmp, 0.04);

    const angle = sim.clock.timeOfDay * Math.PI * 2 - Math.PI * 0.5;
    m.uniforms.uSunDir.value.set(Math.cos(angle) * 0.72, Math.max(-0.2, Math.sin(angle) * 0.85), -0.65).normalize();

    const targetNight = p === 'night' ? 1.0 : p === 'twilight' ? 0.55 : 0.0;
    m.uniforms.uNightAmount.value += (targetNight - m.uniforms.uNightAmount.value) * 0.04;
    m.uniforms.uSunGlow.value = p === 'night' ? 0.35 : 0.85 + (1 - L.sunIntensity * 0.15) * 0.2;
  });

  return (
    <mesh name="SkyDomeShader" scale={[260, 260, 260]} renderOrder={-10}>
      <sphereGeometry args={[1, 32, 20]} />
      <primitive ref={matRef} object={material} attach="material" />
    </mesh>
  );
}
