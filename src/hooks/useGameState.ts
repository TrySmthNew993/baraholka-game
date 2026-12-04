import { useCallback, useEffect, useState } from 'react';
import type {
  Currency,
  GameState,
  Language,
  NegotiationSession,
  OutcomeType,
} from '../types/game';

const STORAGE_KEY = 'baraholka_pro_state_v1';

const DEFAULT_STATE: GameState = {
  language: 'uk',
  currency: 'UAH',
  favorites: [],
  sessions: {},
  unlockedOutcomes: [],
  completedItemIds: [],
  totalSavedUah: 0,
  dealsClosed: 0,
};

function loadInitialState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
      unlockedOutcomes: Array.isArray(parsed.unlockedOutcomes) ? parsed.unlockedOutcomes : [],
      completedItemIds: Array.isArray(parsed.completedItemIds) ? parsed.completedItemIds : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function recomputeStats(
  sessions: Record<string, NegotiationSession>,
  prevOutcomes: OutcomeType[],
  prevCompleted: string[]
) {
  const outcomeSet = new Set<OutcomeType>(prevOutcomes);
  const completedSet = new Set<string>(prevCompleted);
  let totalSavedUah = 0;
  let dealsClosed = 0;

  for (const s of Object.values(sessions)) {
    if (s.status === 'finished' && s.outcome) {
      outcomeSet.add(s.outcome.type);
      completedSet.add(s.itemId);
      totalSavedUah += s.outcome.savedUah;
      if (s.outcome.type !== 'blocked' && s.outcome.type !== 'snatched') {
        dealsClosed += 1;
      }
    }
  }

  return {
    unlockedOutcomes: Array.from(outcomeSet),
    completedItemIds: Array.from(completedSet),
    totalSavedUah,
    dealsClosed,
  };
}

export function useGameState() {
  const [state, setState] = useState<GameState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const setCurrency = useCallback((currency: Currency) => {
    setState((prev) => ({ ...prev, currency }));
  }, []);

  const toggleFavorite = useCallback((itemId: string) => {
    setState((prev) => {
      const exists = prev.favorites.includes(itemId);
      const favorites = exists
        ? prev.favorites.filter((id) => id !== itemId)
        : [...prev.favorites, itemId];
      return { ...prev, favorites };
    });
  }, []);

  const upsertSession = useCallback((session: NegotiationSession) => {
    setState((prev) => {
      const nextSessions = {
        ...prev.sessions,
        [session.itemId]: session,
      };
      const stats = recomputeStats(
        nextSessions,
        prev.unlockedOutcomes,
        prev.completedItemIds
      );
      return {
        ...prev,
        sessions: nextSessions,
        ...stats,
      };
    });
  }, []);

  const deleteSession = useCallback((itemId: string) => {
    setState((prev) => {
      const nextSessions = { ...prev.sessions };
      delete nextSessions[itemId];
      const stats = recomputeStats(
        nextSessions,
        prev.unlockedOutcomes,
        prev.completedItemIds
      );
      return {
        ...prev,
        sessions: nextSessions,
        ...stats,
      };
    });
  }, []);

  const resetAll = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      language: prev.language,
      currency: prev.currency,
    }));
  }, []);

  return {
    state,
    setLanguage,
    setCurrency,
    toggleFavorite,
    upsertSession,
    deleteSession,
    resetAll,
  };
}
