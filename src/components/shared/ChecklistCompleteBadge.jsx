export default function ChecklistCompleteBadge({ done, total, size = 'sm' }) {
  const complete = total > 0 && done === total;
  if (!complete) return null;
  return (
    <span
      className="badge bg-success-subtle text-success border border-success-subtle d-inline-flex align-items-center gap-1"
      style={{ fontSize: size === 'sm' ? '0.68rem' : '0.75rem' }}
    >
      <i className="bi bi-check-circle-fill" />
      Checklist splněn
    </span>
  );
}
