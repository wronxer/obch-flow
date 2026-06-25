import { SYSTEM_STATES, PRODUCT_TYPES } from '../../data/constants';

export default function Badge({ type, code, color }) {
  // Inline color override (for dynamic column colors)
  if (color) {
    let label = code;
    if (type === 'state') {
      const s = SYSTEM_STATES.find(x => x.code === code);
      if (s) label = s.label;
    } else if (type === 'product') {
      const p = PRODUCT_TYPES.find(x => x.code === code);
      if (p) label = p.label;
    }
    return (
      <span
        className="badge"
        style={{
          background: color + '20',
          color,
          border: `1px solid ${color}50`,
          fontSize: 11,
          padding: '3px 8px',
          borderRadius: 12,
        }}
      >
        {label}
      </span>
    );
  }

  let label = code;
  let bsColor = 'secondary';

  if (type === 'state') {
    const s = SYSTEM_STATES.find(x => x.code === code);
    if (s) { label = s.label; bsColor = s.color; }
  } else if (type === 'product') {
    const p = PRODUCT_TYPES.find(x => x.code === code);
    if (p) { label = p.label; bsColor = p.color; }
  } else if (type === 'source') {
    label = code;
    bsColor = 'light';
  }

  return (
    <span className={`badge text-bg-${bsColor}`} style={{ fontSize: 11 }}>
      {label}
    </span>
  );
}
