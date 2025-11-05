import seedrandom from 'seedrandom';

const PROJECT_SALT = 'WE_BACKPACK_V1';

export function getDaySeed(timezone: string = 'Asia/Tokyo'): string {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const dateStr = formatter.format(now);
  return `${dateStr}_${PROJECT_SALT}`;
}

export function createRNG(seed: string): () => number {
  return seedrandom(seed);
}

export function shuffle<T>(array: T[], rng: () => number): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function weightedChoice<T>(
  items: T[],
  weights: number[],
  rng: () => number
): T {
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  let random = rng() * totalWeight;
  for (let i = 0; i < items.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      return items[i];
    }
  }
  return items[items.length - 1];
}
