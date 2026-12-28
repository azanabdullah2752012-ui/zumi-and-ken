import React from 'react';
import { PetAnimState, PetId, TimePhase } from '../../types/pet';

interface PainterlyPetProps {
  id: PetId;
  animState: PetAnimState;
  size?: number;
  timePhase?: TimePhase;
  className?: string;
}

const ZUMI_FRAMES: Record<string, string> = {
  idle: '/characters/zumi-idle.png',
  walk: '/characters/zumi-walk.png',
  happy: '/characters/zumi-happy.png',
  sleep: '/characters/zumi-sleep.png',
};

const KEN_FRAMES: Record<string, string> = {
  idle: '/characters/ken-idle.png',
  walk: '/characters/ken-walk.png',
  magic: '/characters/ken-magic.png',
  sleep: '/characters/ken-sleep.png',
};

function pickFrame(id: PetId, animState: PetAnimState): string {
  const frames = id === 'zumi' ? ZUMI_FRAMES : KEN_FRAMES;
  if (animState === 'sleep') return frames.sleep;
  if (animState === 'walk') return frames.walk;
  if (animState === 'run') return id === 'zumi' ? frames.walk : frames.magic;
  if (animState === 'jump' || animState === 'happy' || animState === 'play' || animState === 'interact') {
    return id === 'zumi' ? frames.happy : frames.magic;
  }
  if (animState === 'eat') return id === 'zumi' ? frames.happy : frames.idle;
  return frames.idle;
}

export const PainterlyPet: React.FC<PainterlyPetProps> = ({
  id,
  animState,
  size = 212,
  timePhase = 'day',
  className = '',
}) => {
  const src = pickFrame(id, animState);
  const isWide = animState === 'sleep' || animState === 'walk';
  const showAura =
    animState === 'happy' ||
    animState === 'play' ||
    animState === 'interact' ||
    (id === 'ken' && (animState === 'run' || animState === 'jump'));

  return (
    <div
      className={`painterly-pet painterly-${id} p-anim-${animState} p-light-${timePhase} ${showAura ? 'p-has-aura' : ''} ${className}`.trim()}
      style={{ width: size, height: isWide ? size * 0.84 : size * 0.96 }}
    >
      <div className="painterly-shadow" />
      {showAura && <div className={`painterly-aura aura-${id}`} aria-hidden="true" />}
      <img
        key={src}
        src={src}
        alt={`${id === 'zumi' ? 'Zumi' : 'Ken'} (${animState})`}
        draggable={false}
        className="painterly-sprite"
      />
    </div>
  );
};
