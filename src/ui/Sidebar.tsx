import React from 'react';
import { useGameStore } from '../state/store';
import { ITEM_DEFS_MAP } from '../game/itemDefs';

export const Sidebar: React.FC = () => {
  const { hoveredCell, grid } = useGameStore();
  const itemDef = hoveredCell
    ? grid[hoveredCell.row]?.[hoveredCell.col]?.itemId
      ? ITEM_DEFS_MAP.get(grid[hoveredCell.row][hoveredCell.col].itemId!)
      : null
    : null;

  return (
    <div className="sidebar" style={{ padding: '16px', minWidth: '250px', borderLeft: '1px solid #ccc' }}>
      <h3>Item Details</h3>
      {itemDef ? (
        <div>
          <div style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '8px' }}>{itemDef.name}</div>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
            Rarity: {itemDef.rarity}
          </div>
          <div style={{ marginBottom: '8px' }}>
            Base: {itemDef.base > 0 ? '+' : ''}{itemDef.base}
          </div>
          {itemDef.effects.length > 0 && (
            <div>
              <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Effects:</div>
              {itemDef.effects.map((effect, idx) => (
                <div key={idx} style={{ fontSize: '12px', marginLeft: '12px', marginBottom: '4px' }}>
                  {effect.kind}: {effect.value !== undefined ? (effect.value > 0 ? '+' : '') + effect.value : ''}
                  {effect.target && ` (target: ${effect.target})`}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div style={{ color: '#999', textAlign: 'center', padding: '20px' }}>
          Hover over a cell to see item details
        </div>
      )}
    </div>
  );
};
