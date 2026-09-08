import { useState } from 'react';
import { RECORD_TYPES, ADVISORS, MANAGER } from '../../data/constants';
import NovyZaznamDialog from '../dialogs/NovyZaznamDialog';
import ChecklistCompleteBadge from '../shared/ChecklistCompleteBadge';

const ALL_PEOPLE = [MANAGER, ...ADVISORS];

function getRecordTypeMeta(code) {
  return RECORD_TYPES.find(r => r.code === code) || RECORD_TYPES.find(r => r.code === 'NOTE');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}.${m}.${y}`;
}

function formatRelativeDate(isoStr) {
  if (!isoStr) return '';
  const diffDays = Math.floor((new Date() - new Date(isoStr)) / 86400000);
  if (diffDays === 0) return 'dnes';
  if (diffDays === 1) return 'včera';
  if (diffDays < 7) return `před ${diffDays} dny`;
  return formatDate(isoStr.slice(0, 10));
}

function formatDateTime(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  const time = d.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });
  const diffDays = Math.floor((new Date() - d) / 86400000);
  if (diffDays === 0) return `dnes ${time}`;
  if (diffDays === 1) return `včera ${time}`;
  if (diffDays < 7) return `před ${diffDays} dny, ${time}`;
  return `${formatDate(isoStr.slice(0, 10))} ${time}`;
}

function isOverdue(record) {
  if (record.type !== 'TASK' || record.task_status !== 'OPEN') return false;
  const today = new Date().toISOString().slice(0, 10);
  return record.deadline_date && record.deadline_date < today;
}

function PersonAvatar({ userId, size = 22 }) {
  const person = ALL_PEOPLE.find(p => p.id === userId);
  if (!person) return null;
  return (
    <div
      className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
      style={{ width: size, height: size, backgroundColor: person.color, fontSize: size * 0.38 }}
      title={person.name}
    >
      {person.initials}
    </div>
  );
}

function OwnerChangedItem({ record }) {
  const transferredBy = record.created_by ? ALL_PEOPLE.find(p => p.id === record.created_by) : null;
  return (
    <div className="d-flex gap-2 mb-3 p-2 rounded opacity-75">
      <i className="bi bi-person-arrow-up text-muted mt-1 flex-shrink-0" style={{ fontSize: 15 }} />
      <div className="flex-grow-1 min-w-0">
        <div className="d-flex justify-content-between align-items-start gap-1">
          <div className="small">
            <strong>{record.from_owner_name}</strong>
            {' → '}
            <strong>{record.to_owner_name}</strong>
          </div>
          <span className="text-muted flex-shrink-0 ms-2" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>
            {formatDateTime(record.created_at)}
          </span>
        </div>
        {transferredBy && (
          <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
            Předal/a: {transferredBy.name}
          </div>
        )}
        {record.note && (
          <div className="text-muted mt-1 fst-italic" style={{ fontSize: '0.8rem' }}>
            "{record.note}"
          </div>
        )}
      </div>
    </div>
  );
}

function AssigneeChangedItem({ record }) {
  const changedBy = record.created_by ? ALL_PEOPLE.find(p => p.id === record.created_by) : null;
  return (
    <div className="d-flex gap-2 mb-3 p-2 rounded opacity-75">
      <i className="bi bi-person-check text-muted mt-1 flex-shrink-0" style={{ fontSize: 15 }} />
      <div className="flex-grow-1 min-w-0">
        <div className="d-flex justify-content-between align-items-start gap-1">
          <div className="small">
            <strong>{record.from_assignee_name}</strong>
            {' → '}
            <strong>{record.to_assignee_name}</strong>
          </div>
          <span className="text-muted flex-shrink-0 ms-2" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>
            {formatDateTime(record.created_at)}
          </span>
        </div>
        {changedBy && (
          <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
            Přiřadil/a: {changedBy.name}
          </div>
        )}
        {record.note && (
          <div className="text-muted mt-1 fst-italic" style={{ fontSize: '0.8rem' }}>
            "{record.note}"
          </div>
        )}
      </div>
    </div>
  );
}

function ClientCreatedItem({ record }) {
  return (
    <div className="d-flex gap-2 mb-3 p-2 rounded opacity-75">
      <i className="bi bi-person-plus text-success mt-1 flex-shrink-0" style={{ fontSize: 15 }} />
      <div className="flex-grow-1 min-w-0">
        <div className="small">{record.title}</div>
        <div className="text-muted" style={{ fontSize: '0.72rem' }}>
          {formatDateTime(record.created_at)}
        </div>
      </div>
    </div>
  );
}

function RecordItem({ record, onComplete, onToast, onSelect }) {
  const [menuOpen, setMenuOpen] = useState(false);

  if (record.type === 'OWNER_CHANGED') return <OwnerChangedItem record={record} />;
  if (record.type === 'ASSIGNEE_CHANGED') return <AssigneeChangedItem record={record} />;
  if (record.type === 'CLIENT_CREATED') return <ClientCreatedItem record={record} />;

  const meta = getRecordTypeMeta(record.type);
  const overdue = isOverdue(record);
  const isSystem = record.is_system;

  const dateLabel = record.deadline_date || record.date || '';
  const timeLabel = record.time_start || record.deadline_time || '';

  const assigneePerson = record.assignee_id ? ALL_PEOPLE.find(p => p.id === record.assignee_id) : null;
  const assignerPerson = record.assigner_id ? ALL_PEOPLE.find(p => p.id === record.assigner_id) : null;
  const showAssigneeDiff = assigneePerson && assignerPerson && record.assignee_id !== record.created_by;

  return (
    <div
      className={`d-flex gap-3 mb-3 p-2 rounded ${isSystem ? 'opacity-50' : ''}`}
      style={{
        borderLeft: overdue ? '3px solid #dc3545' : '3px solid transparent',
        background: overdue ? '#fff5f5' : 'transparent',
      }}
    >
      {/* Icon */}
      {isSystem
        ? <i className="bi bi-arrow-repeat text-secondary mt-1 flex-shrink-0" style={{ fontSize: 15 }} />
        : <i className={`bi ${meta.icon} text-${meta.color} mt-1 flex-shrink-0`} style={{ fontSize: 15 }} />
      }

      <div className="flex-grow-1 min-w-0">
        <div className="d-flex justify-content-between align-items-start gap-1">
          <span
            className="fw-semibold small text-truncate"
            style={{ cursor: onSelect ? 'pointer' : 'default', color: onSelect ? '#0d6efd' : undefined }}
            onClick={onSelect ? () => onSelect(record) : undefined}
          >
            {record.title}
          </span>

          {/* Date + 3-dot menu */}
          <div className="d-flex align-items-center gap-1 flex-shrink-0 ms-2">
            <span className="text-muted" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>
              {formatDate(dateLabel)}{timeLabel ? ` ${timeLabel}` : ''}
            </span>
            {!isSystem && (
              <div style={{ position: 'relative' }}>
                <button
                  className="btn btn-sm btn-link text-muted p-0 lh-1"
                  style={{ fontSize: 14 }}
                  onClick={e => { e.stopPropagation(); setMenuOpen(o => !o); }}
                >
                  <i className="bi bi-three-dots-vertical" />
                </button>
                {menuOpen && (
                  <>
                    <div
                      style={{ position: 'fixed', inset: 0, zIndex: 999 }}
                      onClick={() => setMenuOpen(false)}
                    />
                    <ul
                      className="dropdown-menu show shadow-sm"
                      style={{ position: 'absolute', right: 0, top: '100%', zIndex: 1000, fontSize: 13, minWidth: 150 }}
                    >
                      {onSelect && (
                        <li>
                          <button className="dropdown-item" onClick={() => { setMenuOpen(false); onSelect(record); }}>
                            <i className="bi bi-pencil me-2" />Otevřít detail
                          </button>
                        </li>
                      )}
                      <li>
                        <button className="dropdown-item text-danger" onClick={() => { setMenuOpen(false); onToast('Smazání záznamu — připravuje se'); }}>
                          <i className="bi bi-trash me-2" />Smazat
                        </button>
                      </li>
                    </ul>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* TASK: status badge + checkbox */}
        {record.type === 'TASK' && !isSystem && (
          <div className="d-flex align-items-center gap-2 mt-1">
            {record.task_status === 'DONE'
              ? <span className="badge bg-success" style={{ fontSize: 10 }}>Hotový</span>
              : <span className={`badge ${overdue ? 'bg-danger' : 'bg-secondary'}`} style={{ fontSize: 10 }}>{overdue ? 'Po termínu' : 'Otevřený'}</span>
            }
            {record.task_status !== 'DONE' && (
              <button
                className="btn btn-sm btn-outline-success py-0 px-1"
                style={{ fontSize: 11 }}
                onClick={() => onComplete(record.id)}
                title="Označit jako hotový"
              >
                <i className="bi bi-check2 me-1" />Splnit
              </button>
            )}
          </div>
        )}

        {/* Assignee ≠ creator */}
        {showAssigneeDiff && (
          <div className="d-flex align-items-center gap-1 mt-1">
            <span className="text-muted" style={{ fontSize: 11 }}>Řešitel:</span>
            <PersonAvatar userId={record.assignee_id} size={16} />
            <span className="text-muted" style={{ fontSize: 11 }}>{assigneePerson.name}</span>
          </div>
        )}

        {/* Checklist splněn badge — STATE_CHANGE */}
        {record.type === 'STATE_CHANGE' && record.checklist_was_complete && (
          <div className="mt-1">
            <ChecklistCompleteBadge done={1} total={1} />
          </div>
        )}

        {/* Note */}
        {record.note && <div className="text-muted mt-1" style={{ fontSize: 12 }}>{record.note}</div>}

        {/* Author avatar */}
        {record.created_by && (
          <div className="d-flex align-items-center gap-1 mt-1">
            <PersonAvatar userId={record.created_by} size={16} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function TimelineTab({ activity, onUpdate, onAddRecord, onShowToast, onSelectRecord }) {
  const [showDialog, setShowDialog] = useState(false);
  const [filter, setFilter] = useState('ALL');

  const records = activity.records || [];

  const filtered = records.filter(r => {
    if (filter === 'RECORDS') return !r.is_system;
    if (filter === 'SYSTEM') return r.is_system;
    return true;
  });

  function handleComplete(recordId) {
    const updated = records.map(r => r.id === recordId ? { ...r, task_status: 'DONE' } : r);
    onUpdate({ records: updated });
  }

  function handleSave(record, andOpen) {
    onAddRecord(activity.id, record);
    setShowDialog(false);
    if (andOpen && onSelectRecord) {
      onSelectRecord(record);
    } else if (onShowToast) {
      onShowToast('Záznam uložen.');
    }
  }

  function handleToast(msg) {
    if (onShowToast) onShowToast(msg);
  }

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-3 gap-2">
        {/* Filter */}
        <div className="btn-group btn-group-sm flex-shrink-0" role="group">
          {[['ALL', 'Vše'], ['RECORDS', 'Záznamy'], ['SYSTEM', 'Změny']].map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              className={`btn btn-outline-secondary ${filter === val ? 'active' : ''}`}
              onClick={() => setFilter(val)}
            >
              {lbl}
            </button>
          ))}
        </div>

        <button className="btn btn-sm btn-primary flex-shrink-0" onClick={() => setShowDialog(true)}>
          <i className="bi bi-plus-lg me-1" />Nový záznam
        </button>
      </div>

      {filtered.length === 0 && (
        <p className="text-muted small">Žádné záznamy.</p>
      )}

      <div>
        {filtered.map(record => (
          <RecordItem
            key={record.id}
            record={record}
            onComplete={handleComplete}
            onToast={handleToast}
            onSelect={!record.is_system ? onSelectRecord : undefined}
          />
        ))}
      </div>

      <NovyZaznamDialog
        show={showDialog}
        onHide={() => setShowDialog(false)}
        onSave={handleSave}
        activity={activity}
      />
    </div>
  );
}
