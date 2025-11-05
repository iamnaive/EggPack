import React, { useEffect } from 'react';
import { useGameStore } from './state/store';
import { GameHeader } from './ui/GameHeader';
import { Grid } from './ui/Grid';
import { Draft } from './ui/Draft';
import { Sidebar } from './ui/Sidebar';
import { ScoreBreakdown } from './ui/ScoreBreakdown';
import './App.css';

function App() {
  const { phase, tickTimer, roundResults, currentRound, initGame } = useGameStore();

  useEffect(() => {
    initGame();
  }, []);

  useEffect(() => {
    if (phase === 'placement' || phase === 'review') {
      const interval = setInterval(() => {
        tickTimer();
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [phase, tickTimer]);

  const currentResult = currentRound > 0 ? roundResults[currentRound - 1] || null : null;

  return (
    <div className="app">
      <GameHeader />
      <div style={{ display: 'flex', height: 'calc(100vh - 80px)' }}>
        <Draft />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px', overflow: 'auto' }}>
          <Grid />
          <ScoreBreakdown result={currentResult} />
        </div>
        <Sidebar />
      </div>
    </div>
  );
}

export default App;
