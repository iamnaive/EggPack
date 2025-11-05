export interface Cell {
  row: number;
  col: number;
  itemId?: string;
  locked: boolean;
}

export type Grid = Cell[][];

export interface ItemContribution {
  cell: [number, number];
  itemId: string;
  local: number;
  notes: string[];
}

export interface RowMultiplier {
  row: number;
  factors: number[];
  reason: string[];
}

export interface GlobalMultiplier {
  factor: number;
  reason: string;
}

export interface FlatBonus {
  value: number;
  reason: string;
}

export interface RunResult {
  perItem: ItemContribution[];
  rowMultipliers: RowMultiplier[];
  globalMultipliers: GlobalMultiplier[];
  flatBonuses: FlatBonus[];
  emptyBonus: number;
  finalScore: number;
}
