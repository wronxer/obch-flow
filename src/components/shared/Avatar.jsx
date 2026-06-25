export default function Avatar({ advisor, name, size = 'md' }) {
  const dim = size === 'sm' ? 24 : 32;
  const fontSize = size === 'sm' ? 10 : 13;

  const displayName = advisor?.name || name || '?';
  const initials = advisor?.initials || displayName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const color = advisor?.color || '#6c757d';

  return (
    <div
      className="rounded-circle d-inline-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
      style={{ width: dim, height: dim, backgroundColor: color, fontSize }}
      title={displayName}
    >
      {initials}
    </div>
  );
}
