import { useMemo, useState } from 'react';
import {
  Heart,
  MapPin,
  MessageCircle,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  CategoryId,
  Currency,
  Language,
  MarketplaceItem,
  NegotiationSession,
} from '../types/game';
import { UI, t } from '../i18n/translations';
import { formatPrice } from '../utils/currency';

type SortOption = 'featured' | 'cheap' | 'expensive' | 'unplayed';

interface MarketplaceFeedProps {
  items: MarketplaceItem[];
  lang: Language;
  currency: Currency;
  favorites: string[];
  sessions: Record<string, NegotiationSession>;
  totalSavedUah: number;
  favoritesOnly?: boolean;
  onSelectItem: (item: MarketplaceItem) => void;
  onToggleFavorite: (itemId: string) => void;
  onToggleLanguage: () => void;
  onToggleCurrency: () => void;
}

const CATEGORIES: CategoryId[] = [
  'all',
  'electronics',
  'home',
  'fashion',
  'hobby',
  'vintage',
];

export function MarketplaceFeed({
  items,
  lang,
  currency,
  favorites,
  sessions,
  totalSavedUah,
  favoritesOnly = false,
  onSelectItem,
  onToggleFavorite,
  onToggleLanguage,
  onToggleCurrency,
}: MarketplaceFeedProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryId>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredItems = useMemo(() => {
    let list = favoritesOnly
      ? items.filter((item) => favorites.includes(item.id))
      : items;

    if (!favoritesOnly && category !== 'all') {
      list = list.filter((item) => item.category === category);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.title.uk.toLowerCase().includes(q) ||
          item.title.en.toLowerCase().includes(q) ||
          item.description.uk.toLowerCase().includes(q) ||
          item.description.en.toLowerCase().includes(q) ||
          item.location.uk.toLowerCase().includes(q) ||
          item.location.en.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'cheap') {
      list = [...list].sort((a, b) => a.priceUah - b.priceUah);
    } else if (sortBy === 'expensive') {
      list = [...list].sort((a, b) => b.priceUah - a.priceUah);
    } else if (sortBy === 'unplayed') {
      list = [...list].sort((a, b) => {
        const aDone = sessions[a.id]?.status === 'finished' ? 1 : 0;
        const bDone = sessions[b.id]?.status === 'finished' ? 1 : 0;
        return aDone - bDone;
      });
    }

    return list;
  }, [items, favoritesOnly, favorites, category, search, sortBy, sessions]);

  return (
    <div className="flex flex-col h-full bg-[#f2f4f5]">
      {/* Authentic OLX-inspired Deep Teal Header */}
      <header className="bg-[#002f34] text-white px-4 pt-3 pb-3.5 shrink-0 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-extrabold text-[19px] tracking-tight text-white truncate">
              {favoritesOnly ? t(UI.tabs.favorites, lang) : t(UI.appName, lang)}
            </span>
            {!favoritesOnly && (
              <span className="bg-[#23e5db] text-[#002f34] text-[10px] font-black px-1.5 py-0.5 rounded-md tracking-wider">
                {t(UI.appBadge, lang)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Total Saved Pill */}
            <div className="flex items-center gap-1 bg-white/10 border border-white/15 px-2 py-1 rounded-full text-[11px] font-semibold text-[#23e5db]">
              <Sparkles className="w-3 h-3" />
              <span>{formatPrice(totalSavedUah, currency)}</span>
            </div>

            {/* Currency Toggle */}
            <button
              type="button"
              onClick={onToggleCurrency}
              aria-label="Switch currency"
              className="bg-white/10 hover:bg-white/20 active:scale-95 transition text-white text-[11px] font-bold px-2 py-1 rounded-full border border-white/15 cursor-pointer"
            >
              {currency === 'UAH' ? '₴ UAH' : '€ EUR'}
            </button>

            {/* Language Toggle */}
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label="Switch language"
              className="bg-white/10 hover:bg-white/20 active:scale-95 transition text-white text-[11px] font-bold px-2 py-1 rounded-full border border-white/15 cursor-pointer"
            >
              {lang === 'uk' ? 'UA' : 'EN'}
            </button>
          </div>
        </div>

        {/* Search Input */}
        {!favoritesOnly && (
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(UI.searchPlaceholder, lang)}
              className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-[13.5px] rounded-xl pl-9 pr-8 py-2.5 outline-none focus:ring-2 focus:ring-[#23e5db]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </header>

      {/* Categories & Sort Strip */}
      {!favoritesOnly && (
        <div className="bg-white border-b border-slate-200/80 shrink-0">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar px-3.5 py-2.5">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-[12.5px] font-semibold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[#002f34] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                  }`}
                >
                  {t(UI.categories[cat], lang)}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between px-3.5 pb-2 text-[11.5px] text-slate-500">
            <span className="font-medium">
              {filteredItems.length} {t(UI.feed.listingsCount, lang)}
            </span>
            <div className="flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-slate-700 font-semibold outline-none cursor-pointer text-[11.5px]"
              >
                <option value="featured">{t(UI.sort.featured, lang)}</option>
                <option value="unplayed">{t(UI.sort.unplayed, lang)}</option>
                <option value="cheap">{t(UI.sort.cheap, lang)}</option>
                <option value="expensive">{t(UI.sort.expensive, lang)}</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Scrollable 2-Column Listings Grid */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-16 px-6">
            <div className="w-14 h-14 rounded-full bg-slate-200/80 flex items-center justify-center mb-3 text-2xl">
              {favoritesOnly ? '🤍' : '🔍'}
            </div>
            <p className="text-[15px] font-bold text-slate-800 mb-1">
              {favoritesOnly ? t(UI.feed.emptyFavs, lang) : t(UI.feed.noResults, lang)}
            </p>
            {favoritesOnly ? (
              <p className="text-[13px] text-slate-500 max-w-[260px]">
                {t(UI.feed.emptyFavsSub, lang)}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('all');
                  setSortBy('featured');
                }}
                className="mt-3 px-4 py-2 rounded-xl bg-[#002f34] text-white text-[13px] font-semibold cursor-pointer"
              >
                {t(UI.feed.resetFilters, lang)}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 pb-4">
            {filteredItems.map((item) => {
              const isFav = favorites.includes(item.id);
              const session = sessions[item.id];
              const outcome = session?.status === 'finished' ? session.outcome : undefined;
              const isActiveChat = session?.status === 'active';

              return (
                <article
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="bg-white rounded-xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.07)] border border-slate-200/60 flex flex-col active:scale-[0.98] transition cursor-pointer group"
                >
                  {/* Real Photo Container */}
                  <div className="relative aspect-[4/3] bg-slate-200 overflow-hidden">
                    <img
                      src={item.image}
                      alt={t(item.title, lang)}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />

                    {/* Top Left Tag / Outcome Badge */}
                    {outcome ? (
                      <div className="absolute top-1.5 left-1.5 bg-[#002f34]/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-xs">
                        <span>{UI.outcomes[outcome.type].emoji}</span>
                        <span>{t(UI.feed.doneBadge, lang)}</span>
                      </div>
                    ) : isActiveChat ? (
                      <div className="absolute top-1.5 left-1.5 bg-teal-600/95 text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-xs">
                        <MessageCircle className="w-2.5 h-2.5" />
                        <span>{t(UI.feed.activeChat, lang)}</span>
                      </div>
                    ) : item.tags.includes('urgent') ? (
                      <div className="absolute top-1.5 left-1.5 bg-amber-400 text-slate-950 text-[9.5px] font-extrabold uppercase px-1.5 py-0.5 rounded-md shadow-xs">
                        {t(UI.tags.urgent, lang)}
                      </div>
                    ) : null}

                    {/* Heart Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(item.id);
                      }}
                      aria-label="Toggle favorite"
                      className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-white/85 backdrop-blur-xs flex items-center justify-center shadow-xs active:scale-90 transition cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFav
                            ? 'fill-rose-500 text-rose-500'
                            : 'text-slate-600'
                        }`}
                      />
                    </button>

                    {/* Condition Mini Pill */}
                    <div className="absolute bottom-1.5 left-1.5 bg-black/55 backdrop-blur-xs text-white text-[9.5px] font-medium px-1.5 py-0.5 rounded">
                      {t(UI.conditions[item.condition], lang)}
                    </div>
                  </div>

                  {/* Card Info */}
                  <div className="p-2.5 flex flex-col flex-1 justify-between gap-1.5">
                    <div>
                      <h3 className="text-[12.5px] font-medium text-slate-800 leading-snug line-clamp-2 min-h-[34px]">
                        {t(item.title, lang)}
                      </h3>
                      <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-[15px] font-extrabold text-[#002f34] tracking-tight">
                          {outcome && outcome.finalPriceUah > 0 && outcome.type !== 'blocked' && outcome.type !== 'snatched'
                            ? formatPrice(outcome.finalPriceUah, currency)
                            : formatPrice(item.priceUah, currency)}
                        </span>
                        {outcome && outcome.discountPct > 0 && (
                          <span className="text-[10.5px] font-bold text-emerald-700 bg-emerald-50 px-1 rounded">
                            -{outcome.discountPct}%
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10.5px] text-slate-400 pt-1 border-t border-slate-100">
                      <span className="flex items-center gap-0.5 truncate max-w-[68%]">
                        <MapPin className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">{t(item.location, lang)}</span>
                      </span>
                      <span className="shrink-0">{t(item.postedAt, lang)}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
