import type { MarketplaceItem } from '../../types/game';
import { ELECTRONICS_ITEMS } from './electronics';
import { HOME_ITEMS } from './home';
import { FASHION_ITEMS } from './fashion';
import { HOBBY_ITEMS } from './hobby';
import { VINTAGE_ITEMS } from './vintage';

// Interleave categories slightly so the initial feed looks like a real diverse marketplace!
function interleave(...groups: MarketplaceItem[][]): MarketplaceItem[] {
  const result: MarketplaceItem[] = [];
  const maxLen = Math.max(...groups.map((g) => g.length));
  for (let i = 0; i < maxLen; i++) {
    for (const g of groups) {
      if (g[i]) result.push(g[i]);
    }
  }
  return result;
}

export const ALL_ITEMS: MarketplaceItem[] = interleave(
  ELECTRONICS_ITEMS,
  HOME_ITEMS,
  FASHION_ITEMS,
  HOBBY_ITEMS,
  VINTAGE_ITEMS
);

export const ITEMS_BY_ID: Record<string, MarketplaceItem> = Object.fromEntries(
  ALL_ITEMS.map((item) => [item.id, item])
);
