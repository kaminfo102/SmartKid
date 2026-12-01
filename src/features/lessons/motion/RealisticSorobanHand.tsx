import React from 'react';

export type SorobanHandPose = 'index-down' | 'index-up' | 'thumb-up';

export interface RealisticSorobanHandProps {
  pose: SorobanHandPose;
  className?: string;
}

/**
 * RealisticSorobanHand — Anatomically shaded human right hand illustration
 * demonstrating authentic Japanese Soroban finger posture:
 * - `index-down`: Index fingertip angled onto the upper bead (5) or earth bead to push DOWN.
 * - `index-up`: Index fingertip tucked gently beneath the upper bead (5) to lift UP.
 * - `thumb-up`: Thumb pad placed cleanly beneath an earth bead (1..4) to push UP toward the beam.
 */
export const RealisticSorobanHand: React.FC<RealisticSorobanHandProps> = ({
  pose,
  className = 'w-20 h-24',
}) => {
  const uid = pose.replace('-', '_');

  if (pose === 'thumb-up') {
    return (
      <svg
        viewBox="0 0 112 128"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`skinMain_${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#FCE0C8" />
            <stop offset="52%" stopColor="#EBB58E" />
            <stop offset="100%" stopColor="#CC875E" />
          </linearGradient>
          <linearGradient id={`skinShadow_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E4A77D" />
            <stop offset="100%" stopColor="#B87049" />
          </linearGradient>
          <linearGradient id={`nail_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF7F2" />
            <stop offset="100%" stopColor="#F5CFC0" />
          </linearGradient>
          <filter id={`handDrop_${uid}`} x="-20%" y="-20%" width="145%" height="145%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#451A03" floodOpacity="0.28" />
          </filter>
        </defs>

        <g filter={`url(#handDrop_${uid})`}>
          {/* Wrist & Forearm Base */}
          <path
            d="M52 122 L49 95 C49 86 87 86 92 98 L96 122 Z"
            fill={`url(#skinShadow_${uid})`}
            stroke="#9A5B3A"
            strokeWidth="1.5"
          />

          {/* Curled Ring, Pinky & Middle Fingers (Authentic Soroban resting grip) */}
          <path
            d="M56 54 C69 51 82 55 86 64 C90 73 84 85 72 88 L56 85 Z"
            fill={`url(#skinShadow_${uid})`}
            stroke="#9A5B3A"
            strokeWidth="1.5"
          />
          {/* Soft Curled Index Finger Resting Above */}
          <path
            d="M44 43 C58 34 74 37 78 47 C81 55 71 62 56 60 C46 59 40 50 44 43 Z"
            fill={`url(#skinMain_${uid})`}
            stroke="#9A5B3A"
            strokeWidth="1.5"
          />
          <path d="M56 44 C61 46 63 51 61 55" stroke="#B6734D" strokeWidth="1.3" fill="none" strokeLinecap="round" />

          {/* Palm Mound */}
          <path
            d="M36 52 C43 44 65 48 79 62 C91 74 91 93 80 103 C67 112 48 108 42 94 L35 68 Z"
            fill={`url(#skinMain_${uid})`}
            stroke="#9A5B3A"
            strokeWidth="1.5"
          />
          {/* Palm Crease */}
          <path
            d="M49 69 C59 73 68 82 70 92"
            fill="none"
            stroke="#BA7650"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Extended Thumb Pointing & Pushing UPWARD onto the Lower Bead */}
          <path
            d="M43 85 C33 76 26 60 22 41 C19 26 21 12 29 9 C36 6 43 13 46 27 C49 42 52 56 59 67 Z"
            fill={`url(#skinMain_${uid})`}
            stroke="#9A5B3A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Thumb Joint Crease */}
          <path
            d="M27 42 C33 40 39 40 43 43"
            fill="none"
            stroke="#BA7650"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Thumb Fingernail */}
          <path
            d="M25 14 C27 10 34 10 36 14 L37 22 C33 25 27 25 24 22 Z"
            fill={`url(#nail_${uid})`}
            stroke="#C98A6D"
            strokeWidth="1.1"
          />
          {/* Subtle Contact Glow at Thumb Tip */}
          <circle cx="29" cy="11" r="6" fill="#FBBF24" opacity="0.28" />
        </g>
      </svg>
    );
  }

  const isUp = pose === 'index-up';

  return (
    <svg
      viewBox="0 0 112 128"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`skinMain_${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#FCE0C8" />
          <stop offset="52%" stopColor="#EBB58E" />
          <stop offset="100%" stopColor="#CC875E" />
        </linearGradient>
        <linearGradient id={`skinShadow_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E4A77D" />
          <stop offset="100%" stopColor="#B87049" />
        </linearGradient>
        <linearGradient id={`nail_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF7F2" />
          <stop offset="100%" stopColor="#F5CFC0" />
        </linearGradient>
        <filter id={`handDrop_${uid}`} x="-20%" y="-20%" width="145%" height="145%">
          <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#451A03" floodOpacity="0.28" />
        </filter>
      </defs>

      <g
        filter={`url(#handDrop_${uid})`}
        transform={isUp ? 'rotate(-16 42 56)' : undefined}
      >
        {/* Wrist & Lower Hand Base */}
        <path
          d="M64 122 L59 92 C59 83 93 83 98 95 L103 122 Z"
          fill={`url(#skinShadow_${uid})`}
          stroke="#9A5B3A"
          strokeWidth="1.5"
        />

        {/* Relaxed Curled Middle, Ring & Pinky Fingers (Authentic Soroban Technique) */}
        <path
          d="M58 58 C73 53 86 58 90 67 C94 77 88 89 75 91 L58 87 Z"
          fill={`url(#skinShadow_${uid})`}
          stroke="#9A5B3A"
          strokeWidth="1.5"
        />
        <path d="M72 64 C77 69 78 76 75 82" stroke="#9A5B3A" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        <path d="M81 68 C85 73 85 80 82 85" stroke="#9A5B3A" strokeWidth="1.3" fill="none" strokeLinecap="round" />

        {/* Palm Body */}
        <path
          d="M43 52 C51 44 71 48 84 62 C95 74 96 93 85 103 C73 111 54 107 47 93 L41 68 Z"
          fill={`url(#skinMain_${uid})`}
          stroke="#9A5B3A"
          strokeWidth="1.5"
        />

        {/* Relaxed Thumb Tucked Naturally Beside Palm */}
        <path
          d="M44 74 C36 70 30 61 32 54 C35 48 44 50 51 58 L56 76 Z"
          fill={`url(#skinMain_${uid})`}
          stroke="#9A5B3A"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Extended Index Finger Reaching Directly Onto Bead */}
        <path
          d="M46 61 C36 48 25 34 19 20 C16 12 20 6 27 7 C33 8 39 14 45 26 C51 37 58 47 64 56 Z"
          fill={`url(#skinMain_${uid})`}
          stroke="#9A5B3A"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Index Knuckle Creases */}
        <path d="M29 27 C33 25 37 24 41 25" fill="none" stroke="#BA7650" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M38 41 C43 38 47 38 51 39" fill="none" stroke="#BA7650" strokeWidth="1.3" strokeLinecap="round" />

        {/* Realistic Index Fingernail */}
        <path
          d="M20 12 C21 8 27 7 30 11 L33 18 C30 21 24 21 22 18 Z"
          fill={`url(#nail_${uid})`}
          stroke="#C98A6D"
          strokeWidth="1.1"
        />
        {/* Nail Specular Highlight */}
        <path
          d="M23 11 C25 10 27 10 28 12"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.85"
        />
        {/* Contact Cushion Halo at Fingertip */}
        <circle cx="24" cy="11" r="6" fill="#FBBF24" opacity="0.28" />
      </g>
    </svg>
  );
};
