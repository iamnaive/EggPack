import { ItemDef, ITEM_DEFS, Rarity } from './itemDefs';
import { createRNG, weightedChoice } from './rng';

const RARITY_WEIGHTS: Record<Rarity, number> = {
  common: 55,
  uncommon: 30,
  rare: 15,
};

const ROUND_ITEMS = [10, 8, 6]; // Round 1, 2, 3
const POOL_SIZE = 50;

export interface DraftEntry {
  itemId: string;
  count: number;
}

export function generateDailyPool(seed: string): DraftEntry[] {
  const rng = createRNG(seed);
  const pool: DraftEntry[] = [];
  const counts: Record<string, number> = {};

  for (let i = 0; i < POOL_SIZE; i++) {
    const rarity = weightedChoice<Rarity>(
      ['common', 'uncommon', 'rare'],
      [
        RARITY_WEIGHTS.common,
        RARITY_WEIGHTS.uncommon,
        RARITY_WEIGHTS.rare,
      ],
      rng
    );

    const candidates = ITEM_DEFS.filter(item => item.rarity === rarity);
    const item = candidates[Math.floor(rng() * candidates.length)];

    if (!counts[item.id]) {
      counts[item.id] = 0;
    }
    if (counts[item.id] < item.maxCopiesPerRun) {
      counts[item.id]++;
      const existing = pool.find(e => e.itemId === item.id);
      if (existing) {
        existing.count++;
      } else {
        pool.push({ itemId: item.id, count: 1 });
      }
    }
  }

  return pool;
}

export function distributeRounds(
  pool: DraftEntry[],
  seed: string,
  numRounds: number = 2
): DraftEntry[][] {
  const rng = createRNG(seed + '_distribution');
  const available: DraftEntry[] = pool.map(e => ({ ...e }));
  const rounds: DraftEntry[][] = [];

  for (let round = 0; round < numRounds; round++) {
    const roundItems: DraftEntry[] = [];
    const targetCount = ROUND_ITEMS[round] || ROUND_ITEMS[ROUND_ITEMS.length - 1];

    for (let i = 0; i < targetCount && available.length > 0; i++) {
      const idx = Math.floor(rng() * available.length);
      const entry = available[idx];
      roundItems.push({ itemId: entry.itemId, count: 1 });
      entry.count--;
      if (entry.count === 0) {
        available.splice(idx, 1);
      }
    }

    rounds.push(roundItems);
  }

  return rounds;
}
