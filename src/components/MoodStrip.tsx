import React from 'react';
import { MOOD_META, PET_PROFILES } from '../data/catalog';
import { PetId, PetState } from '../types/pet';
import { KenRig } from './rig/KenRig';
import { ZumiRig } from './rig/ZumiRig';

interface MoodStripProps {
  pets: Record<PetId, PetState>;
  selectedPet: PetId | 'both';
  onSelectPet: (target: PetId | 'both') => void;
}

export const MoodStrip: React.FC<MoodStripProps> = ({ pets, selectedPet, onSelectPet }) => {
  const renderCard = (pet: PetState) => {
    const profile = PET_PROFILES[pet.id];
    const mood = MOOD_META[pet.mood];
    const isFocused = selectedPet === pet.id;

    return (
      <button
        key={pet.id}
        type="button"
        className={`mood-card ${isFocused ? 'is-focused' : ''}`}
        onClick={() => onSelectPet(isFocused ? 'both' : pet.id)}
        aria-pressed={isFocused}
        title={`Focus actions on ${pet.name} (click again for both)`}
      >
        <div className={`portrait-ring ring-${pet.id}`}>
          {pet.id === 'zumi' ? (
            <ZumiRig animState={pet.animState} isBlinking={pet.isBlinking} lookDir={0} reducedMotion={false} size={48} />
          ) : (
            <KenRig animState={pet.animState} isBlinking={pet.isBlinking} lookDir={0} reducedMotion={false} size={48} />
          )}
        </div>

        <div className="mood-info">
          <div className="mood-head">
            <span className="mood-name">{pet.name}</span>
            <span
              className="mood-badge"
              style={{ color: mood.color, backgroundColor: mood.bg }}
            >
              <span aria-hidden="true">{mood.emoji}</span>
              <span>{mood.label}</span>
            </span>
          </div>

          <div className="mini-bars">
            <div className="mini-bar" title={`Fullness ${pet.stats.hunger}%`}>
              <span className="bar-label">Food</span>
              <div className="bar-track">
                <div
                  className="bar-fill fill-food"
                  style={{ width: `${pet.stats.hunger}%` }}
                />
              </div>
            </div>
            <div className="mini-bar" title={`Energy ${pet.stats.energy}%`}>
              <span className="bar-label">Rest</span>
              <div className="bar-track">
                <div
                  className="bar-fill fill-energy"
                  style={{ width: `${pet.stats.energy}%` }}
                />
              </div>
            </div>
            <div className="mini-bar" title={`Happiness ${pet.stats.happiness}%`}>
              <span className="bar-label">Joy</span>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: `${pet.stats.happiness}%`, backgroundColor: profile.accent }}
                />
              </div>
            </div>
          </div>
        </div>
      </button>
    );
  };

  return (
    <section className="mood-strip" aria-label="Companion moods and needs">
      {renderCard(pets.zumi)}
      <button
        type="button"
        className={`both-toggle ${selectedPet === 'both' ? 'is-focused' : ''}`}
        onClick={() => onSelectPet('both')}
        aria-pressed={selectedPet === 'both'}
        title="Interact with both Zumi and Ken together"
      >
        <span aria-hidden="true">💫</span>
        <span>Both</span>
      </button>
      {renderCard(pets.ken)}
    </section>
  );
};
