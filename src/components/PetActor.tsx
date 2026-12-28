import React from 'react';
import { PetState } from '../types/pet';
import { KenRig } from './rig/KenRig';
import { ZumiRig } from './rig/ZumiRig';

interface PetActorProps {
  pet: PetState;
  isSelected: boolean;
  reducedMotion: boolean;
  onPet: (id: PetState['id']) => void;
  onSelect: (id: PetState['id']) => void;
}

export const PetActor: React.FC<PetActorProps> = ({
  pet,
  isSelected,
  reducedMotion,
  onPet,
  onSelect,
}) => {
  const isZumi = pet.id === 'zumi';
  // Mirror horizontally only to face walking direction; all animation happens inside articulated joints!
  const effectiveFacing = pet.lookDir !== 0 ? pet.lookDir : pet.facing;
  const flipX = isZumi ? effectiveFacing : -effectiveFacing;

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
      {/* Speech / Reaction Bubble */}
      {pet.bubble && (
        <div className={`pet-bubble bubble-${pet.id}`} role="status" aria-live="polite">
          {pet.bubbleIcon && <span className="bubble-icon">{pet.bubbleIcon}</span>}
          <span>{pet.bubble}</span>
        </div>
      )}

      {/* Speed Lines during Running */}
      {pet.animState === 'run' && !reducedMotion && (
        <div className="speed-lines" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      )}

      {/* Real Articulated Skeletal Rig (Zero Static Image Transforms!) */}
      <div
        className="rig-facing-wrap"
        style={{ transform: `scaleX(${flipX})` }}
      >
        {isZumi ? (
          <ZumiRig
            animState={pet.animState}
            isBlinking={pet.isBlinking}
            lookDir={pet.lookDir}
            reducedMotion={reducedMotion}
            size={212}
          />
        ) : (
          <KenRig
            animState={pet.animState}
            isBlinking={pet.isBlinking}
            lookDir={pet.lookDir}
            reducedMotion={reducedMotion}
            size={220}
          />
        )}
      </div>

      {/* Tiny Soft Name Pill + Live Animation State */}
      <div className={`pet-name-tag ${isSelected ? 'tag-selected' : ''}`}>
        <span className={`tag-dot dot-${pet.id}`} />
        <span>{pet.name}</span>
        <span className="anim-chip">{pet.animState}</span>
      </div>
    </div>
  );
};
