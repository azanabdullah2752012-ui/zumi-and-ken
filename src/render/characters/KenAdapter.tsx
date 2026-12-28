import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { KenCharacter } from '../../characters/ken/KenCharacter';
import type { AgentState } from '../../game/core/SimulationEngine';
import { mapAnimModeToPreview } from './CharacterAnimContract';

interface KenAdapterProps {
  agentRef: React.MutableRefObject<AgentState>;
  ridingRef?: React.MutableRefObject<boolean>;
  onPet?: () => void;
}

/**
 * Read-only adapter around the approved, locked KenCharacter (V6 skull intact).
 * Compensates for Ken's internal standing offset without touching any Ken file.
 * Smoothly grows to majestic winged-steed scale (1.02) when ridden!
 */
export function KenAdapter({ agentRef, ridingRef, onPet }: KenAdapterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const scaleGroupRef = useRef<THREE.Group>(null);
  const scaleRef = useRef(0.54);
  const speechRef = useRef<HTMLDivElement>(null);

  useFrame((state, rawDelta) => {
    const a = agentRef.current;
    if (!rootRef.current) return;
    const t = state.clock.getElapsedTime();
    const dt = Math.min(rawDelta, 0.05);
    const targetScale = ridingRef?.current ? 1.02 : 0.54;
    scaleRef.current = THREE.MathUtils.lerp(scaleRef.current, targetScale, Math.min(1, dt * 6));
    if (scaleGroupRef.current) scaleGroupRef.current.scale.setScalar(scaleRef.current);

    const isMoving = a.speed > 0.2;
    const hopY = a.hopTimer > 0 ? Math.sin(a.hopTimer * Math.PI) * 0.9 : isMoving ? Math.abs(Math.sin(t * 6.8 + 1.8)) * 0.05 : 0;
    const wiggle = a.happyTimer > 0 ? Math.sin(t * 10) * 0.035 : 0;
    const squash = a.hopTimer > 0 ? 1 + Math.sin(a.hopTimer * Math.PI) * 0.055 : 1;

    const groundLift = scaleRef.current * 1.61;
    rootRef.current.position.set(a.x, a.y + groundLift + hopY, a.z);
    rootRef.current.rotation.set(0, a.yaw, a.bank + wiggle);
    rootRef.current.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));

    if (speechRef.current) {
      speechRef.current.textContent = a.lastSpeech ?? '';
      speechRef.current.style.opacity = a.lastSpeech ? '1' : '0';
    }
  });

  const a = agentRef.current;

  return (
    <group
      ref={rootRef}
      name="KenWorldAdapter"
      position={[a.x, a.y + 0.87, a.z]}
      onClick={(e) => {
        e.stopPropagation();
        onPet?.();
      }}
    >
      <group ref={scaleGroupRef} scale={0.54}>
        <KenCharacter
          animMode={a.animMode}
          previewAnim={mapAnimModeToPreview(a.animMode)}
          blinkSignal={a.blinkSignal}
          showWings={true}
        />
      </group>
      <Html position={[0, 1.48, 0]} center distanceFactor={14} style={{ pointerEvents: 'none' }}>
        <div ref={speechRef} className="lw-speech is-ken" style={{ opacity: 0 }} />
      </Html>
    </group>
  );
}
