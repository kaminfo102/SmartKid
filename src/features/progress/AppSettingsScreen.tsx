import React from 'react';
import { ArrowRight, Settings, ShieldCheck } from 'lucide-react';
import type {
  AppSettings,
  ChildProfile,
  WordPressUser,
} from '../../types/app';
import { AppSettingsContent } from './AppSettingsContent';

interface AppSettingsScreenProps {
  activeProfile: ChildProfile;
  settings: AppSettings;
  wpUrl: string;
  wpUser: WordPressUser | null;
  onUpdateUser?: (user: WordPressUser) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUpdateRacingLimit: (limitSeconds: number) => void;
  onOpenTickets: () => void;
  onOpenLogin: () => void;
  onOpenParentsHub?: () => void;
  onClearAllData: () => void;
  onBack: () => void;
}

export const AppSettingsScreen: React.FC<AppSettingsScreenProps> = ({
  activeProfile,
  settings,
  wpUrl,
  wpUser,
  onUpdateUser,
  onUpdateSettings,
  onUpdateRacingLimit,
  onOpenTickets,
  onOpenLogin,
  onOpenParentsHub,
  onClearAllData,
  onBack,
}) => {
  return (
    <div className="min-h-screen bg-[#F5E4CE] dark:bg-slate-950 flex flex-col">
      <header className="sticky top-0 z-20 bg-gradient-to-b from-[#F49A67] to-[#F8BA88] dark:from-slate-900 dark:to-slate-900 border-b-2 border-[#E3B488] dark:border-slate-800 px-4 h-16 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="بازگشت به خانه"
          className="min-h-[44px] min-w-[44px] rounded-2xl bg-white/95 hover:bg-white dark:bg-slate-800 border-b-4 border-[#DFC6A8] dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 transition-all active:translate-y-0.5"
        >
          <ArrowRight className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <Settings className="w-5 h-5 text-white shrink-0" />
          <h1 className="text-base sm:text-lg font-extrabold text-white drop-shadow-[0_2px_0_rgba(148,70,22,0.45)] truncate">
            تنظیمات اپلیکیشن
          </h1>
        </div>

        {onOpenParentsHub ? (
          <button
            type="button"
            onClick={onOpenParentsHub}
            aria-label="مرکز والدین"
            title="مرکز والدین"
            className="min-h-[44px] min-w-[44px] rounded-2xl bg-white/95 hover:bg-white dark:bg-slate-800 border-b-4 border-[#DFC6A8] dark:border-slate-700 flex items-center justify-center text-[#5472EB] dark:text-sky-400 transition-all active:translate-y-0.5"
          >
            <ShieldCheck className="w-5 h-5" />
          </button>
        ) : (
          <div className="w-11" />
        )}
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto p-4 sm:p-5 pb-12">
        <AppSettingsContent
          activeProfile={activeProfile}
          settings={settings}
          wpUrl={wpUrl}
          wpUser={wpUser}
          onUpdateUser={onUpdateUser}
          onUpdateSettings={onUpdateSettings}
          onUpdateRacingLimit={onUpdateRacingLimit}
          onOpenTickets={onOpenTickets}
          onOpenLogin={onOpenLogin}
          onClearAllData={onClearAllData}
        />
      </main>
    </div>
  );
};
