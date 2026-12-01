import type { SorobanState } from './app';

export type MotionDirection = 'rtl' | 'ltr';

export type MotionStepType =
  | 'explanation'
  | 'demonstration'
  | 'guided_practice'
  | 'knowledge_check'
  | 'completion';

export type MotionInteractionMode =
  | 'continue_button'
  | 'watch_then_continue'
  | 'move_bead'
  | 'multiple_choice';

export type CoachVisualState =
  | 'idle'
  | 'pointing'
  | 'happy'
  | 'encouraging'
  | 'celebrate';

export type MotionTargetId =
  | 'upper-bead'
  | 'middle-bar'
  | 'lower-bead-0'
  | 'lower-bead-1'
  | 'lower-bead-2'
  | 'lower-bead-3';

export type MotionCommand =
  | {
      type: 'highlight';
      target: MotionTargetId;
      action: 'pulse' | 'glow';
      durationMs: number;
      repeat?: number;
      rod?: number;
    }
  | {
      type: 'coach';
      action: 'show' | 'setState';
      state: CoachVisualState;
    }
  | {
      type: 'bead_move';
      rod: number;
      bead: 'upper' | 'lower';
      beadIndex?: number;
      to: 'active' | 'inactive';
      durationMs: number;
      easing?: string;
    }
  | {
      type: 'number_change';
      from: number;
      to: number;
      durationMs: number;
    }
  | {
      type: 'finger_hint';
      action: 'point_to' | 'hide';
      target?: MotionTargetId;
      finger?: 'index' | 'thumb';
      visible?: boolean;
      rod?: number;
    }
  | {
      type: 'sound';
      asset: 'beadSound' | 'correctSound' | 'tryAgainSound' | 'completeSound';
      when: 'immediate' | 'animationComplete';
    }
  | {
      type: 'audio';
      action: 'playVoiceOver';
    }
  | {
      type: 'particle';
      action: 'confetti';
      durationMs: number;
    }
  | {
      type: 'badge';
      action: 'unlock';
      badgeId: string;
      badgeTitle?: string;
    }
  | {
      type: 'feedback';
      message: string;
    };

export type MotionInteraction =
  | {
      mode: 'continue_button';
      buttonText: string;
    }
  | {
      mode: 'watch_then_continue';
      autoContinueAfterMs: number;
      buttonText?: string;
    }
  | {
      mode: 'move_bead';
      target: {
        rod: number;
        bead: 'upper' | 'lower';
        beadIndex?: number;
        requiredState: 'active' | 'inactive';
      };
      allowTap: boolean;
      allowDrag: boolean;
      maxAttempts: number;
    }
  | {
      mode: 'multiple_choice';
      question?: string;
      choices: number[];
      correctChoice: number;
    };

export interface MotionStep {
  stepId: string;
  type: MotionStepType;
  instructionText: string;
  voiceOver?: string;
  expectedValue: number;
  interaction: MotionInteraction;
  motionCommands: MotionCommand[];
  onEnter?: MotionCommand[];
  onSuccess?: MotionCommand[];
  onError?: MotionCommand[];
}

export interface MotionInitialState {
  displayedNumber: number;
  rods: number;
  beads: {
    upper: boolean;
    lower: [boolean, boolean, boolean, boolean] | boolean[];
  };
}

export interface MotionLessonAssets {
  coachAnimation?: string;
  correctSound?: string;
  beadSound?: string;
  voiceBasePath?: string;
}

export interface MotionLessonData {
  schemaVersion: string;
  termId: string;
  lessonId: string;
  title: string;
  description: string;
  learningGoals: string[];
  estimatedDurationSeconds: number;
  locale: 'fa-IR' | string;
  direction: MotionDirection;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  initialState: MotionInitialState;
  assets: MotionLessonAssets;
  steps: MotionStep[];
  completionCriteria?: {
    requiredSteps?: string[];
    minSuccessRate?: number;
    rewardBadgeId?: string;
  };
  progressTracking?: {
    trackTimeSpent?: boolean;
    trackAttempts?: boolean;
    allowRetry?: boolean;
  };
}

export interface MotionLessonValidationResult {
  valid: boolean;
  errors: string[];
}

export interface MotionPlayerSnapshot {
  lessonId: string;
  currentStepIndex: number;
  attempts: number;
  mistakes: number;
  timeSpentSeconds: number;
  completedStepIds: string[];
  sorobanState?: SorobanState;
}

export interface SorobanFingerRule {
  finger: 'index' | 'thumb';
  direction: 'down' | 'up';
  fingerLabelFa: string;
  ruleTitleFa: string;
  ruleDescriptionFa: string;
}

export interface DemoHandState {
  visible: boolean;
  rod: number;
  bead: 'upper' | 'lower';
  beadIndex?: number;
  finger: 'index' | 'thumb';
  direction: 'down' | 'up';
  phase: 'approach' | 'push' | 'release';
  targetActive: boolean;
}

