import { useCallback, useEffect, useRef, useState } from 'react';
import { ActionDock, ActiveDrawer } from './components/ActionDock';
import { CharacterStudio } from './components/CharacterStudio';
import { CharacterStudio3D } from './studio3d/CharacterStudio3D';
import { MoodStrip } from './components/MoodStrip';
import { PetActor } from './components/PetActor';
import { RoomScene } from './components/RoomScene';
import { SettingsModal } from './components/SettingsModal';
import { TopBar } from './components/TopBar';
import { DECOR_ITEMS, TIME_META } from './data/catalog';
import {
  ActiveProp,
  DecorId,
  FoodItem,
  GameSettings,
  GameState,
  Mood,
  Particle,
  PetId,
  PetState,
  RoomId,
  ToyItem,
} from './types/pet';
import { sound } from './utils/sound';
import {
  clearGameState,
  createInitialState,
  detectTimePhase,
  loadGameState,
  saveGameState,
} from './utils/storage';

const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(n)));
const uid = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

function computeMood(pet: PetState): Mood {
  if (pet.isSleeping) return 'sleepy';
  if (pet.showVoidAura || pet.pose === 'magic') return 'magical';
  if (pet.stats.hunger < 32) return 'hungry';
  if (pet.stats.energy < 28) return 'sleepy';
  if (pet.stats.happiness < 35) return 'grumpy';
  if (pet.id === 'ken' && pet.pose === 'curious') return 'mischievous';
  if (pet.stats.affection >= 86 && pet.stats.happiness >= 75) return 'affectionate';
  if (pet.stats.happiness >= 80 && pet.stats.energy >= 60) return 'happy';
  if (pet.stats.curiosity >= 82) return 'curious';
  return pet.id === 'zumi' ? 'playful' : 'curious';
}

function defaultIdlePose(pet: PetState): PetState['pose'] {
  if (pet.isSleeping) return 'sleep';
  if (pet.stats.hunger < 32 || pet.stats.happiness < 35) return pet.id === 'zumi' ? 'grumpy' : 'sleep';
  if (pet.stats.energy < 28) return 'sleep';
  if (pet.id === 'zumi') {
    const options: PetState['pose'][] = ['idle', 'curious', 'happy'];
    return options[Math.floor(Math.random() * options.length)];
  }
  const options: PetState['pose'][] = ['idle', 'curious', 'happy'];
  return options[Math.floor(Math.random() * options.length)];
}

export default function App() {
  const [state, setState] = useState<GameState>(() => {
    const loaded = loadGameState();
    sound.enabled = loaded.settings.soundEnabled;
    return loaded;
  });
  const [selectedPet, setSelectedPet] = useState<PetId | 'both'>('both');
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>('none');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('studio') === '1';
  });
  const [studio3DOpen, setStudio3DOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('studio3d') === '1';
  });
  const [activeProps, setActiveProps] = useState<ActiveProp[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const autonomyTickRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  // Sync sound engine setting
  useEffect(() => {
    sound.enabled = state.settings.soundEnabled;
  }, [state.settings.soundEnabled]);

  // Persist to localStorage whenever core game state updates
  useEffect(() => {
    saveGameState(state);
  }, [state]);

  // Auto day/night clock check
  useEffect(() => {
    if (!state.settings.autoDayNight) return;
    const sync = () => {
      const nextPhase = detectTimePhase();
      setState((prev) => (prev.timePhase === nextPhase ? prev : { ...prev, timePhase: nextPhase }));
    };
    sync();
    const id = window.setInterval(sync, 60_000);
    return () => window.clearInterval(id);
  }, [state.settings.autoDayNight]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const spawnParticles = useCallback(
    (kind: Particle['kind'], x: number, y: number, count = 5, emoji?: string) => {
      if (state.settings.reducedMotion && count > 2) count = 2;
      const items: Particle[] = Array.from({ length: count }).map((_, i) => ({
        id: uid('p'),
        kind,
        emoji,
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 6,
        dx: (Math.random() - 0.5) * 68,
        dy: -38 - Math.random() * 52 - i * 4,
        size: 16 + Math.random() * 10,
        color: kind === 'void' ? '#8A5CF5' : '#9B75E8',
      }));
      setParticles((prev) => [...prev.slice(-26), ...items]);
      window.setTimeout(() => {
        const ids = new Set(items.map((it) => it.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 1250);
    },
    [state.settings.reducedMotion]
  );

  const addMemory = useCallback((prev: GameState, emoji: string, text: string): GameState['memories'] => {
    return [{ id: uid('mem'), emoji, text, timestamp: Date.now() }, ...prev.memories].slice(0, 30);
  }, []);

  const addReward = useCallback((prev: GameState, stardustGain: number, xpGain: number) => {
    let bondXp = prev.bondXp + xpGain;
    let bondLevel = prev.bondLevel;
    const needed = 60 + (bondLevel - 1) * 30;
    if (bondXp >= needed) {
      bondXp -= needed;
      bondLevel += 1;
    }
    return {
      stardust: prev.stardust + stardustGain,
      bondXp,
      bondLevel,
    };
  }, []);

  // Duo Interaction Script
  const triggerDuoEvent = useCallback(
    (kind: 'chase' | 'mischief' | 'cuddle' | 'magic' | 'box') => {
      setState((prev) => {
        const zumi = { ...prev.pets.zumi, isSleeping: false, isFloating: false, showVoidAura: false };
        const ken = { ...prev.pets.ken, isSleeping: false, isFloating: false, showVoidAura: false };
        let memoryText = '';
        let memoryEmoji = '✨';

        if (kind === 'chase') {
          sound.playPlay();
          zumi.targetX = 28;
          zumi.targetY = 74;
          zumi.facing = 1;
          zumi.pose = 'happy';
          zumi.animState = 'run';
          zumi.isFloating = true;
          zumi.bubble = 'Catch me, Ken!';
          zumi.bubbleIcon = '🐾';
          zumi.actionTimer = 5;
          zumi.stats = {
            ...zumi.stats,
            happiness: clamp(zumi.stats.happiness + 14),
            energy: clamp(zumi.stats.energy - 5),
            affection: clamp(zumi.stats.affection + 8),
          };

          ken.targetX = 56;
          ken.targetY = 76;
          ken.facing = -1;
          ken.pose = 'curious';
          ken.animState = 'run';
          ken.bubble = 'Boo! Coming~';
          ken.bubbleIcon = '😏';
          ken.actionTimer = 5;
          ken.stats = {
            ...ken.stats,
            happiness: clamp(ken.stats.happiness + 14),
            energy: clamp(ken.stats.energy - 5),
            affection: clamp(ken.stats.affection + 8),
          };

          spawnParticles('heart', 44, 62, 5, '💜');
          memoryText = 'Zumi and Ken chased each other in excited circles.';
          memoryEmoji = '🐾';
        } else if (kind === 'mischief') {
          sound.playMagic();
          ken.targetX = 60;
          ken.targetY = 72;
          ken.facing = -1;
          ken.pose = 'magic';
          ken.animState = 'interact';
          ken.showVoidAura = true;
          ken.bubble = 'Hehe! Watch this.';
          ken.bubbleIcon = '🔮';
          ken.actionTimer = 6;
          ken.stats = {
            ...ken.stats,
            happiness: clamp(ken.stats.happiness + 16),
            curiosity: clamp(ken.stats.curiosity + 10),
          };

          zumi.targetX = 36;
          zumi.targetY = 74;
          zumi.facing = 1;
          zumi.pose = 'curious';
          zumi.animState = 'jump';
          zumi.bubble = 'Whoa! Glowing wings!';
          zumi.bubbleIcon = '❗';
          zumi.actionTimer = 6;
          zumi.stats = {
            ...zumi.stats,
            curiosity: clamp(zumi.stats.curiosity + 16),
            happiness: clamp(zumi.stats.happiness + 12),
          };

          spawnParticles('void', 60, 56, 7, '✦');
          spawnParticles('sparkle', 36, 56, 4, '⭐');
          memoryText = 'Ken flared his violet void wings and dazzled Zumi.';
          memoryEmoji = '😈';
        } else if (kind === 'cuddle') {
          sound.playPet(true);
          zumi.targetX = 43;
          zumi.targetY = 76;
          zumi.facing = 1;
          zumi.pose = 'happy';
          zumi.animState = 'interact';
          zumi.bubble = 'Best friends forever.';
          zumi.bubbleIcon = '💜';
          zumi.actionTimer = 6;
          zumi.stats = {
            ...zumi.stats,
            affection: clamp(zumi.stats.affection + 16),
            happiness: clamp(zumi.stats.happiness + 12),
            energy: clamp(zumi.stats.energy + 6),
          };

          ken.targetX = 57;
          ken.targetY = 76;
          ken.facing = -1;
          ken.pose = 'happy';
          ken.animState = 'interact';
          ken.bubble = 'Only for you, Zumi.';
          ken.bubbleIcon = '💕';
          ken.actionTimer = 6;
          ken.stats = {
            ...ken.stats,
            affection: clamp(ken.stats.affection + 16),
            happiness: clamp(ken.stats.happiness + 12),
            energy: clamp(ken.stats.energy + 6),
          };

          spawnParticles('heart', 50, 62, 6, '💖');
          memoryText = 'Zumi rolled over for cuddles and Ken softened right up.';
          memoryEmoji = '💜';
        } else if (kind === 'magic') {
          sound.playMagic();
          zumi.targetX = 35;
          zumi.targetY = 70;
          zumi.facing = 1;
          zumi.pose = 'happy';
          zumi.animState = 'jump';
          zumi.isFloating = true;
          zumi.showVoidAura = true;
          zumi.bubble = 'Starlight glow!';
          zumi.bubbleIcon = '✨';
          zumi.actionTimer = 6;
          zumi.stats = {
            ...zumi.stats,
            happiness: clamp(zumi.stats.happiness + 16),
            curiosity: clamp(zumi.stats.curiosity + 12),
          };

          ken.targetX = 65;
          ken.targetY = 69;
          ken.facing = -1;
          ken.pose = 'magic';
          ken.animState = 'interact';
          ken.isFloating = true;
          ken.showVoidAura = true;
          ken.bubble = 'Void sparkle!';
          ken.bubbleIcon = '🔮';
          ken.actionTimer = 6;
          ken.stats = {
            ...ken.stats,
            happiness: clamp(ken.stats.happiness + 16),
            curiosity: clamp(ken.stats.curiosity + 12),
          };

          spawnParticles('sparkle', 35, 52, 6, '🌟');
          spawnParticles('void', 65, 52, 6, '✦');
          memoryText = 'They combined Mood Magic and Void Energy for a mini light show!';
          memoryEmoji = '🔮';
        } else {
          // box ambush
          sound.playClick();
          ken.targetX = 66;
          ken.targetY = 74;
          ken.facing = -1;
          ken.pose = 'curious';
          ken.bubble = 'Sneak attack!';
          ken.bubbleIcon = '📦';
          ken.actionTimer = 6;
          ken.stats = {
            ...ken.stats,
            happiness: clamp(ken.stats.happiness + 15),
            curiosity: clamp(ken.stats.curiosity + 12),
          };

          zumi.targetX = 46;
          zumi.targetY = 75;
          zumi.facing = 1;
          zumi.pose = 'curious';
          zumi.bubble = 'Ken? Where did you go?';
          zumi.bubbleIcon = '❓';
          zumi.actionTimer = 6;
          zumi.stats = {
            ...zumi.stats,
            curiosity: clamp(zumi.stats.curiosity + 14),
            happiness: clamp(zumi.stats.happiness + 10),
          };

          spawnParticles('sparkle', 66, 62, 4, '❓');
          memoryText = 'Ken claimed a cardboard box and peeked at a puzzled Zumi.';
          memoryEmoji = '📦';
        }

        zumi.mood = computeMood(zumi);
        ken.mood = computeMood(ken);
        const reward = addReward(prev, 6, 12);
        showToast(`${memoryEmoji} ${memoryText}`);

        return {
          ...prev,
          ...reward,
          pets: { zumi, ken },
          memories: addMemory(prev, memoryEmoji, memoryText),
        };
      });
    },
    [addMemory, addReward, showToast, spawnParticles]
  );

  // Clean expired dropped props
  useEffect(() => {
    if (activeProps.length === 0) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setActiveProps((prev) => prev.filter((p) => p.expiresAt > now));
    }, 500);
    return () => window.clearInterval(id);
  }, [activeProps.length]);

  // Living World Simulation Tick (movement, needs, idle poses, spontaneous duo interactions!)
  useEffect(() => {
    const id = window.setInterval(() => {
      autonomyTickRef.current += 1;
      const tick = autonomyTickRef.current;

      setState((prev) => {
        const autonomyEvery = prev.settings.autonomyLevel === 'lively' ? 7 : 12;
        const duoEvery = prev.settings.autonomyLevel === 'lively' ? 19 : 30;
        const nextPets: Record<PetId, PetState> = {
          zumi: { ...prev.pets.zumi },
          ken: { ...prev.pets.ken },
        };

        (['zumi', 'ken'] as PetId[]).forEach((pid) => {
          const pet = nextPets[pid];

          // Smooth step toward target position + real Walk / Run gait state
          const dx = pet.targetX - pet.x;
          const dy = pet.targetY - pet.y;
          const dist = Math.hypot(dx, dy);
          if (Math.abs(dx) > 0.6) {
            pet.x += dx * 0.28;
            pet.facing = dx >= 0 ? 1 : -1;
          } else {
            pet.x = pet.targetX;
          }
          if (Math.abs(dy) > 0.5) {
            pet.y += dy * 0.28;
          } else {
            pet.y = pet.targetY;
          }
          if (!pet.isSleeping && pet.actionTimer <= 0) {
            if (dist > 14) pet.animState = 'run';
            else if (dist > 1.2) pet.animState = 'walk';
            else if (pet.stats.hunger < 32 || pet.stats.happiness < 35) pet.animState = 'sad';
            else pet.animState = 'idle';
          }

          // Natural blinking every few ticks when awake
          if (!pet.isSleeping && pet.pose !== 'happy' && Math.random() < 0.22) {
            pet.isBlinking = true;
            window.setTimeout(() => {
              setState((cur) => ({
                ...cur,
                pets: {
                  ...cur.pets,
                  [pid]: { ...cur.pets[pid], isBlinking: false },
                },
              }));
            }, 190);
          }

          // Subtle looking around while idle
          if (!pet.isSleeping && pet.actionTimer <= 0 && dist <= 1.2 && tick % 4 === (pid === 'zumi' ? 1 : 3)) {
            if (Math.random() < 0.45) {
              pet.lookDir = Math.random() > 0.5 ? 1 : -1;
              pet.animState = 'look';
              window.setTimeout(() => {
                setState((cur) => ({
                  ...cur,
                  pets: {
                    ...cur.pets,
                    [pid]: {
                      ...cur.pets[pid],
                      lookDir: 0,
                      animState: cur.pets[pid].animState === 'look' ? 'idle' : cur.pets[pid].animState,
                    },
                  },
                }));
              }, 1500);
            }
          }

          // Gentle stat rhythm every 5 ticks
          if (tick % 5 === 0) {
            if (pet.isSleeping) {
              pet.stats = {
                ...pet.stats,
                energy: clamp(pet.stats.energy + 3),
                happiness: clamp(pet.stats.happiness + 1),
              };
            } else {
              pet.stats = {
                ...pet.stats,
                hunger: clamp(pet.stats.hunger - 0.8),
                energy: clamp(pet.stats.energy - 0.5),
                happiness: clamp(pet.stats.happiness - 0.3),
              };
            }
          }

          // Sleep Zzz particles
          if (pet.isSleeping && tick % 3 === 0) {
            spawnParticles('zzz', pet.x + (pid === 'zumi' ? 4 : -4), pet.y - 14, 1, 'Z');
          }

          // Action timer countdown
          if (pet.actionTimer > 0) {
            pet.actionTimer -= 1;
            if (pet.actionTimer === 0) {
              pet.bubble = null;
              pet.bubbleIcon = null;
              pet.isFloating = false;
              pet.showVoidAura = false;
              pet.lookDir = 0;
              pet.pose = defaultIdlePose(pet);
              pet.animState = pet.isSleeping ? 'sleep' : (pet.stats.hunger < 32 || pet.stats.happiness < 35 ? 'sad' : 'idle');
            }
          }

          // Spontaneous individual idle wander & quirks
          if (!pet.isSleeping && pet.actionTimer <= 0 && tick % autonomyEvery === (pid === 'zumi' ? 2 : 5)) {
            const roll = Math.random();
            if (roll < 0.5) {
              pet.targetX = 18 + Math.random() * 64;
              pet.targetY = 66 + Math.random() * 14;
              pet.pose = defaultIdlePose(pet);
            } else if (pid === 'zumi' && roll < 0.78) {
              pet.pose = 'happy';
              pet.isFloating = true;
              pet.bubble = 'Little float burst~';
              pet.bubbleIcon = '✨';
              pet.actionTimer = 3;
              spawnParticles('sparkle', pet.x, pet.y - 12, 3, '⭐');
            } else if (pid === 'ken' && roll < 0.78) {
              pet.pose = 'curious';
              pet.bubble = prev.room === 'playroom' ? 'If I fits...' : 'Sneaking around~';
              pet.bubbleIcon = prev.room === 'playroom' ? '📦' : '👀';
              pet.actionTimer = 3;
            }
          }

          pet.mood = computeMood(pet);
        });

        // Spontaneous duo interaction when both are awake & idle
        const canDuo =
          !nextPets.zumi.isSleeping &&
          !nextPets.ken.isSleeping &&
          nextPets.zumi.actionTimer <= 0 &&
          nextPets.ken.actionTimer <= 0 &&
          tick > 6 &&
          tick % duoEvery === 0;

        if (canDuo) {
          const choices: ('chase' | 'mischief' | 'cuddle' | 'magic' | 'box')[] = [
            'chase',
            'mischief',
            'cuddle',
            'magic',
            ...(prev.room !== 'garden' ? (['box'] as const) : []),
          ];
          const pick = choices[Math.floor(Math.random() * choices.length)];
          window.setTimeout(() => triggerDuoEvent(pick), 80);
        }

        return { ...prev, pets: nextPets };
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [spawnParticles, triggerDuoEvent]);

  const getTargets = useCallback(
    (override?: PetId): PetId[] => {
      if (override) return [override];
      return selectedPet === 'both' ? ['zumi', 'ken'] : [selectedPet];
    },
    [selectedPet]
  );

  // Direct petting
  const handlePet = useCallback(
    (id?: PetId) => {
      const targets = getTargets(id);
      setState((prev) => {
        const nextPets = { ...prev.pets };
        targets.forEach((pid) => {
          const pet = { ...nextPets[pid] };
          sound.playPet(pid === 'zumi');
          pet.isSleeping = false;
          pet.showVoidAura = false;
          pet.stats = {
            ...pet.stats,
            affection: clamp(pet.stats.affection + 10),
            happiness: clamp(pet.stats.happiness + 8),
          };
          pet.pose = pid === 'zumi' ? (Math.random() > 0.35 ? 'happy' : 'curious') : (Math.random() > 0.35 ? 'happy' : 'idle');
          pet.animState = Math.random() > 0.45 ? 'happy' : 'jump';
          pet.bubble = pid === 'zumi'
            ? (Math.random() > 0.5 ? 'Purr~ more please!' : 'So cozy!')
            : (Math.random() > 0.5 ? 'Heh... okay, nice.' : 'Not bad~');
          pet.bubbleIcon = '💜';
          pet.actionTimer = 4;
          pet.mood = computeMood(pet);
          nextPets[pid] = pet;
          spawnParticles('heart', pet.x, pet.y - 12, 4, pid === 'zumi' ? '💖' : '💜');
        });
        const reward = addReward(prev, 2, 4);
        return { ...prev, ...reward, pets: nextPets };
      });
    },
    [addReward, getTargets, spawnParticles]
  );

  // Feeding
  const handleFeed = useCallback(
    (food: FoodItem) => {
      sound.playEat();
      const targets = getTargets();
      const dropX = targets.length === 2 ? 50 : state.pets[targets[0]].x;
      const dropY = 78;
      setActiveProps((prev) => [
        ...prev.slice(-3),
        {
          id: uid('food'),
          kind: 'food',
          itemId: food.id,
          emoji: food.emoji,
          label: food.name,
          x: dropX,
          y: dropY,
          expiresAt: Date.now() + 4200,
        },
      ]);

      setState((prev) => {
        const nextPets = { ...prev.pets };
        let memoryLine = '';
        targets.forEach((pid) => {
          const pet = { ...nextPets[pid], isSleeping: false, showVoidAura: false };
          const loves = food.lovedBy === pid || food.lovedBy === 'both';
          pet.targetX = targets.length === 2 ? (pid === 'zumi' ? 38 : 62) : dropX;
          pet.targetY = 75;
          pet.facing = pid === 'zumi' ? 1 : -1;
          pet.stats = {
            ...pet.stats,
            hunger: clamp(pet.stats.hunger + food.hungerGain + (loves ? 6 : 0)),
            happiness: clamp(pet.stats.happiness + food.happinessGain + (loves ? 8 : 0)),
            energy: clamp(pet.stats.energy + food.energyGain),
            affection: clamp(pet.stats.affection + food.affectionGain + (loves ? 6 : 0)),
          };
          pet.pose = pid === 'zumi' ? (loves ? 'happy' : 'idle') : (loves ? 'happy' : 'curious');
          pet.animState = 'eat';
          pet.bubble = loves
            ? (pid === 'zumi' ? `Yum! ${food.name}!` : `Oh, ${food.name}! Nice.`)
            : `Nom nom~`;
          pet.bubbleIcon = food.emoji;
          pet.actionTimer = 4;
          pet.mood = computeMood(pet);
          nextPets[pid] = pet;
          spawnParticles('sparkle', pet.x, pet.y - 10, loves ? 5 : 3, loves ? '✨' : '💕');
          memoryLine = targets.length === 2
            ? `Shared ${food.name} with both Zumi and Ken.`
            : `${pet.name} enjoyed a tasty ${food.name}!`;
        });
        const reward = addReward(prev, 4, 8);
        showToast(`${food.emoji} ${memoryLine}`);
        return {
          ...prev,
          ...reward,
          pets: nextPets,
          memories: addMemory(prev, food.emoji, memoryLine),
        };
      });
      setActiveDrawer('none');
    },
    [addMemory, addReward, getTargets, showToast, spawnParticles, state.pets]
  );

  // Play with Toys
  const handlePlay = useCallback(
    (toy: ToyItem) => {
      sound.playPlay();
      const targets = getTargets();
      const dropX = 50 + (Math.random() - 0.5) * 16;
      setActiveProps((prev) => [
        ...prev.slice(-3),
        {
          id: uid('toy'),
          kind: 'toy',
          itemId: toy.id,
          emoji: toy.emoji,
          label: toy.name,
          x: dropX,
          y: 74,
          expiresAt: Date.now() + 4800,
        },
      ]);

      setState((prev) => {
        const nextPets = { ...prev.pets };
        targets.forEach((pid) => {
          const pet = { ...nextPets[pid], isSleeping: false, showVoidAura: false };
          const fav = toy.favBy === pid || toy.favBy === 'both';
          pet.targetX = targets.length === 2 ? (pid === 'zumi' ? 35 : 65) : dropX;
          pet.targetY = 74;
          pet.stats = {
            ...pet.stats,
            happiness: clamp(pet.stats.happiness + toy.happinessGain + (fav ? 8 : 0)),
            curiosity: clamp(pet.stats.curiosity + toy.curiosityGain + (fav ? 6 : 0)),
            energy: clamp(pet.stats.energy - toy.energyCost),
            affection: clamp(pet.stats.affection + 6),
          };
          if (pid === 'ken' && toy.id === 'cardboard_box') {
            pet.pose = 'curious';
            pet.animState = 'play';
            pet.bubble = 'My box now!';
          } else if (pid === 'ken' && toy.id === 'void_feather') {
            pet.pose = 'magic';
            pet.animState = 'jump';
            pet.showVoidAura = true;
            pet.bubble = 'Got it!';
          } else {
            pet.pose = pid === 'zumi' ? (fav ? 'happy' : 'curious') : (fav ? 'happy' : 'curious');
            pet.animState = fav ? 'play' : 'curious';
            pet.isFloating = pid === 'zumi' && fav;
            pet.bubble = pid === 'zumi' ? `Yay! ${toy.name}!` : `Hehe! Watch out!`;
          }
          pet.bubbleIcon = toy.emoji;
          pet.actionTimer = 5;
          pet.mood = computeMood(pet);
          nextPets[pid] = pet;
          spawnParticles(toy.id === 'bubbles' ? 'bubble' : 'sparkle', pet.x, pet.y - 12, 5, toy.id === 'bubbles' ? '🫧' : '⭐');
        });
        const reward = addReward(prev, 5, 10);
        const line = targets.length === 2
          ? `Zumi and Ken played together with the ${toy.name}!`
          : `${nextPets[targets[0]].name} had a blast with the ${toy.name}!`;
        showToast(`${toy.emoji} ${line}`);
        return {
          ...prev,
          ...reward,
          pets: nextPets,
          memories: addMemory(prev, toy.emoji, line),
        };
      });
      setActiveDrawer('none');
    },
    [addMemory, addReward, getTargets, showToast, spawnParticles]
  );

  // Sleep / Wake
  const bothSleeping = state.pets.zumi.isSleeping && state.pets.ken.isSleeping;
  const handleToggleSleep = useCallback(() => {
    const targets = getTargets();
    const shouldSleep = !targets.every((id) => state.pets[id].isSleeping);
    if (shouldSleep) sound.playSleep();
    else sound.playWake();

    setState((prev) => {
      const nextPets = { ...prev.pets };
      targets.forEach((pid) => {
        const pet = { ...nextPets[pid] };
        pet.isSleeping = shouldSleep;
        pet.isFloating = false;
        pet.showVoidAura = false;
        if (shouldSleep) {
          pet.pose = 'sleep';
          pet.animState = 'sleep';
          pet.targetX = prev.room === 'bedroom' ? (pid === 'zumi' ? 28 : 42) : (pid === 'zumi' ? 38 : 60);
          pet.targetY = prev.room === 'bedroom' ? 72 : 76;
          pet.bubble = pid === 'zumi' ? 'Sweet dreams...' : '...Tired.';
          pet.bubbleIcon = '🌙';
          pet.actionTimer = 4;
          spawnParticles('zzz', pet.x, pet.y - 12, 3, 'Z');
        } else {
          pet.pose = pid === 'zumi' ? 'curious' : 'idle';
          pet.animState = 'jump';
          pet.bubble = pid === 'zumi' ? 'Good morning!' : 'All rested~';
          pet.bubbleIcon = '☀️';
          pet.actionTimer = 3;
          spawnParticles('sparkle', pet.x, pet.y - 12, 3, '✨');
        }
        pet.mood = computeMood(pet);
        nextPets[pid] = pet;
      });
      const text = shouldSleep
        ? `${targets.length === 2 ? 'Zumi & Ken' : nextPets[targets[0]].name} curled up for a cozy nap.`
        : `${targets.length === 2 ? 'Zumi & Ken' : nextPets[targets[0]].name} woke up refreshed!`;
      return { ...prev, pets: nextPets, memories: addMemory(prev, shouldSleep ? '🌙' : '☀️', text) };
    });
  }, [addMemory, getTargets, spawnParticles, state.pets]);

  // Interactive Room Objects
  const handleObjectClick = useCallback(
    (objectId: string) => {
      if (objectId === 'lamp') {
        sound.playClick();
        setState((prev) => {
          const lampOn = !prev.roomObjects.lampOn;
          showToast(lampOn ? '🌙 Soft crescent lamp switched on.' : '💤 Lamp dimmed for cozy resting.');
          return { ...prev, roomObjects: { ...prev.roomObjects, lampOn } };
        });
      } else if (objectId === 'plushie') {
        sound.playPet(true);
        spawnParticles('heart', 20, 62, 4, '💗');
        showToast('🧸 Squeak! Zumi loves that plushie.');
        setState((prev) => ({
          ...prev,
          pets: {
            ...prev.pets,
            zumi: {
              ...prev.pets.zumi,
              pose: 'happy',
              bubble: 'Squeak~ my favorite!',
              bubbleIcon: '🧸',
              actionTimer: 4,
              isSleeping: false,
            },
          },
        }));
      } else if (objectId === 'box') {
        triggerDuoEvent('box');
      } else if (objectId === 'yarn') {
        const yarn = { id: 'yarn_ball', name: 'Yarn Ball', emoji: '🧶', description: '', happinessGain: 18, curiosityGain: 12, energyCost: 6, favBy: 'zumi' as const };
        handlePlay(yarn);
      } else if (objectId === 'watering_can' || objectId === 'flowers') {
        sound.playSplash();
        spawnParticles('splash', 74, 72, 6, '💧');
        spawnParticles('petal', 74, 68, 5, '🌸');
        setState((prev) => {
          const nextBloom = (prev.roomObjects.flowersBloomed + 1) % 4;
          const reward = addReward(prev, 3, 6);
          showToast('🌸 The garden moonflowers sparkle with fresh droplets!');
          return {
            ...prev,
            ...reward,
            roomObjects: { ...prev.roomObjects, flowersBloomed: nextBloom },
          };
        });
      } else if (objectId === 'fountain') {
        sound.playSplash();
        spawnParticles('splash', 50, 56, 6, '💧');
        showToast('⛲ Cool splashes shimmer in the birdbath!');
      } else if (objectId === 'music_box') {
        sound.playChime();
        spawnParticles('music', 86, 56, 5, '♪');
        setState((prev) => {
          const musicPlaying = !prev.roomObjects.musicPlaying;
          showToast(musicPlaying ? '🎵 Gentle chime lullaby is playing.' : '🎵 Music box gently paused.');
          return { ...prev, roomObjects: { ...prev.roomObjects, musicPlaying } };
        });
      } else if (objectId === 'pillow') {
        sound.playClick();
        spawnParticles('sparkle', 50, 68, 4, '☁️');
        showToast('☁️ Fluffed up soft and cloud-like!');
      } else if (objectId === 'plant') {
        sound.playClick();
        spawnParticles('petal', 14, 58, 4, '🌿');
        showToast('🪴 Fresh leafy scent fills the room.');
      }
    },
    [addReward, handlePlay, showToast, spawnParticles, triggerDuoEvent]
  );

  // Tap floor to guide companions there
  const handleStageClick = useCallback(
    (x: number, y: number) => {
      if (activeDrawer !== 'none') {
        setActiveDrawer('none');
        return;
      }
      sound.playClick();
      const targets = getTargets();
      setState((prev) => {
        const nextPets = { ...prev.pets };
        targets.forEach((pid, idx) => {
          const offset = targets.length === 2 ? (idx === 0 ? -9 : 9) : 0;
          const pet = { ...nextPets[pid] };
          pet.targetX = Math.max(14, Math.min(86, x + offset));
          pet.targetY = Math.max(64, Math.min(84, y));
          if (pet.isSleeping) {
            pet.isSleeping = false;
            pet.pose = 'idle';
          }
          nextPets[pid] = pet;
        });
        return { ...prev, pets: nextPets };
      });
      spawnParticles('sparkle', x, y, 2, '✨');
    },
    [activeDrawer, getTargets, spawnParticles]
  );

  // Room switcher
  const handleRoomChange = useCallback((room: RoomId) => {
    sound.playClick();
    setActiveDrawer('none');
    setActiveProps([]);
    setState((prev) => ({
      ...prev,
      room,
      pets: {
        zumi: { ...prev.pets.zumi, targetX: 34, targetY: 74, bubble: null },
        ken: { ...prev.pets.ken, targetX: 66, targetY: 74, bubble: null },
      },
    }));
  }, []);

  // Day/Night manual cycle
  const handleCycleTime = useCallback(() => {
    sound.playClick();
    setState((prev) => {
      const next = TIME_META[prev.timePhase].next;
      return {
        ...prev,
        timePhase: next,
        settings: { ...prev.settings, autoDayNight: false, manualTimePhase: next },
      };
    });
  }, []);

  // Decor toggle / unlock
  const handleToggleDecor = useCallback(
    (decorId: DecorId) => {
      const item = DECOR_ITEMS.find((d) => d.id === decorId);
      if (!item) return;
      sound.playClick();
      setState((prev) => {
        const owned = prev.ownedDecor.includes(decorId);
        if (!owned) {
          if (prev.stardust < item.cost) return prev;
          showToast(`✨ Unlocked ${item.name} and placed it in the room!`);
          return {
            ...prev,
            stardust: prev.stardust - item.cost,
            ownedDecor: [...prev.ownedDecor, decorId],
            placedDecor: [...prev.placedDecor, decorId],
            memories: addMemory(prev, item.emoji, `Decorated their home with ${item.name}!`),
          };
        }
        const placed = prev.placedDecor.includes(decorId);
        return {
          ...prev,
          placedDecor: placed
            ? prev.placedDecor.filter((id) => id !== decorId)
            : [...prev.placedDecor, decorId],
        };
      });
    },
    [addMemory, showToast]
  );

  // Settings update
  const handleUpdateSettings = useCallback((patch: Partial<GameSettings>) => {
    setState((prev) => {
      const settings = { ...prev.settings, ...patch };
      const timePhase = patch.manualTimePhase
        ? patch.manualTimePhase
        : settings.autoDayNight
          ? detectTimePhase()
          : prev.timePhase;
      return { ...prev, settings, timePhase };
    });
  }, []);

  // Manual Animation Preview / Demo helper (tests all articulated rig states directly)
  const triggerAnimDemo = useCallback(
    (anim: PetState['animState']) => {
      sound.playClick();
      const targets = getTargets();
      setState((prev) => {
        const nextPets = { ...prev.pets };
        targets.forEach((pid) => {
          const pet = { ...nextPets[pid] };
          pet.animState = anim;
          pet.isSleeping = anim === 'sleep';
          pet.isFloating = anim === 'jump';
          pet.showVoidAura = pid === 'ken' && (anim === 'play' || anim === 'interact' || anim === 'jump');
          pet.actionTimer = 7;
          pet.bubble = null;
          pet.bubbleIcon = null;
          if (anim === 'walk') {
            pet.targetX = pet.x > 52 ? 26 : 74;
          } else if (anim === 'run') {
            pet.targetX = pet.x > 52 ? 22 : 78;
          } else if (anim === 'eat') {
            pet.bubble = 'Nom nom~';
            pet.bubbleIcon = '🍪';
          } else if (anim === 'sleep') {
            pet.bubble = pid === 'zumi' ? 'Zzz...' : '...Tired.';
            pet.bubbleIcon = '🌙';
          } else if (anim === 'sad') {
            pet.bubble = pid === 'zumi' ? 'Sniff...' : 'Hmph...';
            pet.bubbleIcon = '💧';
          }
          nextPets[pid] = pet;
        });
        return { ...prev, pets: nextPets };
      });
    },
    [getTargets]
  );

  // Full reset
  const handleReset = useCallback(() => {
    clearGameState();
    const fresh = createInitialState();
    setState(fresh);
    setActiveProps([]);
    setParticles([]);
    setSelectedPet('both');
    setActiveDrawer('none');
    showToast('🌟 A fresh little world has started.');
  }, [showToast]);

  if (studio3DOpen) {
    return <CharacterStudio3D onClose={() => setStudio3DOpen(false)} />;
  }

  if (studioOpen) {
    return <CharacterStudio onClose={() => setStudioOpen(false)} />;
  }

  return (
    <div className={`app-shell phase-bg-${state.timePhase}`}>
      <TopBar
        room={state.room}
        timePhase={state.timePhase}
        stardust={state.stardust}
        bondLevel={state.bondLevel}
        onRoomChange={handleRoomChange}
        onCycleTime={handleCycleTime}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="main-stage-wrap">
        <RoomScene
          room={state.room}
          timePhase={state.timePhase}
          placedDecor={state.placedDecor}
          roomObjects={state.roomObjects}
          activeProps={activeProps}
          particles={particles}
          reducedMotion={state.settings.reducedMotion}
          onObjectClick={handleObjectClick}
          onStageClick={handleStageClick}
        >
          <PetActor
            pet={state.pets.zumi}
            isSelected={selectedPet === 'zumi'}
            reducedMotion={state.settings.reducedMotion}
            timePhase={state.timePhase}
            onPet={handlePet}
            onSelect={(id) => setSelectedPet(id)}
          />
          <PetActor
            pet={state.pets.ken}
            isSelected={selectedPet === 'ken'}
            reducedMotion={state.settings.reducedMotion}
            timePhase={state.timePhase}
            onPet={handlePet}
            onSelect={(id) => setSelectedPet(id)}
          />
        </RoomScene>

        {toast && (
          <div className="toast-banner" role="status" aria-live="polite">
            {toast}
          </div>
        )}
      </main>

      <footer className="hud-bottom">
        <div className="anim-demo-bar" role="toolbar" aria-label="Animation state preview">
          <span className="demo-label">Animate</span>
          {(['idle', 'walk', 'run', 'jump', 'sleep', 'eat', 'play', 'happy', 'sad', 'curious', 'interact'] as const).map((anim) => {
            const active =
              (selectedPet === 'both'
                ? state.pets.zumi.animState === anim && state.pets.ken.animState === anim
                : state.pets[selectedPet].animState === anim);
            return (
              <button
                key={anim}
                type="button"
                className={`demo-chip ${active ? 'is-active' : ''}`}
                onClick={() => triggerAnimDemo(anim)}
                aria-pressed={active}
              >
                {anim}
              </button>
            );
          })}
        </div>

        <MoodStrip
          pets={state.pets}
          selectedPet={selectedPet}
          onSelectPet={setSelectedPet}
        />
        <ActionDock
          activeDrawer={activeDrawer}
          selectedPet={selectedPet}
          isSleeping={bothSleeping}
          room={state.room}
          stardust={state.stardust}
          ownedDecor={state.ownedDecor}
          placedDecor={state.placedDecor}
          onSetDrawer={setActiveDrawer}
          onFeed={handleFeed}
          onPlay={handlePlay}
          onPetAction={() => handlePet()}
          onToggleSleep={handleToggleSleep}
          onDuoInteract={triggerDuoEvent}
          onToggleDecor={handleToggleDecor}
        />
      </footer>

      <SettingsModal
        open={settingsOpen}
        settings={state.settings}
        memories={state.memories}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={handleUpdateSettings}
        onReset={handleReset}
        onOpenStudio={() => {
          setSettingsOpen(false);
          setStudioOpen(true);
        }}
        onOpenStudio3D={() => {
          setSettingsOpen(false);
          setStudio3DOpen(true);
        }}
      />
    </div>
  );
}
