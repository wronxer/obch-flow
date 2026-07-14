import { useEffect } from 'react';
import { COLUMN_COLOR_PALETTE } from '../../data/constants';

export default function ColorPickerDropdown({ currentColor, defaultColor, onSelect, onClose }) {
  useEffect(() => {
    function handleMouseDown(e) {
      if (!e.target.closest('.color-picker-dropdown')) onClose();
    }
    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, [onClose]);

  return (
    <div
      className="color-picker-dropdown card shadow border-0 p-2"
      style={{
        position: 'absolute',
        top: '110%',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1080,
        width: 180,
      }}
    >
      {/* Paleta */}
      <div className="d-flex flex-wrap gap-1 mb-2">
        {COLUMN_COLOR_PALETTE.map(c => (
          <button
            key={c.hex}
            type="button"
            className="btn p-0 border-0"
            style={{
              width: 28, height: 28,
              borderRadius: '50%',
              background: c.hex,
              outline: currentColor === c.hex ? '2px solid #0d6efd' : 'none',
              outlineOffset: 2,
              cursor: 'pointer',
            }}
            title={c.label}
            onClick={() => onSelect(c.hex)}
          />
        ))}
      </div>

      {/* Obnovit výchozí */}
      <button
        type="button"
        className="btn btn-sm btn-outline-secondary w-100"
        style={{ fontSize: '0.72rem' }}
        onClick={() => onSelect(defaultColor)}
      >
        Obnovit výchozí barvu
      </button>
    </div>
  );
}
