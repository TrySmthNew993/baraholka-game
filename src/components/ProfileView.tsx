import { Award, Globe, RotateCcw, Sparkles, Trophy, Wallet } from 'lucide-react';
import type { Currency, GameState, Language, OutcomeType } from '../types/game';
import { UI, t } from '../i18n/translations';
import { formatSavings } from '../utils/currency';

interface ProfileViewProps {
  state: GameState;
  totalItems: number;
  onSetLanguage: (lang: Language) => void;
  onSetCurrency: (currency: Currency) => void;
  onResetAll: () => void;
}

const ALL_OUTCOMES: OutcomeType[] = [
  'steal',
  'deal',
  'bonus',
  'barter',
  'exposed',
  'secret',
  'blocked',
  'snatched',
];

export function ProfileView({
  state,
  totalItems,
  onSetLanguage,
  onSetCurrency,
  onResetAll,
}: ProfileViewProps) {
  const { language: lang, currency } = state;

  const currentRank =
    [...UI.profile.ranks]
      .reverse()
      .find((r) => state.completedItemIds.length >= r.minDeals) ??
    UI.profile.ranks[0];

  const handleReset = () => {
    if (window.confirm(t(UI.profile.resetConfirm, lang))) {
      onResetAll();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#f2f4f5]">
      <header className="bg-[#002f34] text-white px-4 pt-4 pb-6 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-13 h-13 rounded-2xl bg-[#23e5db] text-[#002f34] flex items-center justify-center shadow-sm shrink-0">
            <Trophy className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-teal-200 font-bold">
              {t(UI.profile.rankTitle, lang)}
            </p>
            <h1 className="text-[19px] font-extrabold leading-tight truncate">
              {currentRank[lang]}
            </h1>
          </div>
        </div>

        {/* 3 Key Stats */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="bg-white/10 border border-white/10 rounded-xl p-2.5">
            <p className="text-[10px] text-teal-200 font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              {t(UI.profile.stats.saved, lang)}
            </p>
            <p className="text-[15px] font-black text-white mt-0.5 truncate">
              {formatSavings(state.totalSavedUah, currency)}
            </p>
          </div>
          <div className="bg-white/10 border border-white/10 rounded-xl p-2.5">
            <p className="text-[10px] text-teal-200 font-semibold">
              {t(UI.profile.stats.completed, lang)}
            </p>
            <p className="text-[15px] font-black text-white mt-0.5">
              {state.completedItemIds.length}/{totalItems}
            </p>
          </div>
          <div className="bg-white/10 border border-white/10 rounded-xl p-2.5">
            <p className="text-[10px] text-teal-200 font-semibold">
              {t(UI.profile.stats.endings, lang)}
            </p>
            <p className="text-[15px] font-black text-white mt-0.5">
              {state.unlockedOutcomes.length}/{ALL_OUTCOMES.length}
            </p>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-4">
        {/* Language & Currency Switcher Card */}
        <section className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
            <Globe className="w-4 h-4" />
            {t(UI.profile.settings, lang)}
          </h2>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13.5px] font-semibold text-slate-800">
                {t(UI.profile.language, lang)}
              </span>
              <div className="inline-flex bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => onSetLanguage('uk')}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-bold transition cursor-pointer ${
                    lang === 'uk'
                      ? 'bg-[#002f34] text-white shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  🇺🇦 Українська
                </button>
                <button
                  type="button"
                  onClick={() => onSetLanguage('en')}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-bold transition cursor-pointer ${
                    lang === 'en'
                      ? 'bg-[#002f34] text-white shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  🇬🇧 English
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <span className="text-[13.5px] font-semibold text-slate-800 flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-slate-400" />
                {t(UI.profile.currency, lang)}
              </span>
              <div className="inline-flex bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => onSetCurrency('UAH')}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-bold transition cursor-pointer ${
                    currency === 'UAH'
                      ? 'bg-[#002f34] text-white shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  ₴ Гривні (UAH)
                </button>
                <button
                  type="button"
                  onClick={() => onSetCurrency('EUR')}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-bold transition cursor-pointer ${
                    currency === 'EUR'
                      ? 'bg-[#002f34] text-white shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  € Euro (EUR)
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 8 Outcome Trophies Collection */}
        <section className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
            <Award className="w-4 h-4" />
            {t(UI.profile.endingsCollection, lang)}
          </h2>

          <div className="grid grid-cols-2 gap-2">
            {ALL_OUTCOMES.map((type) => {
              const unlocked = state.unlockedOutcomes.includes(type);
              const meta = UI.outcomes[type];
              return (
                <div
                  key={type}
                  className={`rounded-xl p-2.5 border transition ${
                    unlocked
                      ? 'bg-teal-50/70 border-teal-200'
                      : 'bg-slate-50 border-slate-200/70 opacity-60 grayscale'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl leading-none">{meta.emoji}</span>
                    <span className="text-[12px] font-bold text-slate-900 leading-tight">
                      {t(meta.name, lang)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                    {t(meta.desc, lang)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Reset Progress */}
        <button
          type="button"
          onClick={handleReset}
          className="w-full py-3 px-4 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 font-bold text-[13px] flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t(UI.profile.resetProgress, lang)}</span>
        </button>
      </div>
    </div>
  );
}
