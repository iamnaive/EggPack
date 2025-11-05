# EggPack - Backpack Egg Puzzle

A daily puzzle game where players place eggs in a 5×6 backpack grid, optimizing placement for maximum score based on adjacency rules and synergies.

## Features

- **Daily Seeded Draft**: All players receive the same item pool each day based on a date seed
- **Round-based Gameplay**: 2 rounds of placement (10 → 8 items) with scoring after each round
- **Complex Scoring System**: Adjacency bonuses, row multipliers, global multipliers, and empty cell bonuses
- **14 Unique Items**: Each with different effects, rarities, and synergies
- **Transparent Scoring**: Detailed breakdown of how points are calculated

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Game Rules

### Grid
- 5 rows × 6 columns (30 slots)
- Items can be placed by dragging from the draft panel
- Items are locked after running a simulation in each round

### Scoring
- **Local Scores**: Base points + adjacency/radius bonuses per item
- **Row Multipliers**: Multipliers applied to entire rows based on conditions
- **Global Multipliers**: Multipliers applied to the entire score
- **Empty Bonus**: Bonus for keeping ≤3 empty cells (+15), 0 empty cells (+25), or penalty for ≥10 empty cells (-10)

### Items
See `src/game/itemDefs.ts` for complete item definitions and their effects.

## Project Structure

```
src/
  game/          # Core game logic
    itemDefs.ts  # Item definitions
    rng.ts       # Random number generation with seeding
    draft.ts     # Draft pool generation
    sim.ts       # Score calculation
    types.ts     # Type definitions
  state/         # State management
    store.ts     # Zustand store
  ui/            # React components
    Grid.tsx
    Draft.tsx
    Sidebar.tsx
    ScoreBreakdown.tsx
    GameHeader.tsx
  api/           # API client
    submit.ts    # Score submission
  App.tsx        # Main app component
  main.tsx       # Entry point
```

## API

The submit endpoint structure is provided in `api/submit.ts` for Vercel deployment. Implementation requires:
- Signature verification (Web3 wallet)
- Database/Redis storage
- Rate limiting
- Theoretical score cap validation

## License

MIT
