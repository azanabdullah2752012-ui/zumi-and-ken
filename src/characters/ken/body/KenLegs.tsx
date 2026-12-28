import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type KenLegAnimMode = 'idle' | 'walk' | 'run' | 'play' | 'eat' | 'sleep' | 'look';

interface KenLegsProps {
  visible?: boolean;
  animMode?: KenLegAnimMode;
  furBumpMap?: THREE.CanvasTexture;
  furRoughnessMap?: THREE.CanvasTexture;
}

/**
 * KEN — HEROIC ARTICULATED FELINE LEGS WITH SECONDARY ELBOW / KNEE / HOCK JOINTS
 * Uses smooth lerped transitions across all modes so there are ZERO instant pops.
 */
export function KenLegs({
  visible = true,
  animMode = 'idle',
  furBumpMap,
  furRoughnessMap,
}: KenLegsProps) {
  const flHipRef = useRef<THREE.Group>(null);
  const frHipRef = useRef<THREE.Group>(null);
  const hlHipRef = useRef<THREE.Group>(null);
  const hrHipRef = useRef<THREE.Group>(null);

  // Secondary lower-leg joints (elbows & feline hocks!)
  const flLowerRef = useRef<THREE.Group>(null);
  const frLowerRef = useRef<THREE.Group>(null);
  const hlLowerRef = useRef<THREE.Group>(null);
  const hrLowerRef = useRef<THREE.Group>(null);

  const {
    shoulderGeo,
    upperArmGeo,
    forearmGeo,
    thighGeo,
    crusGeo,
    cannonGeo,
    pawGeo,
    toeGeo,
  } = useMemo(() => {
    const shoulderGeo = new THREE.SphereGeometry(1, 24, 18);
    shoulderGeo.scale(0.32, 0.44, 0.36);

    const upperArmGeo = new THREE.CapsuleGeometry(0.22, 0.48, 12, 18);
    const forearmGeo = new THREE.CapsuleGeometry(0.175, 0.56, 12, 18);

    const thighGeo = new THREE.SphereGeometry(1, 26, 20);
    thighGeo.scale(0.36, 0.54, 0.44);

    const crusGeo = new THREE.CapsuleGeometry(0.195, 0.48, 12, 18);
    const cannonGeo = new THREE.CapsuleGeometry(0.16, 0.46, 12, 18);

    const pawGeo = new THREE.SphereGeometry(1, 22, 16);
    pawGeo.scale(0.22, 0.14, 0.28);

    const toeGeo = new THREE.SphereGeometry(1, 14, 10);
    toeGeo.scale(0.072, 0.064, 0.098);

    return {
      shoulderGeo,
      upperArmGeo,
      forearmGeo,
      thighGeo,
      crusGeo,
      cannonGeo,
      pawGeo,
      toeGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      shoulderGeo.dispose();
      upperArmGeo.dispose();
      forearmGeo.dispose();
      thighGeo.dispose();
      crusGeo.dispose();
      cannonGeo.dispose();
      pawGeo.dispose();
      toeGeo.dispose();
    };
  }, [shoulderGeo, upperArmGeo, forearmGeo, thighGeo, crusGeo, cannonGeo, pawGeo, toeGeo]);

  useFrame((state, rawDelta) => {
    if (
      !flHipRef.current || !frHipRef.current || !hlHipRef.current || !hrHipRef.current ||
      !flLowerRef.current || !frLowerRef.current || !hlLowerRef.current || !hrLowerRef.current
    ) return;

    const delta = Math.min(rawDelta, 0.05);
    const k = Math.min(1, delta * 9.5);
    const t = state.clock.getElapsedTime();

    let fl = 0, fr = 0, hl = 0, hr = 0;
    let flL = 0, frL = 0, hlL = 0, hrL = 0;

    if (animMode === 'walk' || animMode === 'run') {
      const speed = animMode === 'run' ? 9.8 : 5.6;
      const amp = animMode === 'run' ? 0.52 : 0.36;
      const liftAmp = animMode === 'run' ? 0.58 : 0.34;
      const w = t * speed;

      // Diagonal 4-beat feline gait with real swing-phase knee/elbow/hock bend!
      fl = Math.sin(w) * amp;
      hr = Math.sin(w) * (amp * 0.94);
      fr = Math.sin(w + Math.PI) * amp;
      hl = Math.sin(w + Math.PI) * (amp * 0.94);

      flL = Math.max(0, Math.cos(w)) * liftAmp;
      hrL = -Math.max(0, Math.cos(w)) * liftAmp;
      frL = Math.max(0, Math.cos(w + Math.PI)) * liftAmp;
      hlL = -Math.max(0, Math.cos(w + Math.PI)) * liftAmp;
    } else if (animMode === 'play') {
      const p = t * 7.2;
      fl = -0.32 + Math.max(0, Math.sin(p)) * -0.34;
      fr = -0.32 + Math.max(0, Math.sin(p + Math.PI)) * -0.34;
      flL = 0.25 + Math.max(0, Math.sin(p)) * 0.42;
      frL = 0.25 + Math.max(0, Math.sin(p + Math.PI)) * 0.42;
      hl = 0.16 + Math.sin(p * 0.5) * 0.08;
      hr = 0.16 - Math.sin(p * 0.5) * 0.08;
      hlL = -0.10;
      hrL = -0.10;
    } else if (animMode === 'eat') {
      const n = Math.sin(t * 6.5);
      fl = 0.14 + n * 0.03;
      fr = 0.14 + n * 0.03;
      flL = 0.10;
      frL = 0.10;
      hl = -0.06;
      hr = -0.06;
    } else if (animMode === 'sleep') {
      fl = -0.72;
      fr = -0.72;
      flL = 0.55;
      frL = 0.55;
      hl = 0.68;
      hr = 0.68;
      hlL = -0.52;
      hrL = -0.52;
    } else {
      // Subtle alive weight shift in idle / look
      const s = Math.sin(t * 1.45);
      fl = s * 0.025;
      fr = -s * 0.025;
      hl = -s * 0.02;
      hr = s * 0.02;
    }

    flHipRef.current.rotation.x = THREE.MathUtils.lerp(flHipRef.current.rotation.x, fl, k);
    frHipRef.current.rotation.x = THREE.MathUtils.lerp(frHipRef.current.rotation.x, fr, k);
    hlHipRef.current.rotation.x = THREE.MathUtils.lerp(hlHipRef.current.rotation.x, hl, k);
    hrHipRef.current.rotation.x = THREE.MathUtils.lerp(hrHipRef.current.rotation.x, hr, k);

    flLowerRef.current.rotation.x = THREE.MathUtils.lerp(flLowerRef.current.rotation.x, flL, k);
    frLowerRef.current.rotation.x = THREE.MathUtils.lerp(frLowerRef.current.rotation.x, frL, k);
    hlLowerRef.current.rotation.x = THREE.MathUtils.lerp(hlLowerRef.current.rotation.x, hlL, k);
    hrLowerRef.current.rotation.x = THREE.MathUtils.lerp(hrLowerRef.current.rotation.x, hrL, k);
  });

  if (!visible) return null;

  const furMat = (
    <meshPhysicalMaterial
      color="#120D1F"
      roughness={0.82}
      metalness={0.04}
      sheen={0.78}
      sheenColor="#7652D6"
      sheenRoughness={0.56}
      bumpMap={furBumpMap}
      bumpScale={0.015}
      roughnessMap={furRoughnessMap}
    />
  );

  const pawMat = (
    <meshPhysicalMaterial
      color="#1B142C"
      roughness={0.80}
      metalness={0.04}
      sheen={0.68}
      sheenColor="#9474E8"
      sheenRoughness={0.54}
    />
  );

  const renderPaw = (pos: [number, number, number]) => (
    <group position={pos}>
      <mesh geometry={pawGeo} castShadow receiveShadow>
        {pawMat}
      </mesh>
      {[-0.105, 0, 0.105].map((tx, idx) => (
        <mesh
          key={idx}
          geometry={toeGeo}
          position={[tx, -0.025, idx === 1 ? 0.21 : 0.185]}
          castShadow
        >
          {pawMat}
        </mesh>
      ))}
    </group>
  );

  return (
    <group name="KenLegs">
      {/* HEROIC STANDING FORELEGS (shoulder pivot + elbow pivot!) */}
      {([-1, 1] as const).map((side) => (
        <group
          key={`f-${side}`}
          ref={side === -1 ? flHipRef : frHipRef}
          name={side === -1 ? 'KenFrontLegLeft' : 'KenFrontLegRight'}
          position={[side * 0.46, -0.34, 0.24]}
        >
          <mesh
            geometry={shoulderGeo}
            position={[side * 0.02, 0.0, 0.02]}
            rotation={[0.24, side * -0.08, side * 0.08]}
            castShadow
            receiveShadow
          >
            {furMat}
          </mesh>
          <mesh
            geometry={upperArmGeo}
            position={[0, -0.44, -0.04]}
            rotation={[0.26, 0, side * 0.02]}
            castShadow
            receiveShadow
          >
            {furMat}
          </mesh>
          {/* Secondary elbow pivot */}
          <group
            ref={side === -1 ? flLowerRef : frLowerRef}
            position={[side * -0.02, -0.66, -0.02]}
          >
            <mesh
              geometry={forearmGeo}
              position={[0, -0.24, 0.06]}
              rotation={[-0.08, 0, 0]}
              castShadow
              receiveShadow
            >
              {furMat}
            </mesh>
            {renderPaw([0, -0.56, 0.14])}
          </group>
        </group>
      ))}

      {/* POWERFUL ARTICULATED HIND LEGS (hip pivot + feline hock pivot!) */}
      {([-1, 1] as const).map((side) => (
        <group
          key={`h-${side}`}
          ref={side === -1 ? hlHipRef : hrHipRef}
          name={side === -1 ? 'KenHindLegLeft' : 'KenHindLegRight'}
          position={[side * 0.50, -0.50, -1.04]}
        >
          <mesh
            geometry={thighGeo}
            position={[0, 0, 0]}
            rotation={[-0.22, side * 0.08, side * -0.08]}
            castShadow
            receiveShadow
          >
            {furMat}
          </mesh>
          <mesh
            geometry={crusGeo}
            position={[side * -0.02, -0.42, -0.12]}
            rotation={[0.48, 0, 0]}
            castShadow
            receiveShadow
          >
            {furMat}
          </mesh>
          {/* Secondary feline hock pivot */}
          <group
            ref={side === -1 ? hlLowerRef : hrLowerRef}
            position={[side * -0.04, -0.60, -0.20]}
          >
            <mesh
              geometry={cannonGeo}
              position={[0, -0.18, 0.0]}
              rotation={[-0.12, 0, 0]}
              castShadow
              receiveShadow
            >
              {furMat}
            </mesh>
            {renderPaw([0, -0.46, 0.10])}
          </group>
        </group>
      ))}
    </group>
  );
}
