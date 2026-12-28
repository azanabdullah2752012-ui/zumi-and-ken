/**
 * Six connected blockout zones of the Milestone 1 Sanctuary Valley.
 */
export type ZoneId = 'home' | 'meadow' | 'pond' | 'garden' | 'woodland' | 'lookout';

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
  { id: 'lookout',  name: 'Scenic Lookout', center: [0, -21],  radius: 7.5,  groundColor: '#B5C99A', description: 'Gentle north ridge overlooking the valley.' },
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
