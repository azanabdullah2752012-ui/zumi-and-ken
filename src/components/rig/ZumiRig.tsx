import React, { useId } from 'react';
import { PetAnimState } from '../../types/pet';
import { useRigPose } from './useRigPose';

interface ZumiRigProps {
  animState: PetAnimState;
  isBlinking: boolean;
  lookDir: -1 | 0 | 1;
  reducedMotion: boolean;
  size?: number;
}

export const ZumiRig: React.FC<ZumiRigProps> = ({
  animState,
  isBlinking,
  lookDir,
  reducedMotion,
  size = 212,
}) => {
  const uid = useId().replace(/:/g, '');
  const p = useRigPose(animState, 'zumi', isBlinking, lookDir, reducedMotion);

  const fur = '#271F3C';
  const furLight = '#392E57';
  const furDeep = '#1B142C';
  const line = '#140E22';
  const lilac = '#EAE2FA';
  const lilacMid = '#CFC1EC';
  const lilacDeep = '#AE9CD8';
  const eyeClipId = `zumi-eye-${uid}`;
  const eyeScaleY = Math.max(0.05, Math.min(1.22, p.eyeOpen));

  return (
    <svg
      width={size}
      height={size * 0.9}
      viewBox="0 0 280 250"
      overflow="visible"
      className="rig-svg rig-zumi"
      role="img"
      aria-label={`Zumi animated (${animState})`}
    >
      <defs>
        <radialGradient id={`zumiIris-${uid}`} cx="50%" cy="62%" r="58%">
          <stop offset="0%" stopColor="#D6C2FF" />
          <stop offset="46%" stopColor="#8560E8" />
          <stop offset="86%" stopColor="#4A2D9C" />
          <stop offset="100%" stopColor="#261754" />
        </radialGradient>
        <linearGradient id={`zumiHorn-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DFD0FF" />
          <stop offset="55%" stopColor="#9A80D9" />
          <stop offset="100%" stopColor="#4D3782" />
        </linearGradient>
        <linearGradient id={`zumiBody-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={furLight} />
          <stop offset="45%" stopColor={fur} />
          <stop offset="100%" stopColor={furDeep} />
        </linearGradient>
        <linearGradient id={`zumiStarGold-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF2C2" />
          <stop offset="60%" stopColor="#F0CE7A" />
          <stop offset="100%" stopColor="#CFA14D" />
        </linearGradient>
        <clipPath id={eyeClipId}>
          <ellipse cx="0" cy="0" rx="13.5" ry={13 * eyeScaleY} />
        </clipPath>
      </defs>

      {/* Contact Ground Shadow */}
      <ellipse
        cx="144"
        cy="218"
        rx={68 * p.shadowScale}
        ry={13 * p.shadowScale}
        fill="#2A1C46"
        opacity={p.shadowOpacity}
      />

      {/* === ROOT BONE === */}
      <g transform={`translate(${p.bodyX}, ${p.bodyY})`}>
        {/* === ENORMOUS MULTI-SEGMENT PLUSH CRESCENT TAIL (Reference 1!) === */}
        <g transform={`translate(98, 160) rotate(${p.tail[0]})`}>
          {/* Soft fluffy tail base */}
          <path
            d="M8,10 C-18,16 -46,-2 -54,-30 C-62,-58 -42,-78 -16,-70 C10,-62 18,-30 12,8 Z"
            fill={`url(#zumiBody-${uid})`}
            stroke={line}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Mid-upper plush plume segment */}
          <g transform={`translate(-36, -42) rotate(${p.tail[1] * 0.72})`}>
            <path
              d="M28,28 C-2,44 -38,24 -36,-18 C-34,-58 -2,-80 34,-66 C64,-54 62,-8 36,20 Z"
              fill={`url(#zumiBody-${uid})`}
              stroke={line}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Dramatic billowing pale lilac-white upper crescent crest */}
            <g transform={`rotate(${p.tail[2] * 0.28})`}>
              <path
                d="M-32,-20 C-28,-60 6,-78 40,-60 C28,-46 36,-32 18,-26 C12,-42 -2,-40 -6,-22 C-16,-30 -24,-22 -32,-20 Z"
                fill={lilac}
                stroke={line}
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              {/* Soft outer curved tip tufts */}
              <path
                d="M34,-58 C56,-52 64,-28 52,-12 C42,-22 36,-16 32,-28 C40,-34 38,-48 34,-58 Z"
                fill={lilacMid}
                stroke={line}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              {/* Tiny pale cloud puff shading */}
              <path
                d="M-24,-34 Q-6,-58 22,-54 Q6,-44 -2,-30 Z"
                fill="#FFFFFF"
                opacity="0.6"
              />
            </g>
            {/* Pale 5-point stars inside the dark region of Zumi's tail */}
            <path
              d="M-4,2 L-0.5,8.5 L6.5,9.5 L1.5,14 L2.8,21 L-4,17 L-10.8,21 L-9.5,14 L-14.5,9.5 L-7.5,8.5 Z"
              fill={lilac}
              opacity="0.92"
            />
            <path
              d="M18,-10 L20,-6 L24.5,-5.2 L21.2,-2.2 L22,2.2 L18,0 L14,2.2 L14.8,-2.2 L11.5,-5.2 L16,-6 Z"
              fill={lilacMid}
              opacity="0.88"
            />
          </g>
        </g>

        {/* === TORSO PIVOT (Low Squat Ultra-Plush Puffball!) === */}
        <g transform={`translate(144, 166) rotate(${p.bodyTilt}) scale(${p.breathScaleX}, ${p.breathScaleY})`}>
          {/* FAR BACK LEG (Dark haunch + pale lilac-white back paw!) */}
          <g transform={`translate(-24, 6) rotate(${p.backFar.upper})`}>
            <path
              d="M-13,-4 C-18,14 -12,28 -4,32 C6,36 14,24 10,-4 Z"
              fill={furDeep}
              stroke={line}
              strokeWidth="2.5"
            />
            <g transform={`translate(-2, 26) rotate(${p.backFar.lower})`}>
              <ellipse cx="4" cy="10" rx="12" ry="8.5" fill={lilacMid} stroke={line} strokeWidth="2.2" />
            </g>
          </g>

          {/* FAR FRONT LEG (Dark charcoal-purple paw!) */}
          <g transform={`translate(24, 8) rotate(${p.frontFar.upper})`}>
            <path
              d="M-10,-4 C-12,12 -10,24 -6,28 C2,32 10,28 10,-4 Z"
              fill={furDeep}
              stroke={line}
              strokeWidth="2.5"
            />
            <g transform={`translate(0, 22) rotate(${p.frontFar.lower})`}>
              <ellipse cx="2" cy="10" rx="11" ry="8" fill={fur} stroke={line} strokeWidth="2.3" />
            </g>
          </g>

          {/* COMPACT SQUAT PUFFBALL BODY */}
          <path
            d="M-44,-12 C-52,24 -34,44 2,44 C38,44 52,24 44,-10 C38,-36 -38,-36 -44,-12 Z"
            fill={`url(#zumiBody-${uid})`}
            stroke={line}
            strokeWidth="2.9"
          />
          {/* Plush rounded pale belly */}
          <ellipse cx="4" cy="26" rx="26" ry="15" fill={lilac} opacity="0.95" />
          {/* 5-point lavender flank star (Reference 1!) */}
          <path
            d="M-28,8 L-25.5,13 L-20,13.8 L-24,17.4 L-23,22.8 L-28,19.8 L-33,22.8 L-32,17.4 L-36,13.8 L-30.5,13 Z"
            fill={lilacMid}
            opacity="0.78"
          />

          {/* NEAR BACK LEG (Pale lilac-white back paw + dark toe-bean pads!) */}
          <g transform={`translate(-20, 14) rotate(${p.backNear.upper})`}>
            <path
              d="M-15,-4 C-20,16 -12,30 2,30 C16,30 18,12 12,-4 Z"
              fill={`url(#zumiBody-${uid})`}
              stroke={line}
              strokeWidth="2.6"
            />
            <g transform={`translate(-2, 24) rotate(${p.backNear.lower})`}>
              <ellipse cx="4" cy="10" rx="13.5" ry="9" fill={lilac} stroke={line} strokeWidth="2.4" />
              <ellipse cx="4" cy="12" rx="4.2" ry="2.8" fill="#3B2E58" opacity="0.7" />
              <circle cx="-2.5" cy="9" r="1.8" fill="#3B2E58" opacity="0.7" />
              <circle cx="4" cy="7.5" r="1.8" fill="#3B2E58" opacity="0.7" />
              <circle cx="10.5" cy="9" r="1.8" fill="#3B2E58" opacity="0.7" />
            </g>
          </g>

          {/* NEAR FRONT LEG (Short rounded dark charcoal-purple front paw!) */}
          <g transform={`translate(20, 12) rotate(${p.frontNear.upper})`}>
            <path
              d="M-11,-4 C-13,12 -11,26 -6,29 C2,32 11,28 11,-4 Z"
              fill={`url(#zumiBody-${uid})`}
              stroke={line}
              strokeWidth="2.6"
            />
            <g transform={`translate(0, 23) rotate(${p.frontNear.lower})`}>
              <ellipse cx="2" cy="10" rx="12" ry="8.5" fill={fur} stroke={line} strokeWidth="2.4" />
              <path d="M-2,14 L-2,17 M4,14 L4,17" stroke={line} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
            </g>
          </g>

          {/* MASSIVE BILLOWING CLOUD-LIKE CHEST MANE / RUFF (Reference 1!) */}
          <path
            d="M-48,-18 Q-58,2 -36,10 Q-30,28 -10,20 Q2,34 18,22 Q36,30 46,10 Q60,0 44,-22 Z"
            fill={lilac}
            stroke={line}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M-32,8 Q-18,22 -2,16 Q12,26 28,12 Q14,16 0,8 Q-16,14 -32,8 Z"
            fill={lilacMid}
            opacity="0.75"
          />

          {/* === HEAD PIVOT (Wide Plush Oval-Diamond Head + Ears + Horns + Face!) === */}
          <g transform={`translate(${4 + p.headX}, ${-36 + p.headY}) rotate(${p.headTilt})`}>
            {/* LEFT BROAD TRIANGULAR PLUSH EAR */}
            <g transform={`translate(-36, -24) rotate(${-16 + p.earLeft})`}>
              <path
                d="M-18,18 C-20,-16 -14,-44 -6,-52 C10,-40 24,-10 26,14 Z"
                fill={`url(#zumiBody-${uid})`}
                stroke={line}
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path
                d="M-10,12 C-12,-14 -8,-34 -3,-40 C8,-30 16,-8 18,10 Z"
                fill={lilac}
              />
              {/* Soft pale inner-ear fur spilling outward past the rim! */}
              <path
                d="M-14,-12 Q-30,-4 -22,12 Q-14,8 -10,18 Q-2,10 6,16"
                fill={lilac}
                stroke={line}
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>

            {/* RIGHT BROAD TRIANGULAR PLUSH EAR */}
            <g transform={`translate(34, -24) rotate(${16 + p.earRight})`}>
              <path
                d="M-26,14 C-24,-10 -10,-40 6,-52 C14,-44 20,-16 18,18 Z"
                fill={`url(#zumiBody-${uid})`}
                stroke={line}
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path
                d="M-18,10 C-16,-8 -8,-30 3,-40 C8,-34 12,-14 10,12 Z"
                fill={lilac}
              />
              <path
                d="M14,-12 Q30,-4 22,12 Q14,8 10,18 Q2,10 -6,16"
                fill={lilac}
                stroke={line}
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>

            {/* MULTI-LAYERED FEATHERY SWEPT-OUT CHEEK RUFFS (Reference 1!) */}
            <path
              d="M-40,-8 L-74,-8 L-58,4 L-82,12 L-56,22 L-68,32 L-38,30 L-32,10 Z"
              fill={lilac}
              stroke={line}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M-44,4 Q-62,8 -54,18 Q-42,16 -36,22"
              fill={lilacDeep}
              opacity="0.38"
            />
            <path
              d="M40,-8 L74,-8 L58,4 L82,12 L56,22 L68,32 L38,30 L32,10 Z"
              fill={lilac}
              stroke={line}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M44,4 Q62,8 54,18 Q42,16 36,22"
              fill={lilacDeep}
              opacity="0.38"
            />

            {/* WIDE PLUSH HEAD SILHOUETTE */}
            <path
              d="M-54,4 C-58,-30 -32,-46 0,-46 C32,-46 58,-30 54,4 C50,30 28,40 0,40 C-28,40 -50,30 -54,4 Z"
              fill={`url(#zumiBody-${uid})`}
              stroke={line}
              strokeWidth="2.9"
            />

            {/* Soft pale lilac lower muzzle / cheek-bridge triangle */}
            <path
              d="M-30,22 Q-12,12 0,14 Q12,12 30,22 Q20,39 0,40 Q-20,39 -30,22 Z"
              fill={lilac}
            />

            {/* Soft layered lavender crown forelock tuft */}
            <path
              d="M-16,-44 L-10,-58 L-2,-46 L4,-60 L12,-46 L18,-44 Z"
              fill={lilac}
              stroke={line}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />

            {/* TWO SHORT THICK CURVED TRANSLUCENT DUSKY-VIOLET HORNS */}
            <path
              d="M-24,-39 C-30,-60 -18,-68 -10,-56 C-6,-48 -8,-40 -9,-36 Z"
              fill={`url(#zumiHorn-${uid})`}
              stroke={line}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M-21,-48 Q-17,-56 -14,-50" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
            <path
              d="M24,-39 C30,-60 18,-68 10,-56 C6,-48 8,-40 9,-36 Z"
              fill={`url(#zumiHorn-${uid})`}
              stroke={line}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M21,-48 Q17,-56 14,-50" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />

            {/* CRISP TALL VERTICAL WHITE 4-POINT FOREHEAD STAR */}
            <path
              d="M0,-38 L4.2,-25 L12.5,-21.5 L4.2,-18 L0,-5 L-4.2,-18 L-12.5,-21.5 L-4.2,-25 Z"
              fill="#F8F4FF"
              stroke="#BFA9EE"
              strokeWidth="0.9"
            />

            {/* === REAL ANIMATED LUMINOUS ANIME EYES === */}
            {p.eyeStyle === 'sleep' ? (
              <g stroke={line} strokeWidth="3.1" strokeLinecap="round" fill="none">
                <path d="M-34,7 Q-22,15 -10,7" />
                <path d="M10,7 Q22,15 34,7" />
              </g>
            ) : p.eyeStyle === 'happy' ? (
              <g stroke={line} strokeWidth="3.5" strokeLinecap="round" fill="none">
                <path d="M-35,9 Q-22,-5 -9,9" />
                <path d="M9,9 Q22,-5 35,9" />
              </g>
            ) : (
              <>
                {/* Left Eye */}
                <g transform="translate(-22, 4)">
                  <g clipPath={`url(#${eyeClipId})`}>
                    <ellipse cx="0" cy="0" rx="13.5" ry="13" fill={`url(#zumiIris-${uid})`} />
                    <g transform={`translate(${p.pupilX}, ${p.pupilY})`}>
                      <ellipse cx="0" cy="0.5" rx="6.8" ry="8" fill="#180F2A" />
                      {/* Lower crescent luminescence */}
                      <path d="M-8,6 Q0,11 8,6 Q0,13 -8,6 Z" fill="#E8DDFF" opacity="0.78" />
                      <circle cx="-4.2" cy="-5" r="3.8" fill="#FFFFFF" />
                      <circle cx="4" cy="4.2" r="1.9" fill="#FFFFFF" opacity="0.88" />
                    </g>
                  </g>
                  <path
                    d={p.eyeStyle === 'sad'
                      ? 'M-15,-5 Q-2,-7 14,-11'
                      : 'M-15,-4 Q0,-15 14,-5'}
                    fill="none"
                    stroke="#120B20"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                </g>

                {/* Right Eye */}
                <g transform="translate(22, 4)">
                  <g clipPath={`url(#${eyeClipId})`}>
                    <ellipse cx="0" cy="0" rx="13.5" ry="13" fill={`url(#zumiIris-${uid})`} />
                    <g transform={`translate(${p.pupilX}, ${p.pupilY})`}>
                      <ellipse cx="0" cy="0.5" rx="6.8" ry="8" fill="#180F2A" />
                      <path d="M-8,6 Q0,11 8,6 Q0,13 -8,6 Z" fill="#E8DDFF" opacity="0.78" />
                      <circle cx="-4.2" cy="-5" r="3.8" fill="#FFFFFF" />
                      <circle cx="4" cy="4.2" r="1.9" fill="#FFFFFF" opacity="0.88" />
                    </g>
                  </g>
                  <path
                    d={p.eyeStyle === 'sad'
                      ? 'M-14,-11 Q2,-7 15,-5'
                      : 'M-14,-5 Q0,-15 15,-4'}
                    fill="none"
                    stroke="#120B20"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                </g>
              </>
            )}

            {/* Tiny soft nose */}
            <path d="M-3,16 L3,16 L0,19.2 Z" fill="#231838" />

            {/* Real animated mouth */}
            {p.mouthStyle === 'open' || (p.mouthStyle === 'chew' && p.mouthOpen > 0.25) ? (
              <g>
                <ellipse
                  cx="0"
                  cy={24 + p.mouthOpen * 1.4}
                  rx={5 + p.mouthOpen * 2.2}
                  ry={2.4 + p.mouthOpen * 4.2}
                  fill="#5A2848"
                  stroke="#1C1228"
                  strokeWidth="1.7"
                />
                <ellipse cx="0" cy={25 + p.mouthOpen * 2.8} rx="3.6" ry="2" fill="#E889AD" />
              </g>
            ) : p.mouthStyle === 'frown' ? (
              <path d="M-6.5,26 Q0,20 6.5,26" fill="none" stroke="#1C1228" strokeWidth="2.2" strokeLinecap="round" />
            ) : p.mouthStyle === 'flat' ? (
              <path d="M-4.5,24 L4.5,24" fill="none" stroke="#1C1228" strokeWidth="2.1" strokeLinecap="round" />
            ) : (
              <path
                d="M-7.5,22 Q-3.8,26.8 0,23 Q3.8,26.8 7.5,22"
                fill="none"
                stroke="#1C1228"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            )}
          </g>

          {/* === SLIM DARK COLLAR + BEVELED PALE GOLD 5-POINT STAR CHARM === */}
          <g transform={`translate(${3 + p.headX * 0.4}, ${1 + p.headY * 0.4}) rotate(${p.headTilt * 0.28})`}>
            <path d="M-28,-3 Q0,9 28,-3" fill="none" stroke="#1A122E" strokeWidth="7" strokeLinecap="round" />
            <circle cx="0" cy="4" r="3" fill="#E5C06A" stroke="#6E4E24" strokeWidth="1.2" />
            <path
              d="M0,4 L3.4,11.8 L11.8,12.4 L5.4,17.8 L7.4,26 L0,21.5 L-7.4,26 L-5.4,17.8 L-11.8,12.4 L-3.4,11.8 Z"
              fill={`url(#zumiStarGold-${uid})`}
              stroke="#6B4D25"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </g>
    </svg>
  );
};
