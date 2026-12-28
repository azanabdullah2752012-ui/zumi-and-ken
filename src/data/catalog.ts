import { DecorItem, FoodItem, KenPose, Mood, PetId, RoomId, TimePhase, ToyItem, ZumiPose } from '../types/pet';

export const ZUMI_SPRITES: Record<ZumiPose, string> = {
  idle: '/characters/zumi-idle.png',
  happy: '/characters/zumi-happy.png',
  curious: '/characters/zumi-curious.png',
  sleep: '/characters/zumi-sleep.png',
  grumpy: '/characters/zumi-grumpy.png',
};

export const KEN_SPRITES: Record<KenPose, string> = {
  idle: '/characters/ken-idle.png',
  happy: '/characters/ken-happy.png',
  curious: '/characters/ken-curious.png',
  magic: '/characters/ken-magic.png',
  sleep: '/characters/ken-sleep.png',
};

export const PET_PROFILES: Record<
  PetId,
  {
    name: string;
    subtitle: string;
    species: string;
    traits: string[];
    accent: string;
    softBg: string;
    height: string;
    abilities: string[];
    gallery: { label: string; src: string }[];
  }
> = {
  zumi: {
    name: 'Zumi',
    subtitle: 'Cheerful · Affectionate · Curious',
    species: 'Fluffy Lumori',
    traits: ['Cheerful', 'Affectionate', 'Curious', 'Playful'],
    accent: '#7E5BE0',
    softBg: '#F4EDFF',
    height: '~15 cm · 0.3 kg',
    abilities: ['Night Glow', 'Float (short bursts)', 'Mood Magic'],
    gallery: [
      { label: 'Idle', src: '/characters/zumi-idle.png' },
      { label: 'Happy', src: '/characters/zumi-happy.png' },
      { label: 'Curious', src: '/characters/zumi-curious.png' },
      { label: 'Sleep', src: '/characters/zumi-sleep.png' },
      { label: 'Pouty', src: '/characters/zumi-grumpy.png' },
    ],
  },
  ken: {
    name: 'Ken',
    subtitle: 'Mischievous · Loyal · Curious',
    species: 'Void Lumori',
    traits: ['Mischievous', 'Curious', 'Loyal', 'Protective'],
    accent: '#5F3DC4',
    softBg: '#EFE9FB',
    height: 'Slender · Male',
    abilities: ['Void Manipulation', 'Floating Halo', 'Energy Wings'],
    gallery: [
      { label: 'Idle', src: '/characters/ken-idle.png' },
      { label: 'Happy', src: '/characters/ken-happy.png' },
      { label: 'Curious', src: '/characters/ken-curious.png' },
      { label: 'Wings', src: '/characters/ken-magic.png' },
      { label: 'Sleep', src: '/characters/ken-sleep.png' },
    ],
  },
};

export const MOOD_META: Record<Mood, { label: string; emoji: string; color: string; bg: string }> = {
  happy:        { label: 'Happy',        emoji: '✨', color: '#6D48D4', bg: '#F1EAFF' },
  playful:      { label: 'Playful',      emoji: '🎈', color: '#C84E89', bg: '#FDECF4' },
  curious:      { label: 'Curious',      emoji: '❓', color: '#3F7BB8', bg: '#EAF4FF' },
  sleepy:       { label: 'Sleepy',       emoji: '🌙', color: '#63689B', bg: '#ECEEFB' },
  hungry:       { label: 'Snacky',       emoji: '🍓', color: '#C96A2A', bg: '#FFF0E4' },
  grumpy:       { label: 'Pouty',        emoji: '💢', color: '#9D4A6A', bg: '#FBEBF1' },
  affectionate: { label: 'Cuddly',       emoji: '💜', color: '#B44B8E', bg: '#FCEDF7' },
  mischievous:  { label: 'Mischievous',  emoji: '😏', color: '#6139B8', bg: '#EFE8FF' },
  magical:      { label: 'Magical',      emoji: '🔮', color: '#7035D4', bg: '#F2E7FF' },
};

export const FOODS: FoodItem[] = [
  {
    id: 'star_milk',
    name: 'Star Milk',
    emoji: '🥛',
    description: 'Warm lavender-vanilla saucer with twinkling foam.',
    hungerGain: 26,
    happinessGain: 14,
    energyGain: 10,
    affectionGain: 12,
    lovedBy: 'zumi',
    accent: '#9B7BEA',
  },
  {
    id: 'void_macaron',
    name: 'Void Macaron',
    emoji: '🟣',
    description: 'Crisp blackberry-violet shell with silver shimmer.',
    hungerGain: 22,
    happinessGain: 18,
    energyGain: 12,
    affectionGain: 14,
    lovedBy: 'ken',
    accent: '#6F42C1',
  },
  {
    id: 'moon_cookie',
    name: 'Moon Cookie',
    emoji: '🍪',
    description: 'Buttery crescent biscuit glazed in honey stardust.',
    hungerGain: 24,
    happinessGain: 15,
    energyGain: 8,
    affectionGain: 10,
    lovedBy: 'both',
    accent: '#E2A43B',
  },
  {
    id: 'berry_tart',
    name: 'Berry Tart',
    emoji: '🍓',
    description: 'Sweet pastel strawberry & whipped cream bite.',
    hungerGain: 28,
    happinessGain: 12,
    energyGain: 6,
    affectionGain: 10,
    lovedBy: 'zumi',
    accent: '#DF6C9F',
  },
  {
    id: 'honey_fish',
    name: 'Honey Fish',
    emoji: '🐟',
    description: 'Crunchy little taiyaki snack Ken sneaks extra of.',
    hungerGain: 30,
    happinessGain: 14,
    energyGain: 10,
    affectionGain: 11,
    lovedBy: 'ken',
    accent: '#D88D45',
  },
  {
    id: 'lavender_cupcake',
    name: 'Dream Cupcake',
    emoji: '🧁',
    description: 'Fluffy violet frosting topped with an edible star.',
    hungerGain: 20,
    happinessGain: 22,
    energyGain: 14,
    affectionGain: 16,
    lovedBy: 'both',
    accent: '#9C6ADE',
  },
];

export const TOYS: ToyItem[] = [
  {
    id: 'yarn_ball',
    name: 'Yarn Ball',
    emoji: '🧶',
    description: 'Soft lavender wool made for joyful pounces.',
    happinessGain: 20,
    curiosityGain: 10,
    energyCost: 10,
    favBy: 'zumi',
  },
  {
    id: 'cardboard_box',
    name: 'Mystery Box',
    emoji: '📦',
    description: 'Ken immediately claims this as his fortress.',
    happinessGain: 22,
    curiosityGain: 18,
    energyCost: 7,
    favBy: 'ken',
  },
  {
    id: 'bubbles',
    name: 'Soap Bubbles',
    emoji: '🫧',
    description: 'Iridescent floating bubbles to chase together.',
    happinessGain: 18,
    curiosityGain: 14,
    energyCost: 9,
    favBy: 'both',
  },
  {
    id: 'void_feather',
    name: 'Void Feather',
    emoji: '🪶',
    description: 'Ticks softly with glowing violet stardust trails.',
    happinessGain: 21,
    curiosityGain: 16,
    energyCost: 10,
    favBy: 'ken',
  },
  {
    id: 'star_chime',
    name: 'Star Mobile',
    emoji: '🎐',
    description: 'Twirls gently and makes Zumi float with glee.',
    happinessGain: 19,
    curiosityGain: 15,
    energyCost: 8,
    favBy: 'zumi',
  },
];

export const DECOR_ITEMS: DecorItem[] = [
  {
    id: 'fairy_lights',
    name: 'Fairy Lights',
    emoji: '✨',
    rooms: ['bedroom', 'playroom', 'garden'],
    cost: 0,
    description: 'Warm twinkling starlight garland draped overhead.',
  },
  {
    id: 'star_rug',
    name: 'Lavender Star Rug',
    emoji: '🌟',
    rooms: ['bedroom', 'playroom'],
    cost: 0,
    description: 'Soft circular woven rug with golden stars.',
  },
  {
    id: 'cardboard_box',
    name: "Ken's Cozy Box",
    emoji: '📦',
    rooms: ['playroom', 'bedroom'],
    cost: 0,
    description: 'A slightly crinkled cardboard box. Peak luxury.',
  },
  {
    id: 'plant_pot',
    name: 'Sprout Planter',
    emoji: '🪴',
    rooms: ['bedroom', 'playroom'],
    cost: 20,
    description: 'Pastel ceramic pot with fresh leafy greens.',
  },
  {
    id: 'moon_pillow',
    name: 'Crescent Pillow',
    emoji: '🌙',
    rooms: ['bedroom', 'playroom'],
    cost: 25,
    description: 'Plush embroidered moon cushion for sleepy heads.',
  },
  {
    id: 'cushion_stack',
    name: 'Cloud Cushions',
    emoji: '☁️',
    rooms: ['playroom', 'bedroom'],
    cost: 30,
    description: 'Stacked cream and lilac pillows for pillow forts.',
  },
  {
    id: 'music_box',
    name: 'Chime Music Box',
    emoji: '🎵',
    rooms: ['bedroom', 'playroom'],
    cost: 35,
    description: 'Plays a soft twinkling lullaby when tapped.',
  },
  {
    id: 'picnic_basket',
    name: 'Picnic Blanket',
    emoji: '🧺',
    rooms: ['garden'],
    cost: 0,
    description: 'Checkered cream-and-lilac garden blanket.',
  },
  {
    id: 'flower_lantern',
    name: 'Moon Lanterns',
    emoji: '🏮',
    rooms: ['garden'],
    cost: 25,
    description: 'Softly glowing pastel paper lanterns along the path.',
  },
];

export const ROOMS: { id: RoomId; label: string; emoji: string; subtitle: string }[] = [
  { id: 'bedroom',  label: 'Bedroom',   emoji: '🛏️', subtitle: 'Cloud bed & warm lamp' },
  { id: 'playroom', label: 'Play Area', emoji: '🧸', subtitle: 'Toys, pillows & box' },
  { id: 'garden',   label: 'Garden',    emoji: '🌸', subtitle: 'Lavender & moonflowers' },
];

export const TIME_META: Record<TimePhase, { label: string; emoji: string; next: TimePhase }> = {
  morning: { label: 'Morning', emoji: '🌅', next: 'day' },
  day:     { label: 'Day',     emoji: '☀️', next: 'sunset' },
  sunset:  { label: 'Sunset',  emoji: '🌇', next: 'night' },
  night:   { label: 'Twilight', emoji: '🌙', next: 'morning' },
};
