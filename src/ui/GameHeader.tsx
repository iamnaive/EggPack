import React from 'react';
import { useGameStore } from '../state/store';

export const GameHeader: React.FC = () => {
  const {
    seed,
    currentRound,
    phase,
    placementTimer,
    reviewTimer,
    totalScore,
    runSimulation,
    clearRound,
    undo,
    initGame,
  } = useGameStore();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ padding: '16px', borderBottom: '1px solid #ccc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <div style={{ fontSize: '14px', color: '#666' }}>Seed: {seed}</div>
        <div style={{ fontSize: '14px', color: '#666' }}>Round: {currentRound}</div>
      </div>

      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        {phase === 'placement' && (
          <>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>⏱ {formatTime(placementTimer)}</div>
            <button onClick={runSimulation} style={{ padding: '8px 16px', cursor: 'pointer' }}>
              Run
            </button>
            <button onClick={clearRound} style={{ padding: '8px 16px', cursor: 'pointer' }}>
              Clear Round
            </button>
            <button onClick={undo} style={{ padding: '8px 16px', cursor: 'pointer' }}>
              Undo
            </button>
          </>
        )}
        {phase === 'review' && (
          <>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>Review: {formatTime(reviewTimer)}</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', marginLeft: '16px' }}>
              Round {currentRound} Score: {totalScore}
            </div>
          </>
        )}
        {phase === 'finished' && (
          <>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>Final Score: {totalScore}</div>
            <button onClick={initGame} style={{ padding: '8px 16px', cursor: 'pointer' }}>
              New Game
            </button>
          </>
        )}
        {phase === 'init' && (
          <button onClick={initGame} style={{ padding: '8px 16px', cursor: 'pointer' }}>
            Start Game
          </button>
        )}
      </div>
    </div>
  );
};
