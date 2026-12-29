import { X } from 'lucide-react';
import { ZONES, type ZoneId } from '../game/world/ZoneRegistry';
import { CHOCOLATES, STAR_SHARDS } from '../game/world/InteractablesRegistry';
import { STRUCTURES } from '../game/world/StructureRegistry';
import { LAKE_CENTER_X, LAKE_CENTER_Z, LAKE_SHORE_RADIUS, WORLD_HALF_SIZE } from '../game/world/TerrainHeightfield';

export interface WorldMapPositions {
  playerX: number;
  playerZ: number;
  zumiX: number;
  zumiZ: number;
  kenX: number;
  kenZ: number;
  collectedChocolates: ReadonlySet<number>;
  collectedShards: ReadonlySet<number>;
}

interface WorldMapModalProps {
  open: boolean;
  positions: WorldMapPositions;
  onClose: () => void;
  onFastTravel: (zoneId: ZoneId, label: string, x: number, z: number) => void;
}

const SIZE = 460;
const PAD = 24;

function toSvg(x: number, z: number): [number, number] {
  const span = WORLD_HALF_SIZE * 2;
  const usable = SIZE - PAD * 2;
  return [
    PAD + ((x + WORLD_HALF_SIZE) / span) * usable,
    PAD + ((z + WORLD_HALF_SIZE) / span) * usable,
  ];
}

/** Safe scenic trailhead spots so fast-travel never drops you inside a wall, fountain, or lake. */
const ZONE_SPAWN: Record<ZoneId, [number, number]> = {
  meadow: [0, 3.2],
  home: [-10.8, -6.2],
  pond: [9.8, 13.6],
  garden: [-11.0, 12.6],
  woodland: [14.0, -7.8],
  lookout: [0, -17.8],
  cocoa_meadow: [-30.0, 26.2],
  crystal_grotto: [35.0, -21.0],
  starlight_orchard: [-25.5, -26.5],
  cloudberry_hill: [54.5, 29.0],
  moonlight_waterfall: [-51.5, -10.5],
  blossom_grove: [10.0, 56.5],
  observatory_ridge: [0, -60.5],
};

export function WorldMapModal({ open, positions, onClose, onFastTravel }: WorldMapModalProps) {
  if (!open) return null;

  const [lx, lz] = toSvg(LAKE_CENTER_X, LAKE_CENTER_Z);
  const lakeR = (LAKE_SHORE_RADIUS / (WORLD_HALF_SIZE * 2)) * (SIZE - PAD * 2);
  const [px, pz] = toSvg(positions.playerX, positions.playerZ);
  const [zx, zz] = toSvg(positions.zumiX, positions.zumiZ);
  const [kx, kz] = toSvg(positions.kenX, positions.kenZ);

  return (
    <div className="lw-map-backdrop" onClick={onClose}>
      <div className="lw-map-card" onClick={(e) => e.stopPropagation()}>
        <div className="lw-map-head">
          <div>
            <strong>Valley Map</strong>
            <span className="lw-map-sub">Click any zone to travel there</span>
          </div>
          <button type="button" className="lw-journal-close" onClick={onClose} aria-label="Close map">
            <X size={16} />
          </button>
        </div>

        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="lw-map-svg" role="img" aria-label="Interactive map of Zumi and Ken's valley">
          {/* Soft valley base */}
          <rect x="6" y="6" width={SIZE - 12} height={SIZE - 12} rx="22" fill="#e6f1d9" stroke="rgba(40,62,48,0.16)" strokeWidth="2" />

          {/* Subtle outer compass ring */}
          <circle cx={SIZE / 2} cy={SIZE / 2} r={(88 / (WORLD_HALF_SIZE * 2)) * (SIZE - PAD * 2)} fill="none" stroke="rgba(64,92,68,0.18)" strokeDasharray="5 6" strokeWidth="1.5" />

          {/* Zone soft color pools (clickable fast-travel!) */}
          {ZONES.map((zdef) => {
            const [cx, cz] = toSvg(zdef.center[0], zdef.center[1]);
            const r = Math.max(20, (zdef.radius / (WORLD_HALF_SIZE * 2)) * (SIZE - PAD * 2));
            const [tx, tz] = ZONE_SPAWN[zdef.id];
            return (
              <g
                key={zdef.id}
                className="lw-map-zone"
                onClick={() => onFastTravel(zdef.id, zdef.name, tx, tz)}
              >
                <circle cx={cx} cy={cz} r={r} fill={zdef.groundColor} fillOpacity="0.46" stroke="rgba(40,62,48,0.22)" strokeWidth="1.2" />
                <text x={cx} y={cz + r + 11} textAnchor="middle" className="lw-map-label">
                  {zdef.name}
                </text>
              </g>
            );
          })}

          {/* Crystal Lake */}
          <circle cx={lx} cy={lz} r={lakeR} fill="#6ec4e2" fillOpacity="0.82" stroke="#3e95b8" strokeWidth="1.6" />
          <text x={lx} y={lz + 4} textAnchor="middle" className="lw-map-lake-label">Lake</text>

          {/* 4 Explorable Structures */}
          {STRUCTURES.map((s) => {
            const [sx, sz] = toSvg(s.cx, s.cz);
            const w = Math.max(8, (s.width / (WORLD_HALF_SIZE * 2)) * (SIZE - PAD * 2));
            const d = Math.max(8, (s.depth / (WORLD_HALF_SIZE * 2)) * (SIZE - PAD * 2));
            return (
              <rect
                key={s.id}
                x={sx - w / 2}
                y={sz - d / 2}
                width={w}
                height={d}
                rx="3"
                fill="#8c5f48"
                stroke="#fff7ee"
                strokeWidth="1.2"
              />
            );
          })}

          {/* Uncollected Chocolates */}
          {CHOCOLATES.map((c) => {
            if (positions.collectedChocolates.has(c.id)) return null;
            const [cx, cz] = toSvg(c.x, c.z);
            return <circle key={`mc-${c.id}`} cx={cx} cy={cz} r="3.4" fill="#6b341e" stroke="#ffe4b5" strokeWidth="1" />;
          })}

          {/* Uncollected Star Shards */}
          {STAR_SHARDS.map((s) => {
            if (positions.collectedShards.has(s.id)) return null;
            const [sx, sz] = toSvg(s.x, s.z);
            return <circle key={`ms-${s.id}`} cx={sx} cy={sz} r="3.2" fill="#ffd95a" stroke="#7c5618" strokeWidth="0.9" />;
          })}

          {/* Live Companion Markers */}
          <circle cx={zx} cy={zz} r="5.6" fill="#8a5cf5" stroke="#ffffff" strokeWidth="1.8" />
          <circle cx={kx} cy={kz} r="5.6" fill="#1e1538" stroke="#e4d4ff" strokeWidth="1.8" />
          {/* Player Marker */}
          <circle cx={px} cy={pz} r="6.4" fill="#ff7c52" stroke="#ffffff" strokeWidth="2.2" />

          {/* Simple N compass mark */}
          <text x={SIZE / 2} y="20" textAnchor="middle" className="lw-map-north">N</text>
        </svg>

        <div className="lw-map-legend">
          <span><i style={{ background: '#ff7c52' }} /> You</span>
          <span><i style={{ background: '#8a5cf5' }} /> Zumi</span>
          <span><i style={{ background: '#1e1538' }} /> Ken</span>
          <span><i style={{ background: '#6b341e' }} /> Chocolates</span>
          <span><i style={{ background: '#ffd95a' }} /> Shards</span>
        </div>
      </div>
    </div>
  );
}
