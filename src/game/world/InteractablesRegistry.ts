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
  | 'mailbox';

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

  // ── All 7 Functional Path Lantern Posts ──
  { id: 'lantern_0', kind: 'lantern', label: 'Home Path Lantern',    x: -5.1, z: -6.1,  range: 2.2, index: 0 },
  { id: 'lantern_1', kind: 'lantern', label: 'Yard Path Lantern',    x: -8.7, z: -3.5,  range: 2.2, index: 1 },
  { id: 'lantern_2', kind: 'lantern', label: 'Bridge Path Lantern',  x: 5.5,  z: 1.3,   range: 2.2, index: 2 },
  { id: 'lantern_3', kind: 'lantern', label: 'Garden Path Lantern',  x: -2.9, z: 5.7,   range: 2.2, index: 3 },
  { id: 'lantern_4', kind: 'lantern', label: 'Orchard Lantern',      x: -7.0, z: 3.6,   range: 2.2, index: 4 },
  { id: 'lantern_5', kind: 'lantern', label: 'West Step Lantern',    x: -2.3, z: -13.0, range: 2.2, index: 5 },
  { id: 'lantern_6', kind: 'lantern', label: 'East Step Lantern',    x: 2.3,  z: -16.8, range: 2.2, index: 6 },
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
  { id: 5,  x: 9.4,   z: 5.2,   yOffset: 1.05, hint: 'On the Pond arch bridge' },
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
  'Chapter IV: Twelve fallen Star Shards shimmer where friends stop to look closely.',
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
