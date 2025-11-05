import { ItemDef, ITEM_DEFS_MAP, Effect, EffectTarget } from './itemDefs';
import { Grid, Cell, RunResult, ItemContribution, RowMultiplier, GlobalMultiplier, FlatBonus } from './types';

function cloneGrid(grid: Grid): Grid {
  return grid.map(row => row.map(cell => ({ ...cell })));
}

function getCell(grid: Grid, row: number, col: number): Cell | null {
  if (row < 0 || row >= 5 || col < 0 || col >= 6) return null;
  return grid[row][col];
}

function getNeighborsCross(grid: Grid, row: number, col: number): Cell[] {
  const neighbors: Cell[] = [];
  const offsets = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of offsets) {
    const cell = getCell(grid, row + dr, col + dc);
    if (cell?.itemId) neighbors.push(cell);
  }
  return neighbors;
}

function getNeighborsHorizontal(grid: Grid, row: number, col: number): Cell[] {
  const neighbors: Cell[] = [];
  const offsets = [[0, -1], [0, 1]];
  for (const [dr, dc] of offsets) {
    const cell = getCell(grid, row + dr, col + dc);
    if (cell?.itemId) neighbors.push(cell);
  }
  return neighbors;
}

function getNeighborsRadius1(grid: Grid, row: number, col: number): Cell[] {
  const neighbors: Cell[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const cell = getCell(grid, row + dr, col + dc);
      if (cell?.itemId) neighbors.push(cell);
    }
  }
  return neighbors;
}

function targetMatches(target: EffectTarget | undefined, itemId: string, itemDef: ItemDef): boolean {
  if (!target) return true;
  const def = ITEM_DEFS_MAP.get(itemId);
  if (!def) return false;

  switch (target) {
    case 'any_egg':
      return true;
    case 'plain_egg':
      return itemId === 'plain_egg';
    case 'negative':
      return def.isNegative;
    case 'same_type':
      return itemId === itemDef.id;
    case 'mon':
      return def.tags.includes('mon');
    case 'golden_shell':
      return itemId === 'golden_shell';
    case 'diamond_yolk':
      return itemId === 'diamond_yolk';
    case 'weaver':
      return itemId === 'weaver';
    default:
      return false;
  }
}

function countEmpty(grid: Grid): number {
  let count = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 6; c++) {
      if (!grid[r][c].itemId) count++;
    }
  }
  return count;
}

function getItemsInRow(grid: Grid, row: number): Cell[] {
  return grid[row].filter(cell => cell.itemId);
}

function getDiversity(items: Cell[]): number {
  const types = new Set(items.map(c => c.itemId));
  return types.size;
}

function getTypesCount(items: Cell[]): number {
  const types = new Set(items.map(c => c.itemId));
  return types.size;
}

function countItemsByTarget(grid: Grid, target: EffectTarget): number {
  let count = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 6; c++) {
      const cell = grid[r][c];
      if (cell.itemId) {
        const def = ITEM_DEFS_MAP.get(cell.itemId);
        if (def && targetMatches(target, cell.itemId, def)) {
          count++;
        }
      }
    }
  }
  return count;
}

function hasItemType(grid: Grid, target: EffectTarget): boolean {
  return countItemsByTarget(grid, target) > 0;
}

export function simulate(grid: Grid): RunResult {
  const snapshot = cloneGrid(grid);
  const perItem: ItemContribution[] = [];
  let S_local = 0;
  let S_penalty = 0;

  // 1) Local scores and penalties
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 6; c++) {
      const cell = snapshot[r][c];
      if (!cell.itemId) continue;

      const itemDef = ITEM_DEFS_MAP.get(cell.itemId);
      if (!itemDef) continue;

      let sum = itemDef.base;
      const notes: string[] = [];

      for (const effect of itemDef.effects) {
        switch (effect.kind) {
          case 'adjacent_horizontal': {
            const neighbors = getNeighborsHorizontal(snapshot, r, c);
            const matches = neighbors.filter(n => 
              n.itemId && targetMatches(effect.target, n.itemId, itemDef)
            );
            const count = Math.min(matches.length, effect.cap ?? matches.length);
            const value = (effect.value || 0) * count;
            sum += value;
            if (count > 0) {
              notes.push(`+${effect.value}×${count} horizontal`);
            }
            break;
          }
          case 'adjacent_cross': {
            const neighbors = getNeighborsCross(snapshot, r, c);
            const matches = neighbors.filter(n => 
              n.itemId && targetMatches(effect.target, n.itemId, itemDef)
            );
            const value = (effect.value || 0) * matches.length;
            sum += value;
            if (matches.length > 0) {
              notes.push(`+${effect.value}×${matches.length} cross`);
            }
            break;
          }
          case 'radius1_count': {
            const neighbors = getNeighborsRadius1(snapshot, r, c);
            const matches = neighbors.filter(n => 
              n.itemId && targetMatches(effect.target, n.itemId, itemDef)
            );
            const value = (effect.value || 0) * matches.length;
            sum += value;
            if (matches.length > 0) {
              notes.push(`+${effect.value}×${matches.length} radius`);
            }
            break;
          }
          case 'neighbor_penalty_cross': {
            const neighbors = getNeighborsCross(snapshot, r, c);
            const penalty = (effect.value || 0) * neighbors.length;
            S_penalty += penalty;
            if (neighbors.length > 0) {
              notes.push(`${effect.value}×${neighbors.length} cross penalty`);
            }
            break;
          }
          case 'pair_synergy_with_same': {
            const neighbors = getNeighborsCross(snapshot, r, c);
            const matches = neighbors.filter(n => n.itemId === cell.itemId);
            const value = (effect.value || 0) * matches.length;
            sum += value;
            if (matches.length > 0) {
              notes.push(`${effect.value >= 0 ? '+' : ''}${effect.value}×${matches.length} pair`);
            }
            break;
          }
          case 'local_conditional_bonus': {
            if (effect.condition === 'no_negative_cross') {
              const neighbors = getNeighborsCross(snapshot, r, c);
              const hasNegative = neighbors.some(n => {
                const def = n.itemId ? ITEM_DEFS_MAP.get(n.itemId) : null;
                return def?.isNegative;
              });
              if (!hasNegative) {
                sum += effect.value || 0;
                notes.push(`+${effect.value} no negative cross`);
              }
            }
            break;
          }
          case 'flat_bonus_if_present': {
            if (hasItemType(snapshot, effect.target as EffectTarget)) {
              sum += effect.value || 0;
              notes.push(`+${effect.value} (${effect.target} present)`);
            }
            break;
          }
        }
      }

      perItem.push({
        cell: [r, c],
        itemId: cell.itemId,
        local: sum,
        notes: [...notes],
      });

      S_local += sum;
    }
  }

  // 2) Row multipliers
  const rowMultipliers: RowMultiplier[] = [];
  const rowFactor = Array(5).fill(1);

  for (let row = 0; row < 5; row++) {
    const itemsRow = getItemsInRow(snapshot, row);
    const diversity = getDiversity(itemsRow);
    const typesCount = getTypesCount(itemsRow);

    // Diamond Yolk: if row has diamond_yolk and diversity >= 2 (excluding diamond_yolk itself)
    const hasDiamondYolk = itemsRow.some(c => c.itemId === 'diamond_yolk');
    if (hasDiamondYolk) {
      const typesWithoutDiamond = new Set(
        itemsRow.filter(c => c.itemId !== 'diamond_yolk').map(c => c.itemId)
      );
      if (typesWithoutDiamond.size >= 2) {
        rowFactor[row] *= 1.5;
        rowMultipliers.push({
          row,
          factors: [1.5],
          reason: ['Diamond Yolk'],
        });
      }
    }

    // Row Harmonizer: if row is full (5 items) and <= 2 types
    if (itemsRow.length === 5 && typesCount <= 2) {
      const hasHarmonizer = itemsRow.some(c => c.itemId === 'row_harmonizer');
      if (hasHarmonizer) {
        rowFactor[row] *= 1.3;
        rowMultipliers.push({
          row,
          factors: [1.3],
          reason: ['Row Harmonizer'],
        });
      }
    }
  }

  // Apply row multipliers to per-item scores
  let S_rows = 0;
  for (let row = 0; row < 5; row++) {
    const rowSum = perItem
      .filter(p => p.cell[0] === row)
      .reduce((sum, p) => sum + p.local, 0);
    S_rows += rowSum * rowFactor[row];
  }

  // 3) Global multipliers
  let M_global = 1;
  const globalMultipliers: GlobalMultiplier[] = [];

  // Shiny Dye: if 3+ Golden Shell present
  const goldenShellCount = countItemsByTarget(snapshot, 'golden_shell');
  const hasShinyDye = Array.from({ length: 5 }, (_, r) => 
    Array.from({ length: 6 }, (_, c) => snapshot[r][c].itemId === 'shiny_dye')
  ).flat().some(Boolean);
  
  if (hasShinyDye && goldenShellCount >= 3) {
    M_global *= 1.2;
    globalMultipliers.push({
      factor: 1.2,
      reason: 'Shiny Dye + 3 Golden Shell',
    });
  }

  // Mon Thread: if 5+ mon items
  const monCount = countItemsByTarget(snapshot, 'mon');
  if (monCount >= 5) {
    M_global *= 1.05;
    globalMultipliers.push({
      factor: 1.05,
      reason: 'Mon Thread set (5+ mon items)',
    });
  }

  // 4) Flat bonuses (none in v1, Syndicate Patch is handled locally)
  const flatBonuses: FlatBonus[] = [];

  // 5) Empty bonus
  const empty = countEmpty(snapshot);
  let emptyBonus = 0;
  if (empty <= 3) emptyBonus += 15;
  if (empty === 0) emptyBonus += 10;
  if (empty >= 10) emptyBonus -= 10;

  // 6) Final calculation
  // Note: S_rows already includes row multipliers, S_local was the base before row multipliers
  // We need to recalculate: S_rows is the sum after row multipliers, so we use it directly
  const S_total_base = Math.max(0, S_rows + S_penalty);
  const flatBonusSum = flatBonuses.reduce((sum, b) => sum + b.value, 0);
  // Round only at the very end
  const finalScore = Math.floor((S_total_base * M_global) + flatBonusSum) + emptyBonus;

  return {
    perItem,
    rowMultipliers,
    globalMultipliers,
    flatBonuses,
    emptyBonus,
    finalScore,
  };
}
