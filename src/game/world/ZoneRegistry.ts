/**
 * Six connected blockout zones of the Milestone 1 Sanctuary Valley.
 */
export type ZoneId =
  | 'home'
  | 'meadow'
  | 'pond'
  | 'garden'
  | 'woodland'
  | 'lookout'
  | 'cocoa_meadow'
  | 'crystal_grotto'
  | 'starlight_orchard'
  | 'cloudberry_hill'
  | 'moonlight_waterfall'
  | 'blossom_grove'
  | 'observatory_ridge';

export interface ZoneDef {
  id: ZoneId;
  name: string;
  center: [number, number];
  radius: number;
  groundColor: string;
  description: string;
}

export const ZONES: readonly ZoneDef[] = [
  { id: 'meadow',   name: 'Open Meadow',    center: [0, 0],    radius: 10.5, groundColor: '#8FD06B', description: 'Sunny central clearing where paths meet.' },
  { id: 'home',     name: 'Cozy Home',      center: [-14, -9], radius: 8.5,  groundColor: '#D9C49B', description: 'Warm shelter landmark overlooking the meadow.' },
  { id: 'pond',     name: 'Pond',           center: [13, 8],   radius: 8.0,  groundColor: '#7FC2A8', description: 'Calm shallow basin on the east side.' },
  { id: 'garden',   name: 'Garden',         center: [-11, 10], radius: 7.5,  groundColor: '#A9D672', description: 'Quiet patch for future beds and blooms.' },
  { id: 'woodland', name: 'Woodland',       center: [14, -11], radius: 8.5,  groundColor: '#6EA860', description: 'Cool canopy blockout edge.' },
  { id: 'lookout',           name: 'Scenic Lookout',    center: [0, -21],    radius: 7.5,  groundColor: '#B5C99A', description: 'Gentle north ridge overlooking the valley.' },
  { id: 'cocoa_meadow',        name: 'Cocoa Meadow',      center: [-34, 24],  radius: 12.5, groundColor: '#D6B8A8', description: 'Warm chocolate fountain clearing ringed with candy-blossom trees.' },
  { id: 'crystal_grotto',      name: 'Crystal Arch',      center: [35, -26],  radius: 12.0, groundColor: '#BFAEE0', description: 'Glowing amethyst spires and a shimmering starlight archway.' },
  { id: 'starlight_orchard',   name: 'Starlight Orchard', center: [-28, -32], radius: 12.0, groundColor: '#9FB6D4', description: 'Bioluminescent giant mushrooms and drifting paper wish lanterns.' },
  { id: 'cloudberry_hill',     name: 'Cloudberry Hill',   center: [60, 26],   radius: 14.5, groundColor: '#CFE2A6', description: 'Breezy eastern hillside crowned with a wooden sky windmill.' },
  { id: 'moonlight_waterfall', name: 'Moonlight Falls',   center: [-58, -14], radius: 13.5, groundColor: '#9BD2DC', description: 'Tiered glowing waterfall cascading into a serene plunge pool.' },
  { id: 'blossom_grove',       name: 'Blossom Grove',     center: [10, 62],   radius: 14.5, groundColor: '#F0C6DC', description: 'Southern cherry-blossom boardwalk lined with warm paper lanterns.' },
  { id: 'observatory_ridge',   name: 'Starlight Ridge',   center: [0, -68],   radius: 14.0, groundColor: '#B7B2E8', description: 'Elevated northern ridge with a towering crystal sundial.' },
];

export function getZoneAt(x: number, z: number): ZoneDef {
  let best = ZONES[0];
  let bestDist = Infinity;
  for (const zdef of ZONES) {
    const d = Math.hypot(x - zdef.center[0], z - zdef.center[1]) - zdef.radius * 0.35;
    if (d < bestDist) {
      bestDist = d;
      best = zdef;
    }
  }
  return best;
}
