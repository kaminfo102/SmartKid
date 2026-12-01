import React, { useState } from 'react';
import {
  Car,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Eye,
  EyeOff,
  Globe,
  Headphones,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  Mic,
  MicOff,
  Moon,
  Music,
  Sparkles,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  X,
  ZapOff,
} from 'lucide-react';
import type {
  AppSettings,
  ChildProfile,
  WordPressUser,
} from '../../types/app';
import { formatNumber } from '../../lib/numbers';
import { KidIconTile, type KidTileColor } from '../../components/KidIconTile';
import { PWAInstallButton } from '../../components/PWAInstallButton';
import { SUPPORT_COFFEE_URL } from '../../components/BuyCoffeeButton';
import { DEFAULT_DAILY_RACING_LIMIT_SECONDS } from '../../lib/storage';
import { LatinDigitInput } from '../../components/LatinDigitInput';
import { changePasswordWp, normalizePersianDigits } from '../../lib/wordpressApi';

export interface AppSettingsContentProps {
  activeProfile: ChildProfile;
  settings: AppSettings;
  wpUrl?: string;
  wpUser?: WordPressUser | null;
  onUpdateUser?: (user: WordPressUser) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUpdateRacingLimit?: (limitSeconds: number) => void;
  onOpenTickets?: () => void;
  onOpenLogin?: () => void;
  onClearAllData: () => void;
}

export const AppSettingsContent: React.FC<AppSettingsContentProps> = ({
  activeProfile,
  settings,
  wpUrl = '',
  wpUser = null,
  onUpdateUser,
  onUpdateSettings,
  onUpdateRacingLimit,
  onOpenTickets,
  onOpenLogin,
  onClearAllData,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  // Password change form state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [passSuccess, setPassSuccess] = useState<string | null>(null);
  const [passError, setPassError] = useState<string | null>(null);

  const iconToggleCard = (
    title: string,
    checked: boolean,
    onChange: (val: boolean) => void,
    activeIcon: React.ReactNode,
    inactiveIcon: React.ReactNode,
    tileColor: KidTileColor
  ) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={title}
      title={title}
      onClick={() => onChange(!checked)}
      className={`rounded-2xl border-2 p-3.5 flex flex-col gap-2.5 text-right transition-all active:translate-y-0.5 ${
        checked
          ? 'bg-[#FFFBF5] dark:bg-slate-800/80 border-[#46B849] dark:border-emerald-600 shadow-xs'
          : 'bg-white dark:bg-slate-900 border-[#EFE0CE] dark:border-slate-800 opacity-85 hover:opacity-100'
      }`}
    >
      <div className="w-full flex items-center justify-between gap-2">
        <KidIconTile color={tileColor} size="md">
          {checked ? activeIcon : inactiveIcon}
        </KidIconTile>

        <span
          aria-hidden="true"
          className={`min-h-[34px] min-w-[54px] px-1 rounded-full flex items-center transition-colors shrink-0 border-2 ${
            checked
              ? 'bg-[#46B849] border-[#2E8D30] justify-end'
              : 'bg-slate-200 border-slate-300 dark:bg-slate-700 dark:border-slate-600 justify-start'
          }`}
        >
          <span className="w-5.5 h-5.5 rounded-full bg-white shadow-sm block" />
        </span>
      </div>

      <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate w-full">
        {title}
      </span>
    </button>
  );

  const handlePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    setPassSuccess(null);

    if (!wpUrl || !wpUser) {
      setPassError('برای تغییر رمز عبور ابتدا باید وارد حساب کاربری خود شوید.');
      return;
    }

    const cleanNew = normalizePersianDigits(newPassword);
    const cleanConfirm = normalizePersianDigits(confirmPassword);

    if (cleanNew.length < 6) {
      setPassError('رمز عبور جدید باید حداقل ۶ کاراکتر باشد.');
      return;
    }

    if (cleanNew.length > 128) {
      setPassError('طول رمز عبور بیش از حد مجاز است.');
      return;
    }

    if (cleanNew !== cleanConfirm) {
      setPassError('رمز عبور جدید و تایید رمز عبور با هم مطابقت ندارند.');
      return;
    }

    setPassLoading(true);
    try {
      const res = await changePasswordWp(wpUrl, cleanNew, cleanConfirm);
      if (res.user) {
        onUpdateUser?.(res.user);
      }
      setNewPassword('');
      setConfirmPassword('');
      setPassSuccess(res.message || 'رمز عبور ورود به اپلیکیشن با موفقیت تغییر یافت.');
    } catch (err) {
      setPassError(err instanceof Error ? err.message : 'تغییر رمز عبور ناموفق بود.');
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Colorful Icon-Driven Toggles & Preferences */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border-2 border-[#EEDCC5] dark:border-slate-800 border-b-4 border-b-[#DFC6A8] shadow-[0_10px_24px_-8px_rgba(170,104,40,0.16)] p-4 sm:p-5 space-y-3.5">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {iconToggleCard(
            'افکت‌های صوتی',
            settings.soundEnabled,
            (val) => onUpdateSettings({ soundEnabled: val }),
            <Volume2 className="w-6 h-6" />,
            <VolumeX className="w-6 h-6" />,
            'blue'
          )}

          {iconToggleCard(
            'گوینده فارسی',
            settings.speechEnabled,
            (val) => onUpdateSettings({ speechEnabled: val }),
            <Mic className="w-6 h-6" />,
            <MicOff className="w-6 h-6" />,
            'pink'
          )}

          {iconToggleCard(
            'موسیقی پس‌زمینه',
            settings.musicEnabled,
            (val) => onUpdateSettings({ musicEnabled: val }),
            <Music className="w-6 h-6" />,
            <Music className="w-6 h-6 opacity-50" />,
            'violet'
          )}

          {iconToggleCard(
            'کاهش انیمیشن',
            settings.reducedMotion,
            (val) => onUpdateSettings({ reducedMotion: val }),
            <ZapOff className="w-6 h-6" />,
            <Sparkles className="w-6 h-6" />,
            'amber'
          )}

          {iconToggleCard(
            'حالت شب (تم تاریک)',
            settings.nightMode,
            (val) => onUpdateSettings({ nightMode: val }),
            <Moon className="w-6 h-6" />,
            <Sun className="w-6 h-6" />,
            'sky'
          )}
        </div>

        {/* Compact Multi-Choice Icon Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div
            title="نمایش اعداد"
            className="rounded-2xl border-2 border-[#EFE0CE] dark:border-slate-800 p-3 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <KidIconTile color="green" size="md">
                <Globe className="w-5 h-5" />
              </KidIconTile>
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
                نمایش اعداد
              </span>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FFF6EB] dark:bg-slate-800 border border-[#EEDCC5] dark:border-slate-700 shrink-0">
              <button
                type="button"
                aria-label="اعداد فارسی"
                onClick={() => onUpdateSettings({ digitMode: 'fa' })}
                className={`min-h-[38px] px-3.5 rounded-lg text-sm font-black tabular-nums transition-colors ${
                  settings.digitMode === 'fa'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                ۱۲۳
              </button>
              <button
                type="button"
                aria-label="اعداد انگلیسی"
                onClick={() => onUpdateSettings({ digitMode: 'en' })}
                className={`min-h-[38px] px-3.5 rounded-lg text-sm font-black tabular-nums transition-colors ${
                  settings.digitMode === 'en'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                123
              </button>
            </div>
          </div>

          {onUpdateRacingLimit && (
            <div
              title="زمان روزانه بازی ماشین"
              className="rounded-2xl border-2 border-[#EFE0CE] dark:border-slate-800 p-3 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <KidIconTile color="amber" size="md">
                  <Car className="w-5 h-5" />
                </KidIconTile>
                <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
                  بازی ماشین
                </span>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FFF6EB] dark:bg-slate-800 border border-[#EEDCC5] dark:border-slate-700 shrink-0">
                <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 mx-1 shrink-0" />
                {[300, 600, 900, 1200].map((secs) => {
                  const currentLimit =
                    activeProfile.dailyRacing?.dailyLimitSeconds ??
                    DEFAULT_DAILY_RACING_LIMIT_SECONDS;
                  const selected = currentLimit === secs;
                  const mins = Math.round(secs / 60);
                  return (
                    <button
                      key={secs}
                      type="button"
                      aria-label={`${mins} دقیقه`}
                      title={`${mins} دقیقه`}
                      onClick={() => onUpdateRacingLimit(secs)}
                      className={`min-h-[38px] min-w-[34px] px-2 rounded-lg text-xs font-black tabular-nums transition-colors ${
                        selected
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {formatNumber(mins, settings.digitMode)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Account Login Password Change Section */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border-2 border-[#EEDCC5] dark:border-slate-800 border-b-4 border-b-[#DFC6A8] shadow-[0_10px_24px_-8px_rgba(170,104,40,0.16)] p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-3">
          <KidIconTile color="violet" size="md">
            <KeyRound className="w-5 h-5" />
          </KidIconTile>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
              تغییر رمز عبور ورود به اپلیکیشن
            </h2>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {wpUser
                ? `برای حساب کاربری ${wpUser.mobile || wpUser.username} رمز عبور جدید تنظیم کنید`
                : 'برای تنظیم یا تغییر رمز عبور ورود، ابتدا وارد حساب کاربری شوید'}
            </p>
          </div>
        </div>

        {wpUser ? (
          <form onSubmit={handlePasswordChangeSubmit} noValidate className="space-y-3">
            {passSuccess && (
              <div className="rounded-2xl bg-[#E7F9E5] border-2 border-[#8EE086] p-3 text-xs font-extrabold text-[#1E6B19] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{passSuccess}</span>
              </div>
            )}
            {passError && (
              <div className="rounded-2xl bg-[#FEE2E2] border-2 border-[#FCA5A5] p-3 text-xs font-extrabold text-[#991B1B]">
                {passError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                  رمز عبور جدید
                </label>
                <div className="flex items-center gap-2 px-2 rounded-2xl border-2 border-[#EEDCC5] dark:border-slate-700 focus-within:border-[#8E63EB] bg-[#FFF9F2] dark:bg-slate-800">
                  <Lock className="w-4 h-4 text-[#8E63EB] shrink-0 mx-1" />
                  <LatinDigitInput
                    type={showNewPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    dir="ltr"
                    transformMode="latin-digits"
                    value={newPassword}
                    onValueChange={setNewPassword}
                    placeholder="حداقل ۶ کاراکتر"
                    className="flex-1 min-h-[44px] bg-transparent text-sm font-bold text-slate-900 dark:text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass((p) => !p)}
                    aria-label={showNewPass ? 'پنهان کردن رمز عبور جدید' : 'نمایش رمز عبور جدید'}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white shrink-0"
                  >
                    {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                  تایید رمز عبور جدید
                </label>
                <div className="flex items-center gap-2 px-2 rounded-2xl border-2 border-[#EEDCC5] dark:border-slate-700 focus-within:border-[#8E63EB] bg-[#FFF9F2] dark:bg-slate-800">
                  <Lock className="w-4 h-4 text-[#8E63EB] shrink-0 mx-1" />
                  <LatinDigitInput
                    type={showConfirmPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    dir="ltr"
                    transformMode="latin-digits"
                    value={confirmPassword}
                    onValueChange={setConfirmPassword}
                    placeholder="تکرار رمز عبور جدید"
                    className="flex-1 min-h-[44px] bg-transparent text-sm font-bold text-slate-900 dark:text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass((p) => !p)}
                    aria-label={showConfirmPass ? 'پنهان کردن تایید رمز عبور' : 'نمایش تایید رمز عبور'}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white shrink-0"
                  >
                    {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={passLoading}
              className="w-full sm:w-auto min-h-[46px] px-6 rounded-2xl bg-[#8E63EB] hover:bg-[#7A4EE0] border-b-4 border-[#6339C4] active:border-b-0 active:translate-y-0.5 text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60 transition-all"
            >
              {passLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <KeyRound className="w-4 h-4" />
              )}
              <span>ذخیره رمز عبور جدید</span>
            </button>
          </form>
        ) : (
          onOpenLogin && (
            <button
              type="button"
              onClick={onOpenLogin}
              className="w-full sm:w-auto min-h-[46px] px-5 rounded-2xl bg-[#4BB543] hover:bg-[#41A23A] border-b-4 border-[#2E8228] active:border-b-0 active:translate-y-0.5 text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>ورود یا ثبت‌نام برای تنظیم رمز عبور</span>
            </button>
          )
        )}
      </section>

      {/* Colorful Support, Install & Local Reset Quick Actions */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border-2 border-[#EEDCC5] dark:border-slate-800 border-b-4 border-b-[#DFC6A8] shadow-[0_10px_24px_-8px_rgba(170,104,40,0.16)] p-4 flex items-center justify-center gap-3 flex-wrap">
        {onOpenTickets && (
          <button
            type="button"
            onClick={onOpenTickets}
            aria-label="پشتیبانی و ارسال تیکت"
            title="پشتیبانی"
            className="min-h-[48px] min-w-[48px] px-4 rounded-2xl bg-[#5472EB] hover:bg-[#425FD6] border-b-4 border-[#354EB8] active:border-b-0 active:translate-y-0.5 text-white flex items-center justify-center gap-2 text-xs font-extrabold transition-all"
          >
            <Headphones className="w-5 h-5" />
            <span>پشتیبانی</span>
          </button>
        )}

        <a
          href={SUPPORT_COFFEE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="حمایت از کودک نابغه"
          title="حمایت"
          className="min-h-[48px] min-w-[48px] px-4 rounded-2xl bg-[#92400E] hover:bg-[#78350F] border-b-4 border-[#451A03] active:border-b-0 active:translate-y-0.5 text-amber-200 flex items-center justify-center gap-2 text-xs font-extrabold transition-all"
        >
          <Coffee className="w-5 h-5" />
          <span>حمایت</span>
        </a>

        <PWAInstallButton iconOnly />

        {!confirmClear ? (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            aria-label="حذف اطلاعات محلی"
            title="حذف اطلاعات محلی"
            className="min-h-[48px] min-w-[48px] px-4 rounded-2xl bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/40 border-b-4 border-amber-300 dark:border-amber-800 active:border-b-0 active:translate-y-0.5 text-amber-950 dark:text-amber-100 flex items-center justify-center gap-2 text-xs font-extrabold transition-all"
          >
            <Trash2 className="w-5 h-5" />
            <span>پاک‌سازی حافظه</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="تایید حذف اطلاعات محلی"
              title="تایید حذف"
              onClick={() => {
                onClearAllData();
                setConfirmClear(false);
              }}
              className="min-h-[48px] min-w-[48px] px-3.5 rounded-2xl bg-rose-600 border-b-4 border-rose-800 text-white flex items-center justify-center"
            >
              <Check className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="لغو حذف"
              title="لغو"
              onClick={() => setConfirmClear(false)}
              className="min-h-[48px] min-w-[48px] px-3.5 rounded-2xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
