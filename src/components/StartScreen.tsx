import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Flame,
  Gamepad2,
  Globe,
  Home,
  Info,
  Loader2,
  LogIn,
  Mail,
  Map,
  Moon,
  Phone,
  Play,
  PlayCircle,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  Trophy,
  UserCheck,
  Wifi,
  X,
} from 'lucide-react';
import type {
  ChildProfile,
  DeveloperContactLink,
  DeveloperContactPlatform,
  DeveloperInfoConfig,
  DigitDisplayMode,
  LessonDefinition,
  PromotionalBanner,
  ScreenId,
  TermDefinition,
  WordPressUser,
} from '../types/app';
import { formatNumber } from '../lib/numbers';
import { AvatarGraphic } from './MascotDana';
import { KiaAvatar } from './KiaAvatar';
import { KidIconTile } from './KidIconTile';
import { AbacusAdventureIllustration } from './KidIllustrations';
import { AudioButton } from './AudioButton';
import { DailyBonusCard } from './DailyBonusCard';
import { BannerSlot } from './BannerSlot';
import { audioEngine } from '../lib/audioEngine';
import { fetchClientIp } from '../lib/wordpressApi';
import { sanitizeHttpsBrandingUrl, sanitizeSafeContactUrl } from '../lib/appBranding';
import {
  APP_DEVELOPER_NAME,
  APP_VERSION,
  DEFAULT_DEVELOPER_LINKS,
} from '../lib/appMeta';
import {
  formatRacingClock,
  getNormalizedRacingState,
  RACING_STAGES,
} from '../features/games/racingStages';

interface StartScreenProps {
  terms?: TermDefinition[];
  lessons: LessonDefinition[];
  activeProfile: ChildProfile;
  digitMode: DigitDisplayMode;
  nightMode: boolean;
  reducedMotion: boolean;
  hasProgress: boolean;
  wpUser?: WordPressUser | null;
  wpConnected?: boolean;
  isGuest?: boolean;
  banners?: PromotionalBanner[];
  wpUrl?: string;
  appTitle?: string;
  appLogoUrl?: string;
  developerInfo?: DeveloperInfoConfig;
  onNavigateScreen?: (screen: ScreenId) => void;
  onContinueMap: () => void;
  onOpenPractice: () => void;
  onOpenGames: () => void;
  onOpenRacing?: () => void;
  onOpenSimulator: () => void;
  onOpenFreeAbacus: () => void;
  onOpenLeaderboard: () => void;
  onOpenShop: () => void;
  onOpenTickets?: () => void;
  onOpenProfiles: () => void;
  onOpenProfileDetails: () => void;
  onOpenLogin?: () => void;
  onOpenWelcome?: () => void;
  onClaimDailyBonus: () => { awardedPoints: number; newBadgeTitles: string[] };
  onToggleNightMode: () => void;
  onOpenSettings?: () => void;
  onOpenParentsHub: () => void;
}

const CONTACT_PLATFORM_STYLES: Record<
  DeveloperContactPlatform,
  {
    cardClass: string;
    badgeClass: string;
    handleClass: string;
  }
> = {
  rubika: {
    cardClass:
      'border-[#E3D5FA] dark:border-violet-800/70 border-b-[#C9B2F3] dark:border-b-violet-900 hover:border-[#8B5CF6]',
    badgeClass: 'bg-gradient-to-br from-[#23C16B] via-[#4F46E5] to-[#EC4899] text-white',
    handleClass: 'text-[#6D28D9] dark:text-violet-300',
  },
  telegram: {
    cardClass:
      'border-[#C8E9FB] dark:border-sky-800/70 border-b-[#9FD6F6] dark:border-b-sky-900 hover:border-[#2AABEE]',
    badgeClass: 'bg-gradient-to-br from-[#37AEE2] to-[#1E96C8] text-white',
    handleClass: 'text-[#0284C7] dark:text-sky-300',
  },
  eitaa: {
    cardClass:
      'border-[#FCD9BD] dark:border-orange-800/70 border-b-[#FDBA74] dark:border-b-orange-900 hover:border-[#F97316]',
    badgeClass: 'bg-gradient-to-br from-[#FB923C] to-[#EA580C] text-white',
    handleClass: 'text-[#C2410C] dark:text-orange-300',
  },
  bale: {
    cardClass:
      'border-[#BCEAD5] dark:border-emerald-800/70 border-b-[#86EFAC] dark:border-b-emerald-900 hover:border-[#10B981]',
    badgeClass: 'bg-gradient-to-br from-[#34D399] to-[#059669] text-white',
    handleClass: 'text-[#047857] dark:text-emerald-300',
  },
  whatsapp: {
    cardClass:
      'border-[#BBF7D0] dark:border-green-800/70 border-b-[#86EFAC] dark:border-b-green-900 hover:border-[#22C55E]',
    badgeClass: 'bg-gradient-to-br from-[#4ADE80] to-[#16A34A] text-white',
    handleClass: 'text-[#15803D] dark:text-green-300',
  },
  instagram: {
    cardClass:
      'border-[#FBCFE8] dark:border-pink-800/70 border-b-[#F9A8D4] dark:border-b-pink-900 hover:border-[#EC4899]',
    badgeClass: 'bg-gradient-to-br from-[#F59E0B] via-[#EC4899] to-[#8B5CF6] text-white',
    handleClass: 'text-[#BE185D] dark:text-pink-300',
  },
  website: {
    cardClass:
      'border-[#C7D2FE] dark:border-indigo-800/70 border-b-[#A5B4FC] dark:border-b-indigo-900 hover:border-[#6366F1]',
    badgeClass: 'bg-gradient-to-br from-[#6366F1] to-[#4338CA] text-white',
    handleClass: 'text-[#4338CA] dark:text-indigo-300',
  },
  email: {
    cardClass:
      'border-[#BFDBFE] dark:border-blue-800/70 border-b-[#93C5FD] dark:border-b-blue-900 hover:border-[#3B82F6]',
    badgeClass: 'bg-gradient-to-br from-[#60A5FA] to-[#2563EB] text-white',
    handleClass: 'text-[#1D4ED8] dark:text-blue-300',
  },
  phone: {
    cardClass:
      'border-[#A7F3D0] dark:border-teal-800/70 border-b-[#6EE7B7] dark:border-b-teal-900 hover:border-[#14B8A6]',
    badgeClass: 'bg-gradient-to-br from-[#2DD4BF] to-[#0D9488] text-white',
    handleClass: 'text-[#0F766E] dark:text-teal-300',
  },
  other: {
    cardClass:
      'border-[#EEDCC5] dark:border-slate-700 border-b-[#DFC6A8] dark:border-b-slate-800 hover:border-amber-500',
    badgeClass: 'bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white',
    handleClass: 'text-amber-700 dark:text-amber-300',
  },
};

function renderContactPlatformIcon(platform: DeveloperContactPlatform) {
  switch (platform) {
    case 'rubika':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="w-5 h-5" fill="none">
          <path
            d="M6.5 4.8C9.8 3.2 14.2 3.2 17.5 4.8C19.2 5.6 20.2 7.3 20.2 9.2V13.8C20.2 15.8 19.1 17.6 17.3 18.5L13.4 20.4C12.5 20.8 11.5 20.8 10.6 20.4L6.7 18.5C4.9 17.6 3.8 15.8 3.8 13.8V9.2C3.8 7.3 4.8 5.6 6.5 4.8Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M9.2 15.2V8.8H12.7C14.1 8.8 15 9.6 15 10.8C15 11.8 14.3 12.5 13.2 12.7L15.1 15.2M9.2 12.7H12.6"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'telegram':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
          <path d="M20.665 3.717L2.935 10.554c-1.21.485-1.203 1.16-.22 1.46l4.55 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l.002.001-.314 4.692c.46 0 .663-.211.921-.46l2.211-2.15 4.599 3.397c.848.467 1.457.227 1.668-.785l3.019-14.228c.309-1.239-.473-1.8-1.282-1.432z" />
        </svg>
      );
    case 'eitaa':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="w-5 h-5" fill="none">
          <path
            d="M12 3.5C7.2 3.5 3.5 7 3.5 11.5C3.5 13.9 4.6 16 6.4 17.5L5.5 20.5L9 19.1C9.9 19.4 10.9 19.5 12 19.5C16.8 19.5 20.5 16 20.5 11.5C20.5 7 16.8 3.5 12 3.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M9.3 11.7H14.7M9.3 9H14.2M9.3 14.4H13.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'bale':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="w-5 h-5" fill="none">
          <path
            d="M5 12C5 7.8 8.1 4.5 12 4.5C15.9 4.5 19 7.8 19 12C19 16.2 15.9 19.5 12 19.5H5.5L7.1 16.6C5.8 15.4 5 13.8 5 12Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 12L11.3 13.8L15 9.8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="w-5 h-5" fill="none">
          <path
            d="M12 3.8C7.5 3.8 3.8 7.3 3.8 11.7C3.8 13.4 4.3 14.9 5.2 16.2L4.2 20.2L8.4 19.1C9.5 19.6 10.7 19.9 12 19.9C16.5 19.9 20.2 16.3 20.2 11.8C20.2 7.3 16.5 3.8 12 3.8Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M9.4 9.2C9.7 8.8 10.1 8.8 10.4 9.3L11.1 10.4C11.3 10.7 11.2 11.1 10.9 11.4L10.5 11.8C11.1 12.8 11.9 13.5 12.9 14.1L13.3 13.7C13.6 13.4 14 13.3 14.3 13.5L15.4 14.2C15.9 14.5 15.9 14.9 15.5 15.2C14.8 15.8 13.6 15.9 12.2 15.2C10.5 14.3 9.3 13.1 8.6 11.5C8 10.3 8.4 9.8 9.4 9.2Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'instagram':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="w-5 h-5" fill="none">
          <rect
            x="4"
            y="4"
            width="16"
            height="16"
            rx="4.5"
            stroke="currentColor"
            strokeWidth="1.9"
          />
          <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="16.8" cy="7.3" r="1" fill="currentColor" />
        </svg>
      );
    case 'website':
      return <Globe className="w-5 h-5" />;
    case 'email':
      return <Mail className="w-5 h-5" />;
    case 'phone':
      return <Phone className="w-5 h-5" />;
    default:
      return <ExternalLink className="w-5 h-5" />;
  }
}

export const StartScreen: React.FC<StartScreenProps> = ({
  terms = [],
  lessons,
  activeProfile,
  digitMode,
  nightMode,
  reducedMotion,
  hasProgress,
  wpUser,
  isGuest = false,
  banners = [],
  wpUrl = '',
  appTitle,
  appLogoUrl,
  developerInfo,
  onNavigateScreen,
  onContinueMap,
  onOpenPractice,
  onOpenGames,
  onOpenRacing,
  onOpenSimulator,
  onOpenFreeAbacus,
  onOpenLeaderboard,
  onOpenShop,
  onOpenProfiles,
  onOpenProfileDetails,
  onOpenLogin,
  onOpenWelcome,
  onClaimDailyBonus,
  onToggleNightMode,
  onOpenSettings,
  onOpenParentsHub,
}) => {
  const [kiaBubble, setKiaBubble] = useState<string>(
    `سلام ${activeProfile.name}! من کیا هستم، بزن بریم چرتکه بازی!`
  );
  const [infoOpen, setInfoOpen] = useState(false);
  const [clientIp, setClientIp] = useState<string | null>(null);
  const [ipLoading, setIpLoading] = useState(false);
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);
  const [abacusDockCollapsed, setAbacusDockCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('kn_abacus_dock_collapsed_v1') === '1';
    } catch {
      return false;
    }
  });

  const toggleAbacusDock = () => {
    audioEngine.play('uiTap');
    setAbacusDockCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem('kn_abacus_dock_collapsed_v1', next ? '1' : '0');
        } catch {
          // ignore storage errors
        }
      }
      return next;
    });
  };

  const safeLogoUrl = sanitizeHttpsBrandingUrl(appLogoUrl);
  const resolvedAppTitle = appTitle?.trim() || 'کودک نابغه';
  const showCustomLogo = Boolean(safeLogoUrl) && failedLogoUrl !== safeLogoUrl;

  const resolvedDeveloperName =
    developerInfo !== undefined ? developerInfo.name.trim() : APP_DEVELOPER_NAME;

  const resolvedDeveloperLinks: DeveloperContactLink[] = useMemo(() => {
    const rawList = developerInfo !== undefined ? developerInfo.links : DEFAULT_DEVELOPER_LINKS;
    return rawList
      .map((item) => {
        const safeUrl = sanitizeSafeContactUrl(item.url);
        if (!safeUrl) return null;
        return {
          ...item,
          url: safeUrl,
        };
      })
      .filter((item): item is DeveloperContactLink => item !== null);
  }, [developerInfo]);

  const completedLessons = useMemo(
    () => lessons.filter((l) => activeProfile.lessons[l.id]?.completed).length,
    [lessons, activeProfile.lessons]
  );

  const maxStarsGoal = Math.max(
    10,
    Math.ceil((activeProfile.totalStars + 5) / 10) * 10
  );
  const rewardPct = Math.min(
    100,
    Math.max(12, Math.round((activeProfile.totalStars / maxStarsGoal) * 100))
  );

  const todayKey = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  const dailyClaimedToday = activeProfile.dailyBonus?.lastClaimDate === todayKey;
  const streakCount = activeProfile.dailyBonus?.streak ?? 0;
  const racingSummary = useMemo(
    () => getNormalizedRacingState(activeProfile),
    [activeProfile]
  );

  const handleKiaTap = () => {
    const cheers = [
      'جیک جیک! تو خیلی باهوشی!',
      'بیا با مهره‌های رنگی چرتکه بازی کنیم!',
      'روی دکمه سبز شروع یادگیری بزن قهرمان!',
    ];
    const msg = cheers[Math.floor(Math.random() * cheers.length)];
    setKiaBubble(msg);
    audioEngine.speakPersian(msg);
  };

  const handleOpenAppInfo = () => {
    audioEngine.play('uiTap');
    setInfoOpen(true);
    setIpLoading(true);
    void fetchClientIp(wpUrl)
      .then((ip) => {
        setClientIp(ip || null);
      })
      .finally(() => {
        setIpLoading(false);
      });
  };

  const activities = [
    {
      id: 'act-map',
      title: 'نقشه دوره‌ها',
      subtitle: `${formatNumber(Math.max(1, terms.length), digitMode)} ترم · ${formatNumber(
        completedLessons,
        digitMode
      )} مرحله`,
      color: 'green' as const,
      icon: <Map className="w-7 h-7 sm:w-8 sm:h-8" />,
      onClick: onContinueMap,
      ariaLabel: 'باز کردن نقشه ماجراجویی ترم‌ها',
    },
    {
      id: 'act-games',
      title: 'بازی‌های شاد',
      subtitle: 'بشمار و ستاره بگیر',
      color: 'pink' as const,
      icon: <Gamepad2 className="w-7 h-7 sm:w-8 sm:h-8" />,
      onClick: onOpenGames,
      ariaLabel: 'ورود به بازی‌های چرتکه',
    },
    {
      id: 'act-practice',
      title: 'تمرین چرتکه',
      subtitle: 'تقویت سرعت ذهن',
      color: 'blue' as const,
      icon: <Sparkles className="w-7 h-7 sm:w-8 sm:h-8" />,
      onClick: onOpenPractice,
      ariaLabel: 'شروع تمرین آزاد چرتکه',
    },
    {
      id: 'act-sim',
      title: 'آموزش تصویری',
      subtitle: 'نمایش حرکت مهره‌ها',
      color: 'sky' as const,
      icon: <PlayCircle className="w-7 h-7 sm:w-8 sm:h-8" />,
      onClick: onOpenSimulator,
      ariaLabel: 'شبیه‌ساز حرکت مهره‌های چرتکه',
    },
  ];

  const quests = [
    {
      id: 'q-daily',
      title: 'دریافت جایزه امروز',
      subtitle: dailyClaimedToday
        ? `پاداش امروز دریافت شد (${formatNumber(streakCount, digitMode)} روز استمرار)`
        : 'امتیاز باشگاه و سکه طلای روزانه را بگیر',
      done: dailyClaimedToday,
      color: 'amber' as const,
      icon: <Flame className="w-5 h-5" />,
      actionLabel: dailyClaimedToday ? 'انجام شد' : 'دریافت',
      onAction: () => {
        if (!dailyClaimedToday) {
          onClaimDailyBonus();
        }
      },
    },
    {
      id: 'q-lesson',
      title: 'فتح یک مرحله آموزشی',
      subtitle: `${formatNumber(completedLessons, digitMode)} از ${formatNumber(
        lessons.length,
        digitMode
      )} مرحله تکمیل شده`,
      done: completedLessons > 0,
      color: 'green' as const,
      icon: <Compass className="w-5 h-5" />,
      actionLabel: 'نقشه',
      onAction: onContinueMap,
    },
    {
      id: 'q-practice',
      title: 'تمرین محاسبه با چرتکه',
      subtitle: `${formatNumber(activeProfile.totalCorrect, digitMode)} پاسخ درست تا الان`,
      done: activeProfile.totalCorrect >= 5,
      color: 'blue' as const,
      icon: <Sparkles className="w-5 h-5" />,
      actionLabel: 'تمرین',
      onAction: onOpenPractice,
    },
    {
      id: 'q-game',
      title: 'چالش ستاره‌ای بازی‌ها',
      subtitle: 'بازی شاد با چرتکه و کسب ستاره جدید',
      done: activeProfile.totalStars >= 3,
      color: 'pink' as const,
      icon: <Gamepad2 className="w-5 h-5" />,
      actionLabel: 'بازی',
      onAction: onOpenGames,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5E4CE] dark:bg-slate-950">
      {/* Sunny Storybook Adventure Header */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#F49A67] via-[#F7B684] to-[#FCE0BE] dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 pb-12">
        <svg
          aria-hidden="true"
          viewBox="0 0 800 200"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 right-0 w-full h-24 opacity-45 dark:opacity-15"
        >
          <path
            d="M0 160 Q 150 60 320 130 T 640 110 T 800 140 L 800 200 L 0 200 Z"
            fill="#E07C47"
          />
          <path
            d="M0 175 Q 200 100 420 155 T 800 135 L 800 200 L 0 200 Z"
            fill="#D46B37"
          />
        </svg>

        {/* Top Bar */}
        <header className="relative z-10 w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3.5 flex items-center justify-between gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenProfiles}
            aria-label={`انتخاب پروفایل کودک، پروفایل فعلی ${activeProfile.name}`}
            title="پروفایل کودک"
            className="min-h-[44px] min-w-[44px] sm:min-h-[46px] sm:min-w-[46px] inline-flex items-center justify-center rounded-2xl bg-white/95 dark:bg-slate-900 border-b-4 border-[#E5D3BE] dark:border-slate-800 p-1.5 shadow-sm hover:bg-white transition-all active:translate-y-0.5 shrink-0"
          >
            <AvatarGraphic
              avatar={activeProfile.avatar}
              imageUrl={activeProfile.avatarUrl}
              alt={activeProfile.name}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full shrink-0"
            />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenLeaderboard}
              aria-label="جدول قهرمانان و ستاره‌ها"
              className="min-h-[44px] sm:min-h-[46px] inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 rounded-2xl bg-[#FFDC5E] dark:bg-amber-900/70 border-b-4 border-[#DFAD19] dark:border-amber-700 text-[#5C3A00] dark:text-amber-100 text-xs sm:text-sm font-extrabold tabular-nums shadow-sm hover:brightness-105 active:translate-y-0.5 transition-all whitespace-nowrap shrink-0"
            >
              <Star className="w-4 h-4 fill-[#F59E0B] text-[#B45309]" />
              <span>{formatNumber(activeProfile.totalStars, digitMode)}</span>
              <Trophy className="w-3.5 h-3.5 text-[#9A5B00] dark:text-amber-300 hidden sm:inline" />
            </button>

            <button
              type="button"
              onClick={onToggleNightMode}
              aria-label={nightMode ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
              title={nightMode ? 'حالت روشن' : 'حالت تاریک'}
              className="min-h-[44px] min-w-[44px] sm:min-h-[46px] sm:min-w-[46px] inline-flex items-center justify-center rounded-2xl bg-white/95 dark:bg-slate-900 border-b-4 border-[#E5D3BE] dark:border-slate-800 text-slate-800 dark:text-amber-300 shadow-sm hover:bg-white transition-all active:translate-y-0.5 shrink-0"
            >
              {nightMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label="تنظیمات اپلیکیشن"
                title="تنظیمات اپلیکیشن"
                className="min-h-[44px] min-w-[44px] sm:min-h-[46px] sm:min-w-[46px] inline-flex items-center justify-center rounded-2xl bg-white/95 dark:bg-slate-900 border-b-4 border-[#E5D3BE] dark:border-slate-800 text-[#5472EB] dark:text-sky-300 shadow-sm hover:bg-white transition-all active:translate-y-0.5 shrink-0"
              >
                <Settings className="w-5 h-5" />
              </button>
            )}

            {!wpUser && onOpenLogin && (
              <button
                type="button"
                onClick={onOpenLogin}
                aria-label="ورود یا ثبت‌نام حساب کاربری"
                className="min-h-[44px] sm:min-h-[46px] inline-flex items-center gap-1.5 rounded-2xl bg-[#4BB543] hover:bg-[#41A23A] border-b-4 border-[#2E8228] px-2.5 sm:px-3 py-2 text-xs font-extrabold text-white shadow-sm transition-all active:translate-y-0.5 whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>{isGuest ? 'ورود' : 'ورود'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenParentsHub}
              aria-label="ورود به بخش والدین و تنظیمات"
              title="مرکز والدین"
              className="min-h-[44px] min-w-[44px] sm:min-h-[46px] sm:min-w-[46px] inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white/95 dark:bg-slate-900 border-b-4 border-[#E5D3BE] dark:border-slate-800 px-2.5 sm:px-3 py-2 text-xs font-extrabold text-slate-800 dark:text-slate-100 shadow-sm hover:bg-white transition-all active:translate-y-0.5 whitespace-nowrap shrink-0"
            >
              <ShieldCheck
                className={`w-4 h-4 shrink-0 ${
                  wpUser ? 'text-[#4BB543]' : 'text-[#5472EB] dark:text-blue-400'
                }`}
              />
              <span className="hidden md:inline whitespace-nowrap">
                {wpUser ? `والدین · ${wpUser.displayName}` : 'والدین'}
              </span>
            </button>
          </div>
        </header>

        {/* Friendly Kia Hero Section */}
        <section className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-3 flex flex-col items-center text-center">
          <div className="mb-1.5 px-4 py-1.5 rounded-2xl bg-white/95 dark:bg-slate-900 border-2 border-white dark:border-slate-700 text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100 shadow-sm max-w-xs sm:max-w-sm">
            {kiaBubble}
          </div>

          <KiaAvatar
            mood="happy"
            interactive
            onTap={handleKiaTap}
            className="w-28 h-28 sm:w-32 sm:h-32"
            reducedMotion={reducedMotion}
          />

          <div className="mt-0.5 flex items-center justify-center gap-2.5">
            {showCustomLogo && (
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white/95 dark:bg-slate-900 border-2 border-white dark:border-slate-700 p-1 shadow-sm flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src={safeLogoUrl}
                  alt={resolvedAppTitle}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedLogoUrl(safeLogoUrl)}
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            <h1 className="text-3xl sm:text-4xl font-black text-white drop-shadow-[0_2px_0_rgba(148,70,22,0.55)] tracking-tight">
              {resolvedAppTitle}
            </h1>
          </div>

          <div className="mt-2.5 flex items-center gap-2.5 flex-wrap justify-center">
            <AudioButton
              textToSpeak={`سلام ${activeProfile.name}! من کیا هستم. روی دکمه سبز شروع یادگیری بزن تا چرتکه بازی کنیم.`}
              label="صدای کیا"
              size="sm"
            />
            {onOpenWelcome && (
              <button
                type="button"
                onClick={onOpenWelcome}
                className="min-h-[38px] px-3 rounded-2xl bg-white/85 hover:bg-white dark:bg-slate-900/90 border border-white/70 dark:border-slate-700 text-xs font-extrabold text-[#783F1D] dark:text-amber-200 transition-all whitespace-nowrap shrink-0"
              >
                صفحه معرفی
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Main Responsive Canvas */}
      <main className="relative z-20 -mt-8 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pb-28 md:pb-24 space-y-5">
        {/* Primary Adventure Start Banner */}
        <motion.section
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-3xl bg-white dark:bg-slate-900 border-2 border-[#EEDCC5] border-b-4 border-b-[#DFC6A8] dark:border-slate-800 shadow-[0_14px_30px_-10px_rgba(180,115,45,0.25)] p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <AbacusAdventureIllustration className="w-16 h-16 shrink-0" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                  {hasProgress
                    ? `آفرین ${activeProfile.name}! به سفرت ادامه بده`
                    : 'ماجراجویی چرتکه را شروع کن!'}
                </div>
                <span className="text-xs font-bold text-[#9A5B00] dark:text-amber-300 tabular-nums">
                  {formatNumber(streakCount, digitMode)} روز استمرار ·{' '}
                  {formatNumber(activeProfile.rewardPoints ?? 0, digitMode)} امتیاز
                </span>
              </div>
              <div className="relative h-6 rounded-xl bg-amber-100 dark:bg-slate-800 overflow-hidden border border-amber-200 dark:border-slate-700 flex items-center justify-center">
                <div
                  className="absolute inset-y-0 right-0 bg-gradient-to-l from-[#FBBF24] to-[#F59E0B] rounded-xl transition-all"
                  style={{ width: `${rewardPct}%` }}
                />
                <span className="relative z-10 text-xs font-extrabold text-[#593600] dark:text-white tabular-nums flex items-center gap-1">
                  <span>
                    {formatNumber(activeProfile.totalStars, digitMode)} /{' '}
                    {formatNumber(maxStarsGoal, digitMode)}
                  </span>
                  <Star className="w-3.5 h-3.5 fill-current" />
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onContinueMap}
            aria-label="شروع یادگیری و مشاهده نقشه دوره‌ها"
            className="min-h-[54px] px-6 rounded-2xl bg-[#4BB543] hover:bg-[#41A23A] border-b-4 border-[#2E8228] active:border-b-0 active:translate-y-1 text-white font-extrabold text-base flex items-center justify-center gap-2 shrink-0 transition-all shadow-sm whitespace-nowrap"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>شروع یادگیری</span>
          </button>
        </motion.section>

        {banners.length > 0 && onNavigateScreen && (
          <BannerSlot
            banners={banners}
            placement="home_top"
            screen="start"
            wpUrl={wpUrl}
            onNavigateScreen={onNavigateScreen}
          />
        )}

        {/* 2-Column Desktop / Stacked Mobile Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Primary Activities, 3D Soroban & Leaderboard Column */}
          <div className="lg:col-span-7 space-y-4">
            {/* 2x2 Big Kid-Friendly Activity Tiles */}
            <section
              aria-label="فعالیت‌های یادگیری و بازی"
              className="grid grid-cols-2 gap-3"
            >
              {activities.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  aria-label={item.ariaLabel}
                  className="rounded-3xl bg-white dark:bg-slate-900 border-2 border-[#EEDCC5] dark:border-slate-800 border-b-4 border-b-[#DFC6A8] hover:border-sky-400 dark:hover:border-blue-500 p-4 flex flex-col items-center text-center gap-2.5 shadow-[0_8px_20px_-8px_rgba(170,104,40,0.16)] active:translate-y-0.5 transition-all"
                >
                  <KidIconTile color={item.color} size="lg">
                    {item.icon}
                  </KidIconTile>
                  <div className="space-y-0.5">
                    <div className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                      {item.title}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {item.subtitle}
                    </div>
                  </div>
                </button>
              ))}
            </section>

            {/* Dedicated 3D Soroban Fullscreen Card */}
            <button
              type="button"
              onClick={onOpenFreeAbacus}
              aria-label="باز کردن چرتکه تمام‌صفحه سه بعدی"
              className="w-full rounded-3xl bg-gradient-to-l from-[#1C2522] to-[#2B3934] border-2 border-[#D9B54C]/60 border-b-4 border-b-[#101614] hover:border-[#F0CE6B] p-4 flex items-center justify-between gap-3 text-right shadow-[0_10px_22px_-8px_rgba(20,28,25,0.45)] active:translate-y-0.5 transition-all"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-16 h-14 rounded-2xl bg-[#111514] border border-[#D9B54C]/60 flex items-center justify-center shrink-0 shadow-inner">
                  <svg aria-hidden="true" viewBox="0 0 64 40" className="w-12 h-8">
                    <rect
                      x="3"
                      y="4"
                      width="58"
                      height="32"
                      rx="3"
                      fill="#181A1F"
                      stroke="#D9B54C"
                      strokeWidth="2.4"
                    />
                    <line
                      x1="5"
                      y1="15"
                      x2="59"
                      y2="15"
                      stroke="#47505A"
                      strokeWidth="2.4"
                    />
                    <line
                      x1="15"
                      y1="6"
                      x2="15"
                      y2="34"
                      stroke="#30363E"
                      strokeWidth="1.5"
                    />
                    <line
                      x1="26"
                      y1="6"
                      x2="26"
                      y2="34"
                      stroke="#30363E"
                      strokeWidth="1.5"
                    />
                    <line
                      x1="38"
                      y1="6"
                      x2="38"
                      y2="34"
                      stroke="#30363E"
                      strokeWidth="1.5"
                    />
                    <line
                      x1="49"
                      y1="6"
                      x2="49"
                      y2="34"
                      stroke="#30363E"
                      strokeWidth="1.5"
                    />
                    <ellipse cx="15" cy="10" rx="4" ry="2.4" fill="#F4F6F9" />
                    <ellipse cx="26" cy="10" rx="4" ry="2.4" fill="#F4F6F9" />
                    <ellipse cx="38" cy="10" rx="4" ry="2.4" fill="#F4F6F9" />
                    <ellipse cx="49" cy="10" rx="4" ry="2.4" fill="#F4F6F9" />
                    <ellipse cx="15" cy="22" rx="4" ry="2.4" fill="#F4F6F9" />
                    <ellipse cx="26" cy="22" rx="4" ry="2.4" fill="#EE5267" />
                    <ellipse cx="38" cy="22" rx="4" ry="2.4" fill="#F4F6F9" />
                    <ellipse cx="49" cy="22" rx="4" ry="2.4" fill="#EE5267" />
                    <ellipse cx="15" cy="29" rx="4" ry="2.4" fill="#F4F6F9" />
                    <ellipse cx="26" cy="29" rx="4" ry="2.4" fill="#F4F6F9" />
                    <ellipse cx="38" cy="29" rx="4" ry="2.4" fill="#F4F6F9" />
                    <ellipse cx="49" cy="29" rx="4" ry="2.4" fill="#F4F6F9" />
                  </svg>
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="font-extrabold text-base sm:text-lg text-amber-300">
                    چرتکه
                  </div>
                  <div className="text-xs font-bold text-slate-200/85 truncate">
                    چرتکه سه‌بعدی تمام‌صفحه با حرکت افقی و لمس مهره‌ها
                  </div>
                </div>
              </div>
              <span className="px-3.5 py-2 rounded-xl bg-[#D9B54C] text-[#1A160B] font-extrabold text-xs shrink-0 whitespace-nowrap">
                باز کردن
              </span>
            </button>

            {/* Vivid Champions Leaderboard Launcher Card */}
            <button
              type="button"
              onClick={onOpenLeaderboard}
              aria-label="باز کردن جدول قهرمانان و رتبه‌بندی"
              className="w-full rounded-3xl bg-gradient-to-l from-[#FFF8DF] via-[#FFFDF5] to-white dark:from-amber-950/50 dark:via-slate-900 dark:to-slate-900 border-2 border-[#F5D27B] dark:border-amber-700 border-b-4 border-b-[#DFAD19] hover:brightness-[1.02] p-4 flex items-center justify-between gap-3 text-right shadow-[0_10px_24px_-10px_rgba(202,138,4,0.28)] active:translate-y-0.5 transition-all"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <KidIconTile color="amber" size="lg">
                  <Trophy className="w-8 h-8" />
                </KidIconTile>
                <div className="min-w-0 space-y-0.5">
                  <div className="font-black text-base text-[#593600] dark:text-amber-200">
                    جدول قهرمانان (لیدربورد)
                  </div>
                  <div className="text-xs font-bold text-[#7A4E00] dark:text-amber-100/80 truncate tabular-nums">
                    {formatNumber(activeProfile.totalStars, digitMode)} ستاره ·{' '}
                    {formatNumber(activeProfile.badges.length, digitMode)} مدال · رقابت شاد
                  </div>
                </div>
              </div>
              <span className="px-3.5 py-2 rounded-xl bg-[#F59E0B] text-white font-extrabold text-xs shrink-0 whitespace-nowrap shadow-xs">
                مشاهده رتبه‌ها
              </span>
            </button>

            {onOpenRacing && (
              <button
                type="button"
                onClick={onOpenRacing}
                aria-label="باز کردن بازی ماشین مسابقه‌ای مرحله‌ای"
                className="w-full rounded-3xl bg-gradient-to-l from-[#ECFDF5] via-[#F4FBF8] to-white dark:from-emerald-950/60 dark:via-slate-900 dark:to-slate-900 border-2 border-[#6EE7B7] dark:border-emerald-700 border-b-4 border-b-[#10B981] hover:brightness-[1.02] p-4 flex items-center justify-between gap-3 text-right shadow-[0_10px_24px_-10px_rgba(16,185,129,0.28)] active:translate-y-0.5 transition-all"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <KidIconTile color="green" size="lg">
                    <Car className="w-8 h-8" />
                  </KidIconTile>
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-black text-base text-[#064E3B] dark:text-emerald-200 flex items-center gap-2 flex-wrap">
                      <span>مسابقه ماشین مرحله‌ای</span>
                    </div>
                    <div className="text-xs font-bold text-[#047857] dark:text-emerald-300/90 truncate tabular-nums">
                      مرحله {formatNumber(racingSummary.bestStage, digitMode)} از{' '}
                      {formatNumber(RACING_STAGES.length, digitMode)} · زمان امروز:{' '}
                      {racingSummary.isLimitReached
                        ? 'تکمیل شد'
                        : formatRacingClock(racingSummary.remainingSeconds, digitMode)}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-3.5 py-2 rounded-xl font-extrabold text-xs shrink-0 whitespace-nowrap shadow-xs ${
                    racingSummary.isLimitReached
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      : 'bg-[#10B981] text-white'
                  }`}
                >
                  {racingSummary.isLimitReached ? 'مشاهده رکورد' : 'شروع مسابقه'}
                </span>
              </button>
            )}
          </div>

          {/* Outback-Style Daily Quests Timeline + Rewards + Shortcuts Column */}
          <div className="lg:col-span-5 space-y-4">
            {/* Daily Quests Vertical Checklist */}
            <section className="rounded-3xl bg-white dark:bg-slate-900 border-2 border-[#EEDCC5] border-b-4 border-b-[#DFC6A8] dark:border-slate-800 p-4 sm:p-5 shadow-[0_10px_24px_-8px_rgba(170,104,40,0.16)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-black text-[#4B2D16] dark:text-white">
                    ماموریت‌های امروز
                  </h2>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    هر کار را انجام بده تا ستاره و امتیاز بیشتری بگیری
                  </p>
                </div>
                <span className="text-xs font-black text-[#4BB543] dark:text-emerald-400 tabular-nums whitespace-nowrap">
                  {formatNumber(quests.filter((q) => q.done).length, digitMode)} /{' '}
                  {formatNumber(quests.length, digitMode)}
                </span>
              </div>

              <div className="relative space-y-3 before:content-[''] before:absolute before:top-4 before:bottom-4 before:right-5 before:border-r-2 before:border-dashed before:border-[#E5CCB0] dark:before:border-slate-700">
                {quests.map((quest) => (
                  <div
                    key={quest.id}
                    className="relative flex items-center justify-between gap-3 pr-0.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative z-10 shrink-0">
                        <KidIconTile color={quest.color} size="md">
                          {quest.done ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : (
                            quest.icon
                          )}
                        </KidIconTile>
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                          {quest.title}
                        </div>
                        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                          {quest.subtitle}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={quest.onAction}
                      className={`min-h-[36px] px-3 rounded-xl font-extrabold text-xs shrink-0 whitespace-nowrap transition-all ${
                        quest.done && quest.id === 'q-daily'
                          ? 'bg-[#E7F9E5] dark:bg-emerald-950/50 text-[#1E6B19] dark:text-emerald-300 border border-[#8EE086] dark:border-emerald-800'
                          : 'bg-[#FFF6EB] hover:bg-amber-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#783F1D] dark:text-amber-200 border border-[#EEDCC5] dark:border-slate-700'
                      }`}
                    >
                      {quest.actionLabel}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Compact Daily Gift Bar */}
            <DailyBonusCard
              profile={activeProfile}
              digitMode={digitMode}
              compact
              onClaimBonus={onClaimDailyBonus}
              onOpenShop={onOpenShop}
            />

            {/* Secondary Shortcuts: Badges & Shop */}
            <section className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenProfileDetails}
                className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-[#EEDCC5] dark:border-slate-800 border-b-4 border-b-[#DFC6A8] hover:border-blue-400 p-3.5 flex items-center gap-2.5 text-right shadow-xs active:translate-y-0.5 transition-all"
              >
                <KidIconTile color="violet" size="md">
                  <Award className="w-5 h-5" />
                </KidIconTile>
                <div className="min-w-0">
                  <div className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                    کارنامه و مدال‌ها
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                    {formatNumber(activeProfile.badges.length, digitMode)} مدال
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenShop}
                className="rounded-2xl bg-gradient-to-l from-[#FFDC5E] to-[#FFE88F] dark:from-amber-900/50 dark:to-slate-900 border-2 border-white dark:border-amber-700 border-b-4 border-b-[#DFAD19] p-3.5 flex items-center gap-2.5 text-right shadow-xs active:translate-y-0.5 transition-all"
              >
                <KidIconTile color="amber" size="md">
                  <ShoppingBag className="w-5 h-5" />
                </KidIconTile>
                <div className="min-w-0">
                  <div className="font-extrabold text-xs sm:text-sm text-[#593400] dark:text-amber-100 truncate">
                    فروشگاه و جوایز
                  </div>
                  <div className="text-[11px] font-bold text-[#7A4E00] dark:text-amber-200/80 truncate">
                    خرید چرتکه و مدال
                  </div>
                </div>
              </button>
            </section>
          </div>
        </div>

        {banners.length > 0 && onNavigateScreen && (
          <BannerSlot
            banners={banners}
            placement="home_bottom"
            screen="start"
            wpUrl={wpUrl}
            onNavigateScreen={onNavigateScreen}
          />
        )}

        {/* Bottom App Info Icon Trigger */}
        <div className="pt-2 flex justify-center">
          <button
            type="button"
            onClick={handleOpenAppInfo}
            aria-label="اطلاعات اپلیکیشن، آی‌پی و طراح"
            title="درباره اپلیکیشن"
            className="w-12 h-12 rounded-2xl bg-white/95 hover:bg-white dark:bg-slate-900 dark:hover:bg-slate-800 border-2 border-[#EEDCC5] dark:border-slate-800 border-b-4 border-b-[#DFC6A8] dark:border-b-slate-700 text-[#783F1D] dark:text-amber-300 flex items-center justify-center shadow-sm transition-all active:translate-y-0.5"
          >
            <Info className="w-5 h-5" />
          </button>
        </div>
      </main>

      {/* App & Client Info Modal */}
      {infoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-info-modal-title"
          onClick={() => setInfoOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border-2 border-[#EEDCC5] dark:border-slate-800 border-b-4 border-b-[#DFC6A8] shadow-[0_24px_50px_-14px_rgba(25,20,15,0.45)] p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {showCustomLogo ? (
                  <div className="w-11 h-11 rounded-2xl bg-white dark:bg-slate-800 border-2 border-[#EEDCC5] dark:border-slate-700 p-1 shadow-xs flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={safeLogoUrl}
                      alt={resolvedAppTitle}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedLogoUrl(safeLogoUrl)}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <KidIconTile color="sky" size="md">
                    <Info className="w-5 h-5" />
                  </KidIconTile>
                )}
                <div>
                  <h2
                    id="app-info-modal-title"
                    className="text-base font-black text-slate-900 dark:text-white"
                  >
                    اطلاعات اپلیکیشن {resolvedAppTitle}
                  </h2>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    مشخصات نسخه و اتصال کاربر
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                aria-label="بستن"
                className="w-9 h-9 rounded-xl bg-[#FFF6EB] dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="rounded-2xl bg-[#FFF9F2] dark:bg-slate-800/80 border border-[#EEDCC5] dark:border-slate-700 p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-extrabold text-slate-600 dark:text-slate-300">
                  <Wifi className="w-4 h-4 text-[#5472EB] shrink-0" />
                  <span>آی‌پی کاربر</span>
                </div>
                <span dir="ltr" className="font-mono font-extrabold text-slate-900 dark:text-white">
                  {ipLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#5472EB]" />
                  ) : (
                    clientIp || 'در دسترس نیست'
                  )}
                </span>
              </div>

              <div className="rounded-2xl bg-[#FFF9F2] dark:bg-slate-800/80 border border-[#EEDCC5] dark:border-slate-700 p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-extrabold text-slate-600 dark:text-slate-300">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>نسخه اپلیکیشن</span>
                </div>
                <span dir="ltr" className="font-mono font-extrabold text-slate-900 dark:text-white tabular-nums">
                  v{APP_VERSION} ({formatNumber(APP_VERSION, digitMode)})
                </span>
              </div>

              {(resolvedDeveloperName !== '' || resolvedDeveloperLinks.length > 0) && (
                <div className="rounded-2xl bg-[#EEF8EC] dark:bg-emerald-950/30 border border-[#BCE5B4] dark:border-emerald-800/60 p-3 space-y-3">
                  {resolvedDeveloperName !== '' && (
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 font-extrabold text-[#1E6B19] dark:text-emerald-300">
                        <UserCheck className="w-4 h-4 shrink-0" />
                        <span>طراح و برنامه‌نویس</span>
                      </div>
                      <span className="font-black text-slate-900 dark:text-white">
                        {resolvedDeveloperName}
                      </span>
                    </div>
                  )}

                  {resolvedDeveloperLinks.length > 0 && (
                    <div
                      className={`grid gap-2.5 ${
                        resolvedDeveloperLinks.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                      } ${resolvedDeveloperName !== '' ? 'pt-1' : ''}`}
                    >
                      {resolvedDeveloperLinks.map((link, idx) => {
                        const style =
                          CONTACT_PLATFORM_STYLES[link.platform] ?? CONTACT_PLATFORM_STYLES.other;
                        const isExternalWeb = /^https?:/i.test(link.url);
                        return (
                          <a
                            key={`${link.platform}-${link.url}-${idx}`}
                            href={link.url}
                            target={isExternalWeb ? '_blank' : undefined}
                            rel={isExternalWeb ? 'noopener noreferrer' : undefined}
                            aria-label={`${link.label}${link.handle ? ` - ${link.handle}` : ''}`}
                            className={`group rounded-2xl bg-white dark:bg-slate-900 border-2 border-b-4 p-2.5 flex items-center gap-2.5 transition-all active:translate-y-0.5 shadow-xs ${style.cardClass}`}
                          >
                            <span
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${style.badgeClass}`}
                            >
                              {renderContactPlatformIcon(link.platform)}
                            </span>
                            <div className="min-w-0 text-right">
                              <div className="font-black text-[11px] text-slate-900 dark:text-white leading-tight truncate">
                                {link.label}
                              </div>
                              {link.handle && (
                                <div
                                  dir="ltr"
                                  className={`font-mono text-[11px] font-extrabold truncate ${style.handleClass}`}
                                >
                                  {link.handle}
                                </div>
                              )}
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setInfoOpen(false)}
              className="w-full min-h-[46px] rounded-2xl bg-[#5472EB] hover:bg-[#425FD6] border-b-4 border-[#354EB8] text-white font-extrabold text-sm transition-all"
            >
              بستن
            </button>
          </div>
        </div>
      )}

      {/* Edge-Docked Collapsible Quick-Access 3D Abacus Image Button */}
      <div
        dir="ltr"
        className="fixed bottom-20 left-0 md:bottom-7 md:left-0 z-40 flex items-center"
      >
        {abacusDockCollapsed ? (
          <motion.button
            type="button"
            onClick={toggleAbacusDock}
            initial={reducedMotion ? false : { opacity: 0, x: -16 }}
            animate={reducedMotion ? undefined : { opacity: 1, x: 0 }}
            whileTap={reducedMotion ? undefined : { scale: 0.94 }}
            transition={{ duration: 0.18 }}
            aria-label="نمایش دکمه چرتکه"
            title="نمایش چرتکه سه‌بعدی"
            className="h-11 w-8 rounded-r-2xl rounded-l-none bg-[#1C2522]/95 hover:bg-[#263630] border-2 border-l-0 border-[#E6C35C] border-b-4 border-b-[#9E7C22] text-amber-300 flex items-center justify-center shadow-[0_10px_22px_-6px_rgba(20,28,25,0.6)] focus:outline-none focus:ring-2 focus:ring-amber-400/50"
          >
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        ) : (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: -24 }}
            animate={reducedMotion ? undefined : { opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center pl-1"
          >
            <motion.button
              type="button"
              onClick={() => {
                audioEngine.play('uiTap');
                onOpenFreeAbacus();
              }}
              whileHover={reducedMotion ? undefined : { scale: 1.03 }}
              whileTap={reducedMotion ? undefined : { scale: 0.96 }}
              aria-label="باز کردن چرتکه سه‌بعدی"
              title="چرتکه سه‌بعدی"
              className="w-[126px] h-[42px] sm:w-[144px] sm:h-[46px] rounded-2xl bg-[#101513] border-2 border-[#E6C35C] border-b-4 border-b-[#9E7C22] p-0.5 overflow-hidden shadow-[0_12px_26px_-8px_rgba(20,28,25,0.65)] hover:border-[#F8DC81] focus:outline-none focus:ring-4 focus:ring-amber-400/40 shrink-0"
            >
              <img
                src="/assets/aistudio/image_f710d8b5.png"
                alt="چرتکه سه‌بعدی"
                className="w-full h-full object-cover rounded-[11px]"
              />
            </motion.button>
            <button
              type="button"
              onClick={toggleAbacusDock}
              aria-label="جمع کردن دکمه چرتکه"
              title="جمع کردن"
              className="-ml-1 h-9 w-6 rounded-r-xl rounded-l-none bg-[#1C2522]/95 hover:bg-[#2B3934] border border-l-0 border-[#E6C35C]/80 text-amber-300 flex items-center justify-center shadow-md transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </div>

      {/* Ergonomic Mobile Bottom Navigation Dock */}
      <nav
        aria-label="منوی سریع پایین صفحه"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 overflow-visible bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t-2 border-[#EEDCC5] dark:border-slate-800 px-2 flex items-end justify-around gap-1 shadow-[0_-8px_20px_-8px_rgba(140,85,35,0.2)]"
      >
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex-1 h-full rounded-xl flex flex-col items-center justify-end pb-1.5 gap-1 text-[#5472EB] dark:text-sky-400 font-extrabold text-[11px] whitespace-nowrap shrink-0"
        >
          <Home className="w-5 h-5" />
          <span className="leading-none">خانه</span>
        </button>

        <button
          type="button"
          onClick={onContinueMap}
          className="flex-1 h-full rounded-xl flex flex-col items-center justify-end pb-1.5 gap-1 text-slate-600 dark:text-slate-300 hover:text-[#4BB543] font-bold text-[11px] whitespace-nowrap shrink-0"
        >
          <Map className="w-5 h-5" />
          <span className="leading-none">نقشه</span>
        </button>

        <button
          type="button"
          onClick={() => {
            audioEngine.play('uiTap');
            onOpenFreeAbacus();
          }}
          aria-label="باز کردن چرتکه"
          className="flex-1 relative h-full flex flex-col items-center justify-end pb-1.5 gap-1 text-amber-800 dark:text-amber-300 font-black text-[11px] whitespace-nowrap shrink-0 group focus:outline-none"
        >
          <span className="w-14 h-14 rounded-2xl bg-gradient-to-b from-[#25352F] via-[#1A2420] to-[#101614] border-2 border-[#E6C35C] border-b-[4px] border-b-[#9E7C22] ring-4 ring-white dark:ring-slate-900 shadow-[0_10px_22px_-6px_rgba(20,28,25,0.6)] flex items-center justify-center transition-transform duration-150 group-hover:-translate-y-0.5 group-active:translate-y-0.5">
            <svg
              viewBox="0 0 40 32"
              className="w-9 h-7 drop-shadow-sm"
              aria-hidden="true"
            >
              {/* Soroban Frame */}
              <rect
                x="2"
                y="3"
                width="36"
                height="26"
                rx="3.5"
                fill="#8B5A2B"
                stroke="#F5D061"
                strokeWidth="2"
              />
              <rect x="4.5" y="5.5" width="31" height="21" rx="1.5" fill="#18201D" />

              {/* Vertical Rods */}
              <line x1="9.5" y1="5.5" x2="9.5" y2="26.5" stroke="#D4AF37" strokeWidth="1.2" opacity="0.85" />
              <line x1="16.5" y1="5.5" x2="16.5" y2="26.5" stroke="#D4AF37" strokeWidth="1.2" opacity="0.85" />
              <line x1="23.5" y1="5.5" x2="23.5" y2="26.5" stroke="#D4AF37" strokeWidth="1.2" opacity="0.85" />
              <line x1="30.5" y1="5.5" x2="30.5" y2="26.5" stroke="#D4AF37" strokeWidth="1.2" opacity="0.85" />

              {/* Reckoning Bar (Beam) */}
              <rect x="4" y="11" width="32" height="2.2" fill="#F5D061" />

              {/* Heaven Beads (Upper 5-value beads) */}
              <ellipse cx="9.5" cy="7.9" rx="2.7" ry="1.5" fill="#FBBF24" stroke="#78350F" strokeWidth="0.6" />
              <ellipse cx="16.5" cy="9.4" rx="2.7" ry="1.5" fill="#FB7185" stroke="#881337" strokeWidth="0.6" />
              <ellipse cx="23.5" cy="7.9" rx="2.7" ry="1.5" fill="#FBBF24" stroke="#78350F" strokeWidth="0.6" />
              <ellipse cx="30.5" cy="9.4" rx="2.7" ry="1.5" fill="#FB7185" stroke="#881337" strokeWidth="0.6" />

              {/* Earth Beads (Lower 1-value beads) */}
              {/* Rod 1 */}
              <ellipse cx="9.5" cy="15.2" rx="2.7" ry="1.45" fill="#FFF7ED" stroke="#9A3412" strokeWidth="0.6" />
              <ellipse cx="9.5" cy="18.6" rx="2.7" ry="1.45" fill="#FBBF24" stroke="#78350F" strokeWidth="0.6" />
              <ellipse cx="9.5" cy="24.3" rx="2.7" ry="1.45" fill="#FBBF24" stroke="#78350F" strokeWidth="0.6" />
              {/* Rod 2 */}
              <ellipse cx="16.5" cy="15.2" rx="2.7" ry="1.45" fill="#FB7185" stroke="#881337" strokeWidth="0.6" />
              <ellipse cx="16.5" cy="21.1" rx="2.7" ry="1.45" fill="#FFF7ED" stroke="#9A3412" strokeWidth="0.6" />
              <ellipse cx="16.5" cy="24.3" rx="2.7" ry="1.45" fill="#FFF7ED" stroke="#9A3412" strokeWidth="0.6" />
              {/* Rod 3 */}
              <ellipse cx="23.5" cy="18.2" rx="2.7" ry="1.45" fill="#FBBF24" stroke="#78350F" strokeWidth="0.6" />
              <ellipse cx="23.5" cy="21.3" rx="2.7" ry="1.45" fill="#FBBF24" stroke="#78350F" strokeWidth="0.6" />
              <ellipse cx="23.5" cy="24.4" rx="2.7" ry="1.45" fill="#FFF7ED" stroke="#9A3412" strokeWidth="0.6" />
              {/* Rod 4 */}
              <ellipse cx="30.5" cy="15.2" rx="2.7" ry="1.45" fill="#FFF7ED" stroke="#9A3412" strokeWidth="0.6" />
              <ellipse cx="30.5" cy="18.3" rx="2.7" ry="1.45" fill="#FB7185" stroke="#881337" strokeWidth="0.6" />
              <ellipse cx="30.5" cy="24.3" rx="2.7" ry="1.45" fill="#FBBF24" stroke="#78350F" strokeWidth="0.6" />
            </svg>
          </span>
          <span className="leading-none">چرتکه</span>
        </button>

        <button
          type="button"
          onClick={onOpenLeaderboard}
          className="flex-1 h-full rounded-xl flex flex-col items-center justify-end pb-1.5 gap-1 text-slate-600 dark:text-slate-300 hover:text-amber-600 font-bold text-[11px] whitespace-nowrap shrink-0"
        >
          <Trophy className="w-5 h-5" />
          <span className="leading-none">قهرمانان</span>
        </button>

        <button
          type="button"
          onClick={onOpenShop}
          className="flex-1 h-full rounded-xl flex flex-col items-center justify-end pb-1.5 gap-1 text-slate-600 dark:text-slate-300 hover:text-amber-600 font-bold text-[11px] whitespace-nowrap shrink-0"
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="leading-none">فروشگاه</span>
        </button>
      </nav>
    </div>
  );
};
