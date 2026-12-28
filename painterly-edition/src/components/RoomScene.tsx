import React from 'react';
import { ActiveProp, DecorId, Particle, RoomId, RoomObjectsState, TimePhase } from '../types/pet';

interface RoomSceneProps {
  room: RoomId;
  timePhase: TimePhase;
  placedDecor: DecorId[];
  roomObjects: RoomObjectsState;
  activeProps: ActiveProp[];
  particles: Particle[];
  reducedMotion: boolean;
  onObjectClick: (objectId: string) => void;
  onStageClick: (x: number, y: number) => void;
  children: React.ReactNode;
}

const SKY_GRADIENTS: Record<TimePhase, [string, string, string]> = {
  morning: ['#FFE7DA', '#F4E5FF', '#FFF5E8'],
  day:     ['#D7E8FF', '#ECE4FF', '#FFF7EE'],
  sunset:  ['#FFC8BE', '#DFB6F6', '#FFE5BF'],
  night:   ['#564D8B', '#7669B3', '#A698D6'], // Soft cozy twilight lavender — never pitch black!
};

const ROOM_TINT: Record<TimePhase, { wall: string; wallLow: string; floor: string; floorLine: string; grassTop: string; grassBot: string }> = {
  morning: {
    wall: '#FFF5F0',
    wallLow: '#F5E9FB',
    floor: '#F1DFD2',
    floorLine: '#E2C9B9',
    grassTop: '#D2ECD3',
    grassBot: '#B4DFBD',
  },
  day: {
    wall: '#FAF5FF',
    wallLow: '#EFE7FA',
    floor: '#EEDFD8',
    floorLine: '#DFCBC2',
    grassTop: '#C9EBD0',
    grassBot: '#A8DDB8',
  },
  sunset: {
    wall: '#FCECE8',
    wallLow: '#EDDDF7',
    floor: '#E8D2CC',
    floorLine: '#D6BAB2',
    grassTop: '#C6DFC8',
    grassBot: '#9EC5A8',
  },
  night: {
    wall: '#D8CEF0',
    wallLow: '#C5B8E6',
    floor: '#B9ADD6',
    floorLine: '#A698C8',
    grassTop: '#96B8B9',
    grassBot: '#7B9AA4',
  },
};

export const RoomScene: React.FC<RoomSceneProps> = ({
  room,
  timePhase,
  placedDecor,
  roomObjects,
  activeProps,
  particles,
  reducedMotion,
  onObjectClick,
  onStageClick,
  children,
}) => {
  const sky = SKY_GRADIENTS[timePhase];
  const palette = ROOM_TINT[timePhase];
  const isNight = timePhase === 'night';
  const has = (id: DecorId) => placedDecor.includes(id);

  const handleBackgroundClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('[data-interactive="true"]')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    // Clamp to cozy walkable floor bounds
    const clampedX = Math.max(12, Math.min(88, xPct));
    const clampedY = Math.max(58, Math.min(84, yPct));
    onStageClick(clampedX, clampedY);
  };

  return (
    <div
      className={`room-stage room-${room} phase-${timePhase} ${reducedMotion ? 'reduced-motion' : ''}`}
      onClick={handleBackgroundClick}
      role="region"
      aria-label={`${room} living space`}
    >
      {/* Background Illustrated World */}
      <svg className="room-backdrop" viewBox="0 0 1200 680" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={sky[0]} />
            <stop offset="55%" stopColor={sky[1]} />
            <stop offset="100%" stopColor={sky[2]} />
          </linearGradient>
          <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.wall} />
            <stop offset="100%" stopColor={palette.wallLow} />
          </linearGradient>
          <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.floor} />
            <stop offset="100%" stopColor={palette.floorLine} />
          </linearGradient>
          <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.grassTop} />
            <stop offset="100%" stopColor={palette.grassBot} />
          </linearGradient>
          <radialGradient id="lampGlow" cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor="#FFE9A8" stopOpacity={roomObjects.lampOn ? (isNight ? '0.72' : '0.45') : '0'} />
            <stop offset="100%" stopColor="#FFE9A8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sunBeam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isNight ? '#DFDBFF' : '#FFF7DA'} stopOpacity={isNight ? '0.18' : '0.32'} />
            <stop offset="100%" stopColor={isNight ? '#DFDBFF' : '#FFF7DA'} stopOpacity="0" />
          </linearGradient>
        </defs>

        {room !== 'garden' ? (
          <>
            {/* Wall & Wainscoting */}
            <rect x="0" y="0" width="1200" height="405" fill="url(#wallGrad)" />
            {/* Subtle soft stripes on upper wall */}
            <g opacity={isNight ? '0.16' : '0.32'}>
              {[60, 180, 300, 420, 540, 660, 780, 900, 1020, 1140].map((x) => (
                <rect key={x} x={x} y="0" width="38" height="295" fill="#FFFFFF" />
              ))}
            </g>
            {/* Wainscot Trim */}
            <rect x="0" y="295" width="1200" height="110" fill={isNight ? '#B8AAE0' : '#E7DAF7'} opacity="0.65" />
            <rect x="0" y="291" width="1200" height="9" rx="4" fill="#FFFFFF" opacity="0.72" />
            {/* Baseboard */}
            <rect x="0" y="394" width="1200" height="16" fill="#FFFFFF" opacity="0.78" />

            {/* Cozy Floor */}
            <rect x="0" y="405" width="1200" height="275" fill="url(#floorGrad)" />
            {/* Soft Wood Floor Planks */}
            <g stroke={isNight ? '#9384BA' : '#D9BFB3'} strokeWidth="2" opacity="0.45">
              <line x1="0" y1="452" x2="1200" y2="452" />
              <line x1="0" y1="508" x2="1200" y2="508" />
              <line x1="0" y1="572" x2="1200" y2="572" />
              <line x1="0" y1="642" x2="1200" y2="642" />
              <line x1="220" y1="405" x2="165" y2="680" />
              <line x1="480" y1="405" x2="455" y2="680" />
              <line x1="740" y1="405" x2="765" y2="680" />
              <line x1="990" y1="405" x2="1045" y2="680" />
            </g>

            {/* Arched Pastel Window */}
            <g transform={room === 'bedroom' ? 'translate(455, 62)' : 'translate(470, 56)'}>
              <path d="M0 215 L0 110 A145 110 0 0 1 290 110 L290 215 Z" fill="#FFFFFF" opacity="0.95" />
              <path d="M14 205 L14 112 A131 98 0 0 1 276 112 L276 205 Z" fill="url(#skyGrad)" />
              {/* Clouds / Stars / Moon */}
              {isNight ? (
                <g>
                  <circle cx="205" cy="72" r="24" fill="#FFF7D6" />
                  <circle cx="215" cy="66" r="21" fill={sky[0]} />
                  <circle cx="72" cy="62" r="3" fill="#FFF9E6" />
                  <circle cx="110" cy="42" r="2.5" fill="#FFF9E6" />
                  <circle cx="150" cy="82" r="3.5" fill="#FFF9E6" />
                  <circle cx="92" cy="118" r="2.2" fill="#FFF9E6" />
                  <circle cx="235" cy="128" r="2.8" fill="#FFF9E6" />
                </g>
              ) : (
                <g>
                  <circle cx={timePhase === 'sunset' ? '205' : '90'} cy={timePhase === 'sunset' ? '130' : '68'} r="26" fill={timePhase === 'sunset' ? '#FFD49B' : '#FFF4C2'} />
                  <g fill="#FFFFFF" opacity="0.88">
                    <ellipse cx="165" cy="86" rx="34" ry="15" />
                    <circle cx="150" cy="76" r="14" />
                    <circle cx="176" cy="74" r="17" />
                    <ellipse cx="75" cy="140" rx="28" ry="12" />
                    <circle cx="66" cy="132" r="11" />
                  </g>
                </g>
              )}
              {/* Rolling pastel hills visible outside window */}
              <path d="M14 185 Q90 140 165 178 Q225 150 276 178 L276 205 L14 205 Z" fill={isNight ? '#6E669E' : '#BFE2C6'} />
              {/* Window Mullions */}
              <line x1="145" y1="14" x2="145" y2="205" stroke="#FFFFFF" strokeWidth="8" />
              <line x1="14" y1="126" x2="276" y2="126" stroke="#FFFFFF" strokeWidth="8" />
              {/* Window Sill */}
              <rect x="-12" y="206" width="314" height="16" rx="8" fill="#FFFFFF" />
              <rect x="-8" y="218" width="306" height="5" rx="2.5" fill="#D5C4EC" opacity="0.65" />
              {/* Soft Diagonal Window Curtains */}
              <path d="M-8 108 Q24 140 6 225 L-26 225 Q-22 150 -24 102 Z" fill={isNight ? '#9F8EC9' : '#DFCEF7'} opacity="0.9" />
              <path d="M298 108 Q266 140 284 225 L316 225 Q312 150 314 102 Z" fill={isNight ? '#9F8EC9' : '#DFCEF7'} opacity="0.9" />
            </g>

            {/* Diagonal Light Shaft from Window */}
            <polygon points="468,270 735,270 920,660 340,660" fill="url(#sunBeam)" pointerEvents="none" />

            {/* Star Rug (Custom Decor) */}
            {has('star_rug') && (
              <g transform="translate(600, 520)">
                <ellipse cx="0" cy="0" rx="285" ry="76" fill={isNight ? '#A492CE' : '#E5D6FA'} />
                <ellipse cx="0" cy="0" rx="255" ry="62" fill={isNight ? '#C8BCE7' : '#F8F2FF'} stroke="#FFFFFF" strokeWidth="3" strokeDasharray="10 10" />
                <path d="M0 -30 L8 -10 L30 -10 L12 4 L19 25 L0 12 L-19 25 L-12 4 L-30 -10 L-8 -10 Z" fill="#F2D27C" opacity="0.65" />
              </g>
            )}

            {/* Bedroom Specific Furniture */}
            {room === 'bedroom' && (
              <>
                {/* Plush Cloud Bed on Left */}
                <g transform="translate(115, 345)">
                  <rect x="0" y="60" width="295" height="90" rx="34" fill="#9E82D2" opacity="0.22" />
                  {/* Headboard */}
                  <path d="M18 110 Q18 18 90 24 Q146 -6 205 24 Q276 18 276 110 Z" fill={isNight ? '#B8A6DE' : '#E5D5FA'} stroke="#FFFFFF" strokeWidth="5" />
                  {/* Mattress & Blanket */}
                  <rect x="8" y="88" width="278" height="68" rx="26" fill="#FFFFFF" />
                  <path d="M8 116 Q70 98 150 118 Q230 96 286 116 L286 136 Q286 156 260 156 L34 156 Q8 156 8 136 Z" fill={isNight ? '#9D88D6' : '#C9B3F2'} />
                  {/* Star accents on blanket */}
                  <circle cx="80" cy="136" r="4" fill="#FFF3C6" />
                  <circle cx="155" cy="132" r="5" fill="#FFF3C6" />
                  <circle cx="222" cy="138" r="4" fill="#FFF3C6" />
                  {/* Two Cute Pillows */}
                  <rect x="34" y="68" width="96" height="40" rx="18" fill="#FFF7F2" stroke="#EDE0FB" strokeWidth="3" />
                  <rect x="162" y="68" width="96" height="40" rx="18" fill="#F2ECFF" stroke="#E5D9FB" strokeWidth="3" />
                </g>

                {/* Cute Pastel Bookshelf on Right */}
                <g transform="translate(885, 165)">
                  <rect x="0" y="0" width="185" height="248" rx="22" fill={isNight ? '#C8B9E8' : '#FBF2EB'} stroke="#FFFFFF" strokeWidth="6" />
                  <rect x="16" y="20" width="153" height="62" rx="10" fill={isNight ? '#B3A1D8' : '#EFE1F8'} />
                  <rect x="16" y="96" width="153" height="62" rx="10" fill={isNight ? '#B3A1D8' : '#EFE1F8'} />
                  <rect x="16" y="172" width="153" height="58" rx="10" fill={isNight ? '#B3A1D8' : '#EFE1F8'} />
                  {/* Books */}
                  <rect x="28" y="34" width="16" height="48" rx="4" fill="#C49AF0" />
                  <rect x="46" y="42" width="14" height="40" rx="4" fill="#F2A6C2" />
                  <rect x="62" y="30" width="18" height="52" rx="4" fill="#9AC5F0" />
                  <rect x="82" y="44" width="15" height="38" rx="4" fill="#F4D078" />
                  {/* Little sleeping star jar */}
                  <rect x="122" y="42" width="32" height="40" rx="10" fill="#FFF8DC" opacity="0.92" />
                  <circle cx="138" cy="60" r="6" fill="#F2C85B" />
                  {/* Second shelf books */}
                  <rect x="108" y="114" width="16" height="44" rx="4" fill="#A6D9BE" />
                  <rect x="126" y="108" width="18" height="50" rx="4" fill="#B598EE" />
                  <rect x="146" y="118" width="15" height="40" rx="4" fill="#F2AFC6" />
                </g>

                {/* Warm Lamp Halo */}
                <circle cx="812" cy="306" r="145" fill="url(#lampGlow)" />
              </>
            )}

            {/* Play Area Specific Furniture */}
            {room === 'playroom' && (
              <>
                {/* Pastel Garland Flags */}
                <g opacity="0.88">
                  <path d="M40 90 Q320 165 560 95 Q840 165 1160 88" stroke="#FFFFFF" strokeWidth="4" fill="none" />
                  {[
                    [110, 114, '#EBB1CC'],
                    [190, 130, '#C5A8F5'],
                    [275, 138, '#F6DA8D'],
                    [360, 132, '#A9D6EC'],
                    [445, 116, '#EBB1CC'],
                    [730, 116, '#B5DEC8'],
                    [820, 132, '#C5A8F5'],
                    [910, 136, '#F6DA8D'],
                    [1000, 126, '#EBB1CC'],
                    [1085, 108, '#A9D6EC'],
                  ].map(([x, y, c], i) => (
                    <polygon key={i} points={`${Number(x) - 18},${Number(y) - 6} ${Number(x) + 18},${Number(y) - 6} ${x},${Number(y) + 30}`} fill={String(c)} />
                  ))}
                </g>
                {/* Cute Wooden Toy Shelf */}
                <g transform="translate(95, 255)">
                  <rect x="0" y="0" width="235" height="158" rx="20" fill={isNight ? '#C9BBE6' : '#F9EDE2'} stroke="#FFFFFF" strokeWidth="6" />
                  <rect x="18" y="20" width="199" height="52" rx="10" fill={isNight ? '#B1A0D6' : '#EDE0F5'} />
                  <rect x="18" y="88" width="199" height="52" rx="10" fill={isNight ? '#B1A0D6' : '#EDE0F5'} />
                  {/* Blocks */}
                  <rect x="34" y="38" width="32" height="32" rx="7" fill="#F2AFC6" />
                  <rect x="70" y="42" width="28" height="28" rx="7" fill="#F5D37C" />
                  <rect x="102" y="34" width="34" height="36" rx="7" fill="#9BC9EE" />
                  <circle cx="176" cy="52" r="20" fill="#B798EE" />
                  {/* Plush bunny/cat */}
                  <circle cx="72" cy="118" r="19" fill="#FFF7F2" />
                  <ellipse cx="62" cy="96" rx="6" ry="14" fill="#FFF7F2" />
                  <ellipse cx="82" cy="96" rx="6" ry="14" fill="#FFF7F2" />
                  <circle cx="66" cy="118" r="2.5" fill="#4B3B6B" />
                  <circle cx="78" cy="118" r="2.5" fill="#4B3B6B" />
                </g>
                {/* Soft Foam Play Mat under rug area */}
                <rect x="260" y="446" width="680" height="175" rx="46" fill={isNight ? '#AEA0D4' : '#F2E8FF'} opacity="0.58" />
                {/* Cute Pastel Chalkboard / Easel on right */}
                <g transform="translate(930, 215)">
                  <line x1="25" y1="150" x2="8" y2="225" stroke="#DFC3B0" strokeWidth="10" strokeLinecap="round" />
                  <line x1="125" y1="150" x2="142" y2="225" stroke="#DFC3B0" strokeWidth="10" strokeLinecap="round" />
                  <rect x="0" y="0" width="150" height="156" rx="18" fill="#FFFFFF" stroke="#E5C9B6" strokeWidth="7" />
                  <rect x="14" y="14" width="122" height="128" rx="10" fill={isNight ? '#7E72AD' : '#EFE7FA'} />
                  {/* Cute doodle stars & heart drawn by Zumi & Ken */}
                  <path d="M52 72 C42 56, 26 68, 52 92 C78 68, 62 56, 52 72 Z" fill="#F29EC2" opacity="0.85" />
                  <circle cx="102" cy="60" r="10" fill="#F6D678" opacity="0.9" />
                  <path d="M40 112 Q75 96 112 114" stroke="#8C6EE0" strokeWidth="5" fill="none" strokeLinecap="round" />
                </g>
              </>
            )}

            {/* Shared Wall Fairy Lights Decor */}
            {has('fairy_lights') && (
              <g>
                <path d="M0 44 Q200 108 420 50 Q640 102 840 48 Q1040 104 1200 44" stroke="#C5B0E4" strokeWidth="2.5" fill="none" />
                {[65, 145, 235, 330, 415, 515, 620, 725, 835, 945, 1045, 1140].map((x, idx) => {
                  const y = idx % 2 === 0 ? 74 : 62;
                  return (
                    <g key={x}>
                      <circle cx={x} cy={y} r={isNight ? 13 : 8} fill="#FFE9A3" opacity={isNight ? '0.45' : '0.32'} />
                      <circle cx={x} cy={y} r="4.5" fill="#FFF8DC" />
                    </g>
                  );
                })}
              </g>
            )}
          </>
        ) : (
          /* === MOONLIT GARDEN === */
          <>
            <rect x="0" y="0" width="1200" height="390" fill="url(#skyGrad)" />
            {/* Sun or Moon */}
            {isNight ? (
              <g>
                <circle cx="940" cy="108" r="46" fill="#FFF7D4" />
                <circle cx="958" cy="94" r="40" fill={sky[0]} />
                {[[180, 65], [310, 112], [470, 58], [620, 102], [770, 52], [1080, 78], [130, 140]].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r={i % 2 === 0 ? 3.5 : 2.5} fill="#FFFBE8" opacity="0.9" />
                ))}
              </g>
            ) : (
              <g>
                <circle cx={timePhase === 'sunset' ? '920' : '240'} cy={timePhase === 'sunset' ? '220' : '118'} r="54" fill={timePhase === 'sunset' ? '#FFD09A' : '#FFF4BF'} opacity="0.92" />
                <g fill="#FFFFFF" opacity="0.82">
                  <ellipse cx="420" cy="110" rx="68" ry="26" />
                  <circle cx="385" cy="96" r="24" />
                  <circle cx="430" cy="88" r="30" />
                  <ellipse cx="880" cy="135" rx="58" ry="22" />
                  <circle cx="855" cy="122" r="22" />
                </g>
              </g>
            )}
            {/* Distant Soft Lavender Hills */}
            <path d="M0 320 Q210 210 470 295 Q760 190 1050 285 Q1130 250 1200 280 L1200 420 L0 420 Z" fill={isNight ? '#8E84BA' : '#E2D4F7'} />
            <path d="M0 350 Q310 265 620 330 Q920 250 1200 325 L1200 440 L0 440 Z" fill={isNight ? '#7E9E9D' : '#C9E7D0'} />
            {/* Cozy White Garden Fence */}
            <g fill={isNight ? '#E7E0F6' : '#FFFFFF'} opacity="0.92">
              <rect x="0" y="344" width="1200" height="10" />
              <rect x="0" y="376" width="1200" height="10" />
              {Array.from({ length: 18 }).map((_, i) => (
                <path key={i} d={`M${i * 70 + 18} 398 L${i * 70 + 18} 326 L${i * 70 + 30} 312 L${i * 70 + 42} 326 L${i * 70 + 42} 398 Z`} />
              ))}
            </g>
            {/* Meadow Grass */}
            <rect x="0" y="388" width="1200" height="292" fill="url(#grassGrad)" />
            {/* Curved Stone Stepping Path */}
            <g fill={isNight ? '#CFC7E6' : '#F6EEE6'} opacity="0.9">
              <ellipse cx="600" cy="430" rx="54" ry="18" />
              <ellipse cx="578" cy="482" rx="64" ry="20" />
              <ellipse cx="614" cy="542" rx="74" ry="22" />
              <ellipse cx="592" cy="614" rx="88" ry="24" />
            </g>
            {/* Soft Lavender Bushes */}
            {[[110, 398], [215, 412], [990, 410], [1100, 396]].map(([bx, by], i) => (
              <g key={i}>
                <ellipse cx={bx} cy={by} rx="64" ry="34" fill={isNight ? '#6E8F8E' : '#96CCA6'} />
                {[ -32, -16, 0, 16, 32 ].map((dx, j) => (
                  <ellipse key={j} cx={bx + dx} cy={by - 18 + (j % 2) * 8} rx="7" ry="16" fill={isNight ? '#A48FE0' : '#A987EA'} />
                ))}
              </g>
            ))}
            {/* Picnic Blanket Decor */}
            {has('picnic_basket') && (
              <g transform="translate(210, 500)">
                <polygon points="0,36 180,0 295,62 95,108" fill="#FFF8F2" stroke="#D9C5F5" strokeWidth="4" />
                <polygon points="40,28 110,14 215,74 140,94" fill="#E9DCF9" opacity="0.68" />
                <polygon points="90,18 140,8 250,64 195,80" fill="#F8D8E6" opacity="0.52" />
              </g>
            )}
            {/* Moon Lanterns Decor */}
            {has('flower_lantern') && (
              <>
                {[420, 780].map((lx) => (
                  <g key={lx} transform={`translate(${lx}, 340)`}>
                    <line x1="0" y1="0" x2="0" y2="90" stroke="#A690CE" strokeWidth="6" strokeLinecap="round" />
                    <circle cx="0" cy="14" r={isNight ? 36 : 20} fill="#FFE9A3" opacity={isNight ? '0.42' : '0.25'} />
                    <ellipse cx="0" cy="14" rx="16" ry="20" fill="#FFF4CC" stroke="#E5B95C" strokeWidth="2.5" />
                  </g>
                ))}
              </>
            )}
            {/* Garden Fairy Lights */}
            {has('fairy_lights') && (
              <g>
                <path d="M0 165 Q300 225 600 180 Q900 230 1200 160" stroke="#C5B0E4" strokeWidth="2.5" fill="none" />
                {[120, 240, 360, 480, 600, 720, 840, 960, 1080].map((x) => (
                  <g key={x}>
                    <circle cx={x} cy={195} r={isNight ? 13 : 8} fill="#FFE9A3" opacity={isNight ? '0.48' : '0.32'} />
                    <circle cx={x} cy={195} r="4.5" fill="#FFF8DC" />
                  </g>
                ))}
              </g>
            )}
          </>
        )}
      </svg>

      {/* === INTERACTIVE ROOM OBJECTS (Clickable!) === */}
      {room === 'bedroom' && (
        <>
          <button
            type="button"
            data-interactive="true"
            className={`room-obj obj-lamp ${roomObjects.lampOn ? 'is-on' : ''}`}
            onClick={() => onObjectClick('lamp')}
            title={roomObjects.lampOn ? 'Switch lamp off' : 'Switch lamp on'}
            aria-label={roomObjects.lampOn ? 'Switch crescent lamp off' : 'Switch crescent lamp on'}
          >
            <span className="obj-emoji">🌙</span>
            <span className="obj-tag">{roomObjects.lampOn ? 'Glow On' : 'Lamp Off'}</span>
          </button>

          <button
            type="button"
            data-interactive="true"
            className="room-obj obj-plushie"
            onClick={() => onObjectClick('plushie')}
            title="Squeeze the star plushie"
            aria-label="Squeeze the star plushie"
          >
            <span className="obj-emoji">🧸</span>
          </button>

          {has('plant_pot') && (
            <button
              type="button"
              data-interactive="true"
              className="room-obj obj-plant"
              onClick={() => onObjectClick('plant')}
              title="Rustle the leafy plant"
              aria-label="Rustle the leafy plant"
            >
              <span className="obj-emoji">🪴</span>
            </button>
          )}

          {has('moon_pillow') && (
            <button
              type="button"
              data-interactive="true"
              className="room-obj obj-moon-pillow"
              onClick={() => onObjectClick('pillow')}
              title="Fluff the moon pillow"
              aria-label="Fluff the moon pillow"
            >
              <span className="obj-emoji">🥐</span>
              <span className="obj-tag">Fluff</span>
            </button>
          )}

          {has('music_box') && (
            <button
              type="button"
              data-interactive="true"
              className={`room-obj obj-music ${roomObjects.musicPlaying ? 'is-on' : ''}`}
              onClick={() => onObjectClick('music_box')}
              title="Play music box chime"
              aria-label="Play music box chime"
            >
              <span className="obj-emoji">🎵</span>
              <span className="obj-tag">{roomObjects.musicPlaying ? 'Playing' : 'Chime'}</span>
            </button>
          )}
        </>
      )}

      {room === 'playroom' && (
        <>
          {has('cardboard_box') && (
            <button
              type="button"
              data-interactive="true"
              className="room-obj obj-box"
              onClick={() => onObjectClick('box')}
              title="Tap Ken's favorite cardboard box!"
              aria-label="Tap cardboard box"
            >
              <span className="obj-emoji">📦</span>
              <span className="obj-tag">Ken's Box</span>
            </button>
          )}

          <button
            type="button"
            data-interactive="true"
            className="room-obj obj-yarn"
            onClick={() => onObjectClick('yarn')}
            title="Bounce the yarn ball"
            aria-label="Bounce the yarn ball"
          >
            <span className="obj-emoji">🧶</span>
          </button>

          {has('cushion_stack') && (
            <button
              type="button"
              data-interactive="true"
              className="room-obj obj-cushions"
              onClick={() => onObjectClick('pillow')}
              title="Jump on the cloud cushions"
              aria-label="Cloud cushions"
            >
              <span className="obj-emoji">☁️</span>
            </button>
          )}

          {has('plant_pot') && (
            <button
              type="button"
              data-interactive="true"
              className="room-obj obj-plant-play"
              onClick={() => onObjectClick('plant')}
              title="Admire the sprout planter"
              aria-label="Sprout planter"
            >
              <span className="obj-emoji">🪴</span>
            </button>
          )}
        </>
      )}

      {room === 'garden' && (
        <>
          <button
            type="button"
            data-interactive="true"
            className="room-obj obj-watering"
            onClick={() => onObjectClick('watering_can')}
            title="Water the moonflowers!"
            aria-label="Water the moonflowers"
          >
            <span className="obj-emoji">🚿</span>
            <span className="obj-tag">Water</span>
          </button>

          <button
            type="button"
            data-interactive="true"
            className="room-obj obj-flowers"
            onClick={() => onObjectClick('flowers')}
            title="Bloom the lavender flowers"
            aria-label="Lavender flower patch"
          >
            <span className="obj-emoji">
              {roomObjects.flowersBloomed === 0 ? '🌱' : roomObjects.flowersBloomed === 1 ? '🌷' : roomObjects.flowersBloomed === 2 ? '🌸' : '💐'}
            </span>
          </button>

          <button
            type="button"
            data-interactive="true"
            className="room-obj obj-fountain"
            onClick={() => onObjectClick('fountain')}
            title="Splash the garden birdbath"
            aria-label="Garden birdbath fountain"
          >
            <span className="obj-emoji">⛲</span>
            <span className="obj-tag">Splash</span>
          </button>
        </>
      )}

      {/* Ambient Floating Garden Critters */}
      {room === 'garden' && !reducedMotion && (
        <div className="ambient-layer" aria-hidden="true">
          {isNight ? (
            <>
              <span className="firefly f1" />
              <span className="firefly f2" />
              <span className="firefly f3" />
              <span className="firefly f4" />
              <span className="firefly f5" />
            </>
          ) : (
            <>
              <span className="butterfly b1">🦋</span>
              <span className="butterfly b2">✨</span>
              <span className="butterfly b3">🌸</span>
            </>
          )}
        </div>
      )}

      {/* Active Dropped Foods & Toys */}
      {activeProps.map((prop) => (
        <div
          key={prop.id}
          className={`active-prop prop-${prop.kind}`}
          style={{ left: `${prop.x}%`, top: `${prop.y}%` }}
          aria-label={prop.label}
        >
          <span className="prop-emoji">{prop.emoji}</span>
          <span className="prop-shadow" />
        </div>
      ))}

      {/* Characters Layer */}
      {children}

      {/* Floating Particles (Hearts, Sparkles, ZZZ, Void Energy, Bubbles) */}
      <div className="particles-layer" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className={`particle particle-${p.kind}`}
            style={
              {
                left: `${p.x}%`,
                top: `${p.y}%`,
                fontSize: `${p.size}px`,
                '--dx': `${p.dx}px`,
                '--dy': `${p.dy}px`,
                color: p.color,
              } as React.CSSProperties
            }
          >
            {p.emoji ?? (p.kind === 'void' ? '✦' : p.kind === 'bubble' ? '○' : '✦')}
          </span>
        ))}
      </div>

      {/* Gentle room click hint */}
      <div className="stage-hint" aria-hidden="true">
        Tap pets to cuddle · Tap objects or floor to explore
      </div>
    </div>
  );
};
