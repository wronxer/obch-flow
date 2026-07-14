import { useState } from 'react';
import ObchodniKarta from './ObchodniKarta';
import { formatCzk } from '../../utils/format';

export default function MobileKanban({
  states,
  activities,
  onCardClick,
  onRecordClick,
  onNewActivity,
  showAvatars,
  getEffectiveColor,
  getEffectiveLabel,
  isColumnHidden,
}) {
  const visibleStates = states.filter(s => !isColumnHidden?.(s.code));
  const [currentStateIndex, setCurrentStateIndex] = useState(0);

  if (visibleStates.length === 0) return null;

  const currentState = visibleStates[Math.min(currentStateIndex, visibleStates.length - 1)];
  const effectiveColor = getEffectiveColor?.(currentState.code) || currentState.accent;
  const stateActivities = activities.filter(
    a => a.system_state === currentState.code && !a.archive_status
  );

  const sumCzk = stateActivities.reduce((s, a) => s + (a.value_czk || 0), 0);
  const sumPoints = stateActivities.reduce((s, a) => s + (a.value_points || 0), 0);
  const hasCzk = stateActivities.some(a => a.value_czk != null);
  const hasPoints = stateActivities.some(a => a.value_points != null);

  function handleTouchStart(e) {
    this._touchStartX = e.touches[0].clientX;
  }

  return (
    <div className="mobile-kanban" style={{ minHeight: '100vh', background: effectiveColor + '0a' }}>
      {/* Přepínač stavů */}
      <div
        className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom sticky-top"
        style={{ background: effectiveColor + '1a', zIndex: 100 }}
      >
        <button
          className="btn btn-sm btn-link p-1"
          style={{ color: effectiveColor }}
          disabled={currentStateIndex === 0}
          onClick={() => setCurrentStateIndex(i => Math.max(0, i - 1))}
        >
          <i className="bi bi-chevron-left fs-5" />
        </button>

        <div className="text-center">
          <div className="fw-semibold" style={{ color: effectiveColor, fontSize: '0.95rem' }}>
            {getEffectiveLabel?.(currentState.code) || currentState.label}
            <span className="ms-2 fw-normal text-muted" style={{ fontSize: '0.8rem' }}>
              ({stateActivities.length})
            </span>
          </div>
          {(hasCzk || hasPoints) && (
            <div className="text-muted" style={{ fontSize: '0.72rem' }}>
              {hasCzk && formatCzk(sumCzk)}
              {hasCzk && hasPoints && ' · '}
              {hasPoints && `${sumPoints} bodů`}
            </div>
          )}
        </div>

        <button
          className="btn btn-sm btn-link p-1"
          style={{ color: effectiveColor }}
          disabled={currentStateIndex >= visibleStates.length - 1}
          onClick={() => setCurrentStateIndex(i => Math.min(visibleStates.length - 1, i + 1))}
        >
          <i className="bi bi-chevron-right fs-5" />
        </button>
      </div>

      {/* Tečkový indikátor */}
      <div className="d-flex justify-content-center gap-1 py-2">
        {visibleStates.map((s, i) => (
          <button
            key={s.code}
            className="btn p-0 border-0"
            onClick={() => setCurrentStateIndex(i)}
            style={{
              width: i === currentStateIndex ? 18 : 6,
              height: 6,
              borderRadius: 3,
              background: i === currentStateIndex ? effectiveColor : '#dee2e6',
              transition: 'all 0.2s',
            }}
          />
        ))}
      </div>

      {/* Kartičky */}
      <div className="px-3 pb-5">
        {stateActivities.length === 0 && (
          <div className="text-center py-5" style={{ color: '#adb5bd', fontSize: 13 }}>
            <i className="bi bi-inbox d-block mb-1 fs-3" />
            Žádné aktivity
          </div>
        )}
        {stateActivities.map(a => (
          <div key={a.id} onClick={() => onCardClick?.(a)} style={{ cursor: 'pointer' }}>
            <ObchodniKarta
              activity={a}
              onCardClick={onCardClick}
              onRecordClick={onRecordClick}
              showAvatar={showAvatars}
              accentColor={effectiveColor}
            />
          </div>
        ))}
        <button
          className="btn btn-outline-primary w-100 mt-2"
          style={{ borderColor: effectiveColor, color: effectiveColor }}
          onClick={() => onNewActivity?.(currentState.code)}
        >
          <i className="bi bi-plus-lg me-1" />Nová aktivita
        </button>
      </div>
    </div>
  );
}
