import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2 } from 'lucide-react';
import type { CoachVisualState, SorobanFingerRule } from '../../../types/motionLesson';
import { KiaMotionCharacter } from './KiaMotionCharacter';

export interface CoachAvatarLayerProps {
  coachState: CoachVisualState;
  message: string;
  feedbackMessage?: string | null;
  feedbackTone?: 'info' | 'success' | 'encourage';
  activeFingerRule?: SorobanFingerRule | null;
  isSpeaking?: boolean;
  reducedMotion?: boolean;
  onTapCoach?: () => void;
}

/**
 * CoachAvatarLayer — Features Kia (the exact app logo character) in a clean
 * 60fps motion-graphics stage with synchronized beak/pointing animations
 * and authentic Soroban finger-rule context.
 */
export const CoachAvatarLayer: React.FC<CoachAvatarLayerProps> = ({
  coachState,
  message,
  feedbackMessage,
  feedbackTone = 'info',
  activeFingerRule = null,
  isSpeaking = false,
  reducedMotion = false,
  onTapCoach,
}) => {
  const displayText = feedbackMessage || message;

  const boxClasses =
    feedbackTone === 'success'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-950 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-100'
      : feedbackTone === 'encourage'
      ? 'bg-amber-50 border-amber-200 text-amber-950 dark:bg-amber-950/60 dark:border-amber-800 dark:text-amber-100'
      : 'bg-white border-amber-200/80 text-slate-900 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100';

  const stageBackdrop =
    coachState === 'celebrate' || coachState === 'happy'
      ? 'from-emerald-100/90 to-amber-100/80 dark:from-emerald-900/40 dark:to-slate-800'
      : coachState === 'encouraging'
      ? 'from-amber-100/90 to-orange-100/70 dark:from-amber-900/35 dark:to-slate-800'
      : 'from-[#FFEBD2] to-[#FFF7EA] dark:from-slate-800 dark:to-slate-800';

  return (
    <div
      dir="rtl"
      className={`rounded-3xl border p-3 sm:p-4 transition-colors shadow-sm ${boxClasses}`}
    >
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Animated Logo Character Stage (Tap Kia to replay voice-over) */}
        <button
          type="button"
          onClick={onTapCoach}
          aria-label="پخش دوباره صدای راهنمای کیا"
          className={`relative shrink-0 rounded-2xl bg-gradient-to-b ${stageBackdrop} p-1.5 sm:p-2 flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 transition-transform active:scale-95`}
        >
          <KiaMotionCharacter
            state={coachState}
            isSpeaking={isSpeaking}
            reducedMotion={reducedMotion}
            className="w-20 h-24 sm:w-24 sm:h-28"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-1 -left-1 w-6 h-6 rounded-full bg-white dark:bg-slate-900 border border-amber-300 dark:border-slate-600 text-[#783F1D] dark:text-amber-300 flex items-center justify-center shadow-xs"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </span>
        </button>

        {/* Clean Uncluttered Speech & Soroban Finger Rule */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#9A5B00] dark:text-amber-300">
            <span>مربی کیا</span>
            {activeFingerRule && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#0D7060] dark:text-emerald-300">
                  {activeFingerRule.fingerLabelFa}
                </span>
              </>
            )}
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={displayText}
              initial={reducedMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: reducedMotion ? 0 : 0.18 }}
              className="text-sm sm:text-base font-bold leading-relaxed"
            >
              {displayText}
            </motion.p>
          </AnimatePresence>

          {activeFingerRule && !feedbackMessage && (
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300 leading-snug">
              {activeFingerRule.ruleDescriptionFa}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
