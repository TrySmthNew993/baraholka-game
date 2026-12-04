import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_ITEMS, ITEMS_BY_ID } from '../data/items';
import {
  applyCustomOffer,
  applyDialogueChoice,
  createInitialSession,
} from './negotiationEngine';
import { formatPrice, uahToCurrency, currencyToUah } from '../utils/currency';
import type { OutcomeType } from '../types/game';

describe('Marketplace catalog integrity', () => {
  it('contains at least 28 unique items with bilingual metadata and real local photos', () => {
    expect(ALL_ITEMS.length).toBeGreaterThanOrEqual(28);
    const ids = new Set(ALL_ITEMS.map((i) => i.id));
    expect(ids.size).toBe(ALL_ITEMS.length);

    for (const item of ALL_ITEMS) {
      expect(item.title.uk.trim().length).toBeGreaterThan(3);
      expect(item.title.en.trim().length).toBeGreaterThan(3);
      expect(item.description.uk.trim().length).toBeGreaterThan(15);
      expect(item.description.en.trim().length).toBeGreaterThan(15);
      expect(item.minPriceUah).toBeGreaterThan(0);
      expect(item.minPriceUah).toBeLessThanOrEqual(item.stealPriceUah);
      expect(item.stealPriceUah).toBeLessThan(item.priceUah);

      const imgPath = path.resolve(
        process.cwd(),
        'public',
        item.image.replace(/^\.?\//, '')
      );
      expect(fs.existsSync(imgPath), `Missing photo for ${item.id}: ${imgPath}`).toBe(true);
    }
  });

  it('has valid dialogue graphs with zero broken node links across all 30 items', () => {
    const outcomesFound = new Set<OutcomeType>();

    for (const item of ALL_ITEMS) {
      expect(item.dialogue[item.startNodeId], `Missing start node for ${item.id}`).toBeDefined();

      for (const node of Object.values(item.dialogue)) {
        expect(node.sellerMessage.uk.trim().length).toBeGreaterThan(2);
        expect(node.sellerMessage.en.trim().length).toBeGreaterThan(2);

        if (node.outcome) {
          outcomesFound.add(node.outcome.type);
        } else {
          const hasAction = Boolean((node.choices && node.choices.length > 0) || node.allowOffer);
          expect(hasAction, `Dead-end node ${item.id}:${node.id}`).toBe(true);
        }

        for (const choice of node.choices ?? []) {
          expect(
            item.dialogue[choice.nextNodeId],
            `Broken link ${item.id}:${node.id} -> ${choice.nextNodeId}`
          ).toBeDefined();
        }
      }
    }

    const expectedOutcomes: OutcomeType[] = [
      'steal',
      'deal',
      'bonus',
      'barter',
      'exposed',
      'secret',
      'blocked',
      'snatched',
    ];
    for (const o of expectedOutcomes) {
      expect(outcomesFound.has(o), `Expected outcome "${o}" to appear in dialogues`).toBe(true);
    }
  });
});

describe('Negotiation engine & currency', () => {
  it('handles dialogue choices and custom offers across outcomes', () => {
    const iphone = ITEMS_BY_ID['iphone-13'];
    const session = createInitialSession(iphone);
    expect(session.status).toBe('active');
    expect(session.currentPriceUah).toBe(iphone.priceUah);

    // Extremely lowball offer triggers instant block
    const lowballRes = applyCustomOffer(iphone, session, 2000, 'UAH');
    expect(lowballRes.updatedSession.status).toBe('finished');
    expect(lowballRes.updatedSession.outcome?.type).toBe('blocked');

    // Fair steal offer at minPriceUah succeeds
    const goodRes = applyCustomOffer(iphone, session, iphone.minPriceUah, 'EUR');
    expect(goodRes.updatedSession.status).toBe('finished');
    expect(goodRes.updatedSession.outcome?.type).toBe('steal');
    expect(goodRes.updatedSession.outcome?.savedUah).toBeGreaterThan(0);

    // Dialogue branch choice transitions cleanly
    const firstChoice = iphone.dialogue[iphone.startNodeId].choices![0];
    const branchRes = applyDialogueChoice(iphone, session, firstChoice);
    expect(branchRes.updatedSession.currentNodeId).toBe(firstChoice.nextNodeId);
    expect(branchRes.sellerReplies.length).toBeGreaterThan(0);
  });

  it('formats and converts UAH and EUR cleanly', () => {
    expect(formatPrice(4500, 'UAH')).toBe('4 500 ₴');
    expect(formatPrice(4500, 'EUR')).toBe('€100');
    expect(uahToCurrency(4500, 'EUR')).toBe(100);
    expect(currencyToUah(100, 'EUR')).toBe(4500);
  });
});
