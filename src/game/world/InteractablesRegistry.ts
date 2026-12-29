/**
 * Phase R5 — Single source of truth for EVERY usable interactable prop in the valley:
 * - All 4 benches (Pond, Lookout, Home Yard, Garden Shelter) -> Sit / Stand
 * - Cozy Home tea table -> Brew steaming tea
 * - Cozy Home bookshelf -> Read valley lore entries
 * - Woodland Cottage mushroom lamp -> Toggle lamp glow
 * - Scenic Lookout brass telescope -> Stargazing zoom view
 * - Both Garden beds -> Water & grow flowers (stage 0..3)
 * - All 7 path lantern posts -> Toggle individual lanterns ON/OFF
 * - 12 hidden Star Shards across all 6 zones & structures -> Collect
 */
export type InteractableKind =
  | 'bench'
  | 'tea_table'
  | 'bookshelf'
  | 'garden_bed'
  | 'lantern'
  | 'mushroom_lamp'
  | 'telescope'
  | 'hearth'
  | 'campfire'
  | 'pier_fish'
  | 'picnic'
  | 'signpost'
  | 'mailbox'
  | 'choco_fountain'
  | 'choco_table'
  | 'wishing_well'
  | 'crystal_arch';

export interface InteractableDef {
  id: string;
  kind: InteractableKind;
  label: string;
  x: number;
  z: number;
  range: number;
  /** For benches: seat facing yaw in radians. */
  yaw?: number;
  /** For garden beds / lanterns: index into state array. */
  index?: number;
}

export const INTERACTABLES: readonly InteractableDef[] = [
  // ── 4 Functional Benches (generous 3.0m reach & Home bench cleanly outside east wall!) ──
  { id: 'bench_pond',    kind: 'bench', label: 'Pond Bench',           x: 6.1,   z: 10.6,  range: 3.0, yaw: 1.1 },
  { id: 'bench_lookout', kind: 'bench', label: 'Lookout Bench',        x: -2.0,  z: -20.8, range: 3.0, yaw: 0.4 },
  { id: 'bench_home',    kind: 'bench', label: 'Home Yard Bench',      x: -9.0,  z: -11.2, range: 3.0, yaw: 1.2 },
  { id: 'bench_garden',  kind: 'bench', label: 'Garden Shelter Bench', x: -11.2, z: 15.45, range: 3.0, yaw: Math.PI },

  // ── Cozy Home Interior ──
  { id: 'home_tea',       kind: 'tea_table', label: 'Tea Table',     x: -15.4, z: -11.6, range: 2.3 },
  { id: 'home_hearth',    kind: 'hearth',    label: 'Hearth Fire',   x: -14.0, z: -13.6, range: 2.5 },
  { id: 'home_bookshelf', kind: 'bookshelf', label: 'Story Shelf',   x: -17.0, z: -12.1, range: 2.2 },

  // ── Woodland Cottage Interior ──
  { id: 'cottage_lamp', kind: 'mushroom_lamp', label: 'Mushroom Lamp', x: 18.15, z: -14.75, range: 2.3 },

  // ── Scenic Lookout Pavilion ──
  { id: 'lookout_scope', kind: 'telescope', label: 'Sky Telescope', x: 1.1, z: -23.85, range: 2.4 },

  // ── 2 Functional Garden Beds ──
  { id: 'garden_bed_0', kind: 'garden_bed', label: 'Lavender Bed', x: -13.1, z: 10.0, range: 2.6, index: 0 },
  { id: 'garden_bed_1', kind: 'garden_bed', label: 'Sunbloom Bed', x: -8.9,  z: 10.0, range: 2.6, index: 1 },

  // ── Free-Roam Valley Activities Everywhere You Walk! ──
  { id: 'campfire_main', kind: 'campfire',  label: 'Campfire',         x: -4.6,  z: -15.6, range: 2.7 },
  { id: 'pier_fish',     kind: 'pier_fish', label: 'Lake Pier',        x: 11.2,  z: 12.1,  range: 2.8 },
  { id: 'picnic_mat',    kind: 'picnic',    label: 'Picnic Blanket',   x: 0.0,   z: 0.0,   range: 2.5 },
  { id: 'signpost_main', kind: 'signpost',  label: 'Trail Signpost',   x: 2.6,   z: -2.8,  range: 2.4 },
  { id: 'home_mailbox',  kind: 'mailbox',   label: 'Valley Mailbox',   x: -11.0, z: -7.8,  range: 2.4 },

  // ── 3 Tasteful Functional Path Lantern Posts ──
  { id: 'lantern_0', kind: 'lantern', label: 'Home Path Lantern',    x: -6.8, z: -4.6,  range: 2.3, index: 0 },
  { id: 'lantern_1', kind: 'lantern', label: 'Bridge Path Lantern',  x: 5.8,  z: 1.8,   range: 2.3, index: 1 },
  { id: 'lantern_2', kind: 'lantern', label: 'Lookout Step Lantern', x: -2.3, z: -13.4, range: 2.3, index: 2 },

  // ── New Magical & Chocolate Landmarks ──
  { id: 'choco_fountain', kind: 'choco_fountain', label: 'Chocolate Fountain', x: -34.0, z: 24.0,  range: 3.4 },
  { id: 'choco_table',    kind: 'choco_table',    label: 'Tasting Table',      x: -31.2, z: 21.8,  range: 2.8 },
  { id: 'wishing_well',   kind: 'wishing_well',   label: 'Wishing Well',       x: -6.0,  z: 22.0,  range: 2.8 },
  { id: 'crystal_arch',   kind: 'crystal_arch',   label: 'Crystal Arch',       x: 35.0,  z: -26.0, range: 3.6 },
];

export interface ChocolateDef {
  id: number;
  name: string;
  flavor: 'dark' | 'strawberry' | 'caramel' | 'mint' | 'hazelnut' | 'white';
  color: string;
  accent: string;
  x: number;
  z: number;
  hint: string;
  favoriteBy?: 'zumi' | 'ken';
}

export const CHOCOLATES: readonly ChocolateDef[] = [
  { id: 0,  name: 'Strawberry Cream Bar',   flavor: 'strawberry', color: '#E88AA8', accent: '#FFF0F5', x: -32.2, z: 25.8,  hint: 'Beside the Chocolate Fountain', favoriteBy: 'zumi' },
  { id: 1,  name: 'Dark Void Truffle',      flavor: 'dark',       color: '#3E2520', accent: '#C8A0FF', x: -36.5, z: 22.4,  hint: 'West Cocoa Meadow edge',        favoriteBy: 'ken'  },
  { id: 2,  name: 'Golden Caramel Heart',   flavor: 'caramel',    color: '#D89A4E', accent: '#FFE8A8', x: -29.8, z: 23.8,  hint: 'Near the Tasting Table' },
  { id: 3,  name: 'Mint Star Praline',      flavor: 'mint',       color: '#7EC8A8', accent: '#E8FFF5', x: -24.5, z: 18.2,  hint: 'Trail into Cocoa Meadow' },
  { id: 4,  name: 'Hazelnut Swirl Cup',     flavor: 'hazelnut',   color: '#7B4E34', accent: '#E6C296', x: -39.0, z: 28.5,  hint: 'Far Cocoa candy grove' },
  { id: 5,  name: 'White Vanilla Square',   flavor: 'white',      color: '#FFF4E0', accent: '#FFE08A', x: -1.8,  z: 2.2,   hint: 'By the central picnic mat' },
  { id: 6,  name: 'Strawberry Cloud Heart', flavor: 'strawberry', color: '#F098B4', accent: '#FFF5F8', x: -13.2, z: -8.2,  hint: 'Cozy Home front steps',         favoriteBy: 'zumi' },
  { id: 7,  name: 'Obsidian Espresso Cube', flavor: 'dark',       color: '#2E1C1A', accent: '#B892FF', x: 18.2,  z: -11.5, hint: 'Outside Woodland Cottage',      favoriteBy: 'ken'  },
  { id: 8,  name: 'Honey Caramel Drop',     flavor: 'caramel',    color: '#E0A452', accent: '#FFF0B8', x: -6.2,  z: 24.4,  hint: 'Behind the Wishing Well' },
  { id: 9,  name: 'Crystal Mint Leaf',      flavor: 'mint',       color: '#72CCB0', accent: '#D8FFFA', x: 32.0,  z: -23.5, hint: 'Entry to Crystal Arch' },
  { id: 10, name: 'Amethyst Dark Truffle',  flavor: 'dark',       color: '#462A3E', accent: '#D8B4FF', x: 37.8,  z: -28.0, hint: 'Inside Crystal Arch spire',     favoriteBy: 'ken'  },
  { id: 11, name: 'Starlight White Melt',   flavor: 'white',      color: '#FFF8EA', accent: '#CFE4FF', x: -25.8, z: -29.2, hint: 'Starlight Orchard entry' },
  { id: 12, name: 'Berry Swirl Bonbon',     flavor: 'strawberry', color: '#E07C9C', accent: '#FFD6E6', x: -31.2, z: -34.5, hint: 'Under the giant toadstools',    favoriteBy: 'zumi' },
  { id: 13, name: 'Toasted Hazelnut Gem',   flavor: 'hazelnut',   color: '#88563A', accent: '#F2CEA0', x: 25.5,  z: 18.8,  hint: 'South shore of Crystal Lake' },
  { id: 14, name: 'Sunset Caramel Square',  flavor: 'caramel',    color: '#DC9848', accent: '#FFE6A0', x: 4.5,   z: -27.5, hint: 'Beyond Scenic Lookout' },
  { id: 15, name: 'Moondust Cream Praline', flavor: 'white',      color: '#FBF0DC', accent: '#DEC2FF', x: -21.5, z: -18.5, hint: 'Between Home & Orchard' },
  // ── 8 New Artisanal Chocolates across the 4 Grand Outer Zones ──
  { id: 16, name: 'Cloudberry Cream Drop',  flavor: 'strawberry', color: '#EE9CB8', accent: '#FFF4F8', x: 56.5,  z: 28.5,  hint: 'Cloudberry Hill meadow slope', favoriteBy: 'zumi' },
  { id: 17, name: 'Windmill Honey Truffle', flavor: 'caramel',    color: '#DF9E4C', accent: '#FFE9B0', x: 64.2,  z: 22.8,  hint: 'Behind the Sky Windmill' },
  { id: 18, name: 'Mist Mint Bonbon',       flavor: 'mint',       color: '#76CCB6', accent: '#E0FFF7', x: -53.2, z: -10.8, hint: 'By Moonlight Falls plunge pool' },
  { id: 19, name: 'Cascade Dark Velvet',    flavor: 'dark',       color: '#342024', accent: '#C6A6FF', x: -62.0, z: -18.2, hint: 'Western waterfall cliff edge', favoriteBy: 'ken'  },
  { id: 20, name: 'Sakura Rose Square',     flavor: 'strawberry', color: '#F4A6C4', accent: '#FFF5F9', x: 7.2,   z: 59.5,  hint: 'Blossom Grove boardwalk',      favoriteBy: 'zumi' },
  { id: 21, name: 'Lantern Hazelnut Gem',   flavor: 'hazelnut',   color: '#825032', accent: '#EBC89A', x: 14.4,  z: 65.2,  hint: 'Under the lantern sakura trees' },
  { id: 22, name: 'Sundial Starlight Cube', flavor: 'white',      color: '#FAF3E4', accent: '#D8C4FF', x: -3.8,  z: -66.5, hint: 'Starlight Ridge terrace' },
  { id: 23, name: 'Astrolabe Obsidian Bar', flavor: 'dark',       color: '#2B1B22', accent: '#B894FF', x: 4.2,   z: -71.0, hint: 'North behind Crystal Sundial', favoriteBy: 'ken'  },
];

export const WISH_MESSAGES: readonly string[] = [
  'You wished for endless warm days with Zumi & Ken. The well shimmers brightly.',
  'You wished for sweet chocolates waiting at the end of every trail.',
  'You wished for gentle skies, soft rain, and quiet nights under the stars.',
  'You wished for someone special to always feel at home in this valley.',
];

export interface StarShardDef {
  id: number;
  x: number;
  z: number;
  yOffset: number;
  hint: string;
}

/** 12 collectible Star Shards hidden thoughtfully across all 6 zones & interiors. */
export const STAR_SHARDS: readonly StarShardDef[] = [
  { id: 0,  x: 2.6,   z: -2.8,  yOffset: 0.7, hint: 'Near crossroads signpost' },
  { id: 1,  x: -11.75, z: -12.75, yOffset: 0.75, hint: 'Cozy Home pillow nook' },
  { id: 2,  x: -16.2, z: -13.2, yOffset: 0.75, hint: 'By Cozy Home hearth' },
  { id: 3,  x: 15.8,  z: -14.8, yOffset: 0.75, hint: 'Inside Woodland Cottage' },
  { id: 4,  x: 15.2,  z: -11.4, yOffset: 0.9,  hint: 'Above fallen Woodland log' },
  { id: 5,  x: 7.4,   z: 5.2,   yOffset: 1.25, hint: 'On the Lake arch bridge' },
  { id: 6,  x: 17.4,  z: 12.2,  yOffset: 0.85, hint: 'East Pond boulder shore' },
  { id: 7,  x: -11.2, z: 14.0,  yOffset: 0.8,  hint: 'Under Garden Shelter' },
  { id: 8,  x: -13.1, z: 10.0,  yOffset: 0.95, hint: 'Above Lavender Garden bed' },
  { id: 9,  x: 0.0,   z: -22.5, yOffset: 0.9,  hint: 'Center of Scenic Lookout' },
  { id: 10, x: -7.8,  z: 18.2,  yOffset: 0.8,  hint: 'South meadow shrubs' },
  { id: 11, x: 6.4,   z: 15.8,  yOffset: 0.8,  hint: 'South pondside grove' },
];

export const STORY_ENTRIES: readonly string[] = [
  'Chapter I: Zumi was born from soft starlight, always humming beside warm teacups.',
  'Chapter II: Ken carries quiet void courage beneath his halo — gentle when trusted.',
  'Chapter III: When rain sweeps the valley, both companions love resting beside the hearth.',
  'Chapter IV: Sixteen sweet chocolates hide between Cocoa Meadow, Crystal Arch, and Starlight Orchard.',
];

export function findNearestInteractable(x: number, z: number): InteractableDef | null {
  let best: InteractableDef | null = null;
  let bestDist = Infinity;
  for (const item of INTERACTABLES) {
    const d = Math.hypot(x - item.x, z - item.z);
    if (d <= item.range && d < bestDist) {
      bestDist = d;
      best = item;
    }
  }
  return best;
}
