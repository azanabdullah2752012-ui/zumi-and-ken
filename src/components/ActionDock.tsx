import React from 'react';
import { BedDouble, Cookie, Gamepad2, Heart, Palette, Sparkles, X } from 'lucide-react';
import { DECOR_ITEMS, FOODS, TOYS } from '../data/catalog';
import { DecorId, FoodItem, PetId, RoomId, ToyItem } from '../types/pet';

export type ActiveDrawer = 'none' | 'food' | 'play' | 'interact' | 'decor';

interface ActionDockProps {
  activeDrawer: ActiveDrawer;
  selectedPet: PetId | 'both';
  isSleeping: boolean;
  room: RoomId;
  stardust: number;
  ownedDecor: DecorId[];
  placedDecor: DecorId[];
  onSetDrawer: (drawer: ActiveDrawer) => void;
  onFeed: (food: FoodItem) => void;
  onPlay: (toy: ToyItem) => void;
  onPetAction: () => void;
  onToggleSleep: () => void;
  onDuoInteract: (kind: 'chase' | 'mischief' | 'cuddle' | 'magic' | 'box') => void;
  onToggleDecor: (decorId: DecorId) => void;
}

const DUO_ACTIONS: { id: 'chase' | 'mischief' | 'cuddle' | 'magic' | 'box'; label: string; emoji: string; hint: string }[] = [
  { id: 'chase',    label: 'Play Chase',     emoji: '🐾', hint: 'Zoomies across the room' },
  { id: 'mischief', label: 'Void Mischief',  emoji: '😈', hint: 'Ken shows off his wings!' },
  { id: 'cuddle',   label: 'Cozy Cuddle',    emoji: '💜', hint: 'Sweet best-friend snuggle' },
  { id: 'magic',    label: 'Magic Show',     emoji: '🔮', hint: 'Night Glow + Void Sparkles' },
  { id: 'box',      label: 'Box Ambush',     emoji: '📦', hint: 'Ken hides & surprises Zumi' },
];

export const ActionDock: React.FC<ActionDockProps> = ({
  activeDrawer,
  selectedPet,
  isSleeping,
  room,
  stardust,
  ownedDecor,
  placedDecor,
  onSetDrawer,
  onFeed,
  onPlay,
  onPetAction,
  onToggleSleep,
  onDuoInteract,
  onToggleDecor,
}) => {
  const targetLabel = selectedPet === 'both' ? 'Both' : selectedPet === 'zumi' ? 'Zumi' : 'Ken';
  const toggle = (d: ActiveDrawer) => onSetDrawer(activeDrawer === d ? 'none' : d);
  const roomDecor = DECOR_ITEMS.filter((item) => item.rooms.includes(room));

  return (
    <div className="action-dock-wrap">
      {/* Expandable Floating Tray */}
      {activeDrawer !== 'none' && (
        <div className="action-drawer" role="region" aria-label={`${activeDrawer} choices`}>
          <div className="drawer-header">
            <span className="drawer-title">
              {activeDrawer === 'food' && `Pick a treat for ${targetLabel}`}
              {activeDrawer === 'play' && `Choose a toy for ${targetLabel}`}
              {activeDrawer === 'interact' && 'Watch Zumi & Ken together'}
              {activeDrawer === 'decor' && `Customize ${room === 'playroom' ? 'Play Area' : room === 'garden' ? 'Garden' : 'Bedroom'}`}
            </span>
            <button
              type="button"
              className="drawer-close"
              onClick={() => onSetDrawer('none')}
              aria-label="Close drawer"
            >
              <X size={16} />
            </button>
          </div>

          {activeDrawer === 'food' && (
            <div className="drawer-grid">
              {FOODS.map((food) => (
                <button
                  key={food.id}
                  type="button"
                  className="choice-card"
                  onClick={() => onFeed(food)}
                >
                  <span className="choice-emoji">{food.emoji}</span>
                  <div className="choice-body">
                    <div className="choice-name">
                      {food.name}
                      {food.lovedBy !== 'both' && (
                        <span className={`fav-tag fav-${food.lovedBy}`}>
                          {food.lovedBy === 'zumi' ? 'Zumi ♥' : 'Ken ♥'}
                        </span>
                      )}
                    </div>
                    <span className="choice-desc">{food.description}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeDrawer === 'play' && (
            <div className="drawer-grid">
              {TOYS.map((toy) => (
                <button
                  key={toy.id}
                  type="button"
                  className="choice-card"
                  onClick={() => onPlay(toy)}
                >
                  <span className="choice-emoji">{toy.emoji}</span>
                  <div className="choice-body">
                    <div className="choice-name">
                      {toy.name}
                      {toy.favBy !== 'both' && (
                        <span className={`fav-tag fav-${toy.favBy}`}>
                          {toy.favBy === 'zumi' ? 'Zumi ★' : 'Ken ★'}
                        </span>
                      )}
                    </div>
                    <span className="choice-desc">{toy.description}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeDrawer === 'interact' && (
            <div className="drawer-grid">
              {DUO_ACTIONS.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  className="choice-card"
                  onClick={() => {
                    onDuoInteract(act.id);
                    onSetDrawer('none');
                  }}
                >
                  <span className="choice-emoji">{act.emoji}</span>
                  <div className="choice-body">
                    <span className="choice-name">{act.label}</span>
                    <span className="choice-desc">{act.hint}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeDrawer === 'decor' && (
            <div className="drawer-grid">
              {roomDecor.map((item) => {
                const owned = ownedDecor.includes(item.id);
                const placed = placedDecor.includes(item.id);
                const canAfford = stardust >= item.cost;

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`choice-card ${placed ? 'is-placed' : ''}`}
                    onClick={() => onToggleDecor(item.id)}
                    disabled={!owned && !canAfford}
                  >
                    <span className="choice-emoji">{item.emoji}</span>
                    <div className="choice-body">
                      <div className="choice-name">
                        {item.name}
                        <span className={`decor-status ${placed ? 'status-on' : ''}`}>
                          {owned ? (placed ? 'Placed' : 'Hidden') : `⭐ ${item.cost}`}
                        </span>
                      </div>
                      <span className="choice-desc">{item.description}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Main Dock Buttons */}
      <nav className="action-dock" aria-label="Pet actions">
        <button
          type="button"
          className={`dock-btn ${activeDrawer === 'food' ? 'is-active' : ''}`}
          onClick={() => toggle('food')}
        >
          <Cookie size={19} />
          <span>Food</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${activeDrawer === 'play' ? 'is-active' : ''}`}
          onClick={() => toggle('play')}
        >
          <Gamepad2 size={19} />
          <span>Play</span>
        </button>

        <button
          type="button"
          className="dock-btn btn-pet"
          onClick={onPetAction}
        >
          <Heart size={19} />
          <span>Pet</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${isSleeping ? 'is-active' : ''}`}
          onClick={onToggleSleep}
        >
          <BedDouble size={19} />
          <span>{isSleeping ? 'Wake' : 'Sleep'}</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${activeDrawer === 'interact' ? 'is-active' : ''}`}
          onClick={() => toggle('interact')}
        >
          <Sparkles size={19} />
          <span>Interact</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${activeDrawer === 'decor' ? 'is-active' : ''}`}
          onClick={() => toggle('decor')}
        >
          <Palette size={19} />
          <span>Decor</span>
        </button>
      </nav>
    </div>
  );
};
