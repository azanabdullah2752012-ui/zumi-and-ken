import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BookOpen,
  Camera,
  CloudRain,
  Eye,
  Heart,
  Image,
  Lock,
  Map as MapIcon,
  Megaphone,
  Sparkles,
  Star,
  Sun,
  Unlock,
  User,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SimulationEngine } from '../game/core/SimulationEngine';
import { loadWorld, saveWorld } from '../game/core/SaveStore';
import { getZoneAt } from '../game/world/ZoneRegistry';
import { getStructureAt } from '../game/world/StructureRegistry';
import {
  CHOCOLATES,
  ChocolateDef,
  findNearestInteractable,
  InteractableDef,
  STAR_SHARDS,
  STORY_ENTRIES,
  WISH_MESSAGES,
} from '../game/world/InteractablesRegistry';
import { WeatherId, WeatherSystem } from '../game/world/WeatherSystem';
import { WorldAmbience } from './audio/WorldAmbience';
import { KenAdapter } from './characters/KenAdapter';
import { ZumiAdapter } from './characters/ZumiAdapter';
import { CameraPerspective, HybridCamera } from './camera/HybridCamera';
import { CameraMode, FocusTarget, InputRouter } from './input/InputRouter';
import { PlayerCompanion } from './player/PlayerCompanion';
import type { PlayerAnimState } from './player/playerTypes';
import { LivingValley } from './world/LivingValley';
import { SceneEnvironmentRig } from './world/SceneEnvironmentRig';
import { SelectiveBloomRig } from './world/SelectiveBloomRig';
import { SkyLanternRelease } from './world/SkyLanternRelease';
import { DASH_GATES, StarlightDashGame } from './world/StarlightDashGame';
import { FishingMiniGame, type CaughtFish } from './FishingMiniGame';
import { SkyMagic } from './world/SkyMagic';
import { WorldInteractablesFX } from './world/WorldInteractablesFX';
import { PetBondFX } from './world/PetBondFX';
import { WorldMapModal } from './WorldMapModal';
import { getTerrainHeight } from '../game/world/TerrainHeightfield';
import type { ZoneId } from '../game/world/ZoneRegistry';
import './livingWorld.css';

interface CallRippleState {
  id: number;
  x: number;
  y: number;
  z: number;
  createdAt: number;
}

interface WorldSceneProps {
  sim: SimulationEngine;
  input: InputRouter;
  ambience: WorldAmbience;
  cameraMode: CameraMode;
  perspective: CameraPerspective;
  cameraLocked: boolean;
  bloomOn: boolean;
  dashActive: boolean;
  dashIndex: number;
  lanternReleaseId: number;
  onPassGate: (nextIdx: number, finished: boolean) => void;
  cameraYawRef: React.MutableRefObject<number>;
  focusTarget: FocusTarget | null;
  callRipples: CallRippleState[];
  playerActionRef: React.MutableRefObject<{ state: PlayerAnimState | null; timer: number }>;
  touchMoveRef: React.MutableRefObject<{ x: number; z: number; jump: boolean }>;
  descendHeldRef: React.MutableRefObject<boolean>;
  onShardCollect: (count: number) => void;
  onChocolateCollect: (choco: ChocolateDef, count: number) => void;
  onClearFocus: () => void;
  onSnapshot: (snap: HudSnapshot) => void;
}

interface HudSnapshot {
  zoneName: string;
  phase: string;
  weather: string;
  zumiState: string;
  kenState: string;
  nearestName: string;
  nearestId: 'zumi' | 'ken';
  nearestDist: number;
  nearestStaying: boolean;
  isNight: boolean;
  promptLabel: string | null;
  shardCount: number;
  chocoCount: number;
  bondPoints: number;
  groupFollow: boolean;
  isSitting: boolean;
  sittingBenchId: string | null;
  isRidingKen: boolean;
  inBoat: boolean;
  nearKen: boolean;
}

const BENCH_QUOTES: Record<string, { title: string; line: string }> = {
  bench_pond: { title: 'Pond Bench', line: 'Some views are better shared right here with you.' },
  bench_lookout: { title: 'Lookout Bench', line: 'No rush. The whole valley feels quiet and ours.' },
  bench_home: { title: 'Home Yard Bench', line: 'Warm light behind us, Zumi & Ken right beside us.' },
  bench_garden: { title: 'Garden Shelter', line: 'Just listening to the breeze together.' },
};

function CallRippleRing({ r }: { r: CallRippleState }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (!ref.current) return;
    const age = (Date.now() - r.createdAt) / 1000;
    const s = 0.5 + age * 5.4;
    ref.current.scale.set(s, s, 1);
    (ref.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.85 - age * 0.95);
  });
  return (
    <mesh ref={ref} position={[r.x, r.y + 0.08, r.z]} rotation={[-Math.PI * 0.5, 0, 0]}>
      <ringGeometry args={[0.72, 0.95, 36]} />
      <meshBasicMaterial color="#FFE38A" transparent opacity={0.85} side={THREE.DoubleSide} />
    </mesh>
  );
}

function LivingWorldScene({
  sim,
  input,
  ambience,
  cameraMode,
  perspective,
  cameraLocked,
  bloomOn,
  dashActive,
  dashIndex,
  lanternReleaseId,
  onPassGate,
  cameraYawRef,
  focusTarget,
  callRipples,
  playerActionRef,
  touchMoveRef,
  descendHeldRef,
  onShardCollect,
  onChocolateCollect,
  onClearFocus,
  onSnapshot,
}: WorldSceneProps) {
  const zumiRef = useRef(sim.agents.zumi);
  const kenRef = useRef(sim.agents.ken);
  const ridingRef = useRef(sim.player.ridingKen);
  const snapTimer = useRef(0);

  useFrame((_, rawDelta) => {
    // ── Camera-relative movement in Mode A (Follow Camera)! ──
    const f = input.sampleFollow();
    const tm = touchMoveRef.current;
    const rawX = Math.abs(tm.x) > 0.05 ? tm.x : f.moveX;
    const rawZ = Math.abs(tm.z) > 0.05 ? tm.z : f.moveZ;
    const yaw = cameraYawRef.current;
    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);
    const worldMoveX = rightX * rawX + fwdX * -rawZ;
    const worldMoveZ = rightZ * rawX + fwdZ * -rawZ;

    const doJump = f.jump || tm.jump;
    tm.jump = false;

    sim.advanceFrame(rawDelta, {
      x: worldMoveX,
      z: worldMoveZ,
      sprint: f.sprint,
      jump: doJump,
      descend: descendHeldRef.current,
    });
    zumiRef.current = sim.agents.zumi;
    kenRef.current = sim.agents.ken;
    ridingRef.current = sim.player.ridingKen;

    snapTimer.current += rawDelta;
    if (snapTimer.current >= 0.25) {
      snapTimer.current = 0;
      const z = getZoneAt(sim.player.x, sim.player.z);
      const indoor = getStructureAt(sim.player.x, sim.player.z, 0.15);
      const nearest = sim.getNearestPet();
      const interact = findNearestInteractable(sim.player.x, sim.player.z);
      const isNight = sim.clock.phaseId === 'night' || sim.clock.phaseId === 'twilight';
      ambience.update(z.id, sim.weather.state.rainIntensity, sim.weather.state.windStrength, isNight, Boolean(indoor));
      let promptLabel: string | null = null;
      const nearBoat =
        Math.hypot(sim.player.x - sim.boat.x, sim.player.z - sim.boat.z) <= 3.6 ||
        Math.hypot(sim.player.x - 11.2, sim.player.z - 12.1) <= 3.0;
      if (sim.player.inBoat) {
        promptLabel = 'Return to Pier (E)';
      } else if (sim.player.sittingBenchId) {
        promptLabel = 'Stand Up (E)';
      } else if (nearBoat && (!interact || interact.kind === 'pier_fish')) {
        promptLabel = 'Row Lake Boat (E)';
      } else if (interact) {
        if (interact.kind === 'bench') promptLabel = `Sit on ${interact.label} (E)`;
        else if (interact.kind === 'tea_table') promptLabel = 'Brew Tea (E)';
        else if (interact.kind === 'garden_bed') promptLabel = `Water ${interact.label} (E)`;
        else if (interact.kind === 'lantern') promptLabel = `${sim.lanternsOn[interact.index ?? 0] ? 'Dim' : 'Light'} Lantern (E)`;
        else if (interact.kind === 'mushroom_lamp') promptLabel = `${sim.mushroomLampOn ? 'Dim' : 'Glow'} Lamp (E)`;
        else if (interact.kind === 'hearth') promptLabel = `${sim.hearthLit ? 'Bank' : 'Light'} Hearth (E)`;
        else if (interact.kind === 'bookshelf') promptLabel = 'Read Story (E)';
        else if (interact.kind === 'telescope') promptLabel = 'Stargaze (E)';
        else if (interact.kind === 'campfire') promptLabel = 'Warm Up & Roast (E)';
        else if (interact.kind === 'pier_fish') promptLabel = 'Go Fishing (E)';
        else if (interact.kind === 'picnic') promptLabel = 'Have Picnic (E)';
        else if (interact.kind === 'signpost') promptLabel = 'Read Directions (E)';
        else if (interact.kind === 'mailbox') promptLabel = 'Check Postcard (E)';
        else if (interact.kind === 'choco_fountain') promptLabel = 'Sip Hot Cocoa (E)';
        else if (interact.kind === 'choco_table') promptLabel = 'Share Chocolates (E)';
        else if (interact.kind === 'wishing_well') promptLabel = 'Make a Wish (E)';
        else if (interact.kind === 'crystal_arch') promptLabel = 'Touch Crystal Arch (E)';
      }
      onSnapshot({
        zoneName: sim.player.inBoat ? 'Rowing on the Lake' : indoor ? `Inside ${indoor.name}` : z.name,
        phase: sim.clock.phaseLabel,
        weather: sim.weather.label,
        zumiState: sim.agents.zumi.behavior,
        kenState: sim.agents.ken.behavior,
        nearestName: nearest.id === 'zumi' ? 'Zumi' : 'Ken',
        nearestId: nearest.id,
        nearestDist: Math.hypot(sim.player.x - nearest.x, sim.player.z - nearest.z),
        nearestStaying: nearest.staying,
        isNight,
        promptLabel,
        shardCount: sim.collectedShards.size,
        chocoCount: sim.collectedChocolates.size,
        bondPoints: sim.bondPoints,
        groupFollow: sim.groupFollow,
        isSitting: Boolean(sim.player.sittingBenchId),
        sittingBenchId: sim.player.sittingBenchId,
        isRidingKen: sim.player.ridingKen,
        inBoat: sim.player.inBoat,
        nearKen: Math.hypot(sim.player.x - sim.agents.ken.x, sim.player.z - sim.agents.ken.z) <= 4.2,
      });
    }
  });

  return (
    <>
      <SceneEnvironmentRig sim={sim} />
      <SelectiveBloomRig enabled={bloomOn} />
      <LivingValley sim={sim} perspective={perspective} onChocolateCollect={onChocolateCollect} />
      <SkyMagic />
      <WorldInteractablesFX sim={sim} onShardCollect={onShardCollect} />
      <PetBondFX sim={sim} />
      <StarlightDashGame sim={sim} active={dashActive} currentIndex={dashIndex} onPassGate={onPassGate} />
      <SkyLanternRelease releaseId={lanternReleaseId} originX={sim.player.x} originZ={sim.player.z} />
      <PlayerCompanion sim={sim} actionStateRef={playerActionRef} hidden={cameraMode === 'follow' && perspective === 'first'} />
      <ZumiAdapter agentRef={zumiRef} onPet={() => { playerActionRef.current = { state: 'pet', timer: 0.9 }; sim.interactPet('zumi'); }} />
      <KenAdapter agentRef={kenRef} ridingRef={ridingRef} onPet={() => { playerActionRef.current = { state: 'pet', timer: 0.9 }; sim.interactPet('ken'); }} />
      {callRipples.map((r) => (
        <CallRippleRing key={r.id} r={r} />
      ))}
      <HybridCamera
        sim={sim}
        input={input}
        mode={cameraMode}
        perspective={perspective}
        cameraLocked={cameraLocked}
        cameraYawRef={cameraYawRef}
        focusTarget={focusTarget}
        onClearFocus={onClearFocus}
      />
    </>
  );
}

const TIME_PRESETS: { label: string; t: number }[] = [
  { label: 'Dawn', t: 0.24 },
  { label: 'Morning', t: 0.34 },
  { label: 'Day', t: 0.50 },
  { label: 'Afternoon', t: 0.63 },
  { label: 'Golden', t: 0.72 },
  { label: 'Sunset', t: 0.78 },
  { label: 'Twilight', t: 0.84 },
  { label: 'Night', t: 0.96 },
];

export function LivingWorldApp() {
  const sim = useMemo(() => {
    const engine = new SimulationEngine(20261228);
    if (typeof window !== 'undefined') loadWorld(engine);
    return engine;
  }, []);
  const input = useMemo(() => new InputRouter(), []);
  const ambience = useMemo(() => new WorldAmbience(), []);
  const cameraYawRef = useRef(0);
  const playerActionRef = useRef<{ state: PlayerAnimState | null; timer: number }>({ state: null, timer: 0 });
  const touchMoveRef = useRef<{ x: number; z: number; jump: boolean }>({ x: 0, z: 0, jump: false });
  const descendHeldRef = useRef(false);
  const qHoldTimerRef = useRef<number | null>(null);
  const qTriggeredBothRef = useRef(false);

  const [cameraMode, setCameraMode] = useState<CameraMode>('follow');
  const [perspective, setPerspective] = useState<CameraPerspective>('third');
  const [cameraLocked, setCameraLocked] = useState(false);
  const isMobileDevice = useMemo(
    () =>
      typeof window !== 'undefined' &&
      (window.innerWidth <= 768 || window.matchMedia?.('(pointer: coarse)').matches),
    []
  );
  // Default bloom OFF on mobile/touch for silky FPS (still toggleable anytime!)
  const [bloomOn, setBloomOn] = useState(() => !isMobileDevice);
  const [dashActive, setDashActive] = useState(false);
  const [dashIndex, setDashIndex] = useState(0);
  const [dashStartAt, setDashStartAt] = useState(0);
  const [lanternReleaseId, setLanternReleaseId] = useState(0);
  const [fishingOpen, setFishingOpen] = useState(false);

  const cyclePerspective = useCallback(() => {
    setPerspective((prev) => (prev === 'third' ? 'second' : prev === 'second' ? 'first' : 'third'));
  }, []);
  const [focusTarget, setFocusTarget] = useState<FocusTarget | null>(null);
  const [audioOn, setAudioOn] = useState(false);
  const [callRipples, setCallRipples] = useState<CallRippleState[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [telescopeOn, setTelescopeOn] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [photoMode, setPhotoMode] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const toastTimerRef = useRef<number | null>(null);
  const [hud, setHud] = useState<HudSnapshot>({
    zoneName: 'Open Meadow',
    phase: 'Morning',
    weather: 'Clear',
    zumiState: 'idle',
    kenState: 'idle',
    nearestName: 'Zumi',
    nearestId: 'zumi',
    nearestDist: 3.0,
    nearestStaying: false,
    isNight: false,
    promptLabel: null,
    shardCount: 0,
    chocoCount: 0,
    bondPoints: 0,
    groupFollow: false,
    isSitting: false,
    sittingBenchId: null,
    isRidingKen: false,
    inBoat: false,
    nearKen: false,
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const handleShardCollect = useCallback((count: number) => {
    ambience.playSfx('shard');
    if (count >= STAR_SHARDS.length) {
      showToast('All 12 Star Shards found! The valley sky glows for you ♥');
    } else {
      showToast(`Star Shard collected! (${count}/${STAR_SHARDS.length})`);
    }
  }, [ambience, showToast]);

  const handleChocolateCollect = useCallback((choco: ChocolateDef, count: number) => {
    ambience.playSfx('chocolate');
    const fav = choco.favoriteBy === 'zumi' ? " — Zumi's favorite!" : choco.favoriteBy === 'ken' ? " — Ken's favorite!" : '';
    if (count >= CHOCOLATES.length) {
      showToast(`Found ${choco.name}! All ${CHOCOLATES.length} chocolates collected! ♥`);
    } else {
      showToast(`Found ${choco.name}${fav} (${count}/${CHOCOLATES.length})`);
    }
  }, [ambience, showToast]);

  const handleSavePhoto = useCallback(() => {
    const canvas = document.querySelector('.lw-canvas canvas') as HTMLCanvasElement | null;
    if (!canvas) {
      showToast('Could not capture photo right now');
      return;
    }
    try {
      const link = document.createElement('a');
      link.download = `zumi-and-ken-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('Saved postcard snapshot!');
    } catch {
      showToast('Could not capture photo right now');
    }
  }, [showToast]);

  const handleToggleGroupFollow = useCallback(() => {
    const on = sim.toggleGroupFollow();
    ambience.playSfx(on ? 'wish' : 'pet');
    showToast(on ? 'Group Stroll ON — Zumi & Ken are walking with you!' : 'Zumi & Ken are free to roam again');
  }, [ambience, showToast, sim]);

  const handlePlayTag = useCallback(() => {
    sim.playGroupTag();
    ambience.playSfx('cocoa');
    playerActionRef.current = { state: 'call', timer: 0.9 };
    showToast('Tag with Zumi & Ken!!');
  }, [ambience, showToast, sim]);

  const handlePetAction = useCallback((kind: 'pet' | 'treat' | 'cuddle' | 'play' | 'stay') => {
    const id = hud.nearestId;
    const name = hud.nearestName;
    if (kind === 'pet') {
      ambience.playSfx('pet');
      playerActionRef.current = { state: 'pet', timer: 0.9 };
      sim.interactPet(id);
      showToast(`Petted ${name} softly!`);
    } else if (kind === 'treat') {
      ambience.playSfx('chocolate');
      playerActionRef.current = { state: 'pet', timer: 0.85 };
      sim.interactTreat(id);
      showToast(`Gave ${name} a warm starlight treat!`);
    } else if (kind === 'cuddle') {
      ambience.playSfx('wish');
      playerActionRef.current = { state: 'pet', timer: 1.2 };
      sim.interactCuddle(id);
      showToast(`Cuddling ${name} ♥`);
    } else if (kind === 'play') {
      ambience.playSfx('cocoa');
      playerActionRef.current = { state: 'call', timer: 0.7 };
      sim.interactPlaySpin(id);
      showToast(`${name} did a happy spin!`);
    } else {
      const res = sim.toggleStay(id);
      showToast(res.staying ? `${name} is waiting right here` : `${name} is roaming freely again`);
    }
  }, [ambience, hud.nearestId, hud.nearestName, showToast, sim]);

  const handleContextInteract = useCallback(() => {
    if (telescopeOn) {
      setTelescopeOn(false);
      return;
    }
    if (sim.player.inBoat) {
      sim.toggleBoardBoat();
      showToast('Stepped back onto the Lake Pier');
      return;
    }
    if (sim.player.sittingBenchId) {
      sim.player.sittingBenchId = null;
      return;
    }
    const nearBoat =
      Math.hypot(sim.player.x - sim.boat.x, sim.player.z - sim.boat.z) <= 3.6 ||
      Math.hypot(sim.player.x - 11.2, sim.player.z - 12.1) <= 3.0;
    const item: InteractableDef | null = findNearestInteractable(sim.player.x, sim.player.z);
    if (nearBoat && (!item || item.kind === 'pier_fish')) {
      const ok = sim.toggleBoardBoat();
      if (ok) {
        showToast('Rowing the lake boat! WASD to row · Shift to glide fast · E to return');
        return;
      }
    }
    if (item) {
      if (item.kind === 'bench') {
        const sat = sim.sitOnBench(item.id, item.x, item.z, item.yaw ?? 0);
        showToast(sat ? `Resting on ${item.label} — Zumi & Ken are coming over!` : 'Stood up');
      } else if (item.kind === 'campfire') {
        playerActionRef.current = { state: 'toast', timer: 3.4 };
        showToast('Toasted a golden marshmallow by the campfire! (+Cozy warmth)');
      } else if (item.kind === 'pier_fish') {
        playerActionRef.current = { state: 'fish', timer: 3.2 };
        setFishingOpen(true);
      } else if (item.kind === 'picnic') {
        playerActionRef.current = { state: 'picnic', timer: 3.0 };
        sim.interactCallBoth();
        showToast('Laid out snacks — calling Zumi & Ken for a meadow picnic!');
      } else if (item.kind === 'signpost') {
        showToast('N: Lookout · NW: Starlight Orchard · NE: Crystal Arch · SW: Cocoa Meadow · SE: Lake');
      } else if (item.kind === 'choco_fountain') {
        ambience.playSfx('cocoa');
        playerActionRef.current = { state: 'picnic', timer: 2.8 };
        sim.chocoSteamTimer = 10;
        sim.agents.zumi.hopTimer = 0.8;
        sim.agents.ken.hopTimer = 0.6;
        showToast('Sipped warm velvet cocoa from the Chocolate Fountain!');
      } else if (item.kind === 'choco_table') {
        ambience.playSfx('chocolate');
        playerActionRef.current = { state: 'pet', timer: 1.6 };
        sim.interactCallBoth();
        sim.agents.zumi.lastSpeech = 'Strawberry truffle!';
        sim.agents.ken.lastSpeech = '…Dark cocoa. Good.';
        sim.agents.zumi.speechTimer = 2.8;
        sim.agents.ken.speechTimer = 2.8;
        showToast('Sharing chocolates with Zumi & Ken at the Tasting Table! ♥');
      } else if (item.kind === 'wishing_well') {
        ambience.playSfx('wish');
        playerActionRef.current = { state: 'call', timer: 1.2 };
        sim.wishBurstTimer = 4.5;
        const msg = WISH_MESSAGES[sim.storyIndex % WISH_MESSAGES.length];
        sim.storyIndex += 1;
        showToast(msg);
      } else if (item.kind === 'crystal_arch') {
        ambience.playSfx('wish');
        playerActionRef.current = { state: 'call', timer: 1.4 };
        sim.wishBurstTimer = 3.5;
        sim.agents.zumi.happyTimer = 2.2;
        sim.agents.ken.happyTimer = 2.2;
        showToast('Starlight chimes ripple through the Crystal Arch!');
      } else if (item.kind === 'mailbox') {
        const mail = [
          'Postcard from Zumi: "Thank you for visiting our valley today!"',
          'Note from Ken: "…We saved the best bench spot for you."',
          'Postcard: "Try rowing across the lake at Sunset!"',
        ];
        showToast(mail[sim.storyIndex % mail.length]);
        sim.storyIndex += 1;
      } else if (item.kind === 'tea_table') {
        ambience.playSfx('cocoa');
        playerActionRef.current = { state: 'picnic', timer: 2.8 };
        sim.teaSteamTimer = 14;
        sim.interactCallBoth();
        showToast('Warm lavender tea brewed — calling Zumi & Ken!');
      } else if (item.kind === 'garden_bed' && item.index !== undefined) {
        playerActionRef.current = { state: 'water', timer: 2.4 };
        const next = Math.min(3, (sim.gardenGrowth[item.index] ?? 0) + 1);
        sim.gardenGrowth[item.index] = next;
        const labels = ['Seedling', 'Sprouting', 'Budding', 'Full Bloom!'];
        showToast(`Watered ${item.label}: ${labels[next]}`);
      } else if (item.kind === 'lantern' && item.index !== undefined) {
        sim.lanternsOn[item.index] = !sim.lanternsOn[item.index];
        showToast(`${item.label} ${sim.lanternsOn[item.index] ? 'lit' : 'dimmed'}`);
      } else if (item.kind === 'mushroom_lamp') {
        sim.mushroomLampOn = !sim.mushroomLampOn;
        showToast(`Mushroom Lamp ${sim.mushroomLampOn ? 'glowing' : 'dimmed'}`);
      } else if (item.kind === 'hearth') {
        sim.hearthLit = !sim.hearthLit;
        showToast(`Hearth Fire ${sim.hearthLit ? 'lit warmly' : 'banked'}`);
      } else if (item.kind === 'bookshelf') {
        const entry = STORY_ENTRIES[sim.storyIndex % STORY_ENTRIES.length];
        sim.storyIndex += 1;
        showToast(entry);
      } else if (item.kind === 'telescope') {
        setTelescopeOn(true);
        showToast('Gazing across the valley sky (press E to step back)');
      }
      return;
    }
    playerActionRef.current = { state: 'pet', timer: 0.9 };
    ambience.playSfx('pet');
    sim.interactPet();
  }, [ambience, showToast, sim, telescopeOn]);

  const handleTossBall = useCallback(() => {
    const yaw = cameraYawRef.current;
    sim.tossBall(-Math.sin(yaw), -Math.cos(yaw));
    showToast('Tossed the fetch ball!');
  }, [showToast, sim]);

  const handleGiftChocolate = useCallback(
    (targetId: 'zumi' | 'ken', choco: ChocolateDef) => {
      const isFav = choco.favoriteBy === targetId;
      sim.giveChocolateToPet(targetId, choco.name, isFav);
      ambience.playSfx(isFav ? 'chocolate' : 'pet');
      const petName = targetId === 'zumi' ? 'Zumi' : 'Ken';
      showToast(
        isFav
          ? `${petName} LOVED ${choco.name}! (+5 ♥ Bond)`
          : `Shared ${choco.name} with ${petName}! (+2 ♥ Bond)`
      );
      saveWorld(sim);
    },
    [ambience, showToast, sim]
  );

  const handleToggleRide = useCallback(() => {
    const wasRiding = sim.player.ridingKen;
    const nowRiding = sim.toggleRideKen();
    if (nowRiding) {
      showToast('Flying Ken! Hold Space to soar up · Z/Ctrl to descend · Shift to dash · R to dismount');
    } else if (wasRiding) {
      showToast('Dismounted Ken');
    } else {
      showToast('Walk closer to Ken to ride him!');
    }
  }, [showToast, sim]);

  const emitCallRipple = useCallback(() => {
    const id = Date.now() + Math.random();
    const p = sim.player;
    setCallRipples((prev) => [...prev.slice(-3), { id, x: p.x, y: p.y, z: p.z, createdAt: Date.now() }]);
    window.setTimeout(() => setCallRipples((prev) => prev.filter((r) => r.id !== id)), 950);
  }, [sim]);

  const callNearest = useCallback(() => {
    playerActionRef.current = { state: 'call', timer: 0.85 };
    sim.interactCall();
    emitCallRipple();
  }, [emitCallRipple, sim]);

  const callBoth = useCallback(() => {
    playerActionRef.current = { state: 'call', timer: 0.95 };
    sim.interactCallBoth();
    emitCallRipple();
  }, [emitCallRipple, sim]);

  const cycleTime = () => {
    const cur = sim.clock.timeOfDay;
    const nextIdx = (TIME_PRESETS.findIndex((p) => p.t > cur + 0.02) + TIME_PRESETS.length) % TIME_PRESETS.length;
    sim.clock.setTimeOfDay(TIME_PRESETS[nextIdx].t);
  };

  const cycleWeather = () => {
    const all = WeatherSystem.all;
    const idx = all.indexOf(sim.weather.state.target);
    const next: WeatherId = all[(idx + 1) % all.length];
    sim.weather.setTarget(next, 120);
  };

  const toggleAudio = () => {
    const next = !audioOn;
    setAudioOn(next);
    ambience.setEnabled(next);
  };

  const toggleMode = () => {
    setCameraMode((prev) => {
      const next: CameraMode = prev === 'follow' ? 'observe' : 'follow';
      input.setMode(next);
      if (next === 'follow') setFocusTarget(null);
      return next;
    });
  };

  useEffect(() => {
    const saveTimer = window.setInterval(() => saveWorld(sim), 5000);
    return () => {
      window.clearInterval(saveTimer);
      ambience.dispose();
    };
  }, [ambience, sim]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') e.preventDefault();
      if (e.key.toLowerCase() === 'c' && !e.repeat) {
        cyclePerspective();
        return;
      }
      if (e.key.toLowerCase() === 'p' && !e.repeat) {
        setPhotoMode((v) => !v);
        return;
      }
      if (e.key.toLowerCase() === 'm' && !e.repeat) {
        setMapOpen((v) => !v);
        return;
      }
      if (e.key.toLowerCase() === 'g' && !e.repeat && input.mode === 'follow') {
        handleToggleGroupFollow();
        return;
      }
      if (e.key.toLowerCase() === 'f' && input.mode === 'follow' && !e.repeat) {
        handleTossBall();
        return;
      }
      if (e.key.toLowerCase() === 'r' && input.mode === 'follow' && !e.repeat) {
        handleToggleRide();
        return;
      }
      if (e.key.toLowerCase() === 'z' || e.key === 'Control') {
        descendHeldRef.current = true;
      }
      const action = input.onKeyDown(e.key);
      if (action.toggleMode) {
        setCameraMode((prev) => {
          const next: CameraMode = prev === 'follow' ? 'observe' : 'follow';
          input.setMode(next);
          if (next === 'follow') setFocusTarget(null);
          return next;
        });
      } else if (action.toggleLock) {
        setCameraLocked((v) => !v);
      } else if (action.escape && mapOpen) {
        setMapOpen(false);
      } else if (action.escape && telescopeOn) {
        setTelescopeOn(false);
      } else if (action.escape && input.mode === 'observe') {
        input.setMode('follow');
        setCameraMode('follow');
        setFocusTarget(null);
      } else if (action.pet) {
        handleContextInteract();
      } else if (action.callDown) {
        qTriggeredBothRef.current = false;
        if (qHoldTimerRef.current) window.clearTimeout(qHoldTimerRef.current);
        qHoldTimerRef.current = window.setTimeout(() => {
          qTriggeredBothRef.current = true;
          callBoth();
        }, 420);
      } else if (action.focus) {
        setFocusTarget(action.focus);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'z' || e.key === 'Control') {
        descendHeldRef.current = false;
      }
      const res = input.onKeyUp(e.key);
      if (res.callUp) {
        if (qHoldTimerRef.current) {
          window.clearTimeout(qHoldTimerRef.current);
          qHoldTimerRef.current = null;
        }
        if (!qTriggeredBothRef.current) {
          callNearest();
        }
      }
    };
    const onVis = () => {
      const hidden = document.visibilityState === 'hidden';
      sim.setPaused(hidden);
      if (hidden) {
        saveWorld(sim);
        input.flush();
        if (qHoldTimerRef.current) {
          window.clearTimeout(qHoldTimerRef.current);
          qHoldTimerRef.current = null;
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [callBoth, callNearest, cyclePerspective, handleContextInteract, handleToggleGroupFollow, handleToggleRide, handleTossBall, input, mapOpen, sim, telescopeOn]);

  const handleToggleDash = useCallback(() => {
    if (dashActive) {
      setDashActive(false);
      showToast('Starlight Dash paused.');
    } else {
      setDashIndex(0);
      setDashStartAt(Date.now());
      setDashActive(true);
      ambience.playSfx('wish');
      showToast('Starlight Dash! Sprint or fly on Ken through all 12 golden rings!');
    }
  }, [ambience, dashActive, showToast]);

  const handlePassGate = useCallback(
    (nextIdx: number, finished: boolean) => {
      setDashIndex(nextIdx);
      ambience.playSfx(finished ? 'wish' : 'shard');
      if (finished) {
        const secs = ((Date.now() - dashStartAt) / 1000).toFixed(1);
        sim.bondPoints += 10;
        sim.heartBurst.zumi = 3.2;
        sim.heartBurst.ken = 3.2;
        saveWorld(sim);
        setDashActive(false);
        setLanternReleaseId(Date.now());
        showToast(`Finished Starlight Dash in ${secs}s! (+10 ♥ Bond & Sky Lanterns!)`);
      }
    },
    [ambience, dashStartAt, showToast, sim]
  );

  const handleReleaseLanterns = useCallback(() => {
    setLanternReleaseId(Date.now());
    sim.bondPoints += 2;
    ambience.playSfx('wish');
    showToast('Released 28 glowing wish lanterns into the sky! ✨');
  }, [ambience, showToast, sim]);

  const handleFishCatch = useCallback(
    (fish: CaughtFish) => {
      sim.bondPoints += fish.bond;
      ambience.playSfx('shard');
      saveWorld(sim);
      showToast(`Caught ${fish.emoji} ${fish.name}! (+${fish.bond} ♥ Bond)`);
    },
    [ambience, showToast, sim]
  );

  const handleFastTravel = useCallback((_zoneId: ZoneId, label: string, x: number, z: number) => {
    sim.player.inBoat = false;
    sim.player.sittingBenchId = null;
    sim.player.ridingKen = false;
    sim.player.x = x;
    sim.player.z = z;
    sim.player.y = getTerrainHeight(x, z);
    sim.player.speed = 0;
    sim.player.hopY = 0;
    sim.player.hopVel = 0;
    // Bring Zumi & Ken along softly nearby so your companions never feel stranded
    sim.agents.zumi.x = x - 1.8;
    sim.agents.zumi.z = z + 1.2;
    sim.agents.ken.x = x + 1.8;
    sim.agents.ken.z = z + 1.2;
    sim.agents.zumi.staying = false;
    sim.agents.ken.staying = false;
    ambience.playSfx('travel');
    setMapOpen(false);
    showToast(`Traveled to ${label} with Zumi & Ken!`);
  }, [ambience, showToast, sim]);

  return (
    <div className={`lw-shell ${hud.isNight ? 'is-night' : ''}`}>
      <div className="lw-canvas">
        <Canvas
          shadows="soft"
          dpr={[1, isMobileDevice ? 1.0 : 1.35]}
          camera={{ position: [0, 7.5, 18], fov: 44, near: 0.1, far: 360 }}
          gl={{
            antialias: true,
            preserveDrawingBuffer: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.04,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
        >
          <LivingWorldScene
            sim={sim}
            input={input}
            ambience={ambience}
            cameraMode={cameraMode}
            perspective={perspective}
            cameraLocked={cameraLocked}
            bloomOn={bloomOn}
            dashActive={dashActive}
            dashIndex={dashIndex}
            lanternReleaseId={lanternReleaseId}
            onPassGate={handlePassGate}
            cameraYawRef={cameraYawRef}
            focusTarget={focusTarget}
            callRipples={callRipples}
            playerActionRef={playerActionRef}
            touchMoveRef={touchMoveRef}
            descendHeldRef={descendHeldRef}
            onShardCollect={handleShardCollect}
            onChocolateCollect={handleChocolateCollect}
            onClearFocus={() => setFocusTarget(null)}
            onSnapshot={setHud}
          />
        </Canvas>
      </div>

      {/* Warm Personal Gift Welcome Postcard (dismissed on click) */}
      {showWelcome && (
        <div className="lw-welcome-backdrop" onClick={() => setShowWelcome(false)}>
          <div className="lw-welcome-card" onClick={(e) => e.stopPropagation()}>
            <span className="lw-welcome-eyebrow">A Little World Made For You</span>
            <h1>Zumi &amp; Ken&rsquo;s Valley</h1>
            <p>
              Take your time here. Sit by the pond with Zumi and Ken, explore the cottages,
              collect the twelve fallen Star Shards, or hop on Ken and soar above the valley.
            </p>
            <button type="button" className="lw-welcome-cta" onClick={() => setShowWelcome(false)}>
              Enter the Valley
            </button>
          </div>
        </div>
      )}

      {/* Clean Photo / Postcard Mode controls */}
      {photoMode && (
        <div className="lw-photo-actions">
          <button type="button" className="lw-photo-exit is-save" onClick={handleSavePhoto}>
            <Camera size={14} /> Save Photo
          </button>
          <button type="button" className="lw-photo-exit" onClick={() => setPhotoMode(false)}>
            <Image size={14} /> Exit (P)
          </button>
        </div>
      )}

      {/* Top-Left World Status */}
      {!photoMode && (
      <div className="lw-top-left">
        <div className="lw-pill">
          <strong>{hud.zoneName}</strong>
          <span className="lw-muted">{hud.phase}</span>
        </div>
        <div className="lw-pill">
          <span className="lw-dot zumi" /> Zumi: <span className="lw-muted">{hud.zumiState}</span>
        </div>
        <div className="lw-pill">
          <span className="lw-dot ken" /> Ken: <span className="lw-muted">{hud.kenState}</span>
        </div>
        <button
          type="button"
          className="lw-btn lw-shard-pill"
          onClick={() => setJournalOpen((v) => !v)}
          title="Open Valley Journal (Star Shards & Chocolates)"
        >
          <Star size={12} fill="currentColor" /> {hud.shardCount}/{STAR_SHARDS.length}
          <span style={{ opacity: 0.6 }}>·</span>
          <span>🍫 {hud.chocoCount}/{CHOCOLATES.length}</span>
          <span style={{ opacity: 0.6 }}>·</span>
          <span>♥ {hud.bondPoints}</span>
          <BookOpen size={12} />
        </button>
      </div>
      )}

      {/* Valley Map & Fast-Travel Modal (M) */}
      <FishingMiniGame
        open={fishingOpen}
        onClose={() => setFishingOpen(false)}
        onCatch={handleFishCatch}
      />

      <WorldMapModal
        open={!photoMode && mapOpen}
        positions={{
          playerX: sim.player.x,
          playerZ: sim.player.z,
          zumiX: sim.agents.zumi.x,
          zumiZ: sim.agents.zumi.z,
          kenX: sim.agents.ken.x,
          kenZ: sim.agents.ken.z,
          collectedChocolates: sim.collectedChocolates,
          collectedShards: sim.collectedShards,
        }}
        onClose={() => setMapOpen(false)}
        onFastTravel={handleFastTravel}
      />

      {/* Valley Journal Drawer (Shard Hints & Sky Rings progress) */}
      {!photoMode && journalOpen && (
        <div className="lw-journal">
          <div className="lw-journal-head">
            <strong>Valley Journal</strong>
            <button type="button" className="lw-journal-close" onClick={() => setJournalOpen(false)} aria-label="Close journal">
              <X size={14} />
            </button>
          </div>
          <div className="lw-journal-meta">
            <span>Shards: <b>{hud.shardCount}/{STAR_SHARDS.length}</b></span>
            <span>Chocolates: <b>{hud.chocoCount}/{CHOCOLATES.length}</b></span>
            <span>♥ <b>{hud.bondPoints}</b></span>
          </div>
          <div className="lw-journal-list">
            {CHOCOLATES.map((c) => {
              const found = sim.collectedChocolates.has(c.id);
              return (
                <div key={`ch-${c.id}`} className={`lw-journal-item ${found ? 'is-found is-giftable' : ''}`}>
                  <div className="lw-journal-item-main">
                    <span>{found ? '🍫' : '○'}</span>
                    <span>
                      {found ? c.name : c.hint}
                      {found && c.favoriteBy && (
                        <em className="lw-fav-tag"> ({c.favoriteBy === 'zumi' ? 'Zumi fav' : 'Ken fav'})</em>
                      )}
                    </span>
                  </div>
                  {found && (
                    <div className="lw-journal-gift-row">
                      <button type="button" className="lw-gift-btn" onClick={() => handleGiftChocolate('zumi', c)}>
                        → Zumi
                      </button>
                      <button type="button" className="lw-gift-btn" onClick={() => handleGiftChocolate('ken', c)}>
                        → Ken
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {STAR_SHARDS.map((s) => {
              const found = sim.collectedShards.has(s.id);
              return (
                <div key={`sh-${s.id}`} className={`lw-journal-item ${found ? 'is-found' : ''}`}>
                  <span>{found ? '✓' : '○'}</span>
                  <span>{s.hint}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {cameraMode === 'follow' && perspective === 'first' && !telescopeOn && <div className="lw-crosshair" />}
      {cameraMode === 'follow' && hud.isSitting && hud.sittingBenchId && !telescopeOn && (
        <>
          <div className="lw-moment-overlay" />
          <div className="lw-moment-bar top" />
          <div className="lw-moment-bar bottom" />
          <div className="lw-moment-quote">
            <strong>{BENCH_QUOTES[hud.sittingBenchId]?.title ?? 'Quiet Spot'}</strong>
            <span>{BENCH_QUOTES[hud.sittingBenchId]?.line ?? 'Glad you are here.'}</span>
          </div>
        </>
      )}
      {toast && <div className="lw-toast">{toast}</div>}
      {telescopeOn && (
        <div className="lw-telescope">
          <span>Sky Telescope View · Press E or Esc to step back</span>
        </div>
      )}

      {/* Top-Right Atmosphere, Audio & Camera Controls */}
      {!photoMode && (
      <div className="lw-top-right">
        <button type="button" className="lw-btn" onClick={cycleTime} title="Cycle Time of Day">
          <Sun size={14} /><span>{hud.phase}</span>
        </button>
        <button type="button" className="lw-btn" onClick={cycleWeather} title="Cycle Weather">
          <CloudRain size={14} /><span>{hud.weather}</span>
        </button>
        <button
          type="button"
          className={`lw-btn ${mapOpen ? 'is-active' : ''}`}
          onClick={() => setMapOpen((v) => !v)}
          title="Open Valley Map & Fast Travel (M)"
        >
          <MapIcon size={14} /><span>Map (M)</span>
        </button>
        <button type="button" className="lw-btn" onClick={() => setPhotoMode(true)} title="Photo / Postcard Mode (P)">
          <Image size={14} />
        </button>
        <button
          type="button"
          className={`lw-btn ${dashActive ? 'is-active' : ''}`}
          onClick={handleToggleDash}
          title="Start 12-Ring Starlight Dash Race!"
        >
          <Star size={14} /><span>{dashActive ? `Ring ${dashIndex + 1}/${DASH_GATES.length}` : 'Dash'}</span>
        </button>
        <button
          type="button"
          className="lw-btn"
          onClick={handleReleaseLanterns}
          title="Release 28 glowing wish lanterns into the sky!"
        >
          <Sparkles size={14} /><span>Lanterns</span>
        </button>
        <button
          type="button"
          className={`lw-btn ${bloomOn ? 'is-active' : ''}`}
          onClick={() => setBloomOn((v) => !v)}
          title={bloomOn ? 'Disable Soft Bloom (Faster FPS)' : 'Enable Soft Bloom (Glow)'}
        >
          <span>{bloomOn ? 'Glow' : 'Eco'}</span>
        </button>
        {cameraMode === 'follow' && (
          <>
            <button
              type="button"
              className={`lw-btn ${perspective !== 'third' ? 'is-active' : ''}`}
              onClick={cyclePerspective}
              title="Cycle 3rd / 2nd / 1st Person View (C)"
            >
              <Camera size={14} />
              <span>{perspective === 'third' ? '3rd (C)' : perspective === 'second' ? '2nd (C)' : '1st (C)'}</span>
            </button>
            <button
              type="button"
              className={`lw-btn ${cameraLocked ? 'is-active' : ''}`}
              onClick={() => setCameraLocked((v) => !v)}
              title="Toggle Chase Camera Lock (V)"
            >
              {cameraLocked ? <Lock size={14} /> : <Unlock size={14} />}
              <span>{cameraLocked ? 'Lock (V)' : 'Free (V)'}</span>
            </button>
          </>
        )}
        <button
          type="button"
          className={`lw-btn ${audioOn ? 'is-active' : ''}`}
          onClick={toggleAudio}
          title="Toggle Environmental Ambience"
        >
          {audioOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
        </button>
        <button type="button" className="lw-btn" onClick={toggleMode}>
          {cameraMode === 'follow' ? <Eye size={14} /> : <User size={14} />}
          <span>{cameraMode === 'follow' ? 'Observe (Tab)' : 'Follow (Tab)'}</span>
        </button>
      </div>
      )}

      {/* Rich Pet Interaction Bar when standing near Zumi or Ken */}
      {!photoMode && cameraMode === 'follow' && !hud.isRidingKen && !hud.isSitting && !telescopeOn && hud.nearestDist <= 4.2 && (
        <div className="lw-pet-bar">
          <span className="lw-pet-bar-name">{hud.nearestName}</span>
          <button type="button" className="lw-pet-chip" onClick={() => handlePetAction('pet')}>Pet</button>
          <button type="button" className="lw-pet-chip" onClick={() => handlePetAction('treat')}>Treat</button>
          <button type="button" className="lw-pet-chip" onClick={() => handlePetAction('cuddle')}>Cuddle</button>
          <button type="button" className="lw-pet-chip" onClick={() => handlePetAction('play')}>Spin</button>
          <button type="button" className="lw-pet-chip" onClick={handlePlayTag}>Tag</button>
          <button type="button" className="lw-pet-chip" onClick={() => handlePetAction('stay')}>
            {hud.nearestStaying ? 'Follow' : 'Stay'}
          </button>
          {hud.nearestId === 'ken' && (
            <button type="button" className="lw-pet-chip is-ride" onClick={handleToggleRide}>Fly (R)</button>
          )}
        </div>
      )}

      {/* Prominent floating contextual prompt in player's sightline (desktop key + clickable for mobile!) */}
      {cameraMode === 'follow' && (hud.promptLabel || hud.isRidingKen) && !telescopeOn && (
        <button
          type="button"
          className={`lw-prompt-card ${perspective === 'first' ? 'is-fps' : ''} ${
            !photoMode && !hud.isRidingKen && !hud.isSitting && hud.nearestDist <= 4.2 ? 'is-raised' : ''
          }`}
          onClick={hud.isRidingKen ? handleToggleRide : handleContextInteract}
        >
          <span className="lw-key-badge">{hud.isRidingKen ? 'R' : 'E'}</span>
          <span>
            {hud.isRidingKen
              ? 'Dismount Ken'
              : hud.promptLabel!.replace(/\s*\(E\)$/, '')}
          </span>
        </button>
      )}

      {/* Compact On-Screen Touch Controls (auto-shown on mobile / narrow touch screens) */}
      {cameraMode === 'follow' && (
        <>
          <div className="lw-touch-dpad" aria-label="Touch movement pad">
            <button
              type="button"
              className="lw-pad-btn up"
              onPointerDown={() => { touchMoveRef.current.z = -1; }}
              onPointerUp={() => { touchMoveRef.current.z = 0; }}
              onPointerLeave={() => { touchMoveRef.current.z = 0; }}
              onPointerCancel={() => { touchMoveRef.current.z = 0; }}
            >▲</button>
            <div className="lw-pad-mid">
              <button
                type="button"
                className="lw-pad-btn"
                onPointerDown={() => { touchMoveRef.current.x = -1; }}
                onPointerUp={() => { touchMoveRef.current.x = 0; }}
                onPointerLeave={() => { touchMoveRef.current.x = 0; }}
                onPointerCancel={() => { touchMoveRef.current.x = 0; }}
              >◀</button>
              <button
                type="button"
                className="lw-pad-btn"
                onPointerDown={() => { touchMoveRef.current.x = 1; }}
                onPointerUp={() => { touchMoveRef.current.x = 0; }}
                onPointerLeave={() => { touchMoveRef.current.x = 0; }}
                onPointerCancel={() => { touchMoveRef.current.x = 0; }}
              >▶</button>
            </div>
            <button
              type="button"
              className="lw-pad-btn down"
              onPointerDown={() => { touchMoveRef.current.z = 1; }}
              onPointerUp={() => { touchMoveRef.current.z = 0; }}
              onPointerLeave={() => { touchMoveRef.current.z = 0; }}
              onPointerCancel={() => { touchMoveRef.current.z = 0; }}
            >▼</button>
          </div>
          <div className="lw-touch-actions" aria-label="Touch action buttons">
            <button type="button" className="lw-touch-act is-primary" onClick={handleContextInteract}>
              {hud.promptLabel ? hud.promptLabel.split(' ')[0] : 'Pet'}
            </button>
            <button type="button" className="lw-touch-act" onClick={handleTossBall}>Ball</button>
            <button type="button" className="lw-touch-act" onClick={callNearest}>Call</button>
            <button type="button" className="lw-touch-act" onClick={() => { touchMoveRef.current.jump = true; }}>Hop</button>
            <button type="button" className="lw-touch-act" onClick={cyclePerspective}>{perspective === 'third' ? '3rd' : perspective === 'second' ? '2nd' : '1st'}</button>
          </div>
        </>
      )}

      {/* Bottom Context Bar */}
      {!photoMode && (
      <div className="lw-bottom">
        {cameraMode === 'follow' ? (
          <>
            <button type="button" className="lw-btn is-active" onClick={handleContextInteract}>
              <Heart size={14} /><span>{hud.promptLabel ?? `Pet ${hud.nearestName} (E)`}</span>
            </button>
            <button type="button" className="lw-btn" onClick={handleTossBall} title="Toss Fetch Ball (F)">
              <Sparkles size={14} /><span>Ball (F)</span>
            </button>
            {(hud.nearKen || hud.isRidingKen) && (
              <button type="button" className={`lw-btn ${hud.isRidingKen ? 'is-active' : ''}`} onClick={handleToggleRide} title="Ride Ken (R)">
                <span>{hud.isRidingKen ? 'Dismount (R)' : 'Ride Ken (R)'}</span>
              </button>
            )}
            <button type="button" className="lw-btn" onClick={callNearest} title="Tap Q to call nearest">
              <Megaphone size={14} /><span>Call {hud.nearestName} (Q)</span>
            </button>
            <button type="button" className="lw-btn" onClick={callBoth} title="Hold Q to call both">
              <Users size={14} /><span>Call Both</span>
            </button>
            <button
              type="button"
              className={`lw-btn ${hud.groupFollow ? 'is-active' : ''}`}
              onClick={handleToggleGroupFollow}
              title="Walk together with Zumi & Ken everywhere (G)"
            >
              <Heart size={14} /><span>{hud.groupFollow ? 'Strolling (G)' : 'Stroll (G)'}</span>
            </button>
            <span className="lw-hint">
              {hud.inBoat
                ? 'WASD row · Shift glide fast · E return to pier'
                : hud.isRidingKen
                ? 'WASD fly · Space up · Z/Ctrl down · Shift dash · R dismount'
                : perspective === 'first'
                ? 'WASD move · Drag/Arrows look · E use/sit · F ball · C view'
                : 'WASD move · E use/sit · F ball · C view · V lock'}
            </span>
          </>
        ) : (
          <>
            <button type="button" className={`lw-btn ${focusTarget === 'zumi' ? 'is-active' : ''}`} onClick={() => setFocusTarget('zumi')}>1 · Zumi</button>
            <button type="button" className={`lw-btn ${focusTarget === 'ken' ? 'is-active' : ''}`} onClick={() => setFocusTarget('ken')}>2 · Ken</button>
            <button type="button" className={`lw-btn ${focusTarget === 'player' ? 'is-active' : ''}`} onClick={() => setFocusTarget('player')}>3 · Player</button>
            <span className="lw-hint">WASD pan · R/F altitude · Right-drag orbit · Esc return</span>
          </>
        )}
      </div>
      )}
    </div>
  );
}
