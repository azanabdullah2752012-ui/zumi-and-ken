import React, { useId } from 'react';
import { PetAnimState } from '../../types/pet';
import { useRigPose } from './useRigPose';

interface KenRigProps {
  animState: PetAnimState;
  isBlinking: boolean;
  lookDir: -1 | 0 | 1;
  reducedMotion: boolean;
  size?: number;
}

export const KenRig: React.FC<KenRigProps> = ({
  animState,
  isBlinking,
  lookDir,
  reducedMotion,
  size = 220,
}) => {
  const uid = useId().replace(/:/g, '');
  const p = useRigPose(animState, 'ken', isBlinking, lookDir, reducedMotion);

  const obsidian = '#110C1D';
  const obsidianMid = '#1D1430';
  const obsidianDeep = '#090611';
  const rim = '#9D62FF';
  const silver = '#E2DAF8';
  const silverShade = '#B8A8E2';
  const eyeClipId = `ken-eye-${uid}`;
  const eyeScaleY = Math.max(0.05, Math.min(1.22, p.eyeOpen));

  return (
    <svg
      width={size}
      height={size * 0.96}
      viewBox="0 0 285 270"
      overflow="visible"
      className="rig-svg rig-ken"
      role="img"
      aria-label={`Ken animated (${animState})`}
    >
      <defs>
        <linearGradient id={`kenBody-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={obsidianMid} />
          <stop offset="55%" stopColor={obsidian} />
          <stop offset="100%" stopColor={obsidianDeep} />
        </linearGradient>
        <linearGradient id={`kenIris-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6520FF" />
          <stop offset="52%" stopColor="#B86BFF" />
          <stop offset="100%" stopColor="#F4E3FF" />
        </linearGradient>
        <linearGradient id={`kenWing-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E6C9FF" stopOpacity="0.96" />
          <stop offset="48%" stopColor="#9442FF" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#42178A" stopOpacity="0.22" />
        </linearGradient>
        <radialGradient id={`kenFlame-${uid}`} cx="48%" cy="62%" r="56%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="38%" stopColor="#D188FF" />
          <stop offset="72%" stopColor="#8F3BFF" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#5D16C4" stopOpacity="0" />
        </radialGradient>
        <clipPath id={eyeClipId}>
          <ellipse cx="0" cy="0" rx="13" ry={(p.eyeStyle === 'smug' ? 7.6 : 11) * eyeScaleY} />
        </clipPath>
      </defs>

      {/* Contact Shadow */}
      <ellipse
        cx="142"
        cy="236"
        rx={62 * p.shadowScale}
        ry={11 * p.shadowScale}
        fill="#1E1038"
        opacity={p.shadowOpacity}
      />

      {/* === ROOT BONE === */}
      <g transform={`translate(${p.bodyX}, ${p.bodyY})`}>
        {/* === SLEEK AGILE WILDCAT / LYNX TORSO PIVOT === */}
        <g transform={`translate(142, 174) rotate(${p.bodyTilt}) scale(${p.breathScaleX}, ${p.breathScaleY})`}>
          {/* === RADIANT CRYSTALLINE VIOLET ENERGY WINGS (Reference 2!) === */}
          {p.wingSpread > 0.04 && (
            <g opacity={Math.min(1, p.wingSpread)}>
              {/* Left wing */}
              <g transform={`translate(-16, -34) scale(${0.42 + p.wingSpread * 0.68}) rotate(${-12 - p.wingSpread * 18})`}>
                <path
                  d="M0,14 L-96,-60 L-58,-22 L-108,-26 L-56,4 L-84,22 L-40,22 L-56,46 L-12,26 Z"
                  fill={`url(#kenWing-${uid})`}
                  stroke="#EED9FF"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path d="M-4,12 L-72,-38 M-8,16 L-76,-12 M-10,20 L-54,18" stroke="#FFFFFF" strokeWidth="1.1" opacity="0.65" />
              </g>
              {/* Right wing */}
              <g transform={`translate(16, -34) scale(${0.42 + p.wingSpread * 0.68}) rotate(${12 + p.wingSpread * 18})`}>
                <path
                  d="M0,14 L96,-60 L58,-22 L108,-26 L56,4 L84,22 L40,22 L56,46 L12,26 Z"
                  fill={`url(#kenWing-${uid})`}
                  stroke="#EED9FF"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path d="M4,12 L72,-38 M8,16 L76,-12 M10,20 L54,18" stroke="#FFFFFF" strokeWidth="1.1" opacity="0.65" />
              </g>
            </g>
          )}

          {/* === 4-SEGMENT SMOOTH SLENDER S-CURVE TAIL + SWIRLING VIOLET FLAME PLUME === */}
          <g transform={`translate(28, 8) rotate(${p.tail[0]})`}>
            <path d="M-2,-6.5 Q24,-8.5 38,-1 Q24,7.5 -2,6.5 Z" fill={`url(#kenBody-${uid})`} stroke={rim} strokeWidth="1.7" />
            <g transform={`translate(34, -2) rotate(${-26 + p.tail[1] * 0.85})`}>
              <path d="M-2,-5.5 Q22,-7.5 36,-1 Q22,6 -2,5.5 Z" fill={`url(#kenBody-${uid})`} stroke={rim} strokeWidth="1.7" />
              <g transform={`translate(32, -1) rotate(${-32 + p.tail[2] * 0.92})`}>
                <path d="M-2,-4.5 Q20,-6.5 34,-1 Q20,5 -2,4.5 Z" fill={`url(#kenBody-${uid})`} stroke={rim} strokeWidth="1.7" />
                {/* Swirling violet energy flame tip */}
                <g transform={`translate(30, -1) scale(${p.flameScale}) rotate(${p.tail[3] * 0.65})`}>
                  <ellipse cx="18" cy="0" rx="28" ry="22" fill={`url(#kenFlame-${uid})`} opacity="0.82" />
                  <path
                    d="M-3,8 C4,-18 28,-32 42,-8 C30,-8 36,6 18,16 C6,22 0,16 -3,8 Z"
                    fill="#B766FF"
                    stroke="#F7EDFF"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M4,6 C10,-12 22,-18 28,-2 C18,-2 20,8 8,10 Z"
                    fill="#FAF2FF"
                  />
                </g>
              </g>
            </g>
          </g>

          {/* FAR BACK LEG */}
          <g transform={`translate(18, 14) rotate(${p.backFar.upper})`}>
            <path d="M-8,-6 L-6,30 L7,30 L10,-6 Z" fill={obsidianDeep} stroke={rim} strokeWidth="1.3" />
            <g transform={`translate(0, 28) rotate(${p.backFar.lower})`}>
              <ellipse cx="0" cy="14" rx="9" ry="6.5" fill={silverShade} stroke={obsidian} strokeWidth="1.6" />
            </g>
          </g>

          {/* FAR FRONT LEG */}
          <g transform={`translate(-22, 12) rotate(${p.frontFar.upper})`}>
            <path d="M-7,-6 L-6,30 L6,30 L8,-6 Z" fill={obsidianDeep} stroke={rim} strokeWidth="1.3" />
            <g transform={`translate(0, 28) rotate(${p.frontFar.lower})`}>
              <ellipse cx="0" cy="14" rx="8.5" ry="6.5" fill={silverShade} stroke={obsidian} strokeWidth="1.6" />
            </g>
          </g>

          {/* SLEEK NARROW OBSIDIAN TORSO */}
          <path
            d="M-31,-18 C-36,12 -24,38 4,36 C32,34 40,14 34,-12 C28,-36 -26,-36 -31,-18 Z"
            fill={`url(#kenBody-${uid})`}
            stroke={rim}
            strokeWidth="2"
          />

          {/* ELONGATED 4-POINT SILVER-LAVENDER SHOULDER & FLANK STAR MARKINGS (Reference 2!) */}
          <path d="M16,-6 L19.5,3 L27.5,6.5 L19.5,10 L16,19 L12.5,10 L4.5,6.5 L12.5,3 Z" fill={silver} opacity="0.95" />
          <path d="M-2,12 L0,16.5 L4.5,18.5 L0,20.5 L-2,25 L-4,20.5 L-8.5,18.5 L-4,16.5 Z" fill={silverShade} opacity="0.82" />

          {/* NEAR BACK LEG */}
          <g transform={`translate(14, 15) rotate(${p.backNear.upper})`}>
            <path d="M-10,-8 C-15,12 -10,26 -4,34 L9,34 C13,20 13,4 9,-8 Z" fill={`url(#kenBody-${uid})`} stroke={rim} strokeWidth="1.7" />
            <path d="M-1,4 L1.2,9 L6,11 L1.2,13 L-1,18 L-3.2,13 L-8,11 L-3.2,9 Z" fill={silver} opacity="0.88" />
            <g transform={`translate(2, 30) rotate(${p.backNear.lower})`}>
              <ellipse cx="-1" cy="12" rx="10" ry="7.2" fill={silver} stroke={obsidian} strokeWidth="1.8" />
            </g>
          </g>

          {/* NEAR FRONT LEG */}
          <g transform={`translate(-18, 13) rotate(${p.frontNear.upper})`}>
            <path d="M-7.5,-6 L-7,32 L7.5,32 L8,-6 Z" fill={`url(#kenBody-${uid})`} stroke={rim} strokeWidth="1.7" />
            <g transform={`translate(0, 30) rotate(${p.frontNear.lower})`}>
              <ellipse cx="-1" cy="12" rx="9.5" ry="7" fill={silver} stroke={obsidian} strokeWidth="1.8" />
            </g>
          </g>

          {/* SHARP CASCADING SPIKY SILVER-LAVENDER CHEST RUFF */}
          <path
            d="M-36,-20 L-26,6 L-14,-2 L-6,22 L4,4 L12,18 L18,-4 L32,-20 Z"
            fill={silver}
            stroke={obsidian}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M-18,0 L-6,14 L4,-2 L12,10" fill="none" stroke={silverShade} strokeWidth="2.4" opacity="0.7" />

          {/* === HEAD PIVOT (Angular Lynx/Fennec Silhouette + Extra-Long Ears!) === */}
          <g transform={`translate(${-5 + p.headX}, ${-44 + p.headY}) rotate(${p.headTilt})`}>
            {/* LEFT EXTRA-LONG SHARP SWEPT-BACK FENNEC/LYNX EAR */}
            <g transform={`translate(-30, -28) rotate(${-32 + p.earLeft})`}>
              <path
                d="M-14,18 L-22,-74 Q16,-44 24,14 Z"
                fill={`url(#kenBody-${uid})`}
                stroke={rim}
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <path d="M-8,12 L-13,-56 Q9,-30 16,10 Z" fill={silver} opacity="0.96" />
              {/* Billowing spiky inner ear plume */}
              <path d="M-14,-22 L-34,-12 L-20,0 L-30,10 L-12,12" fill={silver} stroke={obsidian} strokeWidth="1.6" strokeLinejoin="round" />
            </g>

            {/* RIGHT EXTRA-LONG SHARP SWEPT-BACK FENNEC/LYNX EAR */}
            <g transform={`translate(26, -28) rotate(${32 + p.earRight})`}>
              <path
                d="M-24,14 L22,-74 L14,18 Z"
                fill={`url(#kenBody-${uid})`}
                stroke={rim}
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <path d="M-16,10 L13,-56 L8,12 Z" fill={silver} opacity="0.96" />
              <path d="M14,-22 L34,-12 L20,0 L30,10 L12,12" fill={silver} stroke={obsidian} strokeWidth="1.6" strokeLinejoin="round" />
            </g>

            {/* SHARP FEATHERY HORIZONTAL CHEEK FLARES */}
            <path
              d="M-34,0 L-72,-10 L-50,4 L-76,12 L-48,20 L-62,28 L-34,26 L-28,10 Z"
              fill={silver}
              stroke={obsidian}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M34,0 L72,-10 L50,4 L76,12 L48,20 L62,28 L34,26 L28,10 Z"
              fill={silver}
              stroke={obsidian}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />

            {/* ANGULAR OBSIDIAN HEAD */}
            <path
              d="M-42,2 C-44,-30 -24,-44 0,-44 C24,-44 44,-30 42,2 C38,26 18,34 0,34 C-18,34 -38,26 -42,2 Z"
              fill={`url(#kenBody-${uid})`}
              stroke={rim}
              strokeWidth="2.2"
            />

            {/* Crisp silver lower chin tip */}
            <path d="M-16,25 Q0,14 16,25 Q9,33 0,34 Q-9,33 -16,25 Z" fill={silver} opacity="0.94" />

            {/* === REAL ANIMATED RAZOR-SHARP GLOWING VIOLET FELINE EYES === */}
            {p.eyeStyle === 'sleep' ? (
              <g stroke={silver} strokeWidth="2.9" strokeLinecap="round" fill="none">
                <path d="M-29,5 Q-18,12 -8,5" />
                <path d="M8,5 Q18,12 29,5" />
              </g>
            ) : p.eyeStyle === 'happy' ? (
              <g stroke={silver} strokeWidth="3.2" strokeLinecap="round" fill="none">
                <path d="M-29,7 Q-18,-5 -7,7" />
                <path d="M7,7 Q18,-5 29,7" />
              </g>
            ) : (
              <>
                <g transform="translate(-19, 3)">
                  <g clipPath={`url(#${eyeClipId})`}>
                    <ellipse cx="0" cy="0" rx="12.5" ry="11" fill={`url(#kenIris-${uid})`} />
                    <g transform={`translate(${p.pupilX}, ${p.pupilY})`}>
                      <ellipse cx="0" cy="0" rx={p.eyeStyle === 'wide' ? 5.6 : 3.2} ry={p.eyeStyle === 'wide' ? 7.4 : 6.8} fill="#10061F" />
                      <circle cx="-3.2" cy="-3.5" r="2.6" fill="#FFFFFF" />
                    </g>
                  </g>
                  <path
                    d={p.eyeStyle === 'sad' ? 'M-13,-3 L12,-9' : 'M-14,-7 Q-1,-11 12,-2'}
                    fill="none"
                    stroke={rim}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </g>

                <g transform="translate(19, 3)">
                  <g clipPath={`url(#${eyeClipId})`}>
                    <ellipse cx="0" cy="0" rx="12.5" ry="11" fill={`url(#kenIris-${uid})`} />
                    <g transform={`translate(${p.pupilX}, ${p.pupilY})`}>
                      <ellipse cx="0" cy="0" rx={p.eyeStyle === 'wide' ? 5.6 : 3.2} ry={p.eyeStyle === 'wide' ? 7.4 : 6.8} fill="#10061F" />
                      <circle cx="-3.2" cy="-3.5" r="2.6" fill="#FFFFFF" />
                    </g>
                  </g>
                  <path
                    d={p.eyeStyle === 'sad' ? 'M-12,-9 L13,-3' : 'M-12,-2 Q1,-11 14,-7'}
                    fill="none"
                    stroke={rim}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </g>
              </>
            )}

            {/* ICONIC MESSY SPIKY OBSIDIAN FOREHEAD BANGS (drawn over upper brow!) */}
            <path
              d="M-30,-32 L-16,-14 L-8,-28 L2,-8 L10,-26 L20,-12 L30,-28 L18,-44 L0,-54 L-18,-44 Z"
              fill={obsidian}
              stroke={rim}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* Tiny sharp nose */}
            <path d="M-2.6,14 L2.6,14 L0,16.8 Z" fill="#D5C6FA" />

            {/* Real animated mouth */}
            {p.mouthStyle === 'open' || (p.mouthStyle === 'chew' && p.mouthOpen > 0.25) ? (
              <ellipse
                cx="0"
                cy={22 + p.mouthOpen * 1.4}
                rx={4.8 + p.mouthOpen * 2.2}
                ry={2.2 + p.mouthOpen * 3.8}
                fill="#5A2A6A"
                stroke="#DFD0FA"
                strokeWidth="1.4"
              />
            ) : p.mouthStyle === 'frown' ? (
              <path d="M-6.5,24 Q0,19 6.5,24" fill="none" stroke="#180F2A" strokeWidth="2.2" strokeLinecap="round" />
            ) : p.mouthStyle === 'flat' ? (
              <path d="M-4.5,22 L4.5,22" fill="none" stroke="#180F2A" strokeWidth="2" strokeLinecap="round" />
            ) : p.mouthStyle === 'smirk' ? (
              <path d="M-5.5,22 Q2.5,24 8,18" fill="none" stroke="#180F2A" strokeWidth="2.2" strokeLinecap="round" />
            ) : (
              <path d="M-6.5,21 Q-3.2,25 0,21.5 Q3.2,25 6.5,21" fill="none" stroke="#180F2A" strokeWidth="2.1" strokeLinecap="round" />
            )}

            {/* === FLOATING THIN SILVER-WHITE ELLIPTICAL HALO === */}
            <g transform={`translate(0, ${-74 + p.haloBob}) rotate(${p.haloTilt})`}>
              <ellipse cx="0" cy="0" rx="38" ry="9.5" fill="none" stroke="#B784FF" strokeWidth="6.5" opacity="0.45" />
              <ellipse cx="0" cy="0" rx="38" ry="9.5" fill="none" stroke="#FAF6FF" strokeWidth="3" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};
