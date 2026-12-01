import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  AppSettings,
  LessonProgress,
  SessionResult,
  SorobanState,
} from '../../types/app';
import type {
  CoachVisualState,
  DemoHandState,
  MotionCommand,
  MotionLessonData,
  MotionPlayerSnapshot,
  MotionTargetId,
} from '../../types/motionLesson';
import {
  applyBeadMoveCommand,
  calculateMotionLessonStars,
  evaluateMotionStepInteraction,
  getExpectedStateBeforeStep,
  getSorobanFingerRule,
  getStepActiveFingerRule,
  motionInitialStateToSoroban,
  sanitizeResumeStepIndex,
} from './motionLessonEngine';
import { sorobanStateToNumber } from '../abacus/sorobanEngine';
import { MotionSorobanBoard } from './motion/MotionSorobanBoard';
import { CoachAvatarLayer } from './motion/CoachAvatarLayer';
import { audioEngine } from '../../lib/audioEngine';
import { formatNumber } from '../../lib/numbers';

export interface LessonPlayerProps {
  lessonData: MotionLessonData;
  settings: AppSettings;
  initialProgress?: LessonProgress;
  onProgressChange?: (snapshot: MotionPlayerSnapshot) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onComplete: (
    result: SessionResult,
    score: number,
    attempts: number,
    rewardBadgeId?: string
  ) => void;
  onExit: () => void;
}

function mapSoundAsset(
  asset: Extract<MotionCommand, { type: 'sound' }>['asset']
) {
  switch (asset) {
    case 'beadSound':
      return 'beadClick' as const;
    case 'correctSound':
      return 'success' as const;
    case 'tryAgainSound':
      return 'tryAgain' as const;
    case 'completeSound':
      return 'levelComplete' as const;
  }
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lessonData,
  settings,
  initialProgress,
  onProgressChange,
  onUpdateSettings,
  onComplete,
  onExit,
}) => {
  const totalSteps = lessonData.steps.length;
  const initialStepIndex = sanitizeResumeStepIndex(
    initialProgress?.currentStepIndex,
    totalSteps
  );

  const [stepIndex, setStepIndex] = useState<number>(initialStepIndex);
  const [sorobanState, setSorobanState] = useState<SorobanState>(() =>
    getExpectedStateBeforeStep(lessonData, initialStepIndex)
  );
  const [coachState, setCoachState] = useState<CoachVisualState>('idle');
  const [feedbackBanner, setFeedbackBanner] = useState<{
    message: string;
    tone: 'info' | 'success' | 'encourage';
  } | null>(null);
  const [highlightedTarget, setHighlightedTarget] = useState<{
    target: MotionTargetId;
    action: 'pulse' | 'glow';
    rod: number;
  } | null>(null);
  const [fingerHint, setFingerHint] = useState<{
    visible: boolean;
    target?: MotionTargetId;
    finger?: 'index' | 'thumb';
    direction?: 'down' | 'up';
    rod: number;
  } | null>(null);
  const [demoHand, setDemoHand] = useState<DemoHandState | null>(null);
  const [isCoachSpeaking, setIsCoachSpeaking] = useState<boolean>(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [unlockedBadge, setUnlockedBadge] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const [stepSolved, setStepSolved] = useState<boolean>(false);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [isTimelinePlaying, setIsTimelinePlaying] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [replayNonce, setReplayNonce] = useState<number>(0);

  const [attempts, setAttempts] = useState<number>(initialProgress?.attempts ?? 0);
  const [mistakes, setMistakes] = useState<number>(initialProgress?.mistakes ?? 0);
  const [attemptsOnStep, setAttemptsOnStep] = useState<number>(0);
  const [timeSpentSeconds, setTimeSpentSeconds] = useState<number>(
    initialProgress?.timeSpentSeconds ?? 0
  );
  const [completedStepIds, setCompletedStepIds] = useState<string[]>(
    initialProgress?.completedStepIds ?? []
  );

  const currentStep = lessonData.steps[stepIndex] ?? lessonData.steps[0];
  const timeoutsRef = useRef<number[]>([]);
  const timelineRunIdRef = useRef<number>(0);

  const clearScheduledTimers = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  // Cleanup timers and speech on unmount
  useEffect(() => {
    return () => {
      timelineRunIdRef.current += 1;
      clearScheduledTimers();
      audioEngine.stopSpeech();
    };
  }, [clearScheduledTimers]);

  // Track active lesson time while unpaused
  useEffect(() => {
    if (isPaused) return;
    const intervalId = window.setInterval(() => {
      setTimeSpentSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [isPaused]);

  // Emit resumable progress snapshot whenever key progression state updates
  useEffect(() => {
    onProgressChange?.({
      lessonId: lessonData.lessonId,
      currentStepIndex: stepIndex,
      attempts,
      mistakes,
      timeSpentSeconds,
      completedStepIds,
      sorobanState,
    });
  }, [
    lessonData.lessonId,
    stepIndex,
    attempts,
    mistakes,
    timeSpentSeconds,
    completedStepIds,
    sorobanState,
    onProgressChange,
  ]);

  const executeSideEffectCommands = useCallback(
    (commands?: MotionCommand[]) => {
      if (!commands || commands.length === 0) return;

      for (const cmd of commands) {
        if (cmd.type === 'coach') {
          setCoachState(cmd.state);
        } else if (cmd.type === 'finger_hint') {
          if (cmd.action === 'hide' || cmd.visible === false) {
            setFingerHint(null);
          } else {
            const targetId = cmd.target ?? 'upper-bead';
            const inferredRule = getSorobanFingerRule(
              targetId === 'upper-bead' ? 'upper' : 'lower',
              'active'
            );
            setFingerHint({
              visible: true,
              target: targetId,
              finger: cmd.finger ?? inferredRule.finger,
              direction: inferredRule.direction,
              rod: cmd.rod ?? 0,
            });
          }
        } else if (cmd.type === 'sound') {
          audioEngine.play(mapSoundAsset(cmd.asset));
        } else if (cmd.type === 'particle' && cmd.action === 'confetti') {
          setShowConfetti(true);
          scheduleTimeout(() => setShowConfetti(false), Math.max(400, cmd.durationMs));
        } else if (cmd.type === 'feedback') {
          setFeedbackBanner({ message: cmd.message, tone: 'encourage' });
        } else if (cmd.type === 'badge' && cmd.action === 'unlock') {
          setUnlockedBadge({
            id: cmd.badgeId,
            title: cmd.badgeTitle || 'قهرمان مهرهٔ ۵',
          });
        }
      }
    },
    [scheduleTimeout]
  );

  // Advance step cleanly
  const handleAdvanceStep = useCallback(() => {
    audioEngine.play('uiTap');
    audioEngine.stopSpeech();

    const nextCompleted = completedStepIds.includes(currentStep.stepId)
      ? completedStepIds
      : [...completedStepIds, currentStep.stepId];
    setCompletedStepIds(nextCompleted);

    if (stepIndex < totalSteps - 1) {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      setStepSolved(false);
      setSelectedChoice(null);
      setFeedbackBanner(null);
      setAttemptsOnStep(0);
      setIsPaused(false);
      return;
    }

    // Lesson complete -> compute real stars and commit to parent/profile
    const interactiveCount = lessonData.steps.filter(
      (s) =>
        s.interaction.mode === 'move_bead' ||
        s.interaction.mode === 'multiple_choice'
    ).length;
    const stars = calculateMotionLessonStars(mistakes, interactiveCount);
    const totalScore = Math.max(1, totalSteps);
    const totalAttemptCount = Math.max(totalScore, attempts);

    audioEngine.play('levelComplete');
    onComplete(
      {
        title: `آفرین! درس «${lessonData.title}» کامل شد`,
        skill: 'recognition',
        stars,
        correctCount: totalScore,
        totalCount: totalAttemptCount,
        message: 'مهرهٔ بالایی ۵ را با موفقیت یاد گرفتی و در چرتکه ساختی!',
        nextAction: 'next-lesson',
        lessonId: lessonData.lessonId,
      },
      totalScore,
      totalAttemptCount,
      lessonData.completionCriteria?.rewardBadgeId
    );
  }, [
    attempts,
    completedStepIds,
    currentStep.stepId,
    lessonData.completionCriteria?.rewardBadgeId,
    lessonData.lessonId,
    lessonData.steps,
    lessonData.title,
    mistakes,
    onComplete,
    stepIndex,
    totalSteps,
  ]);

  // Run sequential motionCommands whenever entering a step or replaying
  useEffect(() => {
    if (isPaused) {
      clearScheduledTimers();
      setIsTimelinePlaying(false);
      return;
    }

    const runId = ++timelineRunIdRef.current;
    clearScheduledTimers();

    const startState = getExpectedStateBeforeStep(lessonData, stepIndex);
    setSorobanState(startState);
    setHighlightedTarget(null);
    setFingerHint(null);
    setDemoHand(null);
    setUnlockedBadge(null);
    setFeedbackBanner(null);
    setSelectedChoice(null);
    setShowConfetti(false);

    const autoPassInitial =
      currentStep.interaction.mode === 'continue_button';
    setStepSolved(autoPassInitial);
    setIsTimelinePlaying(true);

    // Trigger onEnter voice-over safely (never blocks if muted or file missing)
    const shouldPlayVoice = currentStep.onEnter?.some(
      (c) => c.type === 'audio' && c.action === 'playVoiceOver'
    );
    if (shouldPlayVoice || currentStep.voiceOver) {
      setIsCoachSpeaking(true);
      audioEngine.speakPersian(
        currentStep.instructionText,
        undefined,
        currentStep.voiceOver
      );
      scheduleTimeout(() => {
        if (timelineRunIdRef.current !== runId) return;
        setIsCoachSpeaking(false);
      }, Math.min(4200, Math.max(1600, currentStep.instructionText.length * 55)));
    } else {
      setIsCoachSpeaking(false);
    }

    const speedFactor = settings.reducedMotion ? 0.15 : 1;
    let cursorMs = 120;

    for (const cmd of currentStep.motionCommands) {
      if (cmd.type === 'coach') {
        const at = cursorMs;
        scheduleTimeout(() => {
          if (timelineRunIdRef.current !== runId) return;
          setCoachState(cmd.state);
        }, at);
      } else if (cmd.type === 'highlight') {
        const at = cursorMs;
        const repeatCount = Math.max(1, cmd.repeat ?? 1);
        const span = Math.round(cmd.durationMs * repeatCount * speedFactor);
        scheduleTimeout(() => {
          if (timelineRunIdRef.current !== runId) return;
          setHighlightedTarget({
            target: cmd.target,
            action: cmd.action,
            rod: cmd.rod ?? 0,
          });
        }, at);
        scheduleTimeout(() => {
          if (timelineRunIdRef.current !== runId) return;
          setHighlightedTarget((cur) =>
            cur?.target === cmd.target ? null : cur
          );
        }, at + Math.max(300, span));
        cursorMs += Math.min(550, Math.round(cmd.durationMs * 0.45 * speedFactor));
      } else if (cmd.type === 'bead_move') {
        const approachDelay = Math.round(280 * speedFactor);
        const moveDuration = Math.round(cmd.durationMs * speedFactor);
        const releaseHold = Math.round(300 * speedFactor);
        const rule = getSorobanFingerRule(cmd.bead, cmd.to);
        const handTemplate: Omit<DemoHandState, 'phase'> = {
          visible: true,
          rod: cmd.rod,
          bead: cmd.bead,
          beadIndex: cmd.beadIndex ?? 0,
          finger: rule.finger,
          direction: rule.direction,
          targetActive: cmd.to === 'active',
        };

        const approachAt = cursorMs;
        const pushAt = approachAt + approachDelay;
        const releaseAt = pushAt + Math.max(220, Math.round(moveDuration * 0.72));
        const hideAt = releaseAt + releaseHold;

        scheduleTimeout(() => {
          if (timelineRunIdRef.current !== runId) return;
          setDemoHand({ ...handTemplate, phase: 'approach' });
        }, approachAt);

        scheduleTimeout(() => {
          if (timelineRunIdRef.current !== runId) return;
          setDemoHand({ ...handTemplate, phase: 'push' });
          setSorobanState((prev) => applyBeadMoveCommand(prev, cmd));
        }, pushAt);

        scheduleTimeout(() => {
          if (timelineRunIdRef.current !== runId) return;
          setDemoHand({ ...handTemplate, phase: 'release' });
        }, releaseAt);

        scheduleTimeout(() => {
          if (timelineRunIdRef.current !== runId) return;
          setDemoHand(null);
        }, hideAt);

        cursorMs = Math.max(pushAt + Math.max(180, moveDuration), hideAt);
      } else if (cmd.type === 'finger_hint') {
        const at = cursorMs;
        scheduleTimeout(() => {
          if (timelineRunIdRef.current !== runId) return;
          if (cmd.action === 'hide' || cmd.visible === false) {
            setFingerHint(null);
          } else {
            const targetId = cmd.target ?? 'upper-bead';
            const inferredRule = getSorobanFingerRule(
              targetId === 'upper-bead' ? 'upper' : 'lower',
              'active'
            );
            setFingerHint({
              visible: true,
              target: targetId,
              finger: cmd.finger ?? inferredRule.finger,
              direction: inferredRule.direction,
              rod: cmd.rod ?? 0,
            });
          }
        }, at);
      } else if (cmd.type === 'sound') {
        const at = cursorMs;
        scheduleTimeout(() => {
          if (timelineRunIdRef.current !== runId) return;
          audioEngine.play(mapSoundAsset(cmd.asset));
        }, at);
      } else if (cmd.type === 'particle' && cmd.action === 'confetti') {
        const at = cursorMs;
        scheduleTimeout(() => {
          if (timelineRunIdRef.current !== runId) return;
          setShowConfetti(true);
          scheduleTimeout(() => setShowConfetti(false), Math.max(400, cmd.durationMs));
        }, at);
      } else if (cmd.type === 'badge' && cmd.action === 'unlock') {
        const at = cursorMs;
        scheduleTimeout(() => {
          if (timelineRunIdRef.current !== runId) return;
          setUnlockedBadge({
            id: cmd.badgeId,
            title: cmd.badgeTitle || 'قهرمان مهرهٔ ۵',
          });
        }, at);
      }
    }

    scheduleTimeout(() => {
      if (timelineRunIdRef.current !== runId) return;
      setIsTimelinePlaying(false);

      if (currentStep.interaction.mode === 'watch_then_continue') {
        executeSideEffectCommands(currentStep.onSuccess);
        setStepSolved(true);
      }
    }, cursorMs + 100);

    return () => {
      clearScheduledTimers();
    };
  }, [
    stepIndex,
    replayNonce,
    isPaused,
    currentStep,
    lessonData,
    settings.reducedMotion,
    clearScheduledTimers,
    scheduleTimeout,
    executeSideEffectCommands,
  ]);

  // Auto-advance for watch_then_continue once solved & unpaused
  useEffect(() => {
    if (
      isPaused ||
      !stepSolved ||
      currentStep.interaction.mode !== 'watch_then_continue'
    ) {
      return;
    }
    const waitMs = Math.max(600, currentStep.interaction.autoContinueAfterMs);
    const id = window.setTimeout(() => {
      handleAdvanceStep();
    }, waitMs);
    return () => window.clearTimeout(id);
  }, [currentStep, handleAdvanceStep, isPaused, stepSolved]);

  // Handle user bead move during guided_practice
  const handleUserSorobanChange = (nextState: SorobanState) => {
    setSorobanState(nextState);

    if (currentStep.interaction.mode !== 'move_bead' || stepSolved) {
      return;
    }

    const { passed, realValue } = evaluateMotionStepInteraction(
      currentStep,
      nextState
    );
    setAttempts((a) => a + 1);

    if (passed) {
      setStepSolved(true);
      setHighlightedTarget(null);
      executeSideEffectCommands(currentStep.onSuccess);
      setFeedbackBanner({
        message: `آفرین قهرمان! عدد ${formatNumber(realValue, settings.digitMode)} را کاملاً درست ساختی!`,
        tone: 'success',
      });
      audioEngine.speakPersian(
        `آفرین! عدد ${realValue} را عالی ساختی.`,
        'cheer',
        undefined,
        'praise_correct'
      );
    } else {
      setMistakes((m) => m + 1);
      setAttemptsOnStep((a) => a + 1);
      executeSideEffectCommands(currentStep.onError);
      if (attemptsOnStep + 1 >= currentStep.interaction.maxAttempts) {
        const targetId: MotionTargetId =
          currentStep.interaction.target.bead === 'upper'
            ? 'upper-bead'
            : (`lower-bead-${currentStep.interaction.target.beadIndex ?? 0}` as MotionTargetId);
        setHighlightedTarget({
          target: targetId,
          action: 'pulse',
          rod: currentStep.interaction.target.rod,
        });
      }
    }
  };

  // Handle multiple_choice click during knowledge_check
  const handleSelectChoice = (choice: number) => {
    if (currentStep.interaction.mode !== 'multiple_choice' || stepSolved) return;

    audioEngine.play('uiTap');
    setSelectedChoice(choice);
    setAttempts((a) => a + 1);

    const { passed } = evaluateMotionStepInteraction(
      currentStep,
      sorobanState,
      choice
    );

    if (passed) {
      setStepSolved(true);
      executeSideEffectCommands(currentStep.onSuccess);
      setFeedbackBanner({
        message: `کاملاً درست! مهرهٔ بالایی ارزش ${formatNumber(choice, settings.digitMode)} دارد.`,
        tone: 'success',
      });
      audioEngine.speakPersian('عالیه! کاملاً درست گفتی.', 'cheer', undefined, 'praise_correct');
    } else {
      setMistakes((m) => m + 1);
      setAttemptsOnStep((a) => a + 1);
      executeSideEffectCommands(currentStep.onError);
      audioEngine.speakPersian('اشکالی ندارد! دوباره فکر کن و انتخاب کن.', 'encourage', undefined, 'try_again');
    }
  };

  const handleResetStep = () => {
    audioEngine.play('uiTap');
    setIsPaused(false);
    setStepSolved(currentStep.interaction.mode === 'continue_button');
    setSelectedChoice(null);
    setFeedbackBanner(null);
    setSorobanState(
      currentStep.type === 'guided_practice'
        ? motionInitialStateToSoroban(lessonData.initialState)
        : getExpectedStateBeforeStep(lessonData, stepIndex)
    );
    setReplayNonce((n) => n + 1);
  };

  const handlePreviousStep = () => {
    if (stepIndex <= 0) return;
    audioEngine.play('uiTap');
    audioEngine.stopSpeech();
    setIsPaused(false);
    setStepSolved(false);
    setFeedbackBanner(null);
    setStepIndex((i) => Math.max(0, i - 1));
  };

  const isBoardInteractive =
    currentStep.interaction.mode === 'move_bead' && !stepSolved && !isPaused;

  const allowTap =
    currentStep.interaction.mode === 'move_bead'
      ? currentStep.interaction.allowTap
      : false;
  const allowDrag =
    currentStep.interaction.mode === 'move_bead'
      ? currentStep.interaction.allowDrag
      : false;

  const confettiParticles = useMemo(
    () => [
      { id: 1, left: '12%', color: '#F59E0B', delay: 0 },
      { id: 2, left: '26%', color: '#10B981', delay: 0.06 },
      { id: 3, left: '42%', color: '#3B82F6', delay: 0.12 },
      { id: 4, left: '58%', color: '#EC4899', delay: 0.04 },
      { id: 5, left: '74%', color: '#8B5CF6', delay: 0.1 },
      { id: 6, left: '88%', color: '#EF4444', delay: 0.08 },
    ],
    []
  );

  const progressPct = Math.round(((stepIndex + 1) / Math.max(1, totalSteps)) * 100);
  const currentNumericValue = sorobanStateToNumber(sorobanState);

  return (
    <div
      dir={lessonData.direction}
      className="relative min-h-[100dvh] flex flex-col bg-[#FFF9F2] dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-x-hidden"
    >
      {/* Celebratory Confetti Overlay (compositor transforms only) */}
      <AnimatePresence>
        {showConfetti && !settings.reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
          >
            {confettiParticles.map((p) => (
              <motion.span
                key={p.id}
                initial={{ y: -24, opacity: 1, rotate: 0 }}
                animate={{ y: 420, opacity: 0, rotate: 220 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, delay: p.delay, ease: 'easeOut' }}
                style={{ left: p.left, backgroundColor: p.color }}
                className="absolute top-8 w-3.5 h-3.5 rounded-sm shadow-sm"
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Compact Top Bar */}
      <header className="shrink-0 bg-gradient-to-b from-[#F49A67] to-[#F8BA88] dark:from-slate-900 dark:to-slate-900 border-b border-[#E3B488] dark:border-slate-800 px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            audioEngine.stopSpeech();
            onExit();
          }}
          aria-label="خروج به نقشه آموزش"
          className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-white/95 hover:bg-white dark:bg-slate-800 text-[#783F1D] dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1 shadow-sm"
        >
          <ArrowRight className="w-5 h-5" />
          <span className="hidden sm:inline whitespace-nowrap">نقشه</span>
        </button>

        <div className="min-w-0 flex-1 text-center px-1">
          <h1 className="text-sm sm:text-base font-extrabold text-white dark:text-white truncate drop-shadow-[0_1px_0_rgba(120,63,29,0.45)]">
            {lessonData.title}
          </h1>
          <div className="mt-1 flex items-center justify-center gap-2 text-[11px] font-bold text-white/95 dark:text-slate-300 tabular-nums">
            <span>
              گام {formatNumber(stepIndex + 1, settings.digitMode)} از{' '}
              {formatNumber(totalSteps, settings.digitMode)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatNumber(progressPct, settings.digitMode)}٪</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            const nextVal = !settings.speechEnabled;
            onUpdateSettings({ speechEnabled: nextVal, soundEnabled: nextVal });
            if (!nextVal) {
              audioEngine.stopSpeech();
            } else {
              audioEngine.speakPersian(
                currentStep.instructionText,
                undefined,
                currentStep.voiceOver
              );
            }
          }}
          aria-label={settings.speechEnabled ? 'قطع صدای آموزش' : 'پخش صدای آموزش'}
          className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-white/95 hover:bg-white dark:bg-slate-800 text-[#783F1D] dark:text-slate-200 flex items-center justify-center shadow-sm"
        >
          {settings.speechEnabled ? (
            <Volume2 className="w-5 h-5" />
          ) : (
            <VolumeX className="w-5 h-5 text-slate-400" />
          )}
        </button>
      </header>

      {/* Progress Strip */}
      <div className="w-full h-1.5 bg-amber-100 dark:bg-slate-800">
        <div
          className="h-full bg-[#4BB543] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Responsive Stage + Coach + Playback Deck */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 py-3 sm:py-5 flex flex-col gap-3 sm:gap-4 justify-between">
        {/* Coach Instruction & Dynamic Feedback */}
        <CoachAvatarLayer
          coachState={coachState}
          message={currentStep.instructionText}
          feedbackMessage={feedbackBanner?.message}
          feedbackTone={feedbackBanner?.tone ?? 'info'}
          activeFingerRule={getStepActiveFingerRule(currentStep)}
          isSpeaking={isCoachSpeaking}
          reducedMotion={settings.reducedMotion}
          onTapCoach={() => {
            setIsCoachSpeaking(true);
            audioEngine.speakPersian(
              currentStep.instructionText,
              undefined,
              currentStep.voiceOver
            );
            scheduleTimeout(() => setIsCoachSpeaking(false), 2200);
          }}
        />

        {/* Playback Controls Toolbar */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePreviousStep}
              disabled={stepIndex === 0}
              aria-label="گام قبلی"
              className="min-h-[44px] px-3 rounded-xl border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40 flex items-center gap-1 whitespace-nowrap"
            >
              <ChevronRight className="w-4 h-4" />
              <span>قبلی</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.play('uiTap');
                setIsPaused((p) => !p);
              }}
              aria-label={isPaused ? 'ادامه پخش' : 'توقف موقت'}
              className="min-h-[44px] px-3 rounded-xl border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1 whitespace-nowrap"
            >
              {isPaused ? (
                <>
                  <Play className="w-4 h-4 text-emerald-600" />
                  <span>ادامه</span>
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4 text-amber-600" />
                  <span>توقف</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResetStep}
              aria-label="پخش دوباره انیمیشن یا بازنشانی این گام"
              className="min-h-[44px] px-3 rounded-xl border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>پخش مجدد</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ reducedMotion: !settings.reducedMotion })
            }
            className="min-h-[44px] px-3 rounded-xl border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap"
          >
            {settings.reducedMotion ? 'حرکت ساده: روشن' : 'حرکت ساده: خاموش'}
          </button>
        </div>

        {/* Interactive Soroban Canvas */}
        <div className="flex-1 flex flex-col items-center justify-center py-1">
          <MotionSorobanBoard
            state={sorobanState}
            onChange={handleUserSorobanChange}
            onBeadMove={() => audioEngine.play('beadClick')}
            disabled={!isBoardInteractive}
            allowTap={allowTap}
            allowDrag={allowDrag}
            highlightedTarget={highlightedTarget}
            fingerHint={fingerHint}
            demoHand={demoHand}
            activeFingerRule={getStepActiveFingerRule(currentStep)}
            digitMode={settings.digitMode}
            reducedMotion={settings.reducedMotion}
          />

          {/* Knowledge Check Multiple-Choice Options */}
          {currentStep.interaction.mode === 'multiple_choice' && (() => {
            const mc = currentStep.interaction;
            return (
              <div className="w-full max-w-[390px] mt-4 space-y-2">
                {mc.question && (
                  <p className="text-center text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    {mc.question}
                  </p>
                )}
                <div className="grid grid-cols-3 gap-2.5">
                  {mc.choices.map((choice) => {
                    const isSelected = selectedChoice === choice;
                    const isCorrectChoice = choice === mc.correctChoice;
                    const showSuccess = stepSolved && isCorrectChoice;
                    const showWrong = isSelected && !isCorrectChoice;

                    return (
                      <button
                        key={choice}
                        type="button"
                        data-testid={`choice-${choice}`}
                        disabled={stepSolved}
                        onClick={() => handleSelectChoice(choice)}
                        className={`min-h-[52px] rounded-2xl border-2 font-black text-lg tabular-nums transition-all ${
                          showSuccess
                            ? 'bg-emerald-500 border-emerald-700 text-white shadow-sm'
                            : showWrong
                            ? 'bg-amber-100 border-amber-400 text-amber-900 dark:bg-amber-950/60 dark:text-amber-100'
                            : 'bg-white hover:bg-amber-50 border-amber-300 text-slate-900 dark:bg-slate-900 dark:border-slate-700 dark:text-white'
                        }`}
                      >
                        {formatNumber(choice, settings.digitMode)}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* Completion Badge Reveal */}
          {unlockedBadge && (
            <motion.div
              initial={settings.reducedMotion ? false : { scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: settings.reducedMotion ? 0 : 0.25 }}
              className="mt-4 w-full max-w-[390px] rounded-2xl border border-amber-300 bg-gradient-to-l from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-slate-900 dark:border-amber-700 p-3.5 flex items-center gap-3 shadow-sm"
            >
              <div className="w-11 h-11 rounded-2xl bg-amber-400 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Award className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                  نشان جدید باز شد
                </div>
                <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                  {unlockedBadge.title}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* Bottom Ergonomic Thumb Action Bar */}
      <footer className="shrink-0 bg-white/95 dark:bg-slate-900/95 border-t border-amber-200 dark:border-slate-800 px-4 py-3 pb-safe">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          {currentStep.interaction.mode === 'continue_button' && (
            <button
              type="button"
              data-testid="lesson-continue-btn"
              onClick={() => {
                executeSideEffectCommands(currentStep.onSuccess);
                handleAdvanceStep();
              }}
              className="w-full min-h-[52px] rounded-2xl bg-[#4BB543] hover:bg-[#41A23A] border-b-4 border-[#2E8228] active:border-b-0 active:translate-y-0.5 text-white font-extrabold text-base flex items-center justify-center gap-2 transition-all"
            >
              <Sparkles className="w-5 h-5" />
              <span>{currentStep.interaction.buttonText}</span>
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {currentStep.interaction.mode === 'watch_then_continue' && (
            <button
              type="button"
              data-testid="lesson-watch-continue-btn"
              onClick={handleAdvanceStep}
              className={`w-full min-h-[52px] rounded-2xl border-b-4 font-extrabold text-base flex items-center justify-center gap-2 transition-all ${
                stepSolved || !isTimelinePlaying
                  ? 'bg-[#4BB543] hover:bg-[#41A23A] border-[#2E8228] text-white'
                  : 'bg-[#5472EB] hover:bg-[#425FD6] border-[#354EB8] text-white'
              }`}
            >
              <span>
                {isTimelinePlaying
                  ? 'در حال نمایش انیمیشن...'
                  : currentStep.interaction.buttonText || 'دیدم، مرحله بعد'}
              </span>
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {currentStep.interaction.mode === 'move_bead' &&
            (!stepSolved ? (
              <div className="w-full flex items-center justify-between gap-3">
                <div className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
                  مقدار فعلی:{' '}
                  <span className="font-black tabular-nums text-slate-900 dark:text-white">
                    {formatNumber(currentNumericValue, settings.digitMode)}
                  </span>{' '}
                  / هدف:{' '}
                  <span className="font-black tabular-nums text-orange-600 dark:text-amber-400">
                    {formatNumber(currentStep.expectedValue, settings.digitMode)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleUserSorobanChange(sorobanState)}
                  className="min-h-[48px] px-5 rounded-2xl bg-[#5472EB] hover:bg-[#425FD6] border-b-4 border-[#354EB8] text-white font-extrabold text-sm flex items-center gap-1.5 shrink-0"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>بررسی</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                data-testid="lesson-next-btn"
                onClick={handleAdvanceStep}
                className="w-full min-h-[52px] rounded-2xl bg-[#4BB543] hover:bg-[#41A23A] border-b-4 border-[#2E8228] text-white font-extrabold text-base flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                <span>مرحله بعد</span>
                <ChevronLeft className="w-5 h-5" />
              </button>
            ))}

          {currentStep.interaction.mode === 'multiple_choice' &&
            (stepSolved ? (
              <button
                type="button"
                data-testid="lesson-choice-next-btn"
                onClick={handleAdvanceStep}
                className="w-full min-h-[52px] rounded-2xl bg-[#4BB543] hover:bg-[#41A23A] border-b-4 border-[#2E8228] text-white font-extrabold text-base flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                <span>مرحله بعد</span>
                <ChevronLeft className="w-5 h-5" />
              </button>
            ) : (
              <p className="w-full text-center text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 py-2">
                یکی از گزینه‌های بالا را لمس کن تا پاسخ بررسی شود.
              </p>
            ))}
        </div>
      </footer>
    </div>
  );
};
