import React from 'react';
import { PetState, TimePhase } from '../types/pet';
import { PainterlyPet } from './rig/PainterlyPet';

interface PetActorProps {
  pet: PetState;
  isSelected: boolean;
  reducedMotion: boolean;
  timePhase?: TimePhase;
  onPet: (id: PetState['id']) => void;
  onSelect: (id: PetState['id']) => void;
}

export const PetActor: React.FC<PetActorProps> = ({
  pet,
  isSelected,
  reducedMotion,
  timePhase = 'day',
  onPet,
  onSelect,
}) => {
  const isZumi = pet.id === 'zumi';
  const effectiveFacing = pet.lookDir !== 0 ? pet.lookDir : pet.facing;
  // All 8 painterly poses naturally face left; flip horizontally when moving right!
  const flipX = effectiveFacing === 1 ? -1 : 1;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(pet.id);
    onPet(pet.id);
  };

  return (
    <div
      data-interactive="true"
      className={[
        'pet-actor',
        `pet-${pet.id}`,
        isSelected ? 'is-selected' : '',
        reducedMotion ? 'reduced-motion' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        left: `${pet.x}%`,
        top: `${pet.y}%`,
        zIndex: Math.round(pet.y),
      }}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-label={`Pet ${pet.name}, currently ${pet.mood}, animation ${pet.animState}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(pet.id);
          onPet(pet.id);
        }
      }}
    >
      {pet.bubble && (
        <div className={`pet-bubble bubble-${pet.id}`} role="status" aria-live="polite">
          {pet.bubbleIcon && <span className="bubble-icon">{pet.bubbleIcon}</span>}
          <span>{pet.bubble}</span>
        </div>
      )}

      {pet.animState === 'run' && !reducedMotion && (
        <div className="speed-lines" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      )}

      <div className="rig-facing-wrap" style={{ transform: `scaleX(${flipX})` }}>
        <PainterlyPet
          id={pet.id}
          animState={pet.animState}
          size={isZumi ? 210 : 220}
          timePhase={timePhase}
        />
      </div>

      <div className={`pet-name-tag ${isSelected ? 'tag-selected' : ''}`}>
        <span className={`tag-dot dot-${pet.id}`} />
        <span>{pet.name}</span>
        <span className="anim-chip">{pet.animState}</span>
      </div>
    </div>
  );
};
