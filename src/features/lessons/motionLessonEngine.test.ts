import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyBeadMoveCommand,
  calculateMotionLessonStars,
  evaluateMotionStepInteraction,
  getExpectedStateBeforeStep,
  getSorobanFingerRule,
  getStepActiveFingerRule,
  isMoveBeadTargetSatisfied,
  motionInitialStateToSoroban,
  sanitizeResumeStepIndex,
  validateMotionLessonData,
} from './motionLessonEngine.ts';
import {
  LESSON_01_UPPER_BEAD,
  LESSON_02_LOWER_BEADS,
  attachMotionLessonsToTerms,
} from '../../data/motionLessons.ts';
import type { TermDefinition } from '../../types/app.ts';
import { sorobanStateToNumber, toggleEarthBead, toggleHeavenBead } from '../abacus/sorobanEngine.ts';
import type { MotionLessonData } from '../../types/motionLesson.ts';

test('LESSON_01_UPPER_BEAD and LESSON_02_LOWER_BEADS pass full Soroban and schema validation', () => {
  const result = validateMotionLessonData(LESSON_01_UPPER_BEAD);
  assert.equal(result.valid, true, `Validation errors: ${result.errors.join('; ')}`);
  assert.equal(LESSON_01_UPPER_BEAD.steps.length, 5);

  const result2 = validateMotionLessonData(LESSON_02_LOWER_BEADS);
  assert.equal(result2.valid, true, `Lesson 2 errors: ${result2.errors.join('; ')}`);
  assert.equal(LESSON_02_LOWER_BEADS.steps.length, 5);
});

test('getSorobanFingerRule enforces authentic Japanese Soroban finger rules', () => {
  const upperDown = getSorobanFingerRule('upper', 'active');
  assert.equal(upperDown.finger, 'index');
  assert.equal(upperDown.direction, 'down');

  const upperUp = getSorobanFingerRule('upper', 'inactive');
  assert.equal(upperUp.finger, 'index');
  assert.equal(upperUp.direction, 'up');

  const lowerUp = getSorobanFingerRule('lower', 'active');
  assert.equal(lowerUp.finger, 'thumb');
  assert.equal(lowerUp.direction, 'up');

  const lowerDown = getSorobanFingerRule('lower', 'inactive');
  assert.equal(lowerDown.finger, 'index');
  assert.equal(lowerDown.direction, 'down');

  assert.equal(getStepActiveFingerRule(LESSON_01_UPPER_BEAD.steps[1])?.finger, 'index');
  assert.equal(getStepActiveFingerRule(LESSON_02_LOWER_BEADS.steps[1])?.finger, 'thumb');
});

test('validateMotionLessonData rejects inconsistent Soroban initial state or expectedValue', () => {
  const broken: MotionLessonData = {
    ...LESSON_01_UPPER_BEAD,
    initialState: {
      displayedNumber: 5, // inconsistent with upper: false
      rods: 1,
      beads: { upper: false, lower: [false, false, false, false] },
    },
  };
  const result = validateMotionLessonData(broken);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('initialState.displayedNumber')));
});

test('pure bead_move animation always calculates live value from real SorobanState', () => {
  const start = motionInitialStateToSoroban(LESSON_01_UPPER_BEAD.initialState);
  assert.equal(sorobanStateToNumber(start), 0);

  const afterUpperDown = applyBeadMoveCommand(start, {
    type: 'bead_move',
    rod: 0,
    bead: 'upper',
    to: 'active',
    durationMs: 700,
  });
  assert.equal(afterUpperDown[0].heavenActive, true);
  assert.equal(sorobanStateToNumber(afterUpperDown), 5);
});

test('guided practice move_bead validates real user Soroban state (upper=5 passes, lower=1 fails)', () => {
  const guidedStep = LESSON_01_UPPER_BEAD.steps[2];
  assert.equal(guidedStep.stepId, 'step-03-guided-practice');

  const base = motionInitialStateToSoroban(LESSON_01_UPPER_BEAD.initialState);

  // Moving a lower bead gives 1, should fail for target=upper active (5)
  const wrongLower = toggleEarthBead(base, 0, 0);
  const wrongEval = evaluateMotionStepInteraction(guidedStep, wrongLower);
  assert.equal(wrongEval.realValue, 1);
  assert.equal(wrongEval.passed, false);

  // Moving upper bead toward beam gives 5, should pass
  const rightUpper = toggleHeavenBead(base, 0);
  const rightEval = evaluateMotionStepInteraction(guidedStep, rightUpper);
  assert.equal(rightEval.realValue, 5);
  assert.equal(rightEval.passed, true);
  assert.equal(
    isMoveBeadTargetSatisfied(rightUpper, {
      rod: 0,
      bead: 'upper',
      requiredState: 'active',
    }),
    true
  );
});

test('knowledge check multiple_choice validates exact choice and expectedValue', () => {
  const guidedStart = getExpectedStateBeforeStep(LESSON_01_UPPER_BEAD, 2);
  assert.equal(sorobanStateToNumber(guidedStart), 0);
  assert.equal(guidedStart[0].heavenActive, false);

  const quizStep = LESSON_01_UPPER_BEAD.steps[3];
  const state = getExpectedStateBeforeStep(LESSON_01_UPPER_BEAD, 3);
  assert.equal(sorobanStateToNumber(state), 5);

  assert.equal(evaluateMotionStepInteraction(quizStep, state, 1).passed, false);
  assert.equal(evaluateMotionStepInteraction(quizStep, state, 4).passed, false);
  assert.equal(evaluateMotionStepInteraction(quizStep, state, 5).passed, true);
});

test('resume step index sanitization and star calculation are resilient to edge values', () => {
  assert.equal(sanitizeResumeStepIndex(-3, 5), 0);
  assert.equal(sanitizeResumeStepIndex(99, 5), 4);
  assert.equal(sanitizeResumeStepIndex('bad', 5), 0);
  assert.equal(sanitizeResumeStepIndex(2.8, 5), 2);

  assert.equal(calculateMotionLessonStars(0, 2), 3);
  assert.equal(calculateMotionLessonStars(1, 2), 2);
  assert.equal(calculateMotionLessonStars(4, 2), 1);
});

test('WordPress term sync attaches LESSON_01_UPPER_BEAD cleanly to Term 1', () => {
  const syntheticTerms: TermDefinition[] = [
    {
      id: 'term-1-starter',
      dbId: 1,
      termNumber: 1,
      title: 'ترم ۱',
      subtitle: '',
      storyTitle: '',
      storyDescription: '',
      biome: 'farm',
      accentColor: '#4BB543',
      isFree: true,
      priceAmount: 0,
      priceFormatted: 'رایگان',
      unlocked: true,
      stages: [
        {
          id: 'stage-1-intro',
          stageNumber: 1,
          title: 'انبار قرمز',
          shortGoal: '',
          skill: 'recognition',
          columns: 1,
          iconName: 'sparkles',
          accentColor: '#EE5D48',
          steps: [],
        },
      ],
    },
  ];
  const reattached = attachMotionLessonsToTerms(syntheticTerms);
  assert.equal(reattached[0].stages[0].id, 'lesson-01-upper-bead');
  assert.ok(reattached[0].stages[0].motionLesson);
  assert.equal(reattached[0].stages[1].id, 'lesson-02-lower-beads');
  assert.ok(reattached[0].stages[1].motionLesson);
  assert.equal(reattached[0].stages[2].stageNumber, 3);
});
