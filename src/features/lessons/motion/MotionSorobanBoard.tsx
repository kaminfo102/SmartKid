import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { DigitDisplayMode, SorobanState } from '../../../types/app';
import type {
  DemoHandState,
  MotionTargetId,
  SorobanFingerRule,
} from '../../../types/motionLesson';
import { formatNumber, getColumnColor, getPlaceName } from '../../../lib/numbers';
import {
  getColumnDigit,
  setEarthCount,
  setHeavenBead,
  sorobanStateToNumber,
  toggleEarthBead,
  toggleHeavenBead,
} from '../../abacus/sorobanEngine';
import { FingerHint } from './FingerHint';
import {
  RealisticSorobanHand,
  type SorobanHandPose,
} from './RealisticSorobanHand';

export interface MotionSorobanBoardProps {
  state: SorobanState;
  onChange: (next: SorobanState) => void;
  onBeadMove?: () => void;
  disabled?: boolean;
  allowTap?: boolean;
  allowDrag?: boolean;
  highlightedTarget?: {
    target: MotionTargetId;
    action: 'pulse' | 'glow';
    rod: number;
  } | null;
  fingerHint?: {
    visible: boolean;
    target?: MotionTargetId;
    finger?: 'index' | 'thumb';
    direction?: 'down' | 'up';
    rod: number;
  } | null;
  demoHand?: DemoHandState | null;
  activeFingerRule?: SorobanFingerRule | null;
  digitMode?: DigitDisplayMode;
  reducedMotion?: boolean;
}

function getHandPose(
  finger: 'index' | 'thumb',
  direction: 'down' | 'up'
): SorobanHandPose {
  if (finger === 'thumb') return 'thumb-up';
  return direction === 'up' ? 'index-up' : 'index-down';
}

/**
 * MotionSorobanBoard — 60fps spring-animated Soroban UI powered by motion/react.
 * Strictly visual/tactile: numeric readout is always computed directly from `state`
 * via `sorobanStateToNumber(state)`.
 * Includes realistic anatomical human-hand demonstration choreography & guided hints
 * following authentic Japanese Soroban rules (Index = upper bead & downward clear, Thumb = lower beads up).
 */
export const MotionSorobanBoard: React.FC<MotionSorobanBoardProps> = ({
  state,
  onChange,
  onBeadMove,
  disabled = false,
  allowTap = true,
  allowDrag = true,
  highlightedTarget = null,
  fingerHint = null,
  demoHand = null,
  activeFingerRule = null,
  digitMode = 'fa',
  reducedMotion = false,
}) => {
  const realValue = sorobanStateToNumber(state);
  const [displayedValue, setDisplayedValue] = useState<number>(realValue);
  const dragSessionRef = useRef<{
    rod: number;
    beadType: 'upper' | 'lower';
    beadIdx?: number;
    startY: number;
    initialActive: boolean;
    dragTriggered: boolean;
  } | null>(null);

  const suppressNextClickRef = useRef(false);

  // Smoothly animate numeric readout when real SorobanState changes
  useEffect(() => {
    if (reducedMotion || displayedValue === realValue) {
      setDisplayedValue(realValue);
      return;
    }
    const startVal = displayedValue;
    const delta = realValue - startVal;
    const duration = 260;
    const startTs = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayedValue(Math.round(startVal + delta * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [realValue, reducedMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  const columnsVisualOrder = state
    .map((col, idx) => ({ col, colIdx: idx }))
    .reverse();

  const springTransition = reducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 360, damping: 28, mass: 0.9 };

  const handleHeavenTap = (colIdx: number) => {
    if (disabled || !allowTap) return;
    onChange(toggleHeavenBead(state, colIdx));
    onBeadMove?.();
  };

  const handleEarthTap = (colIdx: number, beadIdx: number) => {
    if (disabled || !allowTap) return;
    onChange(toggleEarthBead(state, colIdx, beadIdx));
    onBeadMove?.();
  };

  const isMiddleBarGlowing = highlightedTarget?.target === 'middle-bar';

  return (
    <div
      dir="ltr"
      role="group"
      aria-label="تخته چرتکه آموزشی"
      className="w-full flex flex-col items-center justify-center select-none"
    >
      <div className="w-full max-w-[400px] rounded-3xl border-[6px] border-[#9A5B25] bg-gradient-to-b from-[#FFF8EC] to-[#FBEBD2] dark:from-slate-800 dark:to-slate-900 dark:border-amber-700 shadow-lg overflow-visible p-3 sm:p-4">
        {/* Live Authoritative Counter */}
        <div
          dir="rtl"
          className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-amber-200/80 dark:border-slate-700"
        >
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
            عدد روی چرتکه
          </span>
          <motion.span
            key={realValue}
            initial={reducedMotion ? false : { scale: 1.14 }}
            animate={{ scale: 1 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            data-testid="soroban-live-value"
            className="text-2xl sm:text-3xl font-black tabular-nums text-[#783F1D] dark:text-amber-300"
          >
            {formatNumber(displayedValue, digitMode)}
          </motion.span>
        </div>

        {/* Column place headers */}
        <div
          className="grid gap-2 mb-1"
          style={{ gridTemplateColumns: `repeat(${state.length}, minmax(0, 1fr))` }}
        >
          {columnsVisualOrder.map(({ col, colIdx }) => (
            <div
              key={`hdr_${colIdx}`}
              className="text-center text-xs font-bold text-slate-600 dark:text-slate-300"
            >
              <span>{getPlaceName(colIdx)}</span>
              <span className="mx-1 text-slate-400">·</span>
              <span className="font-extrabold tabular-nums text-slate-900 dark:text-white">
                {formatNumber(getColumnDigit(col), digitMode)}
              </span>
            </div>
          ))}
        </div>

        {/* Soroban Rods & Frame Interior */}
        <div
          className="relative grid gap-2 pt-2 pb-4 overflow-visible"
          style={{ gridTemplateColumns: `repeat(${state.length}, minmax(0, 1fr))` }}
        >
          {/* Central Reckoning Beam */}
          <motion.div
            aria-hidden="true"
            data-target="middle-bar"
            animate={
              isMiddleBarGlowing && !reducedMotion
                ? {
                    boxShadow: [
                      '0 0 0 0 rgba(251, 191, 36, 0)',
                      '0 0 18px 5px rgba(251, 191, 36, 0.85)',
                      '0 0 0 0 rgba(251, 191, 36, 0)',
                    ],
                  }
                : { boxShadow: '0 2px 4px rgba(0,0,0,0.15)' }
            }
            transition={
              isMiddleBarGlowing && !reducedMotion
                ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.2 }
            }
            className={`absolute left-0 right-0 top-[96px] h-3.5 rounded-full z-10 transition-colors ${
              isMiddleBarGlowing
                ? 'bg-amber-400 ring-2 ring-amber-200'
                : 'bg-[#783F1D] dark:bg-amber-700'
            }`}
          />

          {columnsVisualOrder.map(({ col, colIdx }) => {
            const earthColor = getColumnColor(colIdx);
            const upperHighlighted =
              highlightedTarget?.rod === colIdx && highlightedTarget.target === 'upper-bead';
            const upperFingerVisible =
              Boolean(fingerHint?.visible) &&
              fingerHint?.rod === colIdx &&
              fingerHint?.target === 'upper-bead';
            const upperDemoHandActive =
              Boolean(demoHand?.visible) &&
              demoHand?.rod === colIdx &&
              demoHand?.bead === 'upper';

            return (
              <div
                key={`rod_${colIdx}`}
                className="relative flex flex-col items-center min-h-[280px] overflow-visible"
              >
                {/* Vertical Rod */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 w-2 bg-slate-300 dark:bg-slate-600 rounded-full z-0"
                />

                {/* Upper Deck (Heaven Bead = 5) */}
                <div className="relative w-full h-[90px] flex flex-col items-center z-20 overflow-visible">
                  <motion.button
                    type="button"
                    data-testid={`upper-bead-${colIdx}`}
                    data-active={col.heavenActive ? 'true' : 'false'}
                    disabled={disabled}
                    aria-label={`مهره ۵ ستون ${getPlaceName(colIdx)}، ${
                      col.heavenActive ? 'فعال و نزدیک به تیرک وسط' : 'غیرفعال در بالا'
                    }`}
                    animate={{
                      y: col.heavenActive ? 40 : 4,
                      scale:
                        upperHighlighted && !reducedMotion ? [1, 1.08, 1] : 1,
                    }}
                    transition={
                      upperHighlighted && !reducedMotion
                        ? {
                            y: springTransition,
                            scale: { duration: 0.85, repeat: Infinity, ease: 'easeInOut' },
                          }
                        : springTransition
                    }
                    whileTap={disabled || reducedMotion ? undefined : { scale: 0.95 }}
                    onPointerDown={(e) => {
                      if (disabled || !allowDrag) return;
                      suppressNextClickRef.current = false;
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      dragSessionRef.current = {
                        rod: colIdx,
                        beadType: 'upper',
                        startY: e.clientY,
                        initialActive: col.heavenActive,
                        dragTriggered: false,
                      };
                    }}
                    onPointerMove={(e) => {
                      const drag = dragSessionRef.current;
                      if (!drag || drag.beadType !== 'upper' || drag.rod !== colIdx || drag.dragTriggered) {
                        return;
                      }
                      const dy = e.clientY - drag.startY;
                      if (Math.abs(dy) >= 14) {
                        const wantActive = dy > 0;
                        drag.dragTriggered = true;
                        suppressNextClickRef.current = true;
                        if (wantActive !== col.heavenActive) {
                          onChange(setHeavenBead(state, colIdx, wantActive));
                          onBeadMove?.();
                        }
                      }
                    }}
                    onPointerUp={() => {
                      dragSessionRef.current = null;
                    }}
                    onPointerCancel={() => {
                      dragSessionRef.current = null;
                    }}
                    onClick={() => {
                      if (suppressNextClickRef.current) {
                        suppressNextClickRef.current = false;
                        return;
                      }
                      handleHeavenTap(colIdx);
                    }}
                    style={{ touchAction: 'none' }}
                    className={`relative min-w-[68px] min-h-[44px] w-[62%] max-w-[96px] h-[44px] rounded-full bg-gradient-to-b from-orange-400 to-orange-600 border-2 border-orange-800 shadow-md flex items-center justify-center text-white font-black text-base cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                      upperHighlighted
                        ? 'ring-4 ring-amber-300 ring-offset-2 dark:ring-offset-slate-800'
                        : ''
                    }`}
                  >
                    <span className="tabular-nums">{formatNumber(5, digitMode)}</span>

                    {/* Realistic Human Hand During Demonstration Playback */}
                    <AnimatePresence>
                      {upperDemoHandActive && demoHand && (
                        <motion.div
                          key="demo-hand-upper"
                          data-testid="demo-soroban-hand"
                          data-finger={demoHand.finger}
                          data-phase={demoHand.phase}
                          aria-hidden="true"
                          initial={
                            reducedMotion
                              ? { opacity: 1 }
                              : { opacity: 0, x: 26, y: -14, scale: 0.9 }
                          }
                          animate={
                            demoHand.phase === 'release'
                              ? { opacity: 0, x: 20, y: -18, scale: 0.94 }
                              : demoHand.phase === 'push'
                              ? { opacity: 1, x: 0, y: 0, scale: 0.97 }
                              : { opacity: 1, x: 0, y: 0, scale: 1 }
                          }
                          exit={{ opacity: 0, x: 20, y: -16 }}
                          transition={{ duration: reducedMotion ? 0 : 0.24, ease: 'easeOut' }}
                          className="pointer-events-none absolute left-1/2 -translate-x-[12%] top-2 z-40"
                        >
                          <RealisticSorobanHand
                            pose={getHandPose(demoHand.finger, demoHand.direction)}
                            className="w-20 h-24 sm:w-24 sm:h-28"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Realistic Human Finger Hint for Guided Practice */}
                    <FingerHint
                      visible={upperFingerVisible}
                      direction={fingerHint?.direction ?? (col.heavenActive ? 'up' : 'down')}
                      finger={fingerHint?.finger ?? 'index'}
                      reducedMotion={reducedMotion}
                    />
                  </motion.button>
                </div>

                {/* Lower Deck (4 Earth Beads = 1 each) */}
                <div className="relative w-full flex-1 flex flex-col items-center justify-start pt-5 gap-1.5 z-20 overflow-visible">
                  {[0, 1, 2, 3].map((beadIdx) => {
                    const isActive = beadIdx < col.earthCount;
                    const targetKey = `lower-bead-${beadIdx}` as MotionTargetId;
                    const lowerHighlighted =
                      highlightedTarget?.rod === colIdx && highlightedTarget.target === targetKey;
                    const lowerFingerVisible =
                      Boolean(fingerHint?.visible) &&
                      fingerHint?.rod === colIdx &&
                      fingerHint?.target === targetKey;
                    const lowerDemoHandActive =
                      Boolean(demoHand?.visible) &&
                      demoHand?.rod === colIdx &&
                      demoHand?.bead === 'lower' &&
                      (demoHand?.beadIndex ?? 0) === beadIdx;

                    return (
                      <motion.button
                        key={`earth_${colIdx}_${beadIdx}`}
                        type="button"
                        data-testid={`lower-bead-${colIdx}-${beadIdx}`}
                        data-active={isActive ? 'true' : 'false'}
                        disabled={disabled}
                        aria-label={`مهره ۱ شماره ${formatNumber(beadIdx + 1, digitMode)} ستون ${getPlaceName(colIdx)}، ${
                          isActive ? 'فعال' : 'غیرفعال'
                        }`}
                        animate={{
                          y: isActive ? -8 : 22,
                          scale: lowerHighlighted && !reducedMotion ? [1, 1.07, 1] : 1,
                        }}
                        transition={
                          lowerHighlighted && !reducedMotion
                            ? {
                                y: springTransition,
                                scale: { duration: 0.85, repeat: Infinity, ease: 'easeInOut' },
                              }
                            : springTransition
                        }
                        whileTap={disabled || reducedMotion ? undefined : { scale: 0.95 }}
                        onPointerDown={(e) => {
                          if (disabled || !allowDrag) return;
                          suppressNextClickRef.current = false;
                          e.currentTarget.setPointerCapture?.(e.pointerId);
                          dragSessionRef.current = {
                            rod: colIdx,
                            beadType: 'lower',
                            beadIdx,
                            startY: e.clientY,
                            initialActive: isActive,
                            dragTriggered: false,
                          };
                        }}
                        onPointerMove={(e) => {
                          const drag = dragSessionRef.current;
                          if (
                            !drag ||
                            drag.beadType !== 'lower' ||
                            drag.rod !== colIdx ||
                            drag.beadIdx !== beadIdx ||
                            drag.dragTriggered
                          ) {
                            return;
                          }
                          const dy = e.clientY - drag.startY;
                          if (Math.abs(dy) >= 14) {
                            const wantActive = dy < 0;
                            drag.dragTriggered = true;
                            suppressNextClickRef.current = true;
                            if (wantActive !== isActive) {
                              const nextCount = wantActive ? beadIdx + 1 : beadIdx;
                              onChange(setEarthCount(state, colIdx, nextCount));
                              onBeadMove?.();
                            }
                          }
                        }}
                        onPointerUp={() => {
                          dragSessionRef.current = null;
                        }}
                        onPointerCancel={() => {
                          dragSessionRef.current = null;
                        }}
                        onClick={() => {
                          if (suppressNextClickRef.current) {
                            suppressNextClickRef.current = false;
                            return;
                          }
                          handleEarthTap(colIdx, beadIdx);
                        }}
                        style={{
                          backgroundColor: earthColor,
                          touchAction: 'none',
                        }}
                        className={`relative min-w-[68px] min-h-[38px] w-[62%] max-w-[96px] h-[38px] rounded-full border-2 border-black/20 shadow-md flex items-center justify-center text-white font-bold text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                          lowerHighlighted
                            ? 'ring-4 ring-amber-300 ring-offset-2 dark:ring-offset-slate-800'
                            : ''
                        }`}
                      >
                        <span className="w-6 h-1.5 rounded-full bg-white/40" />

                        {/* Realistic Human Hand During Demonstration Playback */}
                        <AnimatePresence>
                          {lowerDemoHandActive && demoHand && (
                            <motion.div
                              key={`demo-hand-lower-${beadIdx}`}
                              data-testid="demo-soroban-hand"
                              data-finger={demoHand.finger}
                              data-phase={demoHand.phase}
                              aria-hidden="true"
                              initial={
                                reducedMotion
                                  ? { opacity: 1 }
                                  : { opacity: 0, x: 24, y: 18, scale: 0.9 }
                              }
                              animate={
                                demoHand.phase === 'release'
                                  ? { opacity: 0, x: 20, y: 18, scale: 0.94 }
                                  : demoHand.phase === 'push'
                                  ? { opacity: 1, x: 0, y: 0, scale: 0.97 }
                                  : { opacity: 1, x: 0, y: 0, scale: 1 }
                              }
                              exit={{ opacity: 0, x: 20, y: 16 }}
                              transition={{ duration: reducedMotion ? 0 : 0.24, ease: 'easeOut' }}
                              className={`pointer-events-none absolute left-1/2 -translate-x-[12%] z-40 ${
                                demoHand.direction === 'up' ? 'top-3' : 'top-1'
                              }`}
                            >
                              <RealisticSorobanHand
                                pose={getHandPose(demoHand.finger, demoHand.direction)}
                                className="w-20 h-24 sm:w-24 sm:h-28"
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <FingerHint
                          visible={lowerFingerVisible}
                          direction={
                            fingerHint?.direction ?? (isActive ? 'down' : 'up')
                          }
                          finger={
                            fingerHint?.finger ?? (isActive ? 'index' : 'thumb')
                          }
                          reducedMotion={reducedMotion}
                        />
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean Authentic Soroban Rule Strip */}
        {activeFingerRule && (
          <div
            dir="rtl"
            data-testid="soroban-finger-rule"
            className="mt-2 pt-2 border-t border-amber-200/80 dark:border-slate-700 flex items-center justify-center gap-2 text-xs font-bold text-[#783F1D] dark:text-amber-200 text-center"
          >
            <span>{activeFingerRule.ruleTitleFa}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#0D7060] dark:text-emerald-300">
              {activeFingerRule.fingerLabelFa}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
