import type { SorobanColumnState, SorobanState } from '../../types/app';
import type {
  MotionCommand,
  MotionInitialState,
  MotionLessonData,
  MotionLessonValidationResult,
  MotionStep,
  SorobanFingerRule,
} from '../../types/motionLesson';
import {
  createEmptySoroban,
  setEarthCount,
  setHeavenBead,
  sorobanStateToNumber,
} from '../abacus/sorobanEngine';

/**
 * Converts a MotionLessonData initialState JSON object into pure SorobanState.
 * Independent of UI/animation layers.
 */
export function motionInitialStateToSoroban(initial: MotionInitialState): SorobanState {
  const rodCount = Math.max(1, Math.min(5, Math.floor(initial.rods || 1)));
  const state = createEmptySoroban(rodCount);

  const lowerFlags = Array.isArray(initial.beads?.lower) ? initial.beads.lower : [];
  let lowerActiveCount = 0;
  for (let i = 0; i < Math.min(4, lowerFlags.length); i++) {
    if (lowerFlags[i]) {
      lowerActiveCount += 1;
    }
  }

  const col0: SorobanColumnState = {
    heavenActive: Boolean(initial.beads?.upper),
    earthCount: lowerActiveCount,
  };
  state[0] = col0;
  return state;
}

/**
 * Applies a single pure bead_move command to SorobanState.
 * Never mutates the original state array.
 */
export function applyBeadMoveCommand(
  state: SorobanState,
  cmd: Extract<MotionCommand, { type: 'bead_move' }>
): SorobanState {
  const rodIdx = Math.max(0, Math.min(state.length - 1, Math.floor(cmd.rod)));
  if (cmd.bead === 'upper') {
    return setHeavenBead(state, rodIdx, cmd.to === 'active');
  }
  const targetCount =
    cmd.to === 'active'
      ? Math.max(1, Math.min(4, (cmd.beadIndex ?? 0) + 1))
      : Math.max(0, Math.min(3, cmd.beadIndex ?? 0));
  return setEarthCount(state, rodIdx, targetCount);
}

/**
 * Checks whether a SorobanState satisfies a guided move_bead interaction target.
 */
export function isMoveBeadTargetSatisfied(
  state: SorobanState,
  target: {
    rod: number;
    bead: 'upper' | 'lower';
    beadIndex?: number;
    requiredState: 'active' | 'inactive';
  }
): boolean {
  const col = state[target.rod];
  if (!col) return false;

  if (target.bead === 'upper') {
    return target.requiredState === 'active' ? col.heavenActive : !col.heavenActive;
  }

  const minBeads = Math.max(1, (target.beadIndex ?? 0) + 1);
  return target.requiredState === 'active'
    ? col.earthCount >= minBeads
    : col.earthCount < minBeads;
}

/**
 * Computes the expected SorobanState at the start of a specific step
 * by replaying prior demonstration/guided steps deterministically when appropriate.
 */
export function getExpectedStateBeforeStep(
  lesson: MotionLessonData,
  stepIndex: number
): SorobanState {
  let state = motionInitialStateToSoroban(lesson.initialState);
  const clamped = Math.max(0, Math.min(lesson.steps.length - 1, stepIndex));
  const targetStep = lesson.steps[clamped];

  // Guided practice starts fresh from initialState so the learner performs the move themselves
  if (targetStep?.type === 'guided_practice') {
    return state;
  }

  for (let i = 0; i < clamped; i++) {
    const step = lesson.steps[i];
    if (step.type === 'demonstration' || step.type === 'guided_practice') {
      for (const cmd of step.motionCommands) {
        if (cmd.type === 'bead_move') {
          state = applyBeadMoveCommand(state, cmd);
        }
      }
      if (step.interaction.mode === 'move_bead') {
        const { target } = step.interaction;
        if (target.bead === 'upper') {
          state = setHeavenBead(state, target.rod, target.requiredState === 'active');
        } else {
          const count =
            target.requiredState === 'active'
              ? Math.max(1, (target.beadIndex ?? 0) + 1)
              : Math.max(0, target.beadIndex ?? 0);
          state = setEarthCount(state, target.rod, count);
        }
      }
    }
  }

  return state;
}

/**
 * Evaluates a user's answer/action on a given step against real Soroban state and schema rules.
 */
export function evaluateMotionStepInteraction(
  step: MotionStep,
  currentSorobanState: SorobanState,
  selectedChoice?: number
): { passed: boolean; realValue: number } {
  const realValue = sorobanStateToNumber(currentSorobanState);

  if (step.interaction.mode === 'move_bead') {
    const targetOk = isMoveBeadTargetSatisfied(currentSorobanState, step.interaction.target);
    const valueOk = realValue === step.expectedValue;
    return { passed: targetOk && valueOk, realValue };
  }

  if (step.interaction.mode === 'multiple_choice') {
    const passed =
      typeof selectedChoice === 'number' &&
      selectedChoice === step.interaction.correctChoice &&
      step.interaction.correctChoice === step.expectedValue;
    return { passed, realValue };
  }

  return { passed: true, realValue };
}

/**
 * Validates that a MotionLessonData JSON matches pure Soroban mathematics and schema invariants:
 * 1. initialState.displayedNumber matches sorobanStateToNumber(initialState)
 * 2. demonstration bead_move commands reach expectedValue
 * 3. move_bead interaction targets reach expectedValue
 * 4. multiple_choice correctChoice equals expectedValue and exists in choices
 */
export function validateMotionLessonData(
  lesson: MotionLessonData
): MotionLessonValidationResult {
  const errors: string[] = [];

  if (!lesson.schemaVersion) {
    errors.push('Missing schemaVersion');
  }
  if (!lesson.lessonId || !lesson.title) {
    errors.push('Missing lessonId or title');
  }
  if (!Array.isArray(lesson.steps) || lesson.steps.length === 0) {
    errors.push('Lesson must have at least one step');
    return { valid: false, errors };
  }

  const initialSoroban = motionInitialStateToSoroban(lesson.initialState);
  const initialNumeric = sorobanStateToNumber(initialSoroban);
  if (initialNumeric !== lesson.initialState.displayedNumber) {
    errors.push(
      `initialState.displayedNumber (${lesson.initialState.displayedNumber}) does not match Soroban value (${initialNumeric})`
    );
  }

  let simulatedState = initialSoroban;

  lesson.steps.forEach((step, idx) => {
    if (!step.stepId || !step.instructionText) {
      errors.push(`Step ${idx} missing stepId or instructionText`);
    }

    // Check demonstration bead moves match expectedValue
    const beadMoves = step.motionCommands.filter(
      (c): c is Extract<MotionCommand, { type: 'bead_move' }> => c.type === 'bead_move'
    );
    if (beadMoves.length > 0) {
      let nextState = simulatedState;
      for (const mv of beadMoves) {
        nextState = applyBeadMoveCommand(nextState, mv);
      }
      const computed = sorobanStateToNumber(nextState);
      if (computed !== step.expectedValue) {
        errors.push(
          `Step ${step.stepId}: bead_move commands yield ${computed}, expected ${step.expectedValue}`
        );
      }
      simulatedState = nextState;
    }

    if (step.interaction.mode === 'move_bead') {
      const { target } = step.interaction;
      let practiceStart = initialSoroban;
      if (step.type === 'guided_practice') {
        practiceStart = createEmptySoroban(Math.max(1, lesson.initialState.rods || 1));
      }
      const afterTarget =
        target.bead === 'upper'
          ? setHeavenBead(practiceStart, target.rod, target.requiredState === 'active')
          : setEarthCount(
              practiceStart,
              target.rod,
              target.requiredState === 'active'
                ? Math.max(1, (target.beadIndex ?? 0) + 1)
                : Math.max(0, target.beadIndex ?? 0)
            );
      const computed = sorobanStateToNumber(afterTarget);
      if (computed !== step.expectedValue) {
        errors.push(
          `Step ${step.stepId}: move_bead target produces ${computed}, expected ${step.expectedValue}`
        );
      }
      simulatedState = afterTarget;
    }

    if (step.interaction.mode === 'multiple_choice') {
      if (!step.interaction.choices.includes(step.interaction.correctChoice)) {
        errors.push(`Step ${step.stepId}: correctChoice not found in choices`);
      }
      if (step.interaction.correctChoice !== step.expectedValue) {
        errors.push(
          `Step ${step.stepId}: correctChoice (${step.interaction.correctChoice}) != expectedValue (${step.expectedValue})`
        );
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Safely clamps a persisted step index against a lesson's step array length.
 * Prevents crashes if lesson steps are updated after a user pauses mid-lesson.
 */
export function sanitizeResumeStepIndex(
  savedIndex: unknown,
  totalSteps: number
): number {
  if (typeof savedIndex !== 'number' || !Number.isFinite(savedIndex)) {
    return 0;
  }
  const floored = Math.floor(savedIndex);
  if (totalSteps <= 0) return 0;
  return Math.max(0, Math.min(totalSteps - 1, floored));
}

export function calculateMotionLessonStars(
  mistakes: number,
  totalInteractiveSteps: number
): number {
  if (mistakes <= 0) return 3;
  if (mistakes <= Math.max(1, totalInteractiveSteps)) return 2;
  return 1;
}

/**
 * Pure Japanese Soroban finger-technique rules:
 * - Heaven (upper, value 5) beads are always moved UP and DOWN with the Index finger.
 * - Earth (lower, value 1) beads are pushed UP toward the beam with the Thumb,
 *   and cleared DOWN away from the beam with the Index finger.
 */
export function getSorobanFingerRule(
  bead: 'upper' | 'lower',
  to: 'active' | 'inactive'
): SorobanFingerRule {
  if (bead === 'upper') {
    if (to === 'active') {
      return {
        finger: 'index',
        direction: 'down',
        fingerLabelFa: 'انگشت اشاره',
        ruleTitleFa: 'قانون مهرهٔ بالایی (۵)',
        ruleDescriptionFa:
          'مهرهٔ بالایی ۵ با انگشت اشاره به سمت تیرک وسط پایین می‌آید.',
      };
    }
    return {
      finger: 'index',
      direction: 'up',
      fingerLabelFa: 'انگشت اشاره',
      ruleTitleFa: 'قانون مهرهٔ بالایی (۵)',
      ruleDescriptionFa:
        'مهرهٔ بالایی ۵ با انگشت اشاره به سمت بالا برمی‌گردد.',
    };
  }

  if (to === 'active') {
    return {
      finger: 'thumb',
      direction: 'up',
      fingerLabelFa: 'انگشت شست',
      ruleTitleFa: 'قانون مهره‌های پایینی (۱ تا ۴)',
      ruleDescriptionFa:
        'مهره‌های پایینی با انگشت شست به سمت تیرک وسط بالا می‌روند.',
    };
  }

  return {
    finger: 'index',
    direction: 'down',
    fingerLabelFa: 'انگشت اشاره',
    ruleTitleFa: 'قانون مهره‌های پایینی (۱ تا ۴)',
    ruleDescriptionFa:
      'مهره‌های پایینی هنگام کم کردن با انگشت اشاره به پایین برمی‌گردند.',
  };
}

/**
 * Resolves the primary Soroban finger rule demonstrated or practiced in a given MotionStep.
 */
export function getStepActiveFingerRule(step: MotionStep): SorobanFingerRule | null {
  if (step.interaction.mode === 'move_bead') {
    return getSorobanFingerRule(
      step.interaction.target.bead,
      step.interaction.target.requiredState
    );
  }

  const beadMove = step.motionCommands.find(
    (c): c is Extract<MotionCommand, { type: 'bead_move' }> => c.type === 'bead_move'
  );
  if (beadMove) {
    return getSorobanFingerRule(beadMove.bead, beadMove.to);
  }

  const hint = step.motionCommands.find(
    (c): c is Extract<MotionCommand, { type: 'finger_hint' }> =>
      c.type === 'finger_hint' && c.action !== 'hide' && c.visible !== false
  );
  if (hint) {
    const isUpper = !hint.target || hint.target === 'upper-bead';
    return getSorobanFingerRule(isUpper ? 'upper' : 'lower', 'active');
  }

  return null;
}

