import type { LessonDefinition, SkillKey, TermDefinition } from '../types/app';
import { validateSafeImageSrc } from '../lib/wordpressApi';
import {
  createStageFromMotionLesson,
  LESSON_01_UPPER_BEAD,
  LESSON_02_LOWER_BEADS,
} from './motionLessons';
import termFarmCover from '../assets/images/term_farm_cover_1795443853498.jpg';
import termForestCover from '../assets/images/term_forest_cover_1795443852741.jpg';
import termIslandCover from '../assets/images/term_island_cover_1795443852975.jpg';
import termSpaceCover from '../assets/images/term_space_cover_1795443852987.jpg';

export const SKILL_LABELS: Record<SkillKey, string> = {
  recognition: 'شناخت چرتکه و اعداد ۰ تا ۹',
  placeValue: 'ارزش مکانی (یکان، دهگان، صدگان)',
  simpleAddition: 'جمع ساده با چرتکه',
  simpleSubtraction: 'تفریق ساده با چرتکه',
  complements: 'مکمل‌های ۵ و ۱۰',
  mentalMath: 'محاسبات ذهنی مقدماتی',
};

export const DEFAULT_TERMS: TermDefinition[] = [
  {
    id: 'term-1-starter',
    dbId: 1,
    termNumber: 1,
    title: 'ترم ۱: مزرعه آفتابی اعداد',
    subtitle: 'ترم استارتر رایگان — آشنایی با چرتکه و جمع و تفریق پایه',
    storyTitle: 'ماجراجویی مزرعه آفتابی کیا',
    storyDescription:
      'سلام قهرمان! کیا به مزرعه آفتابی آمده تا به دوستاش کمک کنه گوسفندها، دانه‌های گندم و گل‌های آفتاب‌گردان رو با چرتکه بشمارن.',
    biome: 'farm',
    accentColor: '#4BB543',
    imageUrl: termFarmCover,
    isFree: true,
    priceAmount: 0,
    priceFormatted: 'رایگان',
    unlocked: true,
    unlockedSource: 'free',
    stages: [
      createStageFromMotionLesson(LESSON_01_UPPER_BEAD, {
        termId: 'term-1-starter',
        termDbId: 1,
        stageNumber: 1,
      }),
      createStageFromMotionLesson(LESSON_02_LOWER_BEADS, {
        termId: 'term-1-starter',
        termDbId: 1,
        stageNumber: 2,
        storyCaption:
          'قانون انگشت شست: با کمک کیا یاد بگیر چطور مهره‌های پایینی را درست حرکت بدهی!',
        accentColor: '#0D9488',
      }),
      {
        id: 'stage-1-intro',
        termId: 'term-1-starter',
        termDbId: 1,
        stageNumber: 3,
        title: 'انبار قرمز چرتکه (اعداد ۰ تا ۹)',
        shortGoal: 'شناخت مهره ۵ و ۱ و ساخت اعداد یک‌رقمی',
        storyCaption: 'اولین ایستگاه در انبار قرمز مزرعه! مهره‌های زمین و آسمان منتظر تو هستند.',
        landmark: 'barn',
        skill: 'recognition',
        columns: 1,
        iconName: 'sparkles',
        accentColor: '#EE5D48',
        steps: [
          {
            id: 's1-1',
            title: 'سلام چرتکه!',
            instruction:
              'این چرتکه سوروبان است! هر مهره پایینی ارزش ۱ دارد. یکی از مهره‌های پایینی را به میله وسط بچسبان تا عدد ۱ ساخته شود.',
            spokenText:
              'سلام! هر مهره پایینی ارزش یک دارد. یکی از مهره‌های پایینی را به میله وسط نزدیک کن تا عدد یک ساخته شود.',
            initialValue: 0,
            targetValue: 1,
            columns: 1,
            requireInteraction: true,
            highlightColumn: 0,
          },
          {
            id: 's1-2',
            title: 'مهره‌های پایینی: عدد ۳',
            instruction:
              'وقتی مهره‌ها به میله وسط نزدیک می‌شوند فعال هستند! حالا ۳ مهره پایینی را بالا بیاور تا عدد ۳ بسازی.',
            spokenText:
              'آفرین! وقتی مهره‌ها به میله وسط نزدیک شوند فعال می‌شوند. حالا سه مهره پایینی را بالا بیاور تا عدد سه ساخته شود.',
            initialValue: 0,
            targetValue: 3,
            columns: 1,
            requireInteraction: true,
            highlightColumn: 0,
          },
          {
            id: 's1-3',
            title: 'مهره جادویی ۵',
            instruction:
              'مهره نارنجی بالایی خیلی قوی است و به تنهایی ارزش ۵ دارد! آن را پایین بیاور تا به میله وسط برسد.',
            spokenText:
              'مهره نارنجی بالایی ارزش پنج دارد. آن را پایین بیاور تا عدد پنج را بسازی.',
            initialValue: 0,
            targetValue: 5,
            columns: 1,
            requireInteraction: true,
            highlightColumn: 0,
          },
          {
            id: 's1-4',
            title: 'ترکیب ۵ و ۲ = ۷',
            instruction: 'برای ساخت عدد ۷، مهره ۵ را پایین بیاور و ۲ مهره پایینی را بالا ببر!',
            spokenText: 'برای ساخت عدد هفت، مهره پنج را پایین بیاور و دو مهره پایینی را بالا ببر.',
            initialValue: 0,
            targetValue: 7,
            columns: 1,
            requireInteraction: true,
            autoDemoSteps: true,
            highlightColumn: 0,
          },
          {
            id: 's1-5',
            title: 'بزرگ‌ترین رقم: ۹',
            instruction:
              'اگر همه مهره‌های این ستون به میله وسط بچسبند، عدد ۹ ساخته می‌شود. امتحان کن!',
            spokenText:
              'وقتی همه مهره‌ها به میله وسط نزدیک شوند عدد نه ساخته می‌شود. حالا عدد نه را بساز.',
            initialValue: 0,
            targetValue: 9,
            columns: 1,
            requireInteraction: true,
            highlightColumn: 0,
          },
        ],
      },
      {
        id: 'stage-2-place-value',
        termId: 'term-1-starter',
        termDbId: 1,
        stageNumber: 3,
        title: 'آسیاب بادی یکان و دهگان',
        shortGoal: 'شناخت یکان، دهگان و صدگان با اعداد ۲ و ۳ رقمی',
        storyCaption: 'کنار آسیاب بادی مزرعه، گونی‌های گندم را دسته‌های ده‌تایی می‌کنیم!',
        landmark: 'windmill',
        skill: 'placeValue',
        columns: 3,
        unlockRequirement: 'stage-1-intro',
        iconName: 'layers',
        accentColor: '#F59E0B',
        steps: [
          {
            id: 's2-1',
            title: 'ستون دهگان (۱۰)',
            instruction:
              'ستون سمت راست «یکان» است و ستون وسط «دهگان»! در ستون وسط ۱ مهره پایینی بالا ببر تا عدد ۱۰ بسازی.',
            spokenText:
              'ستون سمت راست یکان و ستون وسط دهگان است. در ستون وسط یک مهره پایینی بالا ببر تا عدد ده ساخته شود.',
            initialValue: 0,
            targetValue: 10,
            columns: 3,
            requireInteraction: true,
            highlightColumn: 1,
          },
          {
            id: 's2-2',
            title: 'ساختن عدد ۲۴',
            instruction:
              'برای ۲۴: دو مهره در ستون دهگان (۲۰) و چهار مهره در ستون یکان (۴) بالا ببر.',
            spokenText:
              'برای ساختن عدد بیست و چهار، دو مهره در ستون دهگان و چهار مهره در ستون یکان بالا ببر.',
            initialValue: 0,
            targetValue: 24,
            columns: 3,
            requireInteraction: true,
            autoDemoSteps: true,
          },
          {
            id: 's2-3',
            title: 'ستون صدگان (۱۲۵)',
            instruction:
              'ستون سمت چپ «صدگان» است! عدد ۱۲۵ را با کمک انیمیشن یا لمس مهره‌ها بساز.',
            spokenText: 'ستون سمت چپ صدگان است. حالا عدد صد و بیست و پنج را روی چرتکه بساز.',
            initialValue: 0,
            targetValue: 125,
            columns: 3,
            requireInteraction: true,
            autoDemoSteps: true,
          },
        ],
      },
      {
        id: 'stage-3-addition',
        termId: 'term-1-starter',
        termDbId: 1,
        stageNumber: 3,
        title: 'مزرعه گندم و جمع ساده',
        shortGoal: 'جمع مستقیم با مهره‌های چرتکه',
        storyCaption: 'خوشه‌های طلایی گندم را به سبد کشاورز اضافه کن تا نان‌وایی شلوغ شود!',
        landmark: 'wheat',
        skill: 'simpleAddition',
        columns: 2,
        unlockRequirement: 'stage-2-place-value',
        iconName: 'plus',
        accentColor: '#4BB543',
        steps: [
          {
            id: 's3-1',
            title: '۲ + ۲ = ۴',
            instruction: 'روی چرتکه عدد ۲ آماده است. ۲ مهره دیگر بالا بیاور تا جواب ۴ را ببینی!',
            spokenText: 'عدد دو روی چرتکه است. دو مهره دیگر به آن اضافه کن تا چهار شود.',
            initialValue: 2,
            targetValue: 4,
            columns: 2,
            requireInteraction: true,
            autoDemoSteps: true,
          },
          {
            id: 's3-2',
            title: '۳ + ۵ = ۸',
            instruction: 'عدد ۳ را داریم. برای اضافه کردن ۵، مهره نارنجی بالایی را پایین بیاور!',
            spokenText: 'عدد سه روی چرتکه است. برای اضافه کردن پنج، مهره بالایی را پایین بیاور.',
            initialValue: 3,
            targetValue: 8,
            columns: 2,
            requireInteraction: true,
            autoDemoSteps: true,
          },
          {
            id: 's3-3',
            title: '۱۲ + ۱۵ = ۲۷',
            instruction: 'یک دهگان و یک ۵ اضافه کن! انیمیشن حل را ببین و خودت انجامش بده.',
            spokenText: 'حالا دوازده به اضافه پانزده را با چرتکه حساب کن تا به بیست و هفت برسی.',
            initialValue: 12,
            targetValue: 27,
            columns: 2,
            requireInteraction: true,
            autoDemoSteps: true,
          },
        ],
      },
      {
        id: 'stage-4-subtraction',
        termId: 'term-1-starter',
        termDbId: 1,
        stageNumber: 4,
        title: 'باغ آفتاب‌گردان و تفریق ساده',
        shortGoal: 'کم کردن مهره‌ها با دور کردن از میله وسط',
        storyCaption: 'چند گل آفتاب‌گردان چیدیم؟ بیایید با کم کردن مهره‌ها حساب کنیم!',
        landmark: 'garden',
        skill: 'simpleSubtraction',
        columns: 2,
        unlockRequirement: 'stage-3-addition',
        iconName: 'minus',
        accentColor: '#F59E0B',
        steps: [
          {
            id: 's4-1',
            title: '۴ - ۲ = ۲',
            instruction:
              'چرتکه عدد ۴ را نشان می‌دهد. ۲ مهره پایینی را به سمت پایین ببر تا ۲ بماند.',
            spokenText: 'عدد چهار روی چرتکه است. دو مهره را پایین ببر تا عدد دو بماند.',
            initialValue: 4,
            targetValue: 2,
            columns: 2,
            requireInteraction: true,
            autoDemoSteps: true,
          },
          {
            id: 's4-2',
            title: '۸ - ۵ = ۳',
            instruction: 'برای کم کردن ۵ از ۸، کافی است مهره نارنجی بالایی را بالا ببری!',
            spokenText: 'برای کم کردن پنج از هشت، مهره نارنجی بالایی را به سمت بالا ببر.',
            initialValue: 8,
            targetValue: 3,
            columns: 2,
            requireInteraction: true,
            autoDemoSteps: true,
          },
          {
            id: 's4-3',
            title: '۳۷ - ۱۲ = ۲۵',
            instruction: 'از ۳۷، یک دهگان و دو یکان کم کن تا ۲۵ ساخته شود.',
            spokenText: 'از سی و هفت، دوازده تا کم کن تا به بیست و پنج برسی.',
            initialValue: 37,
            targetValue: 25,
            columns: 2,
            requireInteraction: true,
            autoDemoSteps: true,
          },
        ],
      },
    ],
  },
  {
    id: 'term-2-forest',
    dbId: 2,
    termNumber: 2,
    title: 'ترم ۲: جنگل دوستی‌های جادویی',
    subtitle: 'مکمل‌های ۵ و ۱۰ و رمزگشایی سریع مهره‌ها',
    storyTitle: 'راز پل رنگین‌کمان در جنگل جادویی',
    storyDescription:
      'در جنگل جادویی، دوستان ۵ و ۱۰ منتظر تو هستند! هر مرحله را حل کن تا چراغ‌های پل رنگین‌کمانی روشن شود.',
    biome: 'forest',
    accentColor: '#8E63EB',
    imageUrl: termForestCover,
    isFree: false,
    priceAmount: 190000,
    priceFormatted: '۱۹۰,۰۰۰ تومان',
    unlocked: false,
    unlockedSource: null,
    stages: [
      {
        id: 'stage-5-complements',
        termId: 'term-2-forest',
        termDbId: 2,
        stageNumber: 1,
        title: 'کلبه درختی دوست ۵',
        shortGoal: 'حل مسائل هوشمندانه‌تر با دوستان عدد ۵',
        storyCaption: 'برای ورود به کلبه درختی جادویی، رمز دوست ۵ را روی چرتکه بساز!',
        landmark: 'treehouse',
        skill: 'complements',
        columns: 2,
        iconName: 'puzzle',
        accentColor: '#8E63EB',
        steps: [
          {
            id: 's5-1',
            title: 'دوست ۵: ۳ + ۴ = ۷',
            instruction:
              'وقتی ۳ داریم و می‌خواهیم ۴ تا اضافه کنیم، ۵ را می‌آوریم و ۱ تا کم می‌کنیم (+۴ = +۵ - ۱).',
            spokenText:
              'برای اضافه کردن چهار به سه، از دوست پنج کمک می‌گیریم. مهره پنج را پایین بیاور و یک مهره پایینی را کم کن.',
            initialValue: 3,
            targetValue: 7,
            columns: 2,
            requireInteraction: true,
            autoDemoSteps: true,
          },
          {
            id: 's5-2',
            title: 'دوست ۵ در تفریق: ۷ - ۴ = ۳',
            instruction:
              'برای کم کردن ۴ از ۷، مهره ۱ را بالا بیاور و مهره ۵ را بالا ببر (-۴ = +۱ - ۵).',
            spokenText:
              'برای کم کردن چهار از هفت، یک مهره پایینی را اضافه کن و مهره پنج را بالا ببر.',
            initialValue: 7,
            targetValue: 3,
            columns: 2,
            requireInteraction: true,
            autoDemoSteps: true,
          },
        ],
      },
      {
        id: 'stage-6-ten-friends',
        termId: 'term-2-forest',
        termDbId: 2,
        stageNumber: 2,
        title: 'پل معلق دوستان ۱۰',
        shortGoal: 'عبور به ستون دهگان با کمک دوستان ۱۰',
        storyCaption: 'از روی پل رنگین‌کمانی رد شو و دوست‌های عدد ۱۰ را صدا بزن!',
        landmark: 'bridge',
        skill: 'complements',
        columns: 2,
        unlockRequirement: 'stage-5-complements',
        iconName: 'sparkles',
        accentColor: '#EC5E95',
        steps: [
          {
            id: 's6-t2-1',
            title: 'دوست ۱۰: ۶ + ۷ = ۱۳',
            instruction:
              'وقتی ستون یکان جا ندارد، از ستون دهگان ۱۰ می‌گیریم و ۳ تا کم می‌کنیم (+۷ = +۱۰ - ۳)!',
            spokenText:
              'برای شش به اضافه هفت، یک دهگان اضافه کن و سه تا از یکان کم کن تا سیزده شود.',
            initialValue: 6,
            targetValue: 13,
            columns: 2,
            requireInteraction: true,
            autoDemoSteps: true,
          },
        ],
      },
      {
        id: 'stage-7-waterfall',
        termId: 'term-2-forest',
        termDbId: 2,
        stageNumber: 3,
        title: 'آبشار جادویی و قصر جغد دانا',
        shortGoal: 'تمرین سرعتی مکمل‌های ترکیبی',
        storyCaption: 'در کنار آبشار جادویی، قهرمانان با سرعت نور چرتکه می‌زنند!',
        landmark: 'waterfall',
        skill: 'mentalMath',
        columns: 2,
        unlockRequirement: 'stage-6-ten-friends',
        iconName: 'brain',
        accentColor: '#4BB543',
        steps: [
          {
            id: 's7-t2-1',
            title: 'معمای آبشار: ۸ + ۵ = ۱۳',
            instruction: 'برای اضافه کردن ۵ به ۸، یک دهگان اضافه کن و ۵ تا کم کن!',
            spokenText: 'هشت به اضافه پنج را با کمک ستون دهگان حل کن.',
            initialValue: 8,
            targetValue: 13,
            columns: 2,
            requireInteraction: true,
            autoDemoSteps: true,
          },
        ],
      },
    ],
  },
  {
    id: 'term-3-island',
    dbId: 3,
    termNumber: 3,
    title: 'ترم ۳: جزیره گنج اعداد بزرگ',
    subtitle: 'اعداد دو و سه رقمی و محاسبات ذهنی سریع',
    storyTitle: 'سفر دریایی کاپیتان کیا به جزیره گنج',
    storyDescription:
      'سوار قایق بادبانی شو! از فانوس دریایی بگذر و با محاسبه ذهنی کلید صندوقچه جواهرات را پیدا کن.',
    biome: 'island',
    accentColor: '#0EA5E9',
    imageUrl: termIslandCover,
    isFree: false,
    priceAmount: 290000,
    priceFormatted: '۲۹۰,۰۰۰ تومان',
    unlocked: false,
    unlockedSource: null,
    stages: [
      {
        id: 'stage-8-island-boat',
        termId: 'term-3-island',
        termDbId: 3,
        stageNumber: 1,
        title: 'قایق بادبانی ده‌ها و صدها',
        shortGoal: 'ساخت و جمع اعداد دورقمی و سه‌رقمی',
        storyCaption: 'بادبان‌ها را بکش! برای رسیدن به جزیره باید اعداد سه‌رقمی بسازی.',
        landmark: 'boat',
        skill: 'placeValue',
        columns: 3,
        iconName: 'layers',
        accentColor: '#0EA5E9',
        steps: [
          {
            id: 's8-t3-1',
            title: 'ساخت عدد ۱۲۵',
            instruction: '۱ صدگان، ۲ دهگان و ۵ یکان را بچسبان تا قطب‌نمای کشتی روشن شود.',
            spokenText: 'عدد صد و بیست و پنج را روی سه ستون چرتکه بساز.',
            initialValue: 0,
            targetValue: 125,
            columns: 3,
            requireInteraction: true,
            autoDemoSteps: true,
          },
        ],
      },
      {
        id: 'stage-9-treasure-chest',
        termId: 'term-3-island',
        termDbId: 3,
        stageNumber: 2,
        title: 'فانوس دریایی و صندوقچه گنج',
        shortGoal: 'تصویرسازی ذهنی چرتکه برای باز کردن گنج',
        storyCaption: 'آخرین ایستگاه! رمز صندوقچه گنج کاپیتان کیا در ذهن توست.',
        landmark: 'chest',
        skill: 'mentalMath',
        columns: 3,
        unlockRequirement: 'stage-8-island-boat',
        iconName: 'brain',
        accentColor: '#F59E0B',
        steps: [
          {
            id: 's9-t3-1',
            title: 'چرتکه در ذهن من: ۲ + ۵ = ۷',
            instruction: 'مهره‌ها را در ذهنت نگه دار و عدد ۷ را روی چرتکه نشان بده!',
            spokenText: 'چرتکه را در ذهنت تصور کن. دو به اضافه پنج چند می‌شود؟',
            initialValue: 2,
            targetValue: 7,
            columns: 3,
            requireInteraction: true,
            autoDemoSteps: true,
          },
          {
            id: 's9-t3-2',
            title: 'رمز صندوقچه: ۱۰ + ۵ = ۱۵',
            instruction: 'در ذهن خودت حساب کن و عدد ۱۵ را بساز تا صندوقچه باز شود!',
            spokenText: 'ده به اضافه پنج در ذهنت چند می‌شود؟ عدد پانزده را بساز.',
            initialValue: 10,
            targetValue: 15,
            columns: 3,
            requireInteraction: true,
            autoDemoSteps: true,
          },
        ],
      },
    ],
  },
];

export function getTermCoverImage(
  term?: Pick<TermDefinition, 'imageUrl' | 'biome'> | null
): string {
  const safeCustom = validateSafeImageSrc(term?.imageUrl);
  if (safeCustom) return safeCustom;
  switch (term?.biome) {
    case 'forest':
      return termForestCover;
    case 'island':
      return termIslandCover;
    case 'space':
      return termSpaceCover;
    case 'farm':
    default:
      return termFarmCover;
  }
}

export const LESSONS: LessonDefinition[] = DEFAULT_TERMS.flatMap((t) => t.stages);
