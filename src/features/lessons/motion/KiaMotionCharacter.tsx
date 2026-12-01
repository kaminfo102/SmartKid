import React from 'react';
import { motion } from 'motion/react';
import type { CoachVisualState } from '../../../types/motionLesson';

export interface KiaMotionCharacterProps {
  state: CoachVisualState;
  isSpeaking?: boolean;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * KiaMotionCharacter — Professional 60fps articulated motion-graphics rig
 * faithfully matching the official app logo mascot (Kia):
 * - Spiky vibrant orange hair tufts
 * - Expressive blinking eyes & animated golden beak
 * - Emerald-teal zip hoodie with orange-red hood lining & cream shirt
 * - Red-orange shorts & chunky sneakers with cream laces and teal sole trim
 * - Pocket Soroban & articulated pointing/celebrating arms
 */
export const KiaMotionCharacter: React.FC<KiaMotionCharacterProps> = ({
  state,
  isSpeaking = false,
  reducedMotion = false,
  className = 'w-24 h-28',
}) => {
  const isPointing = state === 'pointing';
  const isCelebrate = state === 'celebrate';
  const isHappy = state === 'happy' || isCelebrate;
  const isEncouraging = state === 'encouraging';

  const bodyAnimate = reducedMotion
    ? {}
    : isCelebrate
    ? { y: [0, -7, 0, -4, 0], rotate: [0, -2, 2, 0] }
    : isPointing
    ? { y: [0, -2.5, 0], rotate: [0, -1.5, 0] }
    : isEncouraging
    ? { y: [0, 2, 0], rotate: [0, 2.5, 0] }
    : { y: [0, -3, 0] };

  const bodyTransition = reducedMotion
    ? { duration: 0 }
    : {
        duration: isCelebrate ? 0.95 : isPointing ? 1.6 : 2.8,
        repeat: Infinity,
        ease: 'easeInOut' as const,
      };

  const headAnimate = reducedMotion
    ? {}
    : isPointing
    ? { rotate: [0, -3, 0] }
    : isHappy
    ? { rotate: [0, 2, -2, 0] }
    : isEncouraging
    ? { rotate: [0, 4, 2] }
    : { rotate: [0, 1.2, -1.2, 0] };

  const leftArmAnimate = reducedMotion
    ? {}
    : isCelebrate
    ? { rotate: [0, -38, -28, -38] }
    : isPointing
    ? { rotate: [0, -16, -8, -16], x: [0, -3, 0] }
    : isEncouraging
    ? { rotate: [0, -10, -4] }
    : { rotate: [0, 2, 0] };

  const rightArmAnimate = reducedMotion
    ? {}
    : isCelebrate
    ? { rotate: [0, 36, 26, 36] }
    : isEncouraging
    ? { rotate: [0, 14, 6] }
    : { rotate: [0, -2, 0] };

  return (
    <motion.svg
      viewBox="0 0 180 216"
      className={className}
      role="img"
      aria-label="کاراکتر کیا، مربی چرتکه"
      animate={bodyAnimate}
      transition={bodyTransition}
    >
      <defs>
        <radialGradient id="kiaHeadGrad" cx="46%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#8CC63F" />
          <stop offset="68%" stopColor="#6D9D24" />
          <stop offset="100%" stopColor="#588218" />
        </radialGradient>
        <linearGradient id="kiaHairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF8A1F" />
          <stop offset="65%" stopColor="#F25C05" />
          <stop offset="100%" stopColor="#D64204" />
        </linearGradient>
        <linearGradient id="kiaHoodieGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#179B84" />
          <stop offset="100%" stopColor="#0D6E5D" />
        </linearGradient>
        <linearGradient id="kiaBeakGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFD23F" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id="kiaShoeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F15A29" />
          <stop offset="100%" stopColor="#C93B14" />
        </linearGradient>
      </defs>

      {/* Ground Contact Shadow */}
      <ellipse
        cx="90"
        cy="202"
        rx={isCelebrate ? 40 : 48}
        ry="7"
        fill="#78350F"
        opacity="0.14"
      />

      {/* Celebratory Sparkles around Kia */}
      {isCelebrate && !reducedMotion && (
        <motion.g
          animate={{ opacity: [0.35, 1, 0.35], scale: [0.9, 1.08, 0.9] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '90px 70px' }}
        >
          <polygon
            points="24,42 27,49 34,51 27,53 24,60 21,53 14,51 21,49"
            fill="#FBBF24"
          />
          <polygon
            points="156,38 159,45 166,47 159,49 156,56 153,49 146,47 153,45"
            fill="#F59E0B"
          />
          <circle cx="148" cy="86" r="4" fill="#10B981" />
          <circle cx="30" cy="88" r="3.5" fill="#F97316" />
        </motion.g>
      )}

      {/* Legs & Chunky Sneakers (matching pwa-192x192.png) */}
      <g id="kia-legs">
        {/* Left Leg */}
        <rect
          x="66"
          y="164"
          width="14"
          height="18"
          rx="5"
          fill="#6E9E24"
          stroke="#486A12"
          strokeWidth="1.8"
        />
        {/* Right Leg */}
        <rect
          x="100"
          y="164"
          width="14"
          height="18"
          rx="5"
          fill="#6E9E24"
          stroke="#486A12"
          strokeWidth="1.8"
        />

        {/* Left Sneaker */}
        <g transform={isCelebrate ? 'translate(0,-3) rotate(-6 68 188)' : undefined}>
          <path
            d="M44 188 C44 176 58 173 74 175 L82 180 C84 185 83 194 79 195 L46 195 C44 195 43 192 44 188 Z"
            fill="url(#kiaShoeGrad)"
            stroke="#8C280B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Teal & Cream Sole */}
          <rect x="44" y="191" width="39" height="4.5" rx="2" fill="#118A76" />
          <rect x="44" y="195" width="39" height="4" rx="2" fill="#F5ECD5" stroke="#9C7E54" strokeWidth="1" />
          {/* Shoe Laces */}
          <path d="M56 180 L64 179 M54 184 L63 183" stroke="#FFF7E2" strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* Right Sneaker */}
        <g transform={isCelebrate ? 'translate(0,-5) rotate(8 112 188)' : undefined}>
          <path
            d="M97 180 L105 175 C121 173 135 176 136 188 C137 192 136 195 134 195 L100 195 C96 194 96 185 97 180 Z"
            fill="url(#kiaShoeGrad)"
            stroke="#8C280B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="97" y="191" width="39" height="4.5" rx="2" fill="#118A76" />
          <rect x="97" y="195" width="39" height="4" rx="2" fill="#F5ECD5" stroke="#9C7E54" strokeWidth="1" />
          <path d="M116 179 L124 180 M117 183 L126 184" stroke="#FFF7E2" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </g>

      {/* Shorts */}
      <path
        d="M61 146 H119 L121 167 C121 169 119 170 116 170 H95 L90 158 L85 170 H64 C61 170 59 169 59 167 Z"
        fill="#EA4C23"
        stroke="#9A2D10"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Right Arm (Holding Pocket Book / Celebrating) */}
      <motion.g
        style={{ transformOrigin: '116px 104px' }}
        animate={rightArmAnimate}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: isCelebrate ? 0.85 : 2.6, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        {/* Sleeve */}
        <path
          d="M114 96 C128 101 138 116 141 131 L127 136 C124 123 117 115 111 111 Z"
          fill="url(#kiaHoodieGrad)"
          stroke="#0A4E42"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Cuff */}
        <path d="M126 134 L141 129" stroke="#EA4C23" strokeWidth="3.5" strokeLinecap="round" />
        {/* Yellow Book tucked under arm in calm states */}
        {!isCelebrate && (
          <path
            d="M119 124 L139 112 L150 128 L128 144 Z"
            fill="#FBBF24"
            stroke="#B45309"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        )}
        {/* Hand */}
        <path
          d="M128 135 C134 133 141 136 141 142 C141 147 134 150 127 147 C123 145 123 137 128 135 Z"
          fill="#78AC2A"
          stroke="#486A12"
          strokeWidth="1.8"
        />
      </motion.g>

      {/* Torso: Cream T-Shirt + Emerald-Teal Open Hoodie + Red Collar */}
      <g id="kia-torso">
        {/* Cream Shirt */}
        <path
          d="M68 94 H112 L114 148 H66 Z"
          fill="#F4EAD2"
          stroke="#C2B18C"
          strokeWidth="1.6"
        />
        {/* Red Inner Hood Collar */}
        <path
          d="M64 90 C70 98 81 102 90 102 C99 102 110 98 116 90 L111 105 C101 109 79 109 69 105 Z"
          fill="#EA4C23"
          stroke="#9A2D10"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Left Jacket Panel */}
        <path
          d="M64 93 C58 108 56 130 58 148 C65 151 75 151 79 148 L77 99 Z"
          fill="url(#kiaHoodieGrad)"
          stroke="#0A4E42"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Right Jacket Panel */}
        <path
          d="M116 93 C122 108 124 130 122 148 C115 151 105 151 101 148 L103 99 Z"
          fill="url(#kiaHoodieGrad)"
          stroke="#0A4E42"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Jacket Pockets */}
        <path d="M62 132 L73 135" stroke="#084B40" strokeWidth="2" strokeLinecap="round" />
        <path d="M118 132 L107 135" stroke="#084B40" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Left Arm: Holds Mini Soroban in idle OR Points toward Soroban Board in pointing! */}
      <motion.g
        style={{ transformOrigin: '64px 104px' }}
        animate={leftArmAnimate}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: isPointing ? 1.15 : isCelebrate ? 0.85 : 2.6, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        {isPointing ? (
          /* Pointing Arm Extended Leftward toward Soroban Board */
          <g>
            <path
              d="M64 98 C49 102 35 104 23 102 L25 116 C39 117 53 114 66 110 Z"
              fill="url(#kiaHoodieGrad)"
              stroke="#0A4E42"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M25 102 L26 116" stroke="#EA4C23" strokeWidth="3.5" strokeLinecap="round" />
            {/* Pointing Wing/Hand with extended index finger */}
            <path
              d="M25 104 C18 102 8 101 5 104 C3 106 6 109 13 110 L17 112 C14 114 15 118 21 117 C25 117 28 113 26 107 Z"
              fill="#7BB02C"
              stroke="#486A12"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </g>
        ) : (
          /* Normal / Celebrating Arm + Mini Soroban */
          <g>
            <path
              d="M66 96 C52 103 43 118 40 133 L54 137 C57 124 63 116 69 111 Z"
              fill="url(#kiaHoodieGrad)"
              stroke="#0A4E42"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M40 131 L54 135" stroke="#EA4C23" strokeWidth="3.5" strokeLinecap="round" />
            {/* Mini Pocket Soroban held by Kia (signature detail from app logo!) */}
            {!isCelebrate && !isEncouraging && (
              <g transform="translate(22 126) rotate(26)">
                <rect x="0" y="0" width="44" height="22" rx="4" fill="#3B2F2F" stroke="#1E1B18" strokeWidth="1.8" />
                <rect x="4" y="4" width="36" height="14" rx="2" fill="#FEF3C7" />
                <line x1="4" y1="9" x2="40" y2="9" stroke="#78350F" strokeWidth="2" />
                <circle cx="11" cy="6.5" r="2.1" fill="#F97316" />
                <circle cx="21" cy="6.5" r="2.1" fill="#F97316" />
                <circle cx="31" cy="6.5" r="2.1" fill="#F97316" />
                <circle cx="11" cy="14" r="2.1" fill="#0EA5E9" />
                <circle cx="21" cy="12" r="2.1" fill="#10B981" />
                <circle cx="31" cy="14" r="2.1" fill="#EA580C" />
              </g>
            )}
            <path
              d="M42 135 C37 134 32 138 34 144 C36 149 44 150 50 146 C54 143 52 136 42 135 Z"
              fill="#7BB02C"
              stroke="#486A12"
              strokeWidth="1.8"
            />
          </g>
        )}
      </motion.g>

      {/* Head Group (Eyes, Blink, Beak Talk, Spiky Orange Hair) */}
      <motion.g
        style={{ transformOrigin: '90px 88px' }}
        animate={headAnimate}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: isPointing ? 1.8 : 2.8, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        {/* Neck */}
        <rect x="80" y="80" width="20" height="15" rx="6" fill="#689821" />

        {/* Rounded Olive-Green Bird Head with Plump Cheeks */}
        <path
          d="M52 56 C52 34 69 24 90 24 C111 24 128 34 128 56 C133 65 131 82 117 89 C105 94 75 94 63 89 C49 82 47 65 52 56 Z"
          fill="url(#kiaHeadGrad)"
          stroke="#486A12"
          strokeWidth="2.2"
        />

        {/* Warm Cheek Blush */}
        <ellipse
          cx="62"
          cy="70"
          rx="7"
          ry="4.2"
          fill="#F59E0B"
          opacity={isHappy ? 0.42 : 0.22}
        />
        <ellipse
          cx="118"
          cy="70"
          rx="7"
          ry="4.2"
          fill="#F59E0B"
          opacity={isHappy ? 0.42 : 0.22}
        />

        {/* Expressive Eyes with Natural Blink */}
        <motion.g
          style={{ transformOrigin: '90px 54px' }}
          animate={
            reducedMotion
              ? undefined
              : { scaleY: [1, 1, 1, 0.1, 1, 1, 1] }
          }
          transition={
            reducedMotion
              ? undefined
              : {
                  duration: 3.8,
                  repeat: Infinity,
                  times: [0, 0.86, 0.89, 0.92, 0.95, 0.98, 1],
                }
          }
        >
          {/* Left Eye */}
          <ellipse cx="75" cy="54" rx="10.5" ry="12" fill="#FFFDF5" stroke="#486A12" strokeWidth="1.6" />
          <circle cx={isPointing ? 72.5 : 75} cy="55" r="6" fill="#3B2314" />
          <circle cx={isPointing ? 70.8 : 73} cy="52.5" r="2.2" fill="#FFFFFF" />

          {/* Right Eye */}
          <ellipse cx="105" cy="54" rx="10.5" ry="12" fill="#FFFDF5" stroke="#486A12" strokeWidth="1.6" />
          <circle cx={isPointing ? 102.5 : 105} cy="55" r="6" fill="#3B2314" />
          <circle cx={isPointing ? 100.8 : 103} cy="52.5" r="2.2" fill="#FFFFFF" />
        </motion.g>

        {/* Expressive Eyebrows */}
        <path
          d={
            isEncouraging
              ? 'M64 40 Q74 37 82 35'
              : isHappy
              ? 'M63 36 Q73 30 83 36'
              : 'M63 38 Q73 33 83 37'
          }
          fill="none"
          stroke="#7C3F11"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d={
            isEncouraging
              ? 'M98 35 Q106 37 116 40'
              : isHappy
              ? 'M97 36 Q107 30 117 36'
              : 'M97 37 Q107 33 117 38'
          }
          fill="none"
          stroke="#7C3F11"
          strokeWidth="3.6"
          strokeLinecap="round"
        />

        {/* Beak with Talking Motion when Speaking */}
        <g id="kia-beak">
          {/* Open Mouth Cavity */}
          <motion.path
            d="M78 70 Q90 88 102 70 Z"
            fill="#9A3412"
            animate={
              isSpeaking && !reducedMotion
                ? { scaleY: [0.65, 1.18, 0.72, 1.1, 0.7] }
                : { scaleY: isHappy ? 1 : 0.75 }
            }
            style={{ transformOrigin: '90px 70px' }}
            transition={
              isSpeaking && !reducedMotion
                ? { duration: 0.42, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.2 }
            }
          />
          {/* Tongue */}
          <ellipse cx="90" cy="77" rx="5.5" ry="3" fill="#FB7185" />
          {/* Upper Beak */}
          <path
            d="M72 67 C78 58 84 55 90 55 C96 55 102 58 108 67 C101 73 95 75 90 75 C85 75 79 73 72 67 Z"
            fill="url(#kiaBeakGrad)"
            stroke="#B45309"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Nostrils */}
          <circle cx="86.5" cy="61.5" r="1.4" fill="#92400E" />
          <circle cx="93.5" cy="61.5" r="1.4" fill="#92400E" />
        </g>

        {/* Signature Spiky Vibrant Orange Hair Tufts */}
        <path
          d="M47 46 C44 33 55 24 67 25 C64 16 74 11 86 17 C84 8 98 6 106 16 C115 11 124 18 120 26 C132 27 137 37 131 48 C126 39 118 35 111 38 C113 31 106 27 98 34 C94 25 83 25 78 36 C73 28 63 30 62 39 C55 37 50 40 47 46 Z"
          fill="url(#kiaHairGrad)"
          stroke="#B44306"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </motion.g>
    </motion.svg>
  );
};
