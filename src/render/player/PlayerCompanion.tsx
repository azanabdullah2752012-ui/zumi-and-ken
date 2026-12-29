import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SimulationEngine } from '../../game/core/SimulationEngine';
import type { PlayerAnimState } from './playerTypes';

interface PlayerCompanionComponentProps {
  sim: SimulationEngine;
  actionStateRef: React.MutableRefObject<{ state: PlayerAnimState | null; timer: number }>;
  hidden?: boolean;
}

/**
 * PHASE R2 — "THE COZY VALLEY KEEPER"
 * Articulated, storybook-stylised player companion replacing the capsule placeholder:
 * - Warm chestnut bare layered hair (readable from behind AND front)
 * - Soft cream tunic with plum-wisteria shoulder capelet
 * - Articulated arms (shoulder + elbow) & legs (hip + knee) with cuffed leather boots
 * - Crossbody leather satchel with brass buckle + dusk/night glowing hip lantern
 * - Smooth procedural idle, walk, run/sprint, jump, pet & call-wave animations
 */
export function PlayerCompanion({ sim, actionStateRef, hidden = false }: PlayerCompanionComponentProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const capeRef = useRef<THREE.Group>(null);
  const satchelRef = useRef<THREE.Group>(null);
  const lArmRef = useRef<THREE.Group>(null);
  const rArmRef = useRef<THREE.Group>(null);
  const lElbowRef = useRef<THREE.Group>(null);
  const rElbowRef = useRef<THREE.Group>(null);
  const lLegRef = useRef<THREE.Group>(null);
  const rLegRef = useRef<THREE.Group>(null);
  const lKneeRef = useRef<THREE.Group>(null);
  const rKneeRef = useRef<THREE.Group>(null);
  const lEyeRef = useRef<THREE.Mesh>(null);
  const rEyeRef = useRef<THREE.Mesh>(null);
  const lanternLightRef = useRef<THREE.PointLight>(null);
  const lanternMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const toastPropRef = useRef<THREE.Group>(null);
  const fishPropRef = useRef<THREE.Group>(null);
  const waterPropRef = useRef<THREE.Group>(null);
  const cupPropRef = useRef<THREE.Group>(null);

  const geos = useMemo(() => {
    const torso = new THREE.CylinderGeometry(0.185, 0.235, 0.48, 16);
    const hem = new THREE.CylinderGeometry(0.235, 0.275, 0.2, 16);
    const head = new THREE.SphereGeometry(0.22, 22, 18);
    const hairCap = new THREE.SphereGeometry(0.236, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const hairLock = new THREE.ConeGeometry(0.085, 0.24, 7);
    const limbUpper = new THREE.CapsuleGeometry(0.068, 0.2, 8, 12);
    const limbLower = new THREE.CapsuleGeometry(0.056, 0.18, 8, 12);
    const legUpper = new THREE.CapsuleGeometry(0.085, 0.22, 8, 12);
    const legLower = new THREE.CapsuleGeometry(0.072, 0.2, 8, 12);
    const hand = new THREE.SphereGeometry(0.056, 12, 10);
    const boot = new THREE.BoxGeometry(0.15, 0.11, 0.24);
    const cape = new THREE.CylinderGeometry(0.145, 0.30, 0.22, 20, 1, true);
    return { torso, hem, head, hairCap, hairLock, limbUpper, limbLower, legUpper, legLower, hand, boot, cape };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const k = Math.min(1, dt * 11);
    const t = state.clock.getElapsedTime();
    const p = sim.player;

    if (rootRef.current) {
      rootRef.current.position.set(p.x, p.y + p.hopY, p.z);
      rootRef.current.rotation.y = p.yaw;
    }

    // Decay transient action overlay (pet / call)
    if (actionStateRef.current.timer > 0) {
      actionStateRef.current.timer = Math.max(0, actionStateRef.current.timer - dt);
      if (actionStateRef.current.timer === 0) actionStateRef.current.state = null;
    }

    const anim: PlayerAnimState =
      p.hopY > 0.06
        ? 'jump'
        : actionStateRef.current.state
        ? actionStateRef.current.state
        : p.speed > 6.5
        ? 'run'
        : p.speed > 0.2
        ? 'walk'
        : 'idle';

    // Target joint poses
    let bodyY = 0;
    let bodyLean = 0;
    let headPitch = 0;
    let headYaw = 0;
    let lArm = 0, rArm = 0, lElb = 0.12, rElb = 0.12;
    let lLeg = 0, rLeg = 0, lKnee = 0, rKnee = 0;
    let capePitch = 0.1;

    if (p.ridingKen) {
      // Majestic riding posture seated cleanly ON TOP of Ken's back (streams capelet when galloping!)
      const fast = p.speed > 9;
      bodyY = 0.04 + (p.speed > 0.3 ? Math.sin(t * (fast ? 12 : 8.5)) * 0.04 : Math.sin(t * 2) * 0.012);
      bodyLean = fast ? 0.3 : p.speed > 0.3 ? 0.16 : 0.04;
      capePitch = fast ? 0.62 + Math.sin(t * 14) * 0.09 : p.speed > 0.3 ? 0.36 : 0.16;
      lLeg = -1.05; rLeg = -1.05;
      lKnee = 1.15; rKnee = 1.15;
      lArm = -0.78; rArm = -0.78;
      lElb = -0.45; rElb = -0.45;
      headYaw = Math.sin(t * 0.5) * 0.08;
    } else if (p.inBoat) {
      // Rhythmic seated rowing animation synced with sweeping oars!
      const rowing = p.speed > 0.2;
      const stroke = rowing ? Math.sin(t * (p.speed > 6 ? 8.2 : 5.4)) : Math.sin(t * 1.4) * 0.1;
      bodyY = -0.3;
      bodyLean = rowing ? stroke * 0.16 : -0.02;
      capePitch = rowing ? 0.22 + Math.max(0, stroke) * 0.14 : 0.1;
      lLeg = -1.28; rLeg = -1.28;
      lKnee = 1.32; rKnee = 1.32;
      lArm = -0.92 + stroke * 0.48;
      rArm = -0.92 + stroke * 0.48;
      lElb = -0.58 - stroke * 0.35;
      rElb = -0.58 - stroke * 0.35;
      headYaw = Math.sin(t * 0.5) * 0.08;
    } else if (p.sittingBenchId) {
      // Relaxed seated posture on any valley bench
      bodyY = -0.34 + Math.sin(t * 1.4) * 0.008;
      bodyLean = -0.05;
      capePitch = 0.14;
      lLeg = -1.32; rLeg = -1.32;
      lKnee = 1.38; rKnee = 1.38;
      lArm = -0.28; rArm = -0.28;
      lElb = -0.52; rElb = -0.52;
      headYaw = Math.sin(t * 0.45) * 0.14;
    } else if (anim === 'walk' || anim === 'run') {
      const freq = anim === 'run' ? 11.2 : 6.8;
      const amp = anim === 'run' ? 0.68 : 0.42;
      const ph = t * freq;
      bodyY = Math.abs(Math.sin(ph)) * (anim === 'run' ? 0.075 : 0.04);
      bodyLean = anim === 'run' ? 0.16 : 0.06;
      capePitch = anim === 'run' ? 0.42 + Math.sin(ph) * 0.08 : 0.2 + Math.sin(ph) * 0.05;

      lLeg = Math.sin(ph) * amp;
      rLeg = -Math.sin(ph) * amp;
      lKnee = Math.max(0, Math.cos(ph)) * (anim === 'run' ? 0.68 : 0.36);
      rKnee = Math.max(0, Math.cos(ph + Math.PI)) * (anim === 'run' ? 0.68 : 0.36);

      lArm = -Math.sin(ph) * (amp * 0.85);
      rArm = Math.sin(ph) * (amp * 0.85);
      lElb = anim === 'run' ? -0.65 : -0.22;
      rElb = anim === 'run' ? -0.65 : -0.22;
    } else if (anim === 'jump') {
      bodyLean = 0.1;
      capePitch = 0.55;
      lLeg = -0.35; rLeg = 0.25;
      lKnee = 0.55; rKnee = 0.45;
      lArm = -0.6; rArm = -0.6;
      lElb = -0.4; rElb = -0.4;
    } else if (anim === 'pet') {
      bodyY = -0.14;
      bodyLean = 0.34;
      headPitch = 0.22;
      rArm = -0.95;
      rElb = -0.35 + Math.sin(t * 10) * 0.22;
      lArm = -0.25;
      lKnee = 0.28; rKnee = 0.28;
    } else if (anim === 'call') {
      bodyLean = -0.04;
      rArm = -2.35;
      rElb = -0.45 + Math.sin(t * 12) * 0.28;
      headYaw = Math.sin(t * 4) * 0.12;
      capePitch = 0.16;
    } else if (anim === 'toast') {
      bodyLean = 0.12;
      rArm = -1.18;
      rElb = -0.25 + Math.sin(t * 3.8) * 0.09;
      lArm = -0.2;
      headPitch = 0.12;
      capePitch = 0.14;
    } else if (anim === 'fish') {
      bodyLean = 0.08;
      rArm = -1.05 + Math.sin(t * 2.2) * 0.08;
      rElb = -0.45 + Math.sin(t * 2.2) * 0.06;
      lArm = -0.55; lElb = -0.5;
      headPitch = 0.14;
    } else if (anim === 'water') {
      bodyLean = 0.22;
      rArm = -0.95;
      rElb = -0.38 + Math.sin(t * 6.5) * 0.16;
      lArm = -0.22;
      headPitch = 0.25;
    } else if (anim === 'picnic') {
      bodyLean = 0.05;
      rArm = -1.1;
      rElb = -0.95 + Math.sin(t * 2.8) * 0.14;
      lArm = -0.25;
      headPitch = -0.05;
    } else {
      // Gentle alive idle breathing
      bodyY = Math.sin(t * 1.9) * 0.015;
      capePitch = 0.08 + Math.sin(t * 1.6) * 0.03;
      headYaw = Math.sin(t * 0.65) * 0.08;
      lArm = Math.sin(t * 1.4) * 0.03;
      rArm = -Math.sin(t * 1.4) * 0.03;
    }

    if (bodyRef.current) {
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, bodyY, k);
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, bodyLean, k);
    }
    if (headRef.current) {
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, headPitch, k);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, headYaw, k);
    }
    if (capeRef.current) {
      capeRef.current.rotation.x = THREE.MathUtils.lerp(capeRef.current.rotation.x, capePitch, k);
    }
    if (satchelRef.current) {
      const sSway = anim === 'run' ? Math.sin(t * 11.2) * 0.12 : anim === 'walk' ? Math.sin(t * 6.8) * 0.06 : Math.sin(t * 1.5) * 0.02;
      satchelRef.current.rotation.z = THREE.MathUtils.lerp(satchelRef.current.rotation.z, sSway, k);
    }
    if (lArmRef.current) lArmRef.current.rotation.x = THREE.MathUtils.lerp(lArmRef.current.rotation.x, lArm, k);
    if (rArmRef.current) rArmRef.current.rotation.x = THREE.MathUtils.lerp(rArmRef.current.rotation.x, rArm, k);
    if (lElbowRef.current) lElbowRef.current.rotation.x = THREE.MathUtils.lerp(lElbowRef.current.rotation.x, lElb, k);
    if (rElbowRef.current) rElbowRef.current.rotation.x = THREE.MathUtils.lerp(rElbowRef.current.rotation.x, rElb, k);
    if (lLegRef.current) lLegRef.current.rotation.x = THREE.MathUtils.lerp(lLegRef.current.rotation.x, lLeg, k);
    if (rLegRef.current) rLegRef.current.rotation.x = THREE.MathUtils.lerp(rLegRef.current.rotation.x, rLeg, k);
    if (lKneeRef.current) lKneeRef.current.rotation.x = THREE.MathUtils.lerp(lKneeRef.current.rotation.x, lKnee, k);
    if (rKneeRef.current) rKneeRef.current.rotation.x = THREE.MathUtils.lerp(rKneeRef.current.rotation.x, rKnee, k);

    // Soft periodic eye blink
    const blinkCycle = t % 4.2;
    const eyeSy = blinkCycle > 4.02 ? 0.15 : 1.0;
    if (lEyeRef.current) lEyeRef.current.scale.y = eyeSy;
    if (rEyeRef.current) rEyeRef.current.scale.y = eyeSy;

    // Show/hide held 3D activity props cleanly
    if (toastPropRef.current) toastPropRef.current.visible = anim === 'toast';
    if (fishPropRef.current) fishPropRef.current.visible = anim === 'fish';
    if (waterPropRef.current) waterPropRef.current.visible = anim === 'water';
    if (cupPropRef.current) cupPropRef.current.visible = anim === 'picnic';

    // Hip lantern glows softly with WorldClock dusk/night
    const lInt = sim.clock.sampleLighting().lanternIntensity;
    if (lanternLightRef.current) lanternLightRef.current.intensity = lInt * 0.55;
    if (lanternMatRef.current) lanternMatRef.current.emissiveIntensity = 0.25 + lInt * 0.85;
  });

  // Cohesive Soft Storybook Palette (Warm Chestnut + Cream Tunic + Wisteria Capelet + Leather Boots)
  const skinCol = '#F7DAC4';
  const hairCol = '#5A3E36';
  const hairHiCol = '#6E4C42';
  const tunicCol = '#F4EBDC';
  const capeCol = '#6E5496';
  const capeTrimCol = '#C8B0F0';
  const pantsCol = '#474359';
  const leatherCol = '#6D4934';

  return (
    <group ref={rootRef} name="PlayerCompanion" visible={!hidden}>
      <group ref={bodyRef}>
        {/* Cream Tunic Torso & Rounded Hem */}
        <mesh geometry={geos.torso} position={[0, 1.02, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={tunicCol} roughness={0.86} />
        </mesh>
        <mesh geometry={geos.hem} position={[0, 0.72, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={tunicCol} roughness={0.88} />
        </mesh>
        {/* Leather Belt */}
        <mesh position={[0, 0.84, 0]} castShadow>
          <cylinderGeometry args={[0.215, 0.215, 0.075, 16]} />
          <meshStandardMaterial color={leatherCol} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.84, 0.215]}>
          <boxGeometry args={[0.09, 0.085, 0.03]} />
          <meshStandardMaterial color="#E6C260" metalness={0.65} roughness={0.35} />
        </mesh>

        {/* Wisteria Shoulder Capelet & Soft Trim draped cleanly over neck/shoulders */}
        <group ref={capeRef} position={[0, 1.30, 0]}>
          <mesh geometry={geos.cape} position={[0, -0.09, 0]} castShadow>
            <meshStandardMaterial color={capeCol} roughness={0.84} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.20, 0]} rotation={[Math.PI * 0.5, 0, 0]}>
            <torusGeometry args={[0.298, 0.015, 8, 24]} />
            <meshStandardMaterial color={capeTrimCol} roughness={0.78} />
          </mesh>
          {/* Cloak clasp brooch */}
          <mesh position={[0, -0.06, 0.205]}>
            <octahedronGeometry args={[0.042, 0]} />
            <meshStandardMaterial color="#F2D272" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>

        {/* Diagonal Crossbody Satchel Strap (tucked flush over shoulder to hip satchel) */}
        <group position={[0.03, 1.01, 0.0]} rotation={[0, 0, 0.62]}>
          <mesh rotation={[0, Math.PI * 0.5, 0]} scale={[0.96, 1.32, 0.94]} castShadow>
            <torusGeometry args={[0.238, 0.02, 8, 28]} />
            <meshStandardMaterial color={leatherCol} roughness={0.78} />
          </mesh>
        </group>

        {/* Crossbody Leather Satchel + Hip Lantern */}
        <group ref={satchelRef} position={[0.24, 0.78, -0.04]}>
          <mesh castShadow>
            <boxGeometry args={[0.14, 0.22, 0.2]} />
            <meshStandardMaterial color={leatherCol} roughness={0.78} />
          </mesh>
          <mesh position={[0.075, 0.03, 0]}>
            <boxGeometry args={[0.02, 0.06, 0.06]} />
            <meshStandardMaterial color="#E8C66A" metalness={0.6} roughness={0.35} />
          </mesh>
        </group>
        <group position={[-0.24, 0.76, 0.08]}>
          <mesh>
            <octahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial ref={lanternMatRef} color="#FFF3C8" emissive="#FFBA55" emissiveIntensity={0.4} />
          </mesh>
          <pointLight ref={lanternLightRef} color="#FFC070" distance={7} intensity={0.2} />
        </group>

        {/* Head & Bare Layered Warm Chestnut Hair */}
        <group ref={headRef} position={[0, 1.48, 0]}>
          <mesh geometry={geos.head} castShadow>
            <meshStandardMaterial color={skinCol} roughness={0.72} />
          </mesh>
          {/* Gentle Eyes */}
          <mesh ref={lEyeRef} position={[-0.072, 0.01, 0.195]}>
            <sphereGeometry args={[0.026, 10, 8]} />
            <meshStandardMaterial color="#2C2026" roughness={0.2} />
          </mesh>
          <mesh ref={rEyeRef} position={[0.072, 0.01, 0.195]}>
            <sphereGeometry args={[0.026, 10, 8]} />
            <meshStandardMaterial color="#2C2026" roughness={0.2} />
          </mesh>
          {/* Soft blush cheeks */}
          <mesh position={[-0.12, -0.045, 0.175]} scale={[1.2, 0.65, 0.4]}>
            <sphereGeometry args={[0.038, 8, 6]} />
            <meshStandardMaterial color="#F2A4A8" roughness={0.9} transparent opacity={0.45} />
          </mesh>
          <mesh position={[0.12, -0.045, 0.175]} scale={[1.2, 0.65, 0.4]}>
            <sphereGeometry args={[0.038, 8, 6]} />
            <meshStandardMaterial color="#F2A4A8" roughness={0.9} transparent opacity={0.45} />
          </mesh>

          {/* Layered Chestnut Hair (lifted cleanly above eyes, full rear coverage!) */}
          <mesh geometry={geos.hairCap} position={[0, 0.058, -0.028]} rotation={[-0.44, 0, 0]} castShadow>
            <meshStandardMaterial color={hairCol} roughness={0.82} />
          </mesh>
          {/* Rear layered hair locks */}
          {[-0.12, 0, 0.12].map((hx, i) => (
            <mesh
              key={`hb-${i}`}
              geometry={geos.hairLock}
              position={[hx, -0.06, -0.18]}
              rotation={[2.75, 0, hx * -0.8]}
              castShadow
            >
              <meshStandardMaterial color={i === 1 ? hairCol : hairHiCol} roughness={0.82} />
            </mesh>
          ))}
          {/* Side framing bangs */}
          {[-1, 1].map((side) => (
            <mesh
              key={`hs-${side}`}
              geometry={geos.hairLock}
              position={[side * 0.18, -0.02, 0.09]}
              rotation={[2.95, 0, side * 0.35]}
              castShadow
            >
              <meshStandardMaterial color={hairHiCol} roughness={0.82} />
            </mesh>
          ))}
          {/* Soft front fringe */}
          <mesh geometry={geos.hairLock} position={[-0.04, 0.13, 0.19]} rotation={[2.25, 0, -0.42]} scale={[0.9, 0.72, 0.7]}>
            <meshStandardMaterial color={hairHiCol} roughness={0.82} />
          </mesh>
        </group>

        {/* Left & Right Articulated Arms (Shoulder + Elbow + Hand) */}
        {([-1, 1] as const).map((side) => (
          <group
            key={`arm-${side}`}
            ref={side === -1 ? lArmRef : rArmRef}
            position={[side * 0.26, 1.18, 0]}
          >
            <mesh geometry={geos.limbUpper} position={[0, -0.12, 0]} castShadow>
              <meshStandardMaterial color={tunicCol} roughness={0.86} />
            </mesh>
            <group ref={side === -1 ? lElbowRef : rElbowRef} position={[0, -0.26, 0]}>
              <mesh geometry={geos.limbLower} position={[0, -0.11, 0]} castShadow>
                <meshStandardMaterial color={tunicCol} roughness={0.86} />
              </mesh>
              <mesh geometry={geos.hand} position={[0, -0.24, 0]} castShadow>
                <meshStandardMaterial color={skinCol} roughness={0.72} />
              </mesh>
              {/* Held 3D Activity Props on Right Hand */}
              {side === 1 && (
                <group position={[0, -0.24, 0.04]}>
                  {/* Campfire Roasting Stick + Marshmallow */}
                  <group ref={toastPropRef} visible={false} rotation={[0.55, 0, 0]}>
                    <mesh position={[0, 0, 0.42]} rotation={[Math.PI * 0.5, 0, 0]}>
                      <cylinderGeometry args={[0.015, 0.02, 0.9, 5]} />
                      <meshStandardMaterial color="#7C543A" roughness={0.9} />
                    </mesh>
                    <mesh position={[0, 0, 0.86]}>
                      <cylinderGeometry args={[0.065, 0.065, 0.1, 8]} />
                      <meshStandardMaterial color="#FFF0D2" emissive="#FFBA62" emissiveIntensity={0.45} roughness={0.7} />
                    </mesh>
                  </group>
                  {/* Wooden Fishing Rod + Line + Bobber */}
                  <group ref={fishPropRef} visible={false} rotation={[0.28, 0, 0]}>
                    <mesh position={[0, 0, 0.72]} rotation={[Math.PI * 0.5, 0, 0]}>
                      <cylinderGeometry args={[0.012, 0.028, 1.55, 5]} />
                      <meshStandardMaterial color="#8A5C36" roughness={0.88} />
                    </mesh>
                    <mesh position={[0, -0.62, 1.48]}>
                      <cylinderGeometry args={[0.005, 0.005, 1.25, 4]} />
                      <meshBasicMaterial color="#F8FAFF" />
                    </mesh>
                    <mesh position={[0, -1.24, 1.48]}>
                      <sphereGeometry args={[0.065, 8, 6]} />
                      <meshStandardMaterial color="#FF6868" roughness={0.35} />
                    </mesh>
                  </group>
                  {/* Pastel Lavender Watering Can */}
                  <group ref={waterPropRef} visible={false} rotation={[0.45, 0, 0]}>
                    <mesh position={[0, -0.02, 0.18]}>
                      <cylinderGeometry args={[0.11, 0.12, 0.22, 8]} />
                      <meshStandardMaterial color="#B898E8" roughness={0.55} />
                    </mesh>
                    <mesh position={[0, 0.03, 0.34]} rotation={[Math.PI * 0.38, 0, 0]}>
                      <cylinderGeometry args={[0.022, 0.032, 0.24, 6]} />
                      <meshStandardMaterial color="#9E7FD6" roughness={0.55} />
                    </mesh>
                  </group>
                  {/* Warm Ceramic Teacup */}
                  <group ref={cupPropRef} visible={false}>
                    <mesh position={[0, -0.02, 0.1]}>
                      <cylinderGeometry args={[0.065, 0.055, 0.1, 8]} />
                      <meshStandardMaterial color="#FFF6E8" roughness={0.45} />
                    </mesh>
                  </group>
                </group>
              )}
            </group>
          </group>
        ))}

        {/* Left & Right Articulated Legs (Hip + Knee + Cuffed Boots) */}
        {([-1, 1] as const).map((side) => (
          <group
            key={`leg-${side}`}
            ref={side === -1 ? lLegRef : rLegRef}
            position={[side * 0.115, 0.62, 0]}
          >
            <mesh geometry={geos.legUpper} position={[0, -0.14, 0]} castShadow>
              <meshStandardMaterial color={pantsCol} roughness={0.88} />
            </mesh>
            <group ref={side === -1 ? lKneeRef : rKneeRef} position={[0, -0.30, 0]}>
              <mesh geometry={geos.legLower} position={[0, -0.13, 0]} castShadow>
                <meshStandardMaterial color={pantsCol} roughness={0.88} />
              </mesh>
              {/* Cuffed ankle boot */}
              <mesh geometry={geos.boot} position={[0, -0.275, 0.04]} castShadow receiveShadow>
                <meshStandardMaterial color={leatherCol} roughness={0.72} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
