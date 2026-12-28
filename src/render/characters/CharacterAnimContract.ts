import type { AgentAnimMode } from '../../game/core/SimulationEngine';
import type { StudioPreviewAnim } from '../../characters/shared/types/characterTypes';

export interface CharacterAdapterProps {
  x: number;
  y: number;
  z: number;
  yaw: number;
  bank: number;
  hopTimer: number;
  happyTimer: number;
  animMode: AgentAnimMode;
  blinkSignal: number;
  speech: string | null;
  onSelect?: () => void;
}

export function mapAnimModeToPreview(mode: AgentAnimMode): StudioPreviewAnim {
  if (mode === 'look' || mode === 'walk' || mode === 'run' || mode === 'play') return 'lookAround';
  if (mode === 'sleep') return 'blink';
  return 'idle';
}
