import { useState, useRef } from 'react';
import Avatar from '../shared/Avatar';
import ActivityHoverPreview from './ActivityHoverPreview';
import { ADVISORS, SOURCE_ICONS, PRODUCT_TYPES, RECORD_TYPES } from '../../data/constants';
import { formatCzk } from '../../utils/format';

const PRODUCT_COLORS = {
  HYPOTEKA:        '#ef4444',
  POJ_NEMOVITOSTI: '#f59e0b',
  POJ_VOZIDLA:     '#06b6d4',
  ZIVOTNI_POJ:     '#10b981',
  INVESTICE:       '#6366f1',
  OSTATNI:         '#6c757d',
};

function checklistColor(done, total) {
  if (total === 0) return '#adb5bd';
  const ratio = done / total;
  if (ratio === 1) return '#198754';
  if (ratio >= 0.5) return '#fd7e14';
  return '#adb5bd';
}

export default function ObchodniKarta({ activity, showAvatar, accentColor, isDragging, columnIndex = 0, totalColumns = 5, onRecordClick }) {
  const [showPreview, setShowPreview] = useState(false);
  const [previewStyle, setPreviewStyle] = useState({});
  const rowRef = useRef(null);

  function handleNextRecordMouseEnter() {
    if (rowRef.current) {
      const rect = rowRef.current.getBoundingClientRect();
      const PREVIEW_W = 280;
      const spaceRight = window.innerWidth - rect.right;
      const showLeft = spaceRight < PREVIEW_W + 16;
      setPreviewStyle({
        position: 'fixed',
        top: rect.top,
        left: showLeft ? rect.left - PREVIEW_W - 8 : rect.right + 8,
        width: PREVIEW_W,
        zIndex: 9999,
        pointerEvents: 'none',
      });
    }
    setShowPreview(true);
  }

  function handleNextRecordMouseLeave() {
    setShowPreview(false);
  }

  const owner = ADVISORS.find(a => a.id === activity.advisor_id) || (activity.owner_name ? {
    name: activity.owner_name, initials: activity.owner_initials, color: activity.owner_color,
  } : null);
  const hasDifferentAssignee = activity.assignee_id && activity.assignee_id !== activity.owner_id;
  const assignee = hasDifferentAssignee ? {
    name: activity.assignee_name, initials: activity.assignee_initials, color: activity.assignee_color,
  } : null;
  const srcIcon = SOURCE_ICONS[activity.source] || 'bi-question-circle';
  const today = new Date().toISOString().slice(0, 10);
  const deadlineOverdue = activity.deadline_date && activity.deadline_date < today;
  const { done, total } = activity.checklist_progress;
  const isRealizaci = activity.system_state === 'V_REALIZACI';
  const ptColor = activity.product_type === 'OSTATNI' && activity.product_subcategory_color
    ? activity.product_subcategory_color
    : (activity.product_type ? PRODUCT_COLORS[activity.product_type] : null);
  const ptLabel = activity.product_type === 'OSTATNI' && activity.product_subcategory_label
    ? activity.product_subcategory_label
    : (activity.product_type ? PRODUCT_TYPES.find(p => p.code === activity.product_type)?.label : null);

  const records = activity.records || [];
  const futureRecords = records.filter(r => !r.is_system && (r.date || r.deadline_date) >= today);
  futureRecords.sort((a, b) => (a.date || a.deadline_date || '').localeCompare(b.date || b.deadline_date || ''));
  const nextRecord = futureRecords[0] || null;
  const nextRecordMeta = nextRecord ? RECORD_TYPES.find(r => r.code === nextRecord.type) : null;

  const lastRecordDate = records
    .filter(r => !r.is_system)
    .map(r => r.date || r.deadline_date || r.created_at?.slice(0, 10) || '')
    .sort().reverse()[0] || null;
  const daysSinceLastRecord = lastRecordDate
    ? Math.floor((new Date(today) - new Date(lastRecordDate)) / 86400000)
    : 999;

  return (
    <div
      className="activity-card card mb-2 border-0"
      style={{
        borderLeft: isRealizaci ? `3px solid ${accentColor || '#16a34a'}` : '3px solid transparent',
        borderRadius: 8,
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        opacity: isDragging ? 0.4 : 1,
      }}
    >
      <div className="card-body p-3">

        {/* Řádek 1: Název + product dot */}
        <div className="d-flex align-items-start gap-2 mb-1">
          <div className="fw-semibold text-dark flex-grow-1" style={{ fontSize: 13.5, lineHeight: 1.35 }}>
            {activity.title}
          </div>
          {ptColor && (
            <div
              className="flex-shrink-0 mt-1"
              style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: ptColor }}
              title={ptLabel}
            />
          )}
        </div>

        {/* Řádek 2: Klient */}
        <div className="text-muted mb-1 d-flex align-items-center gap-1" style={{ fontSize: 12 }}>
          {activity.client_name
            ? <><i className="bi bi-person" style={{ fontSize: 11 }} />{activity.client_name}</>
            : <span className="fst-italic">Anonymní lead</span>
          }
        </div>

        {/* Řádek 3: Hodnota (volitelně) */}
        {(activity.value_czk || activity.value_points) && (
          <div className="d-flex gap-2 mb-1" style={{ fontSize: '0.75rem' }}>
            {activity.value_czk && (
              <span className="text-muted">{formatCzk(activity.value_czk)}</span>
            )}
            {activity.value_czk && activity.value_points && (
              <span className="text-muted">·</span>
            )}
            {activity.value_points && (
              <span className="text-muted">{activity.value_points} b.</span>
            )}
          </div>
        )}

        {/* LF substate (V_REALIZACI) */}
        {isRealizaci && activity.lf_substate_label && (
          <div className="d-flex align-items-center gap-1 mb-1 text-success" style={{ fontSize: 11 }}>
            <i className="bi bi-check-circle-fill" />
            <span>{activity.lf_substate_label}</span>
          </div>
        )}

        {/* Nejbližší záznam — hover trigger POUZE zde, position:fixed preview */}
        {nextRecord && nextRecordMeta && (
          <div
            ref={rowRef}
            className="d-flex align-items-center gap-1 mb-1 rounded px-1"
            style={{
              fontSize: 11,
              color: showPreview ? '#495057' : '#868e96',
              backgroundColor: showPreview ? 'rgba(0,0,0,0.04)' : 'transparent',
              transition: 'background-color 0.1s, color 0.1s',
              cursor: onRecordClick ? 'pointer' : 'default',
            }}
            onMouseEnter={handleNextRecordMouseEnter}
            onMouseLeave={handleNextRecordMouseLeave}
            onClick={onRecordClick ? e => { e.stopPropagation(); onRecordClick(nextRecord); } : undefined}
          >
            <i className={`bi ${nextRecordMeta.icon} text-${nextRecordMeta.color}`} />
            <span className="text-truncate flex-grow-1">{nextRecord.title}</span>
            <span className="ms-1 text-nowrap" style={{ color: '#adb5bd' }}>
              {(nextRecord.date || nextRecord.deadline_date || '').split('-').reverse().join('.')}
            </span>
          </div>
        )}

        {/* Warning bez aktivity */}
        {!nextRecord && daysSinceLastRecord > 14 && (
          <div className="mb-1">
            <span className="badge bg-warning text-dark" style={{ fontSize: 10 }}>bez aktivity</span>
          </div>
        )}

        {/* Termín aktivity */}
        {activity.deadline_date && (
          <div className="d-flex align-items-center gap-1 mb-1" style={{ fontSize: 11, color: deadlineOverdue ? '#dc3545' : '#868e96' }}>
            <i className="bi bi-calendar-event" />
            <span>Termín: {activity.deadline_date.split('-').reverse().join('.')}</span>
            {deadlineOverdue && <span className="fw-semibold">(po termínu)</span>}
          </div>
        )}

        {/* Spodní meta řádek */}
        <div className="d-flex align-items-center gap-2 mt-2" style={{ borderTop: '1px solid #f1f3f5', paddingTop: 8 }}>
          <i className={`bi ${srcIcon}`} style={{ fontSize: 12, color: '#868e96' }} title={activity.source} />
          <span className="d-flex align-items-center gap-1" style={{ fontSize: 11, color: checklistColor(done, total) }}>
            <i className="bi bi-check2-square" style={{ fontSize: 11 }} />
            {done}/{total}
          </span>
          {activity.has_lf && (
            <span className="d-flex align-items-center gap-1" style={{ fontSize: 11, color: '#16a34a', fontWeight: 500 }}>
              <i className="bi bi-lightning-charge-fill" style={{ fontSize: 11 }} />
              LF
            </span>
          )}
          {(activity.comments?.filter(c => !c.deleted).length > 0) && (
            <span
              className="d-flex align-items-center gap-1 text-muted"
              style={{ fontSize: '0.72rem' }}
              title={`${activity.comments.filter(c => !c.deleted).length} komentářů`}
            >
              <i className="bi bi-chat-dots" style={{ fontSize: '0.75rem' }} />
              {activity.comments.filter(c => !c.deleted).length}
            </span>
          )}
          {activity.transferred_at && (Date.now() - new Date(activity.transferred_at).getTime() < 86400000) && (
            <span className="badge bg-primary-subtle text-primary border border-primary-subtle" style={{ fontSize: '0.7rem' }}>
              nově
            </span>
          )}
          <div className="flex-grow-1" />
          {showAvatar && owner && (
            <div className="d-flex align-items-center" style={{ gap: assignee ? 2 : 0 }}>
              <div title={`Vlastník: ${owner.name}`}>
                <Avatar advisor={owner} size="sm" />
              </div>
              {assignee && (
                <div
                  title={`Řešitel: ${assignee.name}`}
                  style={{ marginLeft: -6, border: '1.5px solid #fff', borderRadius: '50%' }}
                >
                  <Avatar advisor={assignee} size="sm" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Preview portálovaný přes position:fixed — nelze oříznout žádným overflow */}
      {showPreview && !isDragging && (
        <ActivityHoverPreview record={nextRecord} meta={nextRecordMeta} fixedStyle={previewStyle} />
      )}
    </div>
  );
}
