import { useState, useEffect, useRef } from 'react';
import Badge from '../shared/Badge';
import Avatar from '../shared/Avatar';
import TimelineTab from './TimelineTab';
import ChecklistTab from './ChecklistTab';
import ProduktTab from './ProduktTab';
import CommentThread from './CommentThread';
import ZaznamDetailModal from '../dialogs/ZaznamDetailModal';
import NovyZaznamDialog from '../dialogs/NovyZaznamDialog';
import { SYSTEM_STATES, PRODUCT_TYPES, LEAD_SOURCES, RECORD_TYPES, ADVISORS, MANAGER, SOURCE_ICONS } from '../../data/constants';
import TransferDialog from '../dialogs/TransferDialog';
import DeleteConfirmDialog from '../dialogs/DeleteConfirmDialog';

const ALL_PEOPLE = [MANAGER, ...ADVISORS];

function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.slice(0, 10).split('-');
  return `${d}.${m}.${y}`;
}

function formatRelativeDate(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  const diffMs = new Date() - d;
  const hours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (hours < 24) return `dnes ${d.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' })}`;
  if (diffDays === 1) return 'včera';
  if (diffDays < 7) return `před ${diffDays} dny`;
  return formatDate(isoStr);
}

function InlineEditPanel({ activity, onSave, onCancel }) {
  const [draft, setDraft] = useState({
    title: activity.title || '',
    product_type: activity.product_type || '',
    source: activity.source || '',
    note: activity.note || '',
    value_czk: activity.value_czk ?? '',
    value_points: activity.value_points ?? '',
    deadline_date: activity.deadline_date || '',
  });

  function handleSave() {
    onSave({
      title: draft.title,
      product_type: draft.product_type || null,
      source: draft.source || null,
      note: draft.note || null,
      value_czk: draft.value_czk !== '' ? Number(draft.value_czk) : null,
      value_points: draft.value_points !== '' ? Number(draft.value_points) : null,
      deadline_date: draft.deadline_date || null,
    });
  }

  return (
    <div
      className="border rounded p-3 mb-4"
      style={{ backgroundColor: '#f8f9fa', borderColor: '#dee2e6', borderRadius: 8 }}
    >
      <div className="row g-2 mb-2">
        <div className="col-12">
          <label className="form-label small fw-semibold mb-1">Název aktivity</label>
          <input
            type="text"
            className="form-control form-control-sm"
            value={draft.title}
            onChange={e => setDraft(d => ({ ...d, title: e.target.value }))}
            autoFocus
          />
        </div>
        <div className="col-6">
          <label className="form-label small fw-semibold mb-1">Typ produktu</label>
          <select
            className="form-select form-select-sm"
            value={draft.product_type}
            onChange={e => setDraft(d => ({ ...d, product_type: e.target.value }))}
          >
            <option value="">— nevybráno —</option>
            {PRODUCT_TYPES.map(p => (
              <option key={p.code} value={p.code}>{p.label}</option>
            ))}
          </select>
        </div>
        <div className="col-6">
          <label className="form-label small fw-semibold mb-1">Zdroj leadu</label>
          <select
            className="form-select form-select-sm"
            value={draft.source}
            onChange={e => setDraft(d => ({ ...d, source: e.target.value }))}
          >
            <option value="">— nevybráno —</option>
            {LEAD_SOURCES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="col-12">
          <label className="form-label small fw-semibold mb-1">Poznámka</label>
          <textarea
            className="form-control form-control-sm"
            rows={2}
            value={draft.note}
            onChange={e => setDraft(d => ({ ...d, note: e.target.value }))}
            style={{ resize: 'none' }}
          />
        </div>
        <div className="col-6">
          <label className="form-label small fw-semibold mb-1">Termín aktivity</label>
          <input
            type="date"
            className="form-control form-control-sm"
            value={draft.deadline_date}
            onChange={e => setDraft(d => ({ ...d, deadline_date: e.target.value }))}
          />
        </div>
        <div className="col-6" />
        <div className="col-6">
          <label className="form-label small fw-semibold mb-1">Hodnota OA</label>
          <div className="input-group input-group-sm">
            <input
              type="number"
              className="form-control"
              placeholder="nezadáno"
              min="0"
              value={draft.value_czk}
              onChange={e => setDraft(d => ({ ...d, value_czk: e.target.value }))}
            />
            <span className="input-group-text">Kč</span>
          </div>
        </div>
        <div className="col-6">
          <label className="form-label small fw-semibold mb-1">&nbsp;</label>
          <div className="input-group input-group-sm">
            <input
              type="number"
              className="form-control"
              placeholder="nezadáno"
              min="0"
              value={draft.value_points}
              onChange={e => setDraft(d => ({ ...d, value_points: e.target.value }))}
            />
            <span className="input-group-text">bodů</span>
          </div>
        </div>
      </div>
      <div className="d-flex gap-2">
        <button
          className="btn btn-sm btn-primary"
          onClick={handleSave}
          disabled={!draft.title.trim()}
        >
          Uložit změny
        </button>
        <button className="btn btn-sm btn-outline-secondary" onClick={onCancel}>
          Zrušit
        </button>
      </div>
    </div>
  );
}

function ActivitySidebar({ activity, onUpdate, disabled, onTransferClick, onAssignClick, currentUser }) {
  const today = new Date().toISOString().slice(0, 10);
  const records = activity.records || [];
  const futureRecords = records
    .filter(r => !r.is_system && (r.date || r.deadline_date) >= today)
    .sort((a, b) => (a.date || a.deadline_date || '').localeCompare(b.date || b.deadline_date || ''));
  const nextRecord = futureRecords[0] || null;
  const nextRecordMeta = nextRecord ? RECORD_TYPES.find(r => r.code === nextRecord.type) : null;

  return (
    <div className="d-flex flex-column gap-3">
      <div>
        <div className="text-muted small text-uppercase fw-semibold mb-1" style={{ fontSize: 10, letterSpacing: '0.06em' }}>Klient</div>
        <div className="d-flex align-items-center gap-1 mb-1">
          <i className="bi bi-person-circle text-primary flex-shrink-0" />
          <input
            type="text"
            className="form-control form-control-sm border-0 ps-1 bg-transparent"
            style={{ fontSize: 14 }}
            value={activity.client_name || ''}
            disabled={disabled}
            placeholder="Anonymní lead"
            onChange={e => onUpdate({ client_name: e.target.value || null })}
          />
        </div>
        {activity.client_card_id && (
          <a
            href={`/klient/${activity.client_card_id}?name=${encodeURIComponent(activity.client_name || '')}`}
            target="_blank"
            rel="noreferrer"
            className="small text-primary d-flex align-items-center gap-1 text-decoration-none"
            onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
            onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
          >
            <i className="bi bi-person-badge" />Karta klienta #{activity.client_card_id}
            <i className="bi bi-box-arrow-up-right ms-1" style={{ fontSize: '0.7rem' }} />
          </a>
        )}
      </div>

      {activity.owner_name && (
        <div>
          <div className="text-muted small text-uppercase fw-semibold mb-1" style={{ fontSize: 10, letterSpacing: '0.06em' }}>Vlastník</div>
          <div className="d-flex align-items-center gap-2">
            <Avatar advisor={{
              name: activity.owner_name,
              initials: activity.owner_initials,
              color: activity.owner_color,
            }} size="sm" />
            <span className="small flex-grow-1">{activity.owner_name}</span>
            {onTransferClick && !disabled && (
              <button
                className="btn btn-sm btn-link text-muted p-0"
                style={{ fontSize: '0.78rem' }}
                onClick={onTransferClick}
              >
                Předat
              </button>
            )}
          </div>
          {activity.created_by_name && activity.created_by_id !== activity.owner_id && (
            <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
              Založil/a: {activity.created_by_name}
            </div>
          )}
        </div>
      )}

      {activity.assignee_name && (
        <div>
          <div className="text-muted small text-uppercase fw-semibold mb-1" style={{ fontSize: 10, letterSpacing: '0.06em' }}>Řešitel</div>
          <div className="d-flex align-items-center gap-2">
            <Avatar advisor={{
              name: activity.assignee_name,
              initials: activity.assignee_initials,
              color: activity.assignee_color,
            }} size="sm" />
            <span className="small flex-grow-1">{activity.assignee_name}</span>
            {onAssignClick && !disabled && (
              <button
                className="btn btn-sm btn-link text-muted p-0"
                style={{ fontSize: '0.78rem' }}
                onClick={onAssignClick}
              >
                Přiřadit
              </button>
            )}
          </div>
          {activity.assignee_id === activity.owner_id ? (
            <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
              Shodný s vlastníkem
            </div>
          ) : (
            <div className="text-primary mt-1" style={{ fontSize: '0.72rem' }}>
              <i className="bi bi-info-circle me-1" />
              Liší se od vlastníka
            </div>
          )}
        </div>
      )}


      <div>
        <div className="text-muted small text-uppercase fw-semibold mb-1" style={{ fontSize: 10, letterSpacing: '0.06em' }}>Zdroj leadu</div>
        <div className="d-flex align-items-center gap-2">
          <i className={`bi ${SOURCE_ICONS[activity.source] || 'bi-question-circle'} text-muted`} style={{ fontSize: 13 }} />
          <span className="small">{activity.source || '—'}</span>
        </div>
      </div>

      {activity.deadline_date && (
        <div>
          <div className="text-muted small text-uppercase fw-semibold mb-1" style={{ fontSize: 10, letterSpacing: '0.06em' }}>Termín aktivity</div>
          <div className="d-flex align-items-center gap-2">
            <i className={`bi bi-calendar-event ${activity.deadline_date < today ? 'text-danger' : 'text-muted'}`} style={{ fontSize: 13 }} />
            <span className={`small ${activity.deadline_date < today ? 'text-danger fw-semibold' : ''}`}>
              {formatDate(activity.deadline_date)}{activity.deadline_date < today ? ' (po termínu)' : ''}
            </span>
          </div>
        </div>
      )}

      {nextRecord && nextRecordMeta && (
        <div>
          <div className="text-muted small text-uppercase fw-semibold mb-1" style={{ fontSize: 10, letterSpacing: '0.06em' }}>Nejbližší aktivita</div>
          <div className="d-flex align-items-center gap-2">
            <i className={`bi ${nextRecordMeta.icon} text-${nextRecordMeta.color}`} style={{ fontSize: 13 }} />
            <span className="small text-truncate">{nextRecord.title}</span>
            <span className="text-muted small text-nowrap ms-auto">{formatDate(nextRecord.date || nextRecord.deadline_date)}</span>
          </div>
        </div>
      )}

      {activity.has_lf && (
        <div>
          <div className="text-muted small text-uppercase fw-semibold mb-1" style={{ fontSize: 10, letterSpacing: '0.06em' }}>
            LegalFlow <span className="badge bg-success ms-1">{activity.lf_count}</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-check-circle-fill text-success" />
            <span className="small">{activity.lf_substate_label ?? 'Sjednáno'}</span>
          </div>
        </div>
      )}

      <div className="border-top pt-2 mt-1">
        <div className="text-muted" style={{ fontSize: 11 }}>
          <div>Vytvořeno: {formatDate(activity.created_at)}</div>
          <div>Upraveno: {formatRelativeDate(activity.updated_at)}</div>
          <div className="mt-1">ID: <span className="font-monospace">{activity.id}</span></div>
        </div>
      </div>
    </div>
  );
}

function StateProgressBar({ systemState, onChangeState, disabled }) {
  const currentIdx = SYSTEM_STATES.findIndex(s => s.code === systemState);

  return (
    <div className="d-flex align-items-start w-100" style={{ gap: 0 }}>
      {SYSTEM_STATES.flatMap((state, idx) => {
        const isCompleted = idx < currentIdx;
        const isCurrent = idx === currentIdx;
        const isRealizaci = state.code === 'V_REALIZACI';
        const canClick = !disabled && !isCurrent && !isRealizaci;

        const step = (
          <div
            key={`step-${state.code}`}
            className="d-flex flex-column align-items-center"
            style={{ flexShrink: 0, cursor: canClick ? 'pointer' : 'default' }}
            onClick={() => canClick && onChangeState(state.code)}
            title={isRealizaci && !isCurrent ? 'Stav "V realizaci" se nastavuje tlačítkem Sjednat' : ''}
          >
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              backgroundColor: isCurrent ? state.accent : isCompleted ? state.accent + '28' : '#f1f3f5',
              border: `2px solid ${isCurrent || isCompleted ? state.accent : '#dee2e6'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700,
              color: isCurrent ? '#fff' : isCompleted ? state.accent : '#adb5bd',
              transition: 'all 0.15s',
            }}>
              {isCompleted
                ? <i className="bi bi-check2" style={{ fontSize: 12 }} />
                : <span>{idx + 1}</span>
              }
            </div>
            <span style={{
              fontSize: 10, marginTop: 5,
              color: isCurrent ? state.accent : isCompleted ? '#6c757d' : '#adb5bd',
              fontWeight: isCurrent ? 700 : 400,
              whiteSpace: 'nowrap',
              textAlign: 'center',
            }}>
              {state.label}
            </span>
          </div>
        );

        if (idx === SYSTEM_STATES.length - 1) return [step];

        const connector = (
          <div
            key={`line-${state.code}`}
            style={{
              flex: 1, height: 2, marginTop: 13,
              backgroundColor: isCompleted ? state.accent : '#dee2e6',
              transition: 'background-color 0.15s',
              minWidth: 12,
            }}
          />
        );

        return [step, connector];
      })}
    </div>
  );
}

export default function ActivityDetailPage({
  activity,
  onClose,
  onSjednat,
  onDuplikovat,
  onArchivovat,
  onUpdate,
  onAddRecord,
  onShowToast,
  onToggleChecklistItem,
  onExcludeChecklistItem,
  onAddCustomChecklistItem,
  onGenerateFollowupTasks,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onTransfer,
  onAssign,
  clients,
  onCopyClientCard,
  onDelete,
  onRestore,
  currentUser,
  currentRole,
  getEffectiveColor,
  initialRecord,
}) {
  const [editMode, setEditMode] = useState(false);
  const [showProdukt, setShowProdukt] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(initialRecord ?? null);
  const [editingRecord, setEditingRecord] = useState(null);
  const menuRef = useRef(null);
  const timelineRef = useRef(null);
  const isManager = currentRole === 'manager';
  const isOtherAdvisor = false; // G3: manažer má plný edit podřízených
  const disabled = false;
  const canTransfer = true;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if (initialRecord) {
      setSelectedRecord(initialRecord);
      setTimeout(() => timelineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
    }
  }, [initialRecord]);

  function handleCompleteTask(recordId) {
    const updated = (activity.records || []).map(r =>
      r.id === recordId ? { ...r, task_status: 'DONE' } : r
    );
    onUpdate({ records: updated });
    setSelectedRecord(prev => prev ? { ...prev, task_status: 'DONE' } : prev);
  }

  function handleEditRecord(record) {
    setSelectedRecord(null);
    setEditingRecord(record);
  }

  function handleEditRecordSave(record, andOpen) {
    const updatedRecords = (activity.records || []).map(r =>
      r.id === record.id ? record : r
    );
    onUpdate({ records: updatedRecords });
    setEditingRecord(null);
    if (andOpen) {
      setSelectedRecord(record);
    } else if (onShowToast) {
      onShowToast('Záznam aktualizován.');
    }
  }

  function handleEditSave(data) {
    onUpdate(data);
    setEditMode(false);
  }

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    }
    if (showMenu) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  const commentCount = activity.comments?.filter(c => !c.deleted).length ?? 0;

  return (
    <div style={{ backgroundColor: 'white', borderRadius: 12, padding: '1.5rem 2rem', minHeight: 'calc(100vh - 100px)' }}>

      {/* Breadcrumb + zpět */}
      <div className="mb-3">
        <button
          className="btn btn-sm btn-link text-muted px-0 text-decoration-none d-flex align-items-center gap-1"
          style={{ fontSize: 13 }}
          onClick={onClose}
        >
          <i className="bi bi-arrow-left" />
          Zpět na nástěnku
        </button>
      </div>

      {/* Header */}
      <div className="d-flex align-items-start justify-content-between mb-2 gap-3">
        <div className="flex-grow-1">
          <h4 className="fw-bold mb-1" style={{ fontSize: 22 }}>{activity.title}</h4>
          <div className="d-flex align-items-center gap-2 flex-wrap" style={{ fontSize: 12 }}>
            {activity.product_type && <Badge type="product" code={activity.product_type} />}
            <span className="text-muted">·</span>
            <span className="text-muted">{activity.source}</span>
            <span className="text-muted">·</span>
            <span className="text-muted">Upraveno {formatRelativeDate(activity.updated_at)}</span>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          <button
            className={`btn btn-sm ${editMode ? 'btn-secondary' : 'btn-outline-secondary'}`}
            onClick={() => setEditMode(v => !v)}
            disabled={disabled}
            title={disabled ? 'Manažer nemůže editovat aktivity poradce' : 'Upravit aktivitu'}
          >
            <i className="bi bi-pencil-square me-1" />Upravit
          </button>

          <button
            className="btn btn-primary btn-sm"
            onClick={onSjednat}
            disabled={disabled || activity.system_state === 'V_REALIZACI'}
            title={disabled ? 'Manažer nemůže editovat aktivity poradce' : ''}
          >
            <i className="bi bi-arrow-right-circle me-1" />Sjednat
          </button>

          <div ref={menuRef} style={{ position: 'relative' }}>
            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setShowMenu(v => !v)}
              title="Další akce"
            >
              <i className="bi bi-three-dots" />
            </button>
            {showMenu && (
              <div
                className="card shadow border-0 py-1"
                style={{ position: 'absolute', right: 0, top: 'calc(100% + 4px)', zIndex: 9999, minWidth: 180, borderRadius: 8 }}
              >
                <button
                  className="btn btn-link text-start text-dark text-decoration-none px-3 py-2 d-flex align-items-center gap-2"
                  style={{ fontSize: 13, whiteSpace: 'nowrap' }}
                  onClick={() => { setShowMenu(false); setShowProdukt(true); }}
                >
                  <i className="bi bi-box-seam text-muted" />Nastavit produkt
                </button>
                <button
                  className="btn btn-link text-start text-dark text-decoration-none px-3 py-2 d-flex align-items-center gap-2"
                  style={{ fontSize: 13, whiteSpace: 'nowrap' }}
                  onClick={() => { setShowMenu(false); onDuplikovat(); }}
                >
                  <i className="bi bi-copy text-muted" />Duplikovat
                </button>
                <button
                  className="btn btn-link text-start text-dark text-decoration-none px-3 py-2 d-flex align-items-center gap-2"
                  style={{ fontSize: 13, whiteSpace: 'nowrap' }}
                  onClick={() => { setShowMenu(false); setShowTransfer(true); }}
                  disabled={!canTransfer}
                >
                  <i className="bi bi-person-arrow-up text-muted" />Předat aktivitu
                </button>
                <button
                  className="btn btn-link text-start text-dark text-decoration-none px-3 py-2 d-flex align-items-center gap-2"
                  style={{ fontSize: 13, whiteSpace: 'nowrap' }}
                  onClick={() => { setShowMenu(false); setShowAssign(true); }}
                  disabled={!onAssign}
                >
                  <i className="bi bi-person-check text-muted" />Přiřadit řešitele
                </button>
                <button
                  className="btn btn-link text-start text-danger text-decoration-none px-3 py-2 d-flex align-items-center gap-2"
                  style={{ fontSize: 13, whiteSpace: 'nowrap' }}
                  onClick={() => { setShowMenu(false); onArchivovat(); }}
                  disabled={disabled}
                >
                  <i className="bi bi-archive" />Archivovat
                </button>
                {onDelete && (
                  <>
                    <hr className="my-1 mx-2" />
                    <button
                      className="btn btn-link text-start text-danger text-decoration-none px-3 py-2 d-flex align-items-center gap-2"
                      style={{ fontSize: 13, whiteSpace: 'nowrap' }}
                      onClick={() => { setShowMenu(false); setShowDelete(true); }}
                    >
                      <i className="bi bi-trash" />Smazat aktivitu
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Manager notice */}
      {isOtherAdvisor && (
        <div className="alert alert-warning py-1 px-3 mb-3 rounded small">
          <i className="bi bi-eye me-1" />
          Manažer nemůže editovat aktivity poradce — pouze prohlížení.
        </div>
      )}

      {/* Archivní banner */}
      {activity.archive_status && (
        <div className="alert alert-secondary d-flex align-items-center justify-content-between py-2 mb-3">
          <span className="small">
            <i className="bi bi-archive me-1" />
            Archivováno: {activity.archive_status === 'LOSS' ? 'Prohra' : activity.archive_status === 'WIN' ? 'Výhra' : 'Jiné'}
            {activity.archive_reason ? ` — ${activity.archive_reason}` : ''}
          </span>
          {onRestore && (
            <button className="btn btn-sm btn-primary ms-3" onClick={() => { onRestore(activity.id); onClose(); }}>
              <i className="bi bi-arrow-up-circle me-1" />Obnovit
            </button>
          )}
        </div>
      )}

      {/* Inline edit panel */}
      {editMode && (
        <InlineEditPanel
          activity={activity}
          onSave={handleEditSave}
          onCancel={() => setEditMode(false)}
        />
      )}

      {/* Stavová lišta */}
      <div className="mb-4 mt-3">
        <StateProgressBar
          systemState={activity.system_state}
          onChangeState={(newState) => onUpdate({ system_state: newState })}
          disabled={disabled}
        />
      </div>

      <div className="row g-3">

        {/* Sloupec 1: Checklist */}
        <div className="col-lg-5">
          <div className="d-flex align-items-center gap-2 mb-2">
            <h6 className="fw-semibold mb-0" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#495057' }}>
              Checklist
            </h6>
            <span
              className={`badge bg-${
                activity.checklist_progress.total === 0 ? 'secondary' :
                activity.checklist_progress.done === activity.checklist_progress.total ? 'success' :
                activity.checklist_progress.done / activity.checklist_progress.total >= 0.5 ? 'warning' : 'secondary'
              }`}
              style={{ fontSize: 10 }}
            >
              {activity.checklist_progress.done}/{activity.checklist_progress.total}
            </span>
          </div>
          <ChecklistTab
            activity={activity}
            onToggleChecklistItem={onToggleChecklistItem}
            onExcludeChecklistItem={onExcludeChecklistItem}
            onAddCustomChecklistItem={onAddCustomChecklistItem}
            onGenerateFollowupTasks={onGenerateFollowupTasks}
            onUpdateChecklist={(newChecklist, newSource) => {
              const upd = { checklist: newChecklist };
              if (newSource) upd.checklist_source = newSource;
              onUpdate(upd);
            }}
            getEffectiveColor={getEffectiveColor}
          />
        </div>

        {/* Sloupec 2: Časová osa (kompaktní) */}
        <div className="col-lg-4" ref={timelineRef} style={{ borderLeft: '1px solid #e9ecef', paddingLeft: '1rem', overflow: 'hidden' }}>
          <h6 className="fw-semibold mb-2" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#495057' }}>
            Časová osa
          </h6>
          <TimelineTab
            activity={activity}
            onUpdate={onUpdate}
            onAddRecord={onAddRecord}
            onShowToast={onShowToast}
            onSelectRecord={setSelectedRecord}
          />
        </div>

        {/* Sloupec 3: Metadata + Komentáře */}
        <div className="col-lg-3" style={{ borderLeft: '1px solid #e9ecef', paddingLeft: '1rem' }}>
          <ActivitySidebar
            activity={activity}
            onUpdate={onUpdate}
            disabled={disabled}
            onTransferClick={canTransfer ? () => setShowTransfer(true) : null}
            onAssignClick={onAssign ? () => setShowAssign(true) : null}
            currentUser={currentUser}
          />

          <div className="border-top mt-3 pt-3">
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="fw-semibold text-uppercase text-muted" style={{ fontSize: '0.7rem', letterSpacing: '0.06em' }}>
                Komentáře
              </span>
              {commentCount > 0 && (
                <span className="badge bg-secondary" style={{ fontSize: '0.65rem' }}>{commentCount}</span>
              )}
            </div>
            <CommentThread
              activity={activity}
              currentUser={currentUser}
              onAdd={onAddComment}
              onEdit={onEditComment}
              onDelete={onDeleteComment}
              maxListHeight={260}
            />
          </div>
        </div>

      </div>

      {/* Produkt modal */}
      {showProdukt && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowProdukt(false); }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header py-2 px-3">
                <h6 className="modal-title fw-semibold mb-0 d-flex align-items-center gap-2">
                  <i className="bi bi-box-seam text-muted" />
                  Nastavení produktu
                </h6>
                <button className="btn-close btn-sm" onClick={() => setShowProdukt(false)} />
              </div>
              <div className="modal-body p-3">
                <ProduktTab activity={activity} onUpdate={onUpdate} />
              </div>
              <div className="modal-footer py-2 px-3">
                <button className="btn btn-sm btn-primary" onClick={() => setShowProdukt(false)}>Hotovo</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedRecord && (
        <ZaznamDetailModal
          record={selectedRecord}
          activity={activity}
          onClose={() => setSelectedRecord(null)}
          onCompleteTask={handleCompleteTask}
          onEdit={handleEditRecord}
        />
      )}

      <NovyZaznamDialog
        show={!!editingRecord}
        editRecord={editingRecord}
        onHide={() => setEditingRecord(null)}
        onSave={handleEditRecordSave}
        activity={activity}
      />

      {showTransfer && onTransfer && (
        <TransferDialog
          show={showTransfer}
          onHide={() => setShowTransfer(false)}
          activity={activity}
          currentUser={currentUser}
          clients={clients}
          onCopyClientCard={onCopyClientCard}
          mode="owner"
          onTransfer={(data) => {
            onTransfer(data, currentUser);
            if (onShowToast) onShowToast('Aktivita předána ✓', 'success');
          }}
        />
      )}

      {showAssign && onAssign && (
        <TransferDialog
          show={showAssign}
          onHide={() => setShowAssign(false)}
          activity={activity}
          currentUser={currentUser}
          clients={clients}
          onCopyClientCard={onCopyClientCard}
          mode="assignee"
          onAssign={(data) => {
            onAssign(data, currentUser);
            if (onShowToast) onShowToast('Řešitel přiřazen ✓', 'success');
          }}
        />
      )}

      {showDelete && onDelete && (
        <DeleteConfirmDialog
          show={showDelete}
          onHide={() => setShowDelete(false)}
          activity={activity}
          onDelete={(id) => {
            onDelete(id);
            if (onShowToast) onShowToast('Aktivita smazána', 'danger');
            onClose();
          }}
        />
      )}
    </div>
  );
}
