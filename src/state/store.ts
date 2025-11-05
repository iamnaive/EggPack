import { create } from 'zustand';
import { Grid, Cell, RunResult } from '../game/types';
import { DraftEntry } from '../game/draft';
import { ItemDef } from '../game/itemDefs';
import { getDaySeed, createRNG } from '../game/rng';
import { generateDailyPool, distributeRounds } from '../game/draft';
import { simulate } from '../game/sim';

export type GamePhase = 'init' | 'placement' | 'review' | 'finished';

interface GameState {
  seed: string;
  grid: Grid;
  draft: DraftEntry[];
  currentRound: number;
  maxRounds: number;
  phase: GamePhase;
  roundDistributions: DraftEntry[][];
  roundResults: RunResult[];
  totalScore: number;
  placementTimer: number;
  reviewTimer: number;
  draggedItem: string | null;
  hoveredCell: { row: number; col: number } | null;
  history: Grid[];
  historyIndex: number;

  // Actions
  initGame: () => void;
  addItemToGrid: (row: number, col: number, itemId: string) => void;
  removeItemFromGrid: (row: number, col: number) => void;
  swapItems: (r1: number, c1: number, r2: number, c2: number) => void;
  startRound: (round: number) => void;
  runSimulation: () => void;
  lockRound: () => void;
  nextRound: () => void;
  clearRound: () => void;
  undo: () => void;
  setDraggedItem: (itemId: string | null) => void;
  setHoveredCell: (cell: { row: number; col: number } | null) => void;
  tickTimer: () => void;
}

function createEmptyGrid(): Grid {
  const grid: Grid = [];
  for (let r = 0; r < 5; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < 6; c++) {
      row.push({ row: r, col: c, locked: false });
    }
    grid.push(row);
  }
  return grid;
}

function saveToHistory(grid: Grid, history: Grid[], historyIndex: number): { history: Grid[]; historyIndex: number } {
  const newHistory = history.slice(0, historyIndex + 1);
  newHistory.push(grid.map(row => row.map(cell => ({ ...cell }))));
  return {
    history: newHistory.slice(-10), // Keep last 10 states
    historyIndex: newHistory.length - 1,
  };
}

export const useGameStore = create<GameState>((set, get) => ({
  seed: '',
  grid: createEmptyGrid(),
  draft: [],
  currentRound: 0,
  maxRounds: 2,
  phase: 'init',
  roundDistributions: [],
  roundResults: [],
  totalScore: 0,
  placementTimer: 60,
  reviewTimer: 5,
  draggedItem: null,
  hoveredCell: null,
  history: [],
  historyIndex: -1,

  initGame: () => {
    const seed = getDaySeed();
    const pool = generateDailyPool(seed);
    const distributions = distributeRounds(pool, seed, 2);
    const grid = createEmptyGrid();
    const initialGrid = grid.map(row => row.map(cell => ({ ...cell })));

    set({
      seed,
      grid,
      draft: [],
      currentRound: 0,
      phase: 'placement',
      roundDistributions: distributions,
      roundResults: [],
      totalScore: 0,
      placementTimer: 60,
      reviewTimer: 5,
      history: [initialGrid],
      historyIndex: 0,
    });

    get().startRound(1);
  },

  startRound: (round: number) => {
    const { roundDistributions } = get();
    if (round > roundDistributions.length) return;

    const roundDraft = roundDistributions[round - 1] || [];
    set({
      currentRound: round,
      draft: [...roundDraft],
      phase: 'placement',
      placementTimer: 60,
    });
  },

  addItemToGrid: (row: number, col: number, itemId: string) => {
    const { grid, draft, phase } = get();
    if (phase !== 'placement') return;
    if (grid[row][col].itemId && grid[row][col].locked) return;

    // Check if item is available in draft
    const draftEntry = draft.find(e => e.itemId === itemId);
    if (!draftEntry || draftEntry.count <= 0) return;

    const newGrid = grid.map(r => r.map(c => ({ ...c })));
    const wasEmpty = !newGrid[row][col].itemId;

    if (wasEmpty) {
      newGrid[row][col].itemId = itemId;
      const newDraft = draft.map(e =>
        e.itemId === itemId ? { ...e, count: e.count - 1 } : e
      );
      
      const { history, historyIndex } = saveToHistory(grid, get().history, get().historyIndex);
      set({ grid: newGrid, draft: newDraft, history, historyIndex });
    }
  },

  removeItemFromGrid: (row: number, col: number) => {
    const { grid, draft, phase } = get();
    if (phase !== 'placement') return;
    if (grid[row][col].locked) return;

    const itemId = grid[row][col].itemId;
    if (!itemId) return;

    const newGrid = grid.map(r => r.map(c => ({ ...c })));
    newGrid[row][col].itemId = undefined;

    const draftEntry = draft.find(e => e.itemId === itemId);
    const newDraft = draft.map(e =>
      e.itemId === itemId ? { ...e, count: (e.count || 0) + 1 } : e
    );

    if (!draftEntry) {
      newDraft.push({ itemId, count: 1 });
    }

    const { history, historyIndex } = saveToHistory(grid, get().history, get().historyIndex);
    set({ grid: newGrid, draft: newDraft, history, historyIndex });
  },

  swapItems: (r1: number, c1: number, r2: number, c2: number) => {
    const { grid, phase } = get();
    if (phase !== 'placement') return;
    if (grid[r1][c1].locked || grid[r2][c2].locked) return;

    const newGrid = grid.map(r => r.map(c => ({ ...c })));
    const temp = newGrid[r1][c1].itemId;
    newGrid[r1][c1].itemId = newGrid[r2][c2].itemId;
    newGrid[r2][c2].itemId = temp;

    const { history, historyIndex } = saveToHistory(grid, get().history, get().historyIndex);
    set({ grid: newGrid, history, historyIndex });
  },

  runSimulation: () => {
    const { grid, roundResults, currentRound, maxRounds } = get();
    const result = simulate(grid);

    const newResults = [...roundResults];
    newResults[currentRound - 1] = result;

    // Total score is the final round score
    const finalScore = currentRound === maxRounds ? result.finalScore : result.finalScore;

    set({
      roundResults: newResults,
      phase: 'review',
      reviewTimer: 5,
      totalScore: finalScore,
    });
  },

  lockRound: () => {
    const { grid } = get();
    const newGrid = grid.map(row =>
      row.map(cell => ({
        ...cell,
        locked: cell.itemId ? true : cell.locked,
      }))
    );
    set({ grid: newGrid });
  },

  nextRound: () => {
    const { currentRound, maxRounds } = get();
    get().lockRound();

    if (currentRound < maxRounds) {
      get().startRound(currentRound + 1);
    } else {
      set({ phase: 'finished' });
    }
  },

  clearRound: () => {
    const { grid, phase, currentRound } = get();
    if (phase !== 'placement') return;

    const newGrid = grid.map(row =>
      row.map(cell => ({
        ...cell,
        itemId: cell.locked ? cell.itemId : undefined,
      }))
    );

    // Return items to draft
    const { draft, roundDistributions } = get();
    const roundDraft = roundDistributions[currentRound - 1] || [];
    const newDraft = [...roundDraft];

    set({ grid: newGrid, draft: newDraft });
  },

  undo: () => {
    const { history, historyIndex, phase } = get();
    if (phase !== 'placement' || historyIndex <= 0) return;

    const prevGrid = history[historyIndex - 1];
    set({ grid: prevGrid.map(row => row.map(cell => ({ ...cell }))), historyIndex: historyIndex - 1 });
  },

  setDraggedItem: (itemId: string | null) => {
    set({ draggedItem: itemId });
  },

  setHoveredCell: (cell: { row: number; col: number } | null) => {
    set({ hoveredCell: cell });
  },

  tickTimer: () => {
    const { phase, placementTimer, reviewTimer } = get();

    if (phase === 'placement' && placementTimer > 0) {
      set({ placementTimer: placementTimer - 1 });
      if (placementTimer === 1) {
        get().runSimulation();
      }
    } else if (phase === 'review' && reviewTimer > 0) {
      set({ reviewTimer: reviewTimer - 1 });
      if (reviewTimer === 1) {
        get().nextRound();
      }
    }
  },
}));
