import { DndContext, PointerSensor, useSensor, useSensors, DragOverlay, closestCorners } from '@dnd-kit/core';
import { useState, useEffect } from 'react';
import KanbanColumn from './KanbanColumn';
import LegalFlowBlock from './LegalFlowBlock';
import ObchodniKarta from './ObchodniKarta';
import MobileKanban from './MobileKanban';
import { SYSTEM_STATES } from '../../data/constants';

export default function KanbanBoard({
  activities,
  onMoveActivity,
  onCardClick,
  onRecordClick,
  onNewActivity,
  showAvatars = false,
  showArchive,
  onToggleArchive,
  archivedActivities,
  onRestore,
  onShowToast,
  getEffectiveColor,
  getEffectiveLabel,
  isColumnHidden,
}) {
  const [activeId, setActiveId] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const activeActivity = activeId ? activities.find(a => a.id === activeId) : null;

  function findColumnOfItem(id) {
    return activities.find(a => a.id === id)?.system_state;
  }

  function handleDragStart({ active }) {
    setActiveId(active.id);
  }

  function handleDragEnd({ active, over }) {
    setActiveId(null);
    if (!over || active.id === over.id) return;

    const fromState = findColumnOfItem(active.id);
    const toState = SYSTEM_STATES.find(s => s.code === over.id)?.code || findColumnOfItem(over.id);

    if (!fromState || !toState || fromState === toState) return;

    if (toState === 'V_REALIZACI') {
      if (onShowToast) onShowToast('Do stavu "V realizaci" se aktivita dostává pouze sjednáním.', 'warning');
      return;
    }

    if (fromState === 'V_REALIZACI') {
      const act = activities.find(a => a.id === active.id);
      if (act?.has_lf && onShowToast) {
        onShowToast('Aktivita má navázaný LegalFlow. Manuální návrat LF neruší.', 'warning');
      }
    }

    onMoveActivity(active.id, toState);
  }

  function archiveStatusBadge(status) {
    if (status === 'ARCHIVED_LOSS') return <span className="badge text-bg-danger" style={{ fontSize: 11 }}>✗ Prohra</span>;
    if (status === 'ARCHIVED_WON_AUTO') return <span className="badge text-bg-success" style={{ fontSize: 11 }}>✓ Výhra</span>;
    return <span className="badge text-bg-secondary" style={{ fontSize: 11 }}>Jiné</span>;
  }

  const visibleStates = SYSTEM_STATES.filter(s => !isColumnHidden?.(s.code));
  const totalColumns = visibleStates.length;

  if (isMobile) {
    return (
      <MobileKanban
        states={visibleStates}
        activities={activities}
        onCardClick={onCardClick}
        onRecordClick={onRecordClick}
        onNewActivity={onNewActivity}
        showAvatars={showAvatars}
        getEffectiveColor={getEffectiveColor}
        getEffectiveLabel={getEffectiveLabel}
        isColumnHidden={isColumnHidden}
      />
    );
  }

  return (
    <div>
      {/* Archive toggle */}
      <div className="mb-3 d-flex align-items-center gap-2">
        <button
          className={`btn btn-sm ${showArchive ? 'btn-secondary' : 'btn-outline-secondary'}`}
          onClick={onToggleArchive}
        >
          <i className="bi bi-archive me-1" />
          Archiv {archivedActivities?.length ? `(${archivedActivities.length})` : ''}
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div
          className="d-flex gap-3 pb-3"
          style={{ overflowX: 'auto', alignItems: 'flex-start', scrollSnapType: 'x mandatory' }}
        >
          {visibleStates.map((state, idx) => {
            const effectiveColor = getEffectiveColor ? getEffectiveColor(state.code) : state.accent;
            const columnLabel = getEffectiveLabel ? getEffectiveLabel(state.code, state.label) : state.label;
            return (
              <div key={state.code} style={{ scrollSnapAlign: 'start' }}>
                <KanbanColumn
                  state={state}
                  columnLabel={columnLabel}
                  effectiveColor={effectiveColor}
                  activities={activities.filter(a => a.system_state === state.code)}
                  onCardClick={onCardClick}
                  onRecordClick={onRecordClick}
                  onNewActivity={onNewActivity}
                  showAvatars={showAvatars}
                  columnIndex={idx}
                  totalColumns={totalColumns}
                />
              </div>
            );
          })}
          <div style={{ scrollSnapAlign: 'start' }}>
            <LegalFlowBlock />
          </div>
        </div>

        <DragOverlay dropAnimation={null}>
          {activeActivity ? (
            <ObchodniKarta
              activity={activeActivity}
              showAvatar={showAvatars}
              isDragging={false}
              columnIndex={0}
              totalColumns={totalColumns}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Archive section */}
      {showArchive && archivedActivities?.length > 0 && (
        <div className="mt-4">
          <h6 className="text-muted mb-3">
            <i className="bi bi-archive me-2" />Archivované aktivity
          </h6>
          <div className="d-flex flex-wrap gap-2">
            {archivedActivities.map(a => (
              <div
                key={a.id}
                className="card border-0 shadow-sm"
                style={{ opacity: 0.7, minWidth: 220, maxWidth: 260, cursor: onCardClick ? 'pointer' : 'default' }}
                onClick={() => onCardClick && onCardClick(a)}
              >
                <div className="card-body p-2">
                  <div className="d-flex justify-content-between align-items-start mb-1">
                    <span className="fw-semibold" style={{ fontSize: 13 }}>{a.title}</span>
                    {archiveStatusBadge(a.archive_status)}
                  </div>
                  {a.client_name && <div className="text-muted mb-1" style={{ fontSize: 12 }}>{a.client_name}</div>}
                  {a.archive_reason && <div className="text-muted" style={{ fontSize: 11 }}>{a.archive_reason}</div>}
                  <button
                    className="btn btn-link btn-sm p-0 mt-1"
                    onClick={e => { e.stopPropagation(); onRestore(a.id); }}
                  >
                    <i className="bi bi-arrow-counterclockwise me-1" />Obnovit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
