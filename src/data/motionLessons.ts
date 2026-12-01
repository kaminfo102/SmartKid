import type { LessonDefinition, TermDefinition } from '../types/app';
import type { MotionLessonData } from '../types/motionLesson';

/**
 * Sample Interactive Motion-Graphics Lesson 1: آشنایی با مهرهٔ ۵
 * Pedagogical flow: observe -> understand value (5) -> guided tap/drag -> check understanding -> badge celebration.
 */
export const LESSON_01_UPPER_BEAD: MotionLessonData = {
  schemaVersion: '1.0',
  termId: 'term-1-starter',
  lessonId: 'lesson-01-upper-bead',
  title: 'آشنایی با مهرهٔ ۵',
  description:
    'یاد می‌گیریم مهرهٔ بالایی چرتکه چه ارزشی دارد و چطور عدد ۵ را نشان بدهیم.',
  learningGoals: [
    'جای مهرهٔ بالایی را روی چرتکه بشناسیم.',
    'بدانیم مهرهٔ بالاییِ فعال در هر ستون ارزش ۵ دارد.',
    'مهرهٔ بالایی را به تیرک میانی نزدیک کنیم و عدد ۵ را بسازیم.',
  ],
  estimatedDurationSeconds: 90,
  locale: 'fa-IR',
  direction: 'rtl',
  difficulty: 'beginner',

  initialState: {
    displayedNumber: 0,
    rods: 1,
    beads: {
      upper: false,
      lower: [false, false, false, false],
    },
  },

  assets: {
    coachAnimation: '/media/coach/coach-idle.lottie',
    correctSound: '/audio/sfx/success.mp3',
    beadSound: '/audio/sfx/bead-click.mp3',
    voiceBasePath: '/media/audio/lessons/lesson-01/',
  },

  steps: [
    {
      stepId: 'step-01-intro',
      type: 'explanation',
      instructionText: 'به چرتکه نگاه کن. مهرهٔ بالایی این ستون را پیدا کن.',
      voiceOver: '/media/audio/lessons/lesson-01/step-01.mp3',
      expectedValue: 0,
      interaction: {
        mode: 'continue_button',
        buttonText: 'پیداش کردم',
      },
      motionCommands: [
        {
          type: 'coach',
          action: 'show',
          state: 'pointing',
        },
        {
          type: 'highlight',
          target: 'upper-bead',
          action: 'pulse',
          durationMs: 900,
          repeat: 2,
          rod: 0,
        },
      ],
      onEnter: [
        {
          type: 'audio',
          action: 'playVoiceOver',
        },
      ],
      onSuccess: [
        {
          type: 'coach',
          action: 'setState',
          state: 'happy',
        },
      ],
    },

    {
      stepId: 'step-02-explain-value',
      type: 'demonstration',
      instructionText:
        'طبق قانون چرتکه، مهرهٔ بالایی را با انگشت اشاره به تیرک وسط پایین می‌آوریم تا ارزش ۵ بسازد.',
      voiceOver: '/media/audio/lessons/lesson-01/step-02.mp3',
      expectedValue: 5,
      interaction: {
        mode: 'watch_then_continue',
        autoContinueAfterMs: 950,
        buttonText: 'دیدم، بریم بعدی',
      },
      motionCommands: [
        {
          type: 'coach',
          action: 'show',
          state: 'pointing',
        },
        {
          type: 'highlight',
          target: 'middle-bar',
          action: 'glow',
          durationMs: 650,
          rod: 0,
        },
        {
          type: 'bead_move',
          rod: 0,
          bead: 'upper',
          to: 'active',
          durationMs: 750,
          easing: 'power2.out',
        },
        {
          type: 'number_change',
          from: 0,
          to: 5,
          durationMs: 500,
        },
        {
          type: 'sound',
          asset: 'beadSound',
          when: 'animationComplete',
        },
      ],
      onEnter: [
        {
          type: 'audio',
          action: 'playVoiceOver',
        },
      ],
      onSuccess: [
        {
          type: 'coach',
          action: 'setState',
          state: 'celebrate',
        },
      ],
    },

    {
      stepId: 'step-03-guided-practice',
      type: 'guided_practice',
      instructionText:
        'حالا نوبت توست! با انگشت اشاره، مهرهٔ بالایی را به تیرک وسط پایین بیاور تا عدد ۵ ساخته شود.',
      voiceOver: '/media/audio/lessons/lesson-01/step-03.mp3',
      expectedValue: 5,
      interaction: {
        mode: 'move_bead',
        target: {
          rod: 0,
          bead: 'upper',
          requiredState: 'active',
        },
        allowTap: true,
        allowDrag: true,
        maxAttempts: 3,
      },
      motionCommands: [
        {
          type: 'coach',
          action: 'show',
          state: 'pointing',
        },
        {
          type: 'highlight',
          target: 'upper-bead',
          action: 'pulse',
          durationMs: 750,
          repeat: 1,
          rod: 0,
        },
        {
          type: 'finger_hint',
          action: 'point_to',
          target: 'upper-bead',
          finger: 'index',
          visible: true,
          rod: 0,
        },
      ],
      onEnter: [
        {
          type: 'audio',
          action: 'playVoiceOver',
        },
      ],
      onSuccess: [
        {
          type: 'finger_hint',
          action: 'hide',
        },
        {
          type: 'sound',
          asset: 'correctSound',
          when: 'immediate',
        },
        {
          type: 'coach',
          action: 'setState',
          state: 'celebrate',
        },
        {
          type: 'particle',
          action: 'confetti',
          durationMs: 950,
        },
      ],
      onError: [
        {
          type: 'coach',
          action: 'setState',
          state: 'encouraging',
        },
        {
          type: 'feedback',
          message: 'یه بار دیگه! مهرهٔ بالایی رو به میلهٔ وسط نزدیک کن.',
        },
        {
          type: 'finger_hint',
          action: 'point_to',
          target: 'upper-bead',
          finger: 'index',
          visible: true,
          rod: 0,
        },
      ],
    },

    {
      stepId: 'step-04-check-understanding',
      type: 'knowledge_check',
      instructionText: 'آفرین! وقتی مهرهٔ بالایی به تیرک وسط می‌چسبد، عدد چند نشان داده می‌شود؟',
      voiceOver: '/media/audio/lessons/lesson-01/step-04.mp3',
      expectedValue: 5,
      interaction: {
        mode: 'multiple_choice',
        question: 'ارزش مهرهٔ بالاییِ فعال چند است؟',
        choices: [1, 4, 5],
        correctChoice: 5,
      },
      motionCommands: [
        {
          type: 'coach',
          action: 'show',
          state: 'pointing',
        },
        {
          type: 'highlight',
          target: 'upper-bead',
          action: 'glow',
          durationMs: 650,
          rod: 0,
        },
      ],
      onEnter: [
        {
          type: 'audio',
          action: 'playVoiceOver',
        },
      ],
      onSuccess: [
        {
          type: 'sound',
          asset: 'correctSound',
          when: 'immediate',
        },
        {
          type: 'coach',
          action: 'setState',
          state: 'happy',
        },
      ],
      onError: [
        {
          type: 'coach',
          action: 'setState',
          state: 'encouraging',
        },
        {
          type: 'feedback',
          message: 'نزدیک بود! یادت هست مهرهٔ بالایی ارزش ۵ دارد؟ دوباره انتخاب کن.',
        },
      ],
    },

    {
      stepId: 'step-05-summary',
      type: 'completion',
      instructionText: 'فوق‌العاده بود! یاد گرفتی مهرهٔ بالایی ارزش ۵ دارد و عدد ۵ را ساختی.',
      voiceOver: '/media/audio/lessons/lesson-01/step-05.mp3',
      expectedValue: 5,
      interaction: {
        mode: 'continue_button',
        buttonText: 'ادامه و دریافت ستاره',
      },
      motionCommands: [
        {
          type: 'coach',
          action: 'setState',
          state: 'celebrate',
        },
        {
          type: 'particle',
          action: 'confetti',
          durationMs: 1200,
        },
        {
          type: 'badge',
          action: 'unlock',
          badgeId: 'upper-bead-badge',
          badgeTitle: 'قهرمان مهرهٔ ۵',
        },
      ],
      onEnter: [
        {
          type: 'audio',
          action: 'playVoiceOver',
        },
      ],
    },
  ],

  completionCriteria: {
    requiredSteps: ['step-03-guided-practice', 'step-04-check-understanding'],
    minSuccessRate: 0.7,
    rewardBadgeId: 'upper-bead-badge',
  },

  progressTracking: {
    trackTimeSpent: true,
    trackAttempts: true,
    allowRetry: true,
  },
};

export const LESSON_02_LOWER_BEADS: MotionLessonData = {
  schemaVersion: '1.0',
  termId: 'term-1-starter',
  lessonId: 'lesson-02-lower-beads',
  title: 'مهره‌های ۱ تا ۴ و انگشت شست',
  description:
    'یاد می‌گیریم مهره‌های پایینی را طبق قانون چرتکه با انگشت شست بالا ببریم.',
  learningGoals: [
    'هر مهرهٔ پایینی ارزش ۱ دارد.',
    'برای بالا بردن مهره‌های پایینی همیشه از انگشت شست استفاده می‌کنیم.',
    'با بالا بردن یک مهرهٔ پایینی عدد ۱ را بسازیم.',
  ],
  estimatedDurationSeconds: 90,
  locale: 'fa-IR',
  direction: 'rtl',
  difficulty: 'beginner',

  initialState: {
    displayedNumber: 0,
    rods: 1,
    beads: {
      upper: false,
      lower: [false, false, false, false],
    },
  },

  assets: {
    coachAnimation: '/media/coach/coach-idle.lottie',
    correctSound: '/audio/sfx/success.mp3',
    beadSound: '/audio/sfx/bead-click.mp3',
    voiceBasePath: '/media/audio/lessons/lesson-02/',
  },

  steps: [
    {
      stepId: 'step-01-lower-intro',
      type: 'explanation',
      instructionText:
        'به مهره‌های پایین تیرک وسط نگاه کن. هر مهرهٔ پایینی ارزش ۱ دارد.',
      voiceOver: '/media/audio/lessons/lesson-02/step-01.mp3',
      expectedValue: 0,
      interaction: {
        mode: 'continue_button',
        buttonText: 'دیدمشون',
      },
      motionCommands: [
        {
          type: 'coach',
          action: 'show',
          state: 'pointing',
        },
        {
          type: 'highlight',
          target: 'lower-bead-0',
          action: 'pulse',
          durationMs: 900,
          repeat: 2,
          rod: 0,
        },
      ],
      onEnter: [
        {
          type: 'audio',
          action: 'playVoiceOver',
        },
      ],
      onSuccess: [
        {
          type: 'coach',
          action: 'setState',
          state: 'happy',
        },
      ],
    },

    {
      stepId: 'step-02-thumb-demo',
      type: 'demonstration',
      instructionText:
        'طبق قانون چرتکه، مهره‌های پایینی را با انگشت شست به سمت تیرک وسط بالا می‌بریم.',
      voiceOver: '/media/audio/lessons/lesson-02/step-02.mp3',
      expectedValue: 1,
      interaction: {
        mode: 'watch_then_continue',
        autoContinueAfterMs: 950,
        buttonText: 'دیدم، بریم بعدی',
      },
      motionCommands: [
        {
          type: 'coach',
          action: 'show',
          state: 'pointing',
        },
        {
          type: 'highlight',
          target: 'middle-bar',
          action: 'glow',
          durationMs: 650,
          rod: 0,
        },
        {
          type: 'bead_move',
          rod: 0,
          bead: 'lower',
          beadIndex: 0,
          to: 'active',
          durationMs: 750,
          easing: 'power2.out',
        },
        {
          type: 'number_change',
          from: 0,
          to: 1,
          durationMs: 500,
        },
        {
          type: 'sound',
          asset: 'beadSound',
          when: 'animationComplete',
        },
      ],
      onEnter: [
        {
          type: 'audio',
          action: 'playVoiceOver',
        },
      ],
      onSuccess: [
        {
          type: 'coach',
          action: 'setState',
          state: 'celebrate',
        },
      ],
    },

    {
      stepId: 'step-03-thumb-practice',
      type: 'guided_practice',
      instructionText:
        'حالا تو با انگشت شست، اولین مهرهٔ پایینی را به بالا هل بده تا عدد ۱ ساخته شود.',
      voiceOver: '/media/audio/lessons/lesson-02/step-03.mp3',
      expectedValue: 1,
      interaction: {
        mode: 'move_bead',
        target: {
          rod: 0,
          bead: 'lower',
          beadIndex: 0,
          requiredState: 'active',
        },
        allowTap: true,
        allowDrag: true,
        maxAttempts: 3,
      },
      motionCommands: [
        {
          type: 'coach',
          action: 'show',
          state: 'pointing',
        },
        {
          type: 'highlight',
          target: 'lower-bead-0',
          action: 'pulse',
          durationMs: 750,
          repeat: 1,
          rod: 0,
        },
        {
          type: 'finger_hint',
          action: 'point_to',
          target: 'lower-bead-0',
          finger: 'thumb',
          visible: true,
          rod: 0,
        },
      ],
      onEnter: [
        {
          type: 'audio',
          action: 'playVoiceOver',
        },
      ],
      onSuccess: [
        {
          type: 'finger_hint',
          action: 'hide',
        },
        {
          type: 'sound',
          asset: 'correctSound',
          when: 'immediate',
        },
        {
          type: 'coach',
          action: 'setState',
          state: 'celebrate',
        },
        {
          type: 'particle',
          action: 'confetti',
          durationMs: 950,
        },
      ],
      onError: [
        {
          type: 'coach',
          action: 'setState',
          state: 'encouraging',
        },
        {
          type: 'feedback',
          message: 'یه بار دیگه! اولین مهرهٔ پایینی رو با انگشت شست به سمت میله وسط بالا ببر.',
        },
        {
          type: 'finger_hint',
          action: 'point_to',
          target: 'lower-bead-0',
          finger: 'thumb',
          visible: true,
          rod: 0,
        },
      ],
    },

    {
      stepId: 'step-04-lower-check',
      type: 'knowledge_check',
      instructionText:
        'وقتی یک مهرهٔ پایینی را با انگشت شست بالا می‌آوریم، ارزش آن چند است؟',
      voiceOver: '/media/audio/lessons/lesson-02/step-04.mp3',
      expectedValue: 1,
      interaction: {
        mode: 'multiple_choice',
        question: 'ارزش هر مهرهٔ پایینی چقدر است؟',
        choices: [1, 3, 5],
        correctChoice: 1,
      },
      motionCommands: [
        {
          type: 'coach',
          action: 'show',
          state: 'pointing',
        },
        {
          type: 'highlight',
          target: 'lower-bead-0',
          action: 'glow',
          durationMs: 650,
          rod: 0,
        },
      ],
      onEnter: [
        {
          type: 'audio',
          action: 'playVoiceOver',
        },
      ],
      onSuccess: [
        {
          type: 'sound',
          asset: 'correctSound',
          when: 'immediate',
        },
        {
          type: 'coach',
          action: 'setState',
          state: 'happy',
        },
      ],
      onError: [
        {
          type: 'coach',
          action: 'setState',
          state: 'encouraging',
        },
        {
          type: 'feedback',
          message: 'یادت هست هر مهرهٔ پایینی ارزش ۱ دارد؟ دوباره انتخاب کن.',
        },
      ],
    },

    {
      stepId: 'step-05-lower-summary',
      type: 'completion',
      instructionText:
        'عالی بود! حالا هم قانون انگشت اشاره برای مهرهٔ ۵ و هم قانون انگشت شست برای مهره‌های ۱ را بلدی.',
      voiceOver: '/media/audio/lessons/lesson-02/step-05.mp3',
      expectedValue: 1,
      interaction: {
        mode: 'continue_button',
        buttonText: 'ادامه و دریافت ستاره',
      },
      motionCommands: [
        {
          type: 'coach',
          action: 'setState',
          state: 'celebrate',
        },
        {
          type: 'particle',
          action: 'confetti',
          durationMs: 1200,
        },
        {
          type: 'badge',
          action: 'unlock',
          badgeId: 'thumb-bead-badge',
          badgeTitle: 'استاد انگشت شست',
        },
      ],
      onEnter: [
        {
          type: 'audio',
          action: 'playVoiceOver',
        },
      ],
    },
  ],

  completionCriteria: {
    requiredSteps: ['step-03-thumb-practice', 'step-04-lower-check'],
    minSuccessRate: 0.7,
    rewardBadgeId: 'thumb-bead-badge',
  },

  progressTracking: {
    trackTimeSpent: true,
    trackAttempts: true,
    allowRetry: true,
  },
};

export const MOTION_LESSONS_BY_ID: Record<string, MotionLessonData> = {
  [LESSON_01_UPPER_BEAD.lessonId]: LESSON_01_UPPER_BEAD,
  [LESSON_02_LOWER_BEADS.lessonId]: LESSON_02_LOWER_BEADS,
};

/**
 * Converts a MotionLessonData schema object into a LessonDefinition stage
 * that integrates seamlessly with existing Term maps, unlock rules, and progress tracking.
 */
export function createStageFromMotionLesson(
  motionLesson: MotionLessonData,
  overrides: Partial<LessonDefinition> = {}
): LessonDefinition {
  return {
    id: motionLesson.lessonId,
    termId: motionLesson.termId,
    termDbId: 1,
    stageNumber: 1,
    title: motionLesson.title,
    shortGoal: motionLesson.description,
    storyCaption:
      'درس تعاملی و انیمیشنی: با کمک کیا مهرهٔ جادویی ۵ را کشف کن!',
    landmark: 'barn',
    skill: 'recognition',
    columns: Math.max(1, motionLesson.initialState.rods || 1),
    iconName: 'sparkles',
    accentColor: '#EE5D48',
    steps: motionLesson.steps.map((s) => ({
      id: s.stepId,
      title: motionLesson.title,
      instruction: s.instructionText,
      spokenText: s.instructionText,
      initialValue: motionLesson.initialState.displayedNumber,
      targetValue: s.expectedValue,
      columns: Math.max(1, motionLesson.initialState.rods || 1),
      requireInteraction: s.interaction.mode === 'move_bead',
      highlightColumn: 0,
      audioUrl: s.voiceOver,
    })),
    motionLesson,
    ...overrides,
  };
}

/**
 * Ensures any dynamic term list (e.g. from WordPress) preserves interactive motion lessons
 * for matching lesson IDs or injects the starter motion lesson into Term 1 when absent.
 */
export function attachMotionLessonsToTerms(
  terms: TermDefinition[]
): TermDefinition[] {
  return terms.map((term, termIndex) => {
    let hasFirstMotionLesson = false;
    let hasSecondMotionLesson = false;

    const mappedStages = term.stages.map((stage) => {
      if (stage.id === LESSON_01_UPPER_BEAD.lessonId) {
        hasFirstMotionLesson = true;
      }
      if (stage.id === LESSON_02_LOWER_BEADS.lessonId) {
        hasSecondMotionLesson = true;
      }
      if (stage.motionLesson) {
        return stage;
      }
      const matched = MOTION_LESSONS_BY_ID[stage.id];
      if (matched) {
        return { ...stage, motionLesson: matched };
      }
      return stage;
    });

    if (
      term.id === 'term-1-starter' ||
      term.termNumber === 1 ||
      termIndex === 0
    ) {
      const nextStages = [...mappedStages];
      if (!hasSecondMotionLesson) {
        const secondStage = createStageFromMotionLesson(LESSON_02_LOWER_BEADS, {
          termId: term.id,
          termDbId: term.dbId ?? 1,
          stageNumber: 2,
          storyCaption:
            'قانون انگشت شست: با کمک کیا یاد بگیر چطور مهره‌های پایینی را درست حرکت بدهی!',
          accentColor: '#0D9488',
        });
        const firstIdx = nextStages.findIndex(
          (s) => s.id === LESSON_01_UPPER_BEAD.lessonId
        );
        if (firstIdx >= 0) {
          nextStages.splice(firstIdx + 1, 0, secondStage);
        } else {
          nextStages.unshift(secondStage);
        }
      }
      if (!hasFirstMotionLesson) {
        const firstStage = createStageFromMotionLesson(LESSON_01_UPPER_BEAD, {
          termId: term.id,
          termDbId: term.dbId ?? 1,
          stageNumber: 1,
        });
        nextStages.unshift(firstStage);
      }

      return {
        ...term,
        stages: nextStages.map((s, idx) => ({
          ...s,
          stageNumber: idx + 1,
        })),
      };
    }

    return {
      ...term,
      stages: mappedStages,
    };
  });
}
