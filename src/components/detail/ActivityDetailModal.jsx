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

const ALL_PEOPLE = [MANAGER, ...ADVISORS];

function formatDate(dateStr) {
  if (!dateStr) return '';
  const s = dateStr.slice(0, 10);
  const [y, m, d] = s.split('-');
  return `${d}.${m}.${y}`;
}

function formatRelativeDate(isoStr) {
  if (!isoStr) return '';
  const diffDays = Math.floor((new Date() - new Date(isoStr)) / 86400000);
  if (diffDays === 0) return 'dnes';
  if (diffDays === 1) return 'včera';
  if (diffDays < 7) return `před ${diffDays} dny`;
  return formatDate(isoStr);
}

function ActivitySidebar({ activity, onUpdate, disabled }) {
  const today = new Date().toISOString().slice(0, 10);
  const records = activity.records || [];
  const futureRecords = records
    .filter(r => !r.is_system && (r.date || r.deadline_date) >= today)
    .sort((a, b) => (a.date || a.deadline_date || '').localeCompare(b.date || b.deadline_date || ''));
  const nextRecord = futureRecords[0] || null;
  const nextRecordMeta = nextRecord ? RECORD_TYPES.find(r => r.code === nextRecord.type) : null;

  const advisor = ALL_PEOPLE.find(p => p.id === activity.advisor_id);

  return (
    <div className="d-flex flex-column gap-4">

      {/* Klient — editovatelný */}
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
          <a href="#" className="small text-primary d-flex align-items-center gap-1" onClick={e => e.preventDefault()}>
            <i className="bi bi-person-badge" />Karta klienta #{activity.client_card_id}
          </a>
        )}
      </div>

      {/* Poradce */}
      {advisor && (
        <div>
          <div className="text-muted small text-uppercase fw-semibold mb-1" style={{ fontSize: 10, letterSpacing: '0.06em' }}>Poradce</div>
          <div className="d-flex align-items-center gap-2">
            <Avatar advisor={advisor} size="sm" />
            <span className="small">{advisor.name}</span>
          </div>
        </div>
      )}

      {/* Zdroj */}
      <div>
        <div className="text-muted small text-uppercase fw-semibold mb-1" style={{ fontSize: 10, letterSpacing: '0.06em' }}>Zdroj leadu</div>
        <div className="d-flex align-items-center gap-2">
          <i className={`bi ${SOURCE_ICONS[activity.source] || 'bi-question-circle'} text-muted`} style={{ fontSize: 13 }} />
          <span className="small">{activity.source || '—'}</span>
        </div>
      </div>

      {/* Nejbližší aktivita */}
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

      {/* LegalFlow */}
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

      {/* Metadata */}
      <div className="border-top pt-3 mt-1">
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
    <div className="d-flex align-items-start w-100 mb-4" style={{ gap: 0 }}>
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
              flex: 1,
              height: 2,
              marginTop: 13,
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

function DetailTab({ activity, onUpdate, disabled }) {
  return (
    <div>
      <div className="mb-3">
        <label className="form-label small fw-semibold">Název aktivity</label>
        <input
          type="text"
          className="form-control form-control-sm"
          value={activity.title}
          disabled={disabled}
          onChange={e => onUpdate({ title: e.target.value })}
        />
      </div>

      <div className="row g-2 mb-3">
        <div className="col-6">
          <label className="form-label small fw-semibold">Typ produktu</label>
          <select
            className="form-select form-select-sm"
            value={activity.product_type || ''}
            disabled={disabled}
            onChange={e => onUpdate({ product_type: e.target.value || null })}
          >
            <option value="">— nevybráno —</option>
            {PRODUCT_TYPES.map(p => (
              <option key={p.code} value={p.code}>{p.label}</option>
            ))}
          </select>
        </div>
        <div className="col-6">
          <label className="form-label small fw-semibold">Zdroj leadu</label>
          <select
            className="form-select form-select-sm"
            value={activity.source || ''}
            disabled={disabled}
            onChange={e => onUpdate({ source: e.target.value })}
          >
            {LEAD_SOURCES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-3">
        <label className="form-label small fw-semibold">Poznámka</label>
        <textarea
          className="form-control form-control-sm"
          rows={3}
          value={activity.note || ''}
          disabled={disabled}
          onChange={e => onUpdate({ note: e.target.value })}
        />
      </div>

      <div className="mb-3">
        <label className="form-label small fw-semibold text-uppercase text-muted"
          style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}>
          Hodnota OA
        </label>
        <div className="row g-2">
          <div className="col-6">
            <div className="input-group input-group-sm">
              <input
                type="number"
                className="form-control"
                placeholder="nezadáno"
                min="0"
                disabled={disabled}
                value={activity.value_czk ?? ''}
                onChange={e => onUpdate({ value_czk: e.target.value ? Number(e.target.value) : null })}
              />
              <span className="input-group-text">Kč</span>
            </div>
          </div>
          <div className="col-6">
            <div className="input-group input-group-sm">
              <input
                type="number"
                className="form-control"
                placeholder="nezadáno"
                min="0"
                disabled={disabled}
                value={activity.value_points ?? ''}
                onChange={e => onUpdate({ value_points: e.target.value ? Number(e.target.value) : null })}
              />
              <span className="input-group-text">bodů</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const TABS = [
  { id: 'detail',    label: 'Detail' },
  { id: 'produkt',   label: 'Produkt' },
  { id: 'checklist', label: 'Checklist' },
  { id: 'timeline',  label: 'Časová osa' },
  { id: 'comments',  label: 'Komentáře' },
];

export default function ActivityDetailModal({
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
  onAddComment,
  onEditComment,
  onDeleteComment,
  currentUser,
  currentRole,
  getEffectiveColor,
  initialRecord,
}) {
  const [activeTab, setActiveTab] = useState('detail');
  const [showMenu, setShowMenu] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(initialRecord ?? null);
  const [editingRecord, setEditingRecord] = useState(null);
  const menuRef = useRef(null);
  const isManager = currentRole === 'manager';
  const isOtherAdvisor = isManager && activity.advisor_id !== 'adv-001';
  const disabled = isOtherAdvisor;

  useEffect(() => {
    if (initialRecord) {
      setSelectedRecord(initialRecord);
      setActiveTab('timeline');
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
      setActiveTab('timeline');
    } else if (onShowToast) {
      onShowToast('Záznam aktualizován.');
    }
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

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-dialog modal-xl modal-dialog-scrollable modal-fullscreen-lg-down">
        <div className="modal-content" style={{ minHeight: '80vh' }}>

          {/* Header */}
          <div className="modal-header border-0 pb-0 pt-4 px-4" style={{ overflow: 'visible' }}>
            <div className="flex-grow-1 me-3">
              <h5 className="modal-title fw-bold mb-1" style={{ fontSize: 18 }}>{activity.title}</h5>
              <div className="d-flex align-items-center gap-2 flex-wrap" style={{ fontSize: 12 }}>
                {activity.product_type && <Badge type="product" code={activity.product_type} />}
                <span className="text-muted">·</span>
                <span className="text-muted">{activity.source}</span>
                <span className="text-muted">·</span>
                <span className="text-muted">Upraveno {formatRelativeDate(activity.updated_at)}</span>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2 flex-shrink-0" style={{ position: 'relative' }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={onSjednat}
                disabled={disabled || activity.system_state === 'V_REALIZACI'}
                title={disabled ? 'Manažer nemůže editovat aktivity poradce' : ''}
              >
                <i className="bi bi-arrow-right-circle me-1" />Sjednat
              </button>

              {/* React-controlled dropdown */}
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
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 4px)',
                      zIndex: 9999,
                      minWidth: 180,
                      borderRadius: 8,
                    }}
                  >
                    <button
                      className="btn btn-link text-start text-dark text-decoration-none px-3 py-2 d-flex align-items-center gap-2"
                      style={{ fontSize: 13, whiteSpace: 'nowrap' }}
                      onClick={() => { setShowMenu(false); onDuplikovat(); }}
                    >
                      <i className="bi bi-copy text-muted" />Duplikovat
                    </button>
                    <button
                      className="btn btn-link text-start text-danger text-decoration-none px-3 py-2 d-flex align-items-center gap-2"
                      style={{ fontSize: 13, whiteSpace: 'nowrap' }}
                      onClick={() => { setShowMenu(false); onArchivovat(); }}
                      disabled={disabled}
                    >
                      <i className="bi bi-archive" />Archivovat
                    </button>
                  </div>
                )}
              </div>

              <button className="btn-close ms-1" onClick={onClose} />
            </div>
          </div>

          {/* Manager notice */}
          {isOtherAdvisor && (
            <div className="alert alert-warning py-1 px-4 mb-0 mx-4 mt-2 rounded small">
              <i className="bi bi-eye me-1" />
              Manažer nemůže editovat aktivity poradce — pouze prohlížení.
            </div>
          )}

          {/* Body */}
          <div className="modal-body px-4 pt-3 pb-4">
            {/* Stavová lišta */}
            <StateProgressBar
              systemState={activity.system_state}
              onChangeState={(newState) => onUpdate({ system_state: newState })}
              disabled={disabled}
            />

            <div className="row g-4">

              {/* Left: tabs */}
              <div className="col-lg-8">
                <ul className="nav nav-tabs mb-3" style={{ fontSize: 13 }}>
                  {TABS.map(tab => (
                    <li key={tab.id} className="nav-item">
                      <button
                        className={`nav-link py-1 px-3 ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                      >
                        {tab.label}
                        {tab.id === 'checklist' && (
                          <span className="badge bg-secondary ms-1" style={{ fontSize: 10 }}>
                            {activity.checklist_progress.done}/{activity.checklist_progress.total}
                          </span>
                        )}
                        {tab.id === 'timeline' && (
                          <span className="badge bg-secondary ms-1" style={{ fontSize: 10 }}>
                            {(activity.records || []).filter(r => !r.is_system).length}
                          </span>
                        )}
                        {tab.id === 'comments' && (activity.comments?.filter(c => !c.deleted).length > 0) && (
                          <span className="badge bg-secondary ms-1" style={{ fontSize: 10 }}>
                            {activity.comments.filter(c => !c.deleted).length}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>

                {activeTab === 'detail' && (
                  <DetailTab activity={activity} onUpdate={onUpdate} disabled={disabled} />
                )}
                {activeTab === 'produkt' && (
                  <ProduktTab activity={activity} onUpdate={onUpdate} />
                )}
                {activeTab === 'checklist' && (
                  <ChecklistTab
                    activity={activity}
                    onToggleChecklistItem={onToggleChecklistItem}
                    onExcludeChecklistItem={onExcludeChecklistItem}
                    onAddCustomChecklistItem={onAddCustomChecklistItem}
                    getEffectiveColor={getEffectiveColor}
                  />
                )}
                {activeTab === 'timeline' && (
                  <TimelineTab
                    activity={activity}
                    onUpdate={onUpdate}
                    onAddRecord={onAddRecord}
                    onShowToast={onShowToast}
                    onSelectRecord={setSelectedRecord}
                  />
                )}
                {activeTab === 'comments' && (
                  <CommentThread
                    activity={activity}
                    currentUser={currentUser}
                    onAdd={onAddComment}
                    onEdit={onEditComment}
                    onDelete={onDeleteComment}
                  />
                )}
              </div>

              {/* Right: sidebar */}
              <div className="col-lg-4">
                <div style={{ borderLeft: '1px solid #e9ecef', paddingLeft: '1.5rem' }}>
                  <ActivitySidebar activity={activity} onUpdate={onUpdate} disabled={disabled} />
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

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
    </div>
  );
}
