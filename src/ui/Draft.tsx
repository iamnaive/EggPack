import React from 'react';
import { useGameStore } from '../state/store';
import { ITEM_DEFS_MAP } from '../game/itemDefs';

export const Draft: React.FC = () => {
  const { draft, setDraggedItem, setHoveredCell } = useGameStore();

  const handleDragStart = (itemId: string) => {
    setDraggedItem(itemId);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  return (
    <div className="draft-panel" style={{ padding: '16px', minWidth: '200px' }}>
      <h3>Draft</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {draft.map((entry) => {
          const itemDef = ITEM_DEFS_MAP.get(entry.itemId);
          if (!itemDef || entry.count <= 0) return null;

          return (
            <div
              key={entry.itemId}
              draggable
              onDragStart={() => handleDragStart(entry.itemId)}
              onDragEnd={handleDragEnd}
              style={{
                padding: '8px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                cursor: 'grab',
                backgroundColor: '#fff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
              onMouseEnter={() => setHoveredCell(null)}
            >
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{itemDef.name}</div>
                <div style={{ fontSize: '12px', color: '#666' }}>{itemDef.rarity}</div>
              </div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{entry.count}</div>
            </div>
          );
        })}
        {draft.length === 0 && (
          <div style={{ color: '#999', textAlign: 'center', padding: '20px' }}>
            No items in draft
          </div>
        )}
      </div>
    </div>
  );
};
