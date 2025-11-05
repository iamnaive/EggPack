import React, { useState } from 'react';
import { useGameStore } from '../state/store';
import { ITEM_DEFS_MAP } from '../game/itemDefs';
import { RunResult } from '../game/types';

interface ScoreBreakdownProps {
  result: RunResult | null;
}

export const ScoreBreakdown: React.FC<ScoreBreakdownProps> = ({ result }) => {
  const [collapsed, setCollapsed] = useState(false);

  if (!result) return null;

  return (
    <div style={{ marginTop: '20px', border: '1px solid #ccc', borderRadius: '4px', padding: '16px' }}>
      <div
        style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
        onClick={() => setCollapsed(!collapsed)}
      >
        <h3>Score Breakdown</h3>
        <span>{collapsed ? '▼' : '▲'}</span>
      </div>

      {!collapsed && (
        <div style={{ marginTop: '12px' }}>
          <div style={{ marginBottom: '16px' }}>
            <h4>Per Item Contributions:</h4>
            <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
              {result.perItem.map((item, idx) => {
                const itemDef = ITEM_DEFS_MAP.get(item.itemId);
                return (
                  <div key={idx} style={{ marginBottom: '8px', padding: '4px', backgroundColor: '#f9f9f9', borderRadius: '2px' }}>
                    <div style={{ fontWeight: 'bold' }}>
                      {itemDef?.name} ({item.cell[0] + 1}, {item.cell[1] + 1}): {item.local > 0 ? '+' : ''}{item.local}
                    </div>
                    {item.notes.length > 0 && (
                      <div style={{ fontSize: '12px', color: '#666', marginLeft: '12px' }}>
                        {item.notes.join(', ')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {result.rowMultipliers.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <h4>Row Multipliers:</h4>
              {result.rowMultipliers.map((rm, idx) => (
                <div key={idx} style={{ marginBottom: '4px' }}>
                  Row {rm.row + 1}: ×{rm.factors.join(' × ')} ({rm.reason.join(', ')})
                </div>
              ))}
            </div>
          )}

          {result.globalMultipliers.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <h4>Global Multipliers:</h4>
              {result.globalMultipliers.map((gm, idx) => (
                <div key={idx} style={{ marginBottom: '4px' }}>
                  ×{gm.factor} ({gm.reason})
                </div>
              ))}
            </div>
          )}

          {result.flatBonuses.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <h4>Flat Bonuses:</h4>
              {result.flatBonuses.map((fb, idx) => (
                <div key={idx} style={{ marginBottom: '4px' }}>
                  +{fb.value} ({fb.reason})
                </div>
              ))}
            </div>
          )}

          {result.emptyBonus !== 0 && (
            <div style={{ marginBottom: '16px' }}>
              <h4>Empty Bonus:</h4>
              <div>{result.emptyBonus > 0 ? '+' : ''}{result.emptyBonus}</div>
            </div>
          )}

          <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#e3f2fd', borderRadius: '4px', fontWeight: 'bold', fontSize: '18px' }}>
            Final Score: {result.finalScore}
          </div>
        </div>
      )}
    </div>
  );
};
