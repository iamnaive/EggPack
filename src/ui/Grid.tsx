import React from 'react';
import { useGameStore } from '../state/store';
import { ITEM_DEFS_MAP } from '../game/itemDefs';

export const Grid: React.FC = () => {
  const { grid, draggedItem, hoveredCell, addItemToGrid, removeItemFromGrid, setHoveredCell, setDraggedItem } = useGameStore();

  const handleDrop = (row: number, col: number) => {
    if (draggedItem) {
      const cell = grid[row][col];
      if (!cell.itemId || !cell.locked) {
        addItemToGrid(row, col, draggedItem);
      }
      setDraggedItem(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleCellClick = (row: number, col: number) => {
    const cell = grid[row][col];
    if (cell.itemId && !cell.locked) {
      removeItemFromGrid(row, col);
    }
  };

  return (
    <div className="grid-container">
      <div className="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '4px' }}>
        {grid.map((row, r) =>
          row.map((cell, c) => {
            const itemDef = cell.itemId ? ITEM_DEFS_MAP.get(cell.itemId) : null;
            const isHovered = hoveredCell?.row === r && hoveredCell?.col === c;
            const canDrop = draggedItem && !cell.itemId && !cell.locked;

            return (
              <div
                key={`${r}-${c}`}
                className={`cell ${cell.itemId ? 'filled' : 'empty'} ${cell.locked ? 'locked' : ''} ${canDrop ? 'can-drop' : ''} ${isHovered ? 'hovered' : ''}`}
                onDrop={() => handleDrop(r, c)}
                onDragOver={handleDragOver}
                onClick={() => handleCellClick(r, c)}
                onMouseEnter={() => setHoveredCell({ row: r, col: c })}
                onMouseLeave={() => setHoveredCell(null)}
                style={{
                  width: '60px',
                  height: '60px',
                  border: '2px solid #ccc',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: cell.itemId && !cell.locked ? 'pointer' : canDrop ? 'copy' : 'default',
                  backgroundColor: cell.itemId ? '#f0f0f0' : canDrop ? '#e8f5e9' : '#fff',
                  position: 'relative',
                  fontSize: '9px',
                  textAlign: 'center',
                  padding: '2px',
                }}
              >
                {cell.itemId && itemDef && (
                  <>
                    <div style={{ fontSize: '9px', fontWeight: 'bold', lineHeight: '1.1', wordBreak: 'break-word' }}>
                      {itemDef.name}
                    </div>
                    {cell.locked && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '2px',
                          right: '2px',
                          fontSize: '10px',
                        }}
                      >
                        🔒
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
