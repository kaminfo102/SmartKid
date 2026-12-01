import React from 'react';
import { motion } from 'motion/react';
import {
  RealisticSorobanHand,
  type SorobanHandPose,
} from './RealisticSorobanHand';

export interface FingerHintProps {
  visible: boolean;
  direction?: 'down' | 'up';
  finger?: 'index' | 'thumb';
  reducedMotion?: boolean;
  label?: string;
}

/**
 * FingerHint — 60fps realistic human-hand cue for guided Soroban practice.
 * Automatically picks the authentic Soroban hand posture:
 * - Index finger pushing down (`index-down`) for upper bead (5) or clearing earth beads
 * - Index finger lifting up (`index-up`) for resetting upper bead (5)
 * - Thumb pushing up (`thumb-up`) for activating earth beads (1..4) toward the beam
 */
export const FingerHint: React.FC<FingerHintProps> = ({
  visible,
  direction = 'down',
  finger = 'index',
  reducedMotion = false,
  label,
}) => {
  if (!visible) return null;

  const pose: SorobanHandPose =
    finger === 'thumb'
      ? 'thumb-up'
      : direction === 'up'
      ? 'index-up'
      : 'index-down';

  const travelY = direction === 'down' ? 22 : -22;
  const fingerText = finger === 'thumb' ? 'با انگشت شست' : 'با انگشت اشاره';
  const actionLabel =
    label ??
    (direction === 'down'
      ? `${fingerText} به پایین بکش`
      : `${fingerText} به بالا ببر`);

  return (
    <motion.div
      aria-hidden="true"
      data-testid="soroban-finger-hint"
      data-finger={finger}
      data-direction={direction}
      initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
      animate={
        reducedMotion
          ? { opacity: 1, scale: 1 }
          : {
              opacity: [0.92, 1, 0.92],
              scale: 1,
              y: [0, travelY, 0],
            }
      }
      transition={
        reducedMotion
          ? { duration: 0 }
          : {
              y: {
                duration: 1.35,
                repeat: Infinity,
                ease: 'easeInOut',
              },
              opacity: {
                duration: 1.35,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }
      }
      className={`pointer-events-none absolute z-30 flex flex-col items-center ${
        direction === 'down'
          ? 'left-1/2 -translate-x-[12%] top-2'
          : 'left-1/2 -translate-x-[12%] -bottom-16'
      }`}
    >
      {/* Target contact ripple directly under fingertip */}
      {!reducedMotion && (
        <motion.span
          animate={{ scale: [0.7, 1.5], opacity: [0.7, 0] }}
          transition={{ duration: 1.35, repeat: Infinity, ease: 'easeOut' }}
          className={`absolute ${
            direction === 'down' ? 'top-0 left-2' : 'top-0 left-3'
          } w-6 h-6 rounded-full bg-amber-400/55`}
        />
      )}

      {/* Directional guide arrow */}
      <svg
        viewBox="0 0 24 28"
        className={`w-4 h-5 mb-0.5 text-amber-600 drop-shadow-xs ${
          direction === 'up' ? 'rotate-180 order-2 mt-0.5 mb-0' : ''
        }`}
        fill="none"
      >
        <path
          d="M12 3V23M12 23L6 17M12 23L18 17"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Realistic Human Right Hand */}
      <RealisticSorobanHand
        pose={pose}
        className="w-20 h-24 sm:w-24 sm:h-28 drop-shadow-md"
      />

      {/* Concise Persian Finger Cue */}
      <span
        dir="rtl"
        className="-mt-2 px-2.5 py-0.5 rounded-lg bg-slate-900/90 text-white text-[11px] font-extrabold whitespace-nowrap shadow-sm"
      >
        {actionLabel}
      </span>
    </motion.div>
  );
};
