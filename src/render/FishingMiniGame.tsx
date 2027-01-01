import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export interface CaughtFish {
  name: string;
  rarity: string;
  emoji: string;
  bond: number;
}

const FISH_POOL: readonly CaughtFish[] = [
  { name: 'Crystal Koi', rarity: 'Cozy', emoji: '🐟', bond: 3 },
  { name: 'Starlight Minnow', rarity: 'Sparkly', emoji: '✨', bond: 3 },
  { name: 'Golden Carp', rarity: 'Lucky', emoji: '🐠', bond: 4 },
  { name: 'Moon Jelly', rarity: 'Rare', emoji: '🪼', bond: 5 },
  { name: 'Whisper Trout', rarity: 'Calm', emoji: '🐟', bond: 3 },
];

interface FishingMiniGameProps {
  open: boolean;
  onClose: () => void;
  onCatch: (fish: CaughtFish) => void;
}

/**
 * Cozy Lake Pier timing bobber fishing mini-game!
 * Wait for the splash ripple (`BITE!`), tap Reel In inside the golden window to catch fish & earn +♥ Bond.
 */
export function FishingMiniGame({ open, onClose, onCatch }: FishingMiniGameProps) {
  const [phase, setPhase] = useState<'waiting' | 'bite' | 'caught' | 'missed'>('waiting');
  const [lastFish, setLastFish] = useState<CaughtFish | null>(null);

  useEffect(() => {
    if (!open) return;
    setPhase('waiting');
    const waitMs = 1500 + Math.random() * 2100;
    const t1 = window.setTimeout(() => {
      setPhase('bite');
    }, waitMs);
    return () => window.clearTimeout(t1);
  }, [open, lastFish]);

  useEffect(() => {
    if (phase !== 'bite') return;
    const t2 = window.setTimeout(() => {
      setPhase('missed');
    }, 1850);
    return () => window.clearTimeout(t2);
  }, [phase]);

  if (!open) return null;

  const handleReel = () => {
    if (phase === 'bite') {
      const fish = FISH_POOL[Math.floor(Math.random() * FISH_POOL.length)];
      setLastFish(fish);
      setPhase('caught');
      onCatch(fish);
    } else if (phase === 'waiting') {
      setPhase('missed');
    } else {
      setPhase('waiting');
      setLastFish(null);
    }
  };

  return (
    <div className="lw-fish-overlay">
      <div className="lw-fish-card">
        <div className="lw-fish-head">
          <strong>Crystal Lake Fishing</strong>
          <button type="button" className="lw-journal-close" onClick={onClose} aria-label="Close fishing">
            <X size={14} />
          </button>
        </div>

        <div className={`lw-fish-pond ${phase === 'bite' ? 'is-bite' : ''}`}>
          <div className="lw-bobber">{phase === 'bite' ? '❗' : phase === 'caught' ? lastFish?.emoji : '🎣'}</div>
          <span className="lw-fish-status">
            {phase === 'waiting' && 'Watching the ripples…'}
            {phase === 'bite' && 'BITE! Tap Reel In!'}
            {phase === 'caught' && lastFish && `Caught ${lastFish.name}! (+${lastFish.bond} ♥ Bond)`}
            {phase === 'missed' && 'Almost! Cast again.'}
          </span>
        </div>

        <div className="lw-fish-actions">
          <button type="button" className={`lw-btn ${phase === 'bite' ? 'is-active' : ''}`} onClick={handleReel}>
            {phase === 'bite' ? 'Reel In!' : phase === 'waiting' ? 'Too Early…' : 'Cast Again'}
          </button>
          <button type="button" className="lw-btn" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}
