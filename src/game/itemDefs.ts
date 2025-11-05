export type Rarity = 'common' | 'uncommon' | 'rare';

export type EffectKind =
  | 'adjacent_cross'
  | 'adjacent_horizontal'
  | 'adjacent_vertical'
  | 'radius1_count'
  | 'row_multiplier_if_diversity'
  | 'row_multiplier_if_filled_with'
  | 'global_multiplier_if_count'
  | 'flat_bonus_if_present'
  | 'neighbor_penalty_cross'
  | 'pair_synergy_with_same'
  | 'local_conditional_bonus'
  | 'empty_bonus_rule';

export type EffectTarget = 'any_egg' | 'plain_egg' | 'negative' | 'same_type' | 'mon' | 'golden_shell' | 'diamond_yolk' | 'weaver';

export interface Effect {
  kind: EffectKind;
  target?: EffectTarget;
  value?: number;
  cap?: number;
  threshold?: number;
  condition?: string;
}

export interface ItemDef {
  id: string;
  name: string;
  rarity: Rarity;
  maxCopiesPerRun: number;
  base: number;
  tags: string[];
  effects: Effect[];
  isNegative: boolean;
  isGlobalMultiplier: boolean;
  uniqueMultiplier: boolean;
}

export const ITEM_DEFS: ItemDef[] = [
  {
    id: 'plain_egg',
    name: 'Plain Egg',
    rarity: 'common',
    maxCopiesPerRun: 999,
    base: 1,
    tags: ['egg'],
    effects: [],
    isNegative: false,
    isGlobalMultiplier: false,
    uniqueMultiplier: false,
  },
  {
    id: 'yarn_battery',
    name: 'Yarn Battery',
    rarity: 'common',
    maxCopiesPerRun: 6,
    base: 0,
    tags: ['battery'],
    effects: [
      { kind: 'adjacent_horizontal', target: 'any_egg', value: 2, cap: 2 },
    ],
    isNegative: false,
    isGlobalMultiplier: false,
    uniqueMultiplier: false,
  },
  {
    id: 'wool_magnet',
    name: 'Wool Magnet',
    rarity: 'common',
    maxCopiesPerRun: 6,
    base: 0,
    tags: [],
    effects: [
      { kind: 'radius1_count', target: 'any_egg', value: 1, cap: 8 },
    ],
    isNegative: false,
    isGlobalMultiplier: false,
    uniqueMultiplier: false,
  },
  {
    id: 'diamond_yolk',
    name: 'Diamond Yolk',
    rarity: 'uncommon',
    maxCopiesPerRun: 4,
    base: 2,
    tags: [],
    effects: [
      { kind: 'row_multiplier_if_diversity', threshold: 2, value: 1.5 },
    ],
    isNegative: false,
    isGlobalMultiplier: false,
    uniqueMultiplier: false,
  },
  {
    id: 'golden_shell',
    name: 'Golden Shell',
    rarity: 'uncommon',
    maxCopiesPerRun: 4,
    base: 3,
    tags: [],
    effects: [
      { kind: 'local_conditional_bonus', condition: 'no_negative_cross', value: 2 },
    ],
    isNegative: false,
    isGlobalMultiplier: false,
    uniqueMultiplier: false,
  },
  {
    id: 'weaver',
    name: 'Weaver',
    rarity: 'uncommon',
    maxCopiesPerRun: 5,
    base: 0,
    tags: [],
    effects: [
      { kind: 'adjacent_cross', target: 'plain_egg', value: 2 },
    ],
    isNegative: false,
    isGlobalMultiplier: false,
    uniqueMultiplier: false,
  },
  {
    id: 'spiral_pair',
    name: 'Spiral Pair',
    rarity: 'rare',
    maxCopiesPerRun: 4,
    base: 0,
    tags: [],
    effects: [
      { kind: 'pair_synergy_with_same', value: 5 },
    ],
    isNegative: false,
    isGlobalMultiplier: false,
    uniqueMultiplier: false,
  },
  {
    id: 'shiny_dye',
    name: 'Shiny Dye',
    rarity: 'rare',
    maxCopiesPerRun: 999,
    base: 0,
    tags: [],
    effects: [
      { kind: 'global_multiplier_if_count', target: 'golden_shell', threshold: 3, value: 1.2 },
    ],
    isNegative: false,
    isGlobalMultiplier: true,
    uniqueMultiplier: true,
  },
  {
    id: 'row_harmonizer',
    name: 'Row Harmonizer',
    rarity: 'rare',
    maxCopiesPerRun: 3,
    base: 0,
    tags: [],
    effects: [
      { kind: 'row_multiplier_if_filled_with', threshold: 2, value: 1.3 },
    ],
    isNegative: false,
    isGlobalMultiplier: false,
    uniqueMultiplier: false,
  },
  {
    id: 'mon_thread',
    name: 'Mon Thread',
    rarity: 'uncommon',
    maxCopiesPerRun: 6,
    base: 0,
    tags: ['mon'],
    effects: [
      { kind: 'radius1_count', target: 'mon', value: 1.5 },
      { kind: 'global_multiplier_if_count', target: 'mon', threshold: 5, value: 1.05 },
    ],
    isNegative: false,
    isGlobalMultiplier: true,
    uniqueMultiplier: false,
  },
  {
    id: 'syndicate_patch',
    name: 'Syndicate Patch',
    rarity: 'common',
    maxCopiesPerRun: 6,
    base: 1,
    tags: [],
    effects: [
      { kind: 'flat_bonus_if_present', target: 'diamond_yolk', value: 3 },
      { kind: 'flat_bonus_if_present', target: 'weaver', value: 3 },
    ],
    isNegative: false,
    isGlobalMultiplier: false,
    uniqueMultiplier: false,
  },
  {
    id: 'cracked_curse',
    name: 'Cracked Curse',
    rarity: 'uncommon',
    maxCopiesPerRun: 3,
    base: -2,
    tags: ['negative'],
    effects: [
      { kind: 'neighbor_penalty_cross', value: -1 },
    ],
    isNegative: true,
    isGlobalMultiplier: false,
    uniqueMultiplier: false,
  },
  {
    id: 'heavy_stone',
    name: 'Heavy Stone',
    rarity: 'uncommon',
    maxCopiesPerRun: 4,
    base: 4,
    tags: [],
    effects: [
      { kind: 'pair_synergy_with_same', value: -3 },
    ],
    isNegative: false,
    isGlobalMultiplier: false,
    uniqueMultiplier: false,
  },
  {
    id: 'void_slot',
    name: 'Void Slot',
    rarity: 'rare',
    maxCopiesPerRun: 2,
    base: 0,
    tags: ['void'],
    effects: [
      { kind: 'empty_bonus_rule' },
    ],
    isNegative: false,
    isGlobalMultiplier: false,
    uniqueMultiplier: false,
  },
];

export const ITEM_DEFS_MAP: Map<string, ItemDef> = new Map(
  ITEM_DEFS.map(item => [item.id, item])
);
