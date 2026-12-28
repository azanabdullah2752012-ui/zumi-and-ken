import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ZumiCharacter } from '../../characters/zumi/ZumiCharacter';
import {
  DEFAULT_ZUMI_ADJUSTMENTS,
  DEFAULT_ZUMI_VISIBILITY,
} from '../../characters/shared/types/characterTypes';
import type { AgentState } from '../../game/core/SimulationEngine';
import { mapAnimModeToPreview } from './CharacterAnimContract';

interface ZumiAdapterProps {
  agentRef: React.MutableRefObject<AgentState>;
  onPet?: () => void;
}

/**
 * Read-only adapter around the approved, locked ZumiCharacter.
 * Compensates for Zumi's internal grounded offset (y = -1.28) without touching any Zumi file.
 */
export function ZumiAdapter({ agentRef, onPet }: ZumiAdapterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const speechRef = useRef<HTMLDivElement>(null);

  useFrame((state) => {
    const a = agentRef.current;
    if (!rootRef.current) return;
    const t = state.clock.getElapsedTime();
    const isMoving = a.speed > 0.2;
    const hopY = a.hopTimer > 0 ? Math.sin(a.hopTimer * Math.PI) * 0.85 : isMoving ? Math.abs(Math.sin(t * 10.5)) * 0.14 : 0;
    const wiggle = a.happyTimer > 0 ? Math.sin(t * 14) * 0.08 : 0;
    const squash = a.hopTimer > 0 ? 1 + Math.sin(a.hopTimer * Math.PI) * 0.09 : 1;

    rootRef.current.position.set(a.x, a.y + 0.62 + hopY, a.z);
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
      name="ZumiWorldAdapter"
      position={[a.x, a.y + 0.62, a.z]}
      onClick={(e) => {
        e.stopPropagation();
        onPet?.();
      }}
    >
      <group scale={0.56}>
        <ZumiCharacter
          visibility={DEFAULT_ZUMI_VISIBILITY}
          adjustments={DEFAULT_ZUMI_ADJUSTMENTS}
          previewAnim={mapAnimModeToPreview(a.animMode)}
          blinkSignal={a.blinkSignal}
        />
      </group>
      <Html position={[0, 1.15, 0]} center distanceFactor={14} style={{ pointerEvents: 'none' }}>
        <div ref={speechRef} className="lw-speech" style={{ opacity: 0 }} />
      </Html>
    </group>
  );
}
