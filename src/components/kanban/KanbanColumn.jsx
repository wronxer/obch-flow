import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import DraggableCard from './DraggableCard';
import { formatCzk } from '../../utils/format';

export default function KanbanColumn({ state, columnLabel, effectiveColor, activities, onCardClick, onRecordClick, onNewActivity, showAvatars, columnIndex, totalColumns }) {
  const { setNodeRef, isOver } = useDroppable({ id: state.code });

  const accentColor = effectiveColor || state.accent;

  const sumCzk = activities.reduce((s, a) => s + (a.value_czk || 0), 0);
  const sumPoints = activities.reduce((s, a) => s + (a.value_points || 0), 0);
  const hasCzk = activities.some(a => a.value_czk != null);
  const hasPoints = activities.some(a => a.value_points != null);

  return (
    <div
      className={`kanban-column d-flex flex-column ${isOver ? 'column-drag-over' : ''}`}
      style={{
        minWidth: 260, width: 270, flexShrink: 0,
        background: accentColor + '0d',
        borderTop: `3px solid ${accentColor}`,
        borderRadius: 10,
      }}
    >
      {/* Záhlaví sloupce */}
      <div
        className="px-3 pt-3 pb-2"
        style={{
          background: accentColor + '1a',
          borderRadius: '8px 8px 0 0',
        }}
      >
        <div className="d-flex align-items-center justify-content-between mb-1">
          <div className="d-flex align-items-center gap-2">
            <span
              className="rounded-circle flex-shrink-0"
              style={{ width: 9, height: 9, background: accentColor, display: 'inline-block' }}
            />
            <span
              className="fw-bold text-uppercase"
              style={{ fontSize: 11, letterSpacing: '0.07em', color: state.headerText }}
            >
              {columnLabel || state.label}
            </span>
          </div>
          <button
            className="btn btn-link p-0 d-flex align-items-center justify-content-center rounded-circle"
            title="Nová aktivita"
            onClick={() => onNewActivity(state.code)}
            style={{
              width: 22, height: 22, color: accentColor,
              border: `1.5px solid ${accentColor}`,
              lineHeight: 1, fontSize: 14,
            }}
          >
            <i className="bi bi-plus" />
          </button>
        </div>
        <div className="fw-bold" style={{ fontSize: 26, lineHeight: 1.1, color: state.headerText }}>
          {activities.length}
          <span style={{ fontSize: 12, fontWeight: 400, marginLeft: 4, color: accentColor }}>
            {activities.length === 1 ? 'aktivita' : activities.length < 5 ? 'aktivity' : 'aktivit'}
          </span>
        </div>
        {(hasCzk || hasPoints) && (
          <div className="d-flex gap-2 mt-1 flex-wrap" style={{ fontSize: '0.72rem' }}>
            {hasCzk && (
              <span style={{ color: accentColor, fontWeight: 600 }}>
                {formatCzk(sumCzk)}
              </span>
            )}
            {hasCzk && hasPoints && (
              <span style={{ color: accentColor }}>·</span>
            )}
            {hasPoints && (
              <span style={{ color: accentColor, fontWeight: 600 }}>
                {sumPoints} bodů
              </span>
            )}
          </div>
        )}
      </div>

      {/* Droppable seznam karet */}
      <div
        ref={setNodeRef}
        className="flex-grow-1 p-2"
        style={{
          minHeight: 80,
          transition: 'background-color 0.15s',
          borderRadius: '0 0 8px 8px',
        }}
      >
        <SortableContext items={activities.map(a => a.id)} strategy={verticalListSortingStrategy}>
          {activities.map(activity => (
            <DraggableCard
              key={activity.id}
              activity={activity}
              onCardClick={onCardClick}
              onRecordClick={onRecordClick}
              showAvatar={showAvatars}
              accentColor={accentColor}
              columnIndex={columnIndex}
              totalColumns={totalColumns}
            />
          ))}
        </SortableContext>

        {activities.length === 0 && (
          <div className="text-center py-5" style={{ color: '#adb5bd', fontSize: 12 }}>
            <i className="bi bi-inbox d-block mb-1 fs-4" />
            Žádné aktivity
          </div>
        )}
      </div>
    </div>
  );
}
