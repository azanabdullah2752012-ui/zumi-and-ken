import { GameState, TimePhase } from '../types/pet';

const STORAGE_KEY = 'zumi_ken_little_world_v1';

export function detectTimePhase(): TimePhase {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 10) return 'morning';
  if (hour >= 10 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'sunset';
  return 'night';
}

export function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createInitialState(): GameState {
  const now = Date.now();
  const dk = todayKey();
  return {
    pets: {
      zumi: {
        id: 'zumi',
        name: 'Zumi',
        stats: {
          hunger: 82,
          happiness: 86,
          energy: 88,
          affection: 84,
          curiosity: 78,
        },
        mood: 'happy',
        pose: 'idle',
        animState: 'idle',
        isBlinking: false,
        lookDir: 0,
        x: 34,
        y: 74,
        targetX: 34,
        targetY: 74,
        facing: 1,
        isSleeping: false,
        isFloating: false,
        showVoidAura: false,
        bubble: 'Hi! Ready to play?',
        bubbleIcon: '✨',
        actionTimer: 4,
      },
      ken: {
        id: 'ken',
        name: 'Ken',
        stats: {
          hunger: 78,
          happiness: 82,
          energy: 84,
          affection: 76,
          curiosity: 90,
        },
        mood: 'curious',
        pose: 'idle',
        animState: 'idle',
        isBlinking: false,
        lookDir: 0,
        x: 67,
        y: 74,
        targetX: 67,
        targetY: 74,
        facing: -1,
        isSleeping: false,
        isFloating: false,
        showVoidAura: false,
        bubble: '...Hm? Nice room.',
        bubbleIcon: '💜',
        actionTimer: 4,
      },
    },
    room: 'bedroom',
    timePhase: 'day', // Start bright and welcoming so both dark companions pop!
    stardust: 65,
    bondXp: 24,
    bondLevel: 1,
    ownedDecor: ['fairy_lights', 'star_rug', 'cardboard_box', 'picnic_basket'],
    placedDecor: ['fairy_lights', 'star_rug', 'cardboard_box', 'picnic_basket'],
    roomObjects: {
      lampOn: true,
      flowersBloomed: 2,
      musicPlaying: false,
      windowBreeze: false,
    },
    memories: [
      {
        id: 'welcome',
        emoji: '🌟',
        text: 'Zumi and Ken settled into their cozy little world together.',
        timestamp: now,
      },
    ],
    settings: {
      soundEnabled: true,
      autoDayNight: false,
      manualTimePhase: 'day',
      autonomyLevel: 'lively',
      reducedMotion: false,
    },
    lastSavedAt: now,
    unlockedHabitatItems: [],
    activeBallSkin: 'pink',
    bestScores: { fetch: 0, voidWave: 0, starCatch: 0 },
    dailyQuests: { dayKey: dk, progress: {}, claimed: [] },
    visitStreak: { lastDayKey: dk, count: 1, claimedToday: false },
    photos: [],
  };
}

export function loadGameState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const base = createInitialState();
    if (!parsed || !parsed.pets?.zumi || !parsed.pets?.ken) return base;

    // Gentle offline decay capped so returning always feels welcoming (never punishing!)
    const elapsedMin = Math.min(180, Math.max(0, (Date.now() - (parsed.lastSavedAt ?? Date.now())) / 60000));
    const hungerDrop = elapsedMin * 0.08;
    const energyGainOrDrop = elapsedMin * 0.05;

    const clamp = (n: number) => Math.max(15, Math.min(100, Math.round(n)));

    return {
      ...base,
      ...parsed,
      pets: {
        zumi: {
          ...base.pets.zumi,
          ...parsed.pets.zumi,
          stats: {
            ...base.pets.zumi.stats,
            ...parsed.pets.zumi.stats,
            hunger: clamp((parsed.pets.zumi.stats?.hunger ?? 80) - hungerDrop),
            energy: clamp(
              (parsed.pets.zumi.stats?.energy ?? 80) +
                (parsed.pets.zumi.isSleeping ? energyGainOrDrop * 2 : -energyGainOrDrop * 0.4)
            ),
          },
          bubble: null,
          bubbleIcon: null,
          actionTimer: 0,
          animState: parsed.pets.zumi.isSleeping ? 'sleep' : 'idle',
          isBlinking: false,
          lookDir: 0,
        },
        ken: {
          ...base.pets.ken,
          ...parsed.pets.ken,
          stats: {
            ...base.pets.ken.stats,
            ...parsed.pets.ken.stats,
            hunger: clamp((parsed.pets.ken.stats?.hunger ?? 78) - hungerDrop),
            energy: clamp(
              (parsed.pets.ken.stats?.energy ?? 80) +
                (parsed.pets.ken.isSleeping ? energyGainOrDrop * 2 : -energyGainOrDrop * 0.4)
            ),
          },
          bubble: null,
          bubbleIcon: null,
          actionTimer: 0,
          animState: parsed.pets.ken.isSleeping ? 'sleep' : 'idle',
          isBlinking: false,
          lookDir: 0,
        },
      },
      roomObjects: { ...base.roomObjects, ...(parsed.roomObjects ?? {}) },
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      unlockedHabitatItems: Array.isArray(parsed.unlockedHabitatItems) ? parsed.unlockedHabitatItems : [],
      activeBallSkin: parsed.activeBallSkin ?? 'pink',
      bestScores: { fetch: 0, voidWave: 0, starCatch: 0, ...(parsed.bestScores ?? {}) },
      dailyQuests:
        parsed.dailyQuests && parsed.dailyQuests.dayKey === todayKey()
          ? parsed.dailyQuests
          : { dayKey: todayKey(), progress: {}, claimed: [] },
      visitStreak: (() => {
        const cur = todayKey();
        const prev = parsed.visitStreak;
        if (!prev) return { lastDayKey: cur, count: 1, claimedToday: false };
        if (prev.lastDayKey === cur) return prev;
        const prevTime = new Date(prev.lastDayKey + 'T00:00:00').getTime();
        const curTime = new Date(cur + 'T00:00:00').getTime();
        const diffDays = Math.round((curTime - prevTime) / 86400000);
        return { lastDayKey: cur, count: diffDays === 1 ? prev.count + 1 : 1, claimedToday: false };
      })(),
      photos: Array.isArray(parsed.photos) ? parsed.photos.slice(0, 12) : [],
    };
  } catch {
    return createInitialState();
  }
}

export function saveGameState(state: GameState) {
  try {
    const payload: GameState = { ...state, lastSavedAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearGameState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
