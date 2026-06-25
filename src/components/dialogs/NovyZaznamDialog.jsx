import { useState, useEffect } from 'react';
import { PRIORITY_OPTIONS, REMINDER_OPTIONS, CATEGORY_COLORS, ADVISORS, MANAGER } from '../../data/constants';

const RECORD_TYPE_TABS = [
  { code: 'TASK',    label: 'Úkol',      icon: 'bi-check2-square'  },
  { code: 'MEETING', label: 'Schůzka',   icon: 'bi-people'         },
  { code: 'EVENT',   label: 'Událost',   icon: 'bi-calendar-event' },
  { code: 'CALL',    label: 'Telefonát', icon: 'bi-telephone'      },
  { code: 'NOTE',    label: 'Poznámka',  icon: 'bi-pencil'         },
];

const PLACEHOLDERS = {
  TASK:    'Zadejte název úkolu',
  MEETING: 'Doplňte předmět schůzky',
  EVENT:   'Doplňte název události',
  CALL:    'Doplňte předmět telefonátu',
  NOTE:    'Napište poznámku',
};

const NOTE_LABELS = {
  TASK:    'Zadání úkolu',
  MEETING: 'Otázky k projednání',
  EVENT:   'Informace o události',
  CALL:    'K projednání',
  NOTE:    'Poznámka',
};

const RIGHT_PANEL_TITLES = {
  TASK:    'Zadavatel & řešitel',
  MEETING: 'Kdo se zúčastní',
  EVENT:   'Kdo se zúčastní',
  CALL:    'Volající & příjemci',
  NOTE:    null,
};

const ALL_PEOPLE = [MANAGER, ...ADVISORS];

function Avatar({ name, initials, color, size = 24 }) {
  return (
    <div
      className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 text-white fw-bold"
      style={{ width: size, height: size, backgroundColor: color, fontSize: size * 0.38 }}
      title={name}
    >
      {initials}
    </div>
  );
}

function RightPanelSection({ title, children }) {
  return (
    <div className="mb-4">
      <div className="form-section-label">{title}</div>
      {children}
    </div>
  );
}

export default function NovyZaznamDialog({ show, onHide, onSave, activity, editRecord = null }) {
  const [type, setType] = useState('TASK');
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [date, setDate] = useState('');
  const [timeStart, setTimeStart] = useState('');
  const [duration, setDuration] = useState(30);
  const [reminder, setReminder] = useState('');
  const [location, setLocation] = useState('');
  const [locationTypeUs, setLocationTypeUs] = useState(true);
  const [callDirection, setCallDirection] = useState('OUTGOING');
  const [alreadyHappened, setAlreadyHappened] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [categoryColor, setCategoryColor] = useState(null);
  const [note, setNote] = useState('');
  const [assigneeId, setAssigneeId] = useState('adv-001');
  const [participants, setParticipants] = useState(['adv-001']);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!show) return;
    const r = editRecord;
    setType(r?.type || 'TASK');
    setTitle(r?.title || '');
    setPriority(r?.priority || 'MEDIUM');
    setDate(r ? (r.date || r.deadline_date || '') : '');
    setTimeStart(r ? (r.time_start || r.deadline_time || '') : '');
    setDuration(r?.duration_minutes || 30);
    setReminder(r?.reminder_minutes ? String(r.reminder_minutes) : '');
    setLocation(r?.location || '');
    setLocationTypeUs(r ? r.location_type !== 'THEM' : true);
    setCallDirection(r?.call_direction || 'OUTGOING');
    setAlreadyHappened(r?.already_happened || false);
    setIsPrivate(r?.is_private || false);
    setCategoryColor(r?.category_color || null);
    setNote(r?.note || '');
    setAssigneeId(r?.assignee_id || 'adv-001');
    setParticipants(r?.participants ? r.participants.map(p => p.user_id || p) : ['adv-001']);
    setErrors({});
  }, [show]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!show) return null;

  function validate() {
    const e = {};
    if (!title.trim()) e.title = 'Název je povinný.';
    if (type === 'TASK' && !date) e.date = 'Deadline je povinný.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSave(andOpen = false) {
    if (!validate()) return;
    const now = new Date().toISOString();
    const id = editRecord ? editRecord.id : `rec-${Date.now()}`;
    const base = { id, type, title: title.trim(), note, priority, category_color: categoryColor, created_by: editRecord?.created_by || 'adv-001', created_at: editRecord?.created_at || now };

    let record;
    if (type === 'TASK') {
      record = { ...base, deadline_date: date, deadline_time: timeStart || '23:59', task_status: 'OPEN', assignee_id: assigneeId, assigner_id: 'adv-001' };
    } else if (type === 'MEETING' || type === 'EVENT') {
      record = { ...base, date, time_start: timeStart, duration_minutes: Number(duration), location, location_type: locationTypeUs ? 'US' : 'THEM', participants: participants.map(uid => { const p = ALL_PEOPLE.find(x => x.id === uid); return { user_id: uid, name: p?.name, role: 'owner' }; }), reminder_minutes: reminder ? Number(reminder) : null };
    } else if (type === 'CALL') {
      record = { ...base, date, time_start: timeStart, duration_minutes: Number(duration), call_direction: callDirection, already_happened: alreadyHappened, is_private: isPrivate, participants: participants.map(uid => { const p = ALL_PEOPLE.find(x => x.id === uid); return { user_id: uid, name: p?.name, role: 'caller' }; }) };
    } else {
      record = { ...base, date };
    }

    onSave(record, andOpen);
  }

  function addParticipant() {
    const unused = ALL_PEOPLE.find(p => !participants.includes(p.id));
    if (unused) setParticipants(prev => [...prev, unused.id]);
  }

  const assigner = ALL_PEOPLE.find(p => p.id === 'adv-001') || ALL_PEOPLE[0];
  const assignee = ALL_PEOPLE.find(p => p.id === assigneeId) || ALL_PEOPLE[0];
  const rightPanelTitle = RIGHT_PANEL_TITLES[type];

  return (
    <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }} onClick={e => { if (e.target === e.currentTarget) onHide(); }}>
      <div className="modal-dialog" style={{ maxWidth: 800, marginTop: 72 }}>
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: 12 }}>

          {/* Header — type tabs + priority */}
          <div className="px-4 pt-3 pb-2">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <div className="d-flex gap-1 flex-wrap">
                {RECORD_TYPE_TABS.map(t => (
                  <button
                    key={t.code}
                    type="button"
                    className={`btn btn-sm type-tab-btn d-flex align-items-center gap-1 px-3 ${type === t.code ? 'btn-primary' : 'btn-outline-secondary'}`}
                    style={{ fontSize: '0.8rem', borderRadius: 20, fontWeight: type === t.code ? 500 : 400, transition: 'all 0.15s' }}
                    onClick={() => setType(t.code)}
                  >
                    <i className={`bi ${t.icon}`} style={{ fontSize: '0.85rem' }} />
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="d-flex align-items-center gap-1 ms-auto">
                <span className="text-muted me-1" style={{ fontSize: '0.78rem' }}>Priorita</span>
                {PRIORITY_OPTIONS.map(p => (
                  <button
                    key={p.code}
                    type="button"
                    className="btn btn-sm p-1 border-0"
                    style={{
                      color: priority === p.code ? p.color : '#ced4da',
                      background: priority === p.code ? p.color + '18' : 'transparent',
                      borderRadius: 6,
                      fontSize: '1.15rem',
                      lineHeight: 1,
                      transition: 'all 0.15s',
                    }}
                    title={p.label}
                    onClick={() => setPriority(p.code)}
                  >
                    <i className={`bi ${p.icon}`} />
                  </button>
                ))}
              </div>
              <button type="button" className="btn-close ms-2 flex-shrink-0" onClick={onHide} />
            </div>
          </div>

          <hr className="my-0 mx-4" style={{ borderColor: '#f0f0f0' }} />

          {/* Body — min-height stabilises modal size when switching types */}
          <div className="modal-body px-4 py-3" style={{ minHeight: 420 }}>
            <div className="row g-4">

              {/* Left column */}
              <div className="col-12 col-lg-7">

                {/* Title */}
                <div className="mb-3">
                  <input
                    type="text"
                    className={`form-control record-title-input border-0 border-bottom rounded-0 px-0 fw-semibold ${errors.title ? 'is-invalid' : ''}`}
                    placeholder={PLACEHOLDERS[type]}
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    style={{ fontSize: '1rem', boxShadow: 'none', background: 'transparent', paddingBottom: 8 }}
                    autoFocus
                  />
                  {errors.title && <div className="invalid-feedback">{errors.title}</div>}
                </div>

                {/* Date / time */}
                {type !== 'NOTE' && (
                  <div className="row g-2 mb-3">
                    <div className="col-5">
                      <label className="form-section-label">{type === 'TASK' ? 'Deadline datum' : 'Datum'}</label>
                      <input type="date" className={`form-control form-control-sm ${errors.date ? 'is-invalid' : ''}`} value={date} onChange={e => setDate(e.target.value)} />
                      {errors.date && <div className="invalid-feedback">{errors.date}</div>}
                    </div>
                    <div className="col-4">
                      <label className="form-section-label">{type === 'TASK' ? 'Čas' : 'Začátek'}</label>
                      <input type="time" className="form-control form-control-sm" value={timeStart} onChange={e => setTimeStart(e.target.value)} />
                    </div>
                    {type !== 'TASK' && (
                      <div className="col-3">
                        <label className="form-section-label">Trvání (min)</label>
                        <input type="number" className="form-control form-control-sm" min={5} step={5} value={duration} onChange={e => setDuration(e.target.value)} />
                      </div>
                    )}
                  </div>
                )}

                {/* Reminder */}
                {type !== 'NOTE' && type !== 'TASK' && date && (
                  <div className="mb-3">
                    <label className="form-section-label">Připomenutí</label>
                    <select className="form-select form-select-sm" value={reminder} onChange={e => setReminder(e.target.value)}>
                      <option value="">— bez připomenutí —</option>
                      {REMINDER_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                )}

                {/* Location */}
                {(type === 'MEETING' || type === 'EVENT') && (
                  <div className="mb-3">
                    <label className="form-section-label">Místo konání</label>
                    <div className="d-flex gap-2">
                      <input type="text" className="form-control form-control-sm" placeholder="Adresa nebo název místa" value={location} onChange={e => setLocation(e.target.value)} />
                      <div className="btn-group btn-group-sm flex-shrink-0">
                        <button type="button" className={`btn btn-outline-secondary ${locationTypeUs ? 'active' : ''}`} onClick={() => setLocationTypeUs(true)}>U nás</button>
                        <button type="button" className={`btn btn-outline-secondary ${!locationTypeUs ? 'active' : ''}`} onClick={() => setLocationTypeUs(false)}>U nich</button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Call direction */}
                {type === 'CALL' && (
                  <div className="mb-3 d-flex flex-wrap gap-3 align-items-center">
                    <div className="btn-group btn-group-sm">
                      <button type="button" className={`btn btn-outline-secondary ${callDirection === 'OUTGOING' ? 'active' : ''}`} onClick={() => setCallDirection('OUTGOING')}>
                        <i className="bi bi-telephone-outbound me-1" />Odchozí
                      </button>
                      <button type="button" className={`btn btn-outline-secondary ${callDirection === 'INCOMING' ? 'active' : ''}`} onClick={() => setCallDirection('INCOMING')}>
                        <i className="bi bi-telephone-inbound me-1" />Příchozí
                      </button>
                    </div>
                    <div className="form-check mb-0">
                      <input className="form-check-input" type="checkbox" id="alreadyHappened" checked={alreadyHappened} onChange={e => setAlreadyHappened(e.target.checked)} />
                      <label className="form-check-label small" htmlFor="alreadyHappened">Telefonát už proběhl</label>
                    </div>
                    <div className="form-check mb-0">
                      <input className="form-check-input" type="checkbox" id="isPrivate" checked={isPrivate} onChange={e => setIsPrivate(e.target.checked)} />
                      <label className="form-check-label small" htmlFor="isPrivate">Soukromá aktivita</label>
                    </div>
                  </div>
                )}

                {/* Category */}
                <div className="mb-3">
                  <label className="form-section-label">Kategorie</label>
                  <div className="d-flex gap-2 align-items-center flex-wrap">
                    <button
                      type="button"
                      className="btn p-0 category-dot"
                      style={{
                        width: 22, height: 22, borderRadius: '50%',
                        background: 'transparent',
                        border: `2px solid ${categoryColor === null ? '#0d6efd' : '#dee2e6'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0, transition: 'all 0.12s',
                      }}
                      title="Žádná kategorie"
                      onClick={() => setCategoryColor(null)}
                    >
                      {categoryColor === null && <i className="bi bi-x" style={{ fontSize: '0.7rem', color: '#0d6efd' }} />}
                    </button>
                    {CATEGORY_COLORS.map(hex => (
                      <button
                        key={hex}
                        type="button"
                        className="btn p-0 border-0 position-relative category-dot"
                        style={{
                          width: 22, height: 22, borderRadius: '50%',
                          background: hex,
                          outline: categoryColor === hex ? `3px solid ${hex}` : 'none',
                          outlineOffset: 2,
                          transform: categoryColor === hex ? 'scale(1.15)' : 'scale(1)',
                          flexShrink: 0, transition: 'all 0.12s',
                        }}
                        title={hex}
                        onClick={() => setCategoryColor(hex)}
                      >
                        {categoryColor === hex && (
                          <i className="bi bi-check" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: 'white', fontStyle: 'normal' }} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Note textarea */}
                <div className="mb-0">
                  <label className="form-section-label">{NOTE_LABELS[type]}</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    style={{ resize: 'none', fontSize: '0.875rem', lineHeight: 1.6, border: '1px solid #e9ecef', background: '#fafafa', borderRadius: 8, minHeight: 80 }}
                  />
                </div>
              </div>

              {/* Right column */}
              <div className="col-12 col-lg-5" style={{ borderLeft: '1px solid #f0f0f0' }}>

                {/* TASK: assigner + assignee */}
                {type === 'TASK' && rightPanelTitle && (
                  <RightPanelSection title={rightPanelTitle}>
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <Avatar name={assigner.name} initials={assigner.initials} color={assigner.color} />
                      <span className="small text-muted">Zadavatel: <span className="text-dark">{assigner.name}</span></span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <Avatar name={assignee.name} initials={assignee.initials} color={assignee.color} />
                      <div className="flex-grow-1">
                        <select className="form-select form-select-sm" value={assigneeId} onChange={e => setAssigneeId(e.target.value)}>
                          {ALL_PEOPLE.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </div>
                    </div>
                  </RightPanelSection>
                )}

                {/* MEETING / EVENT / CALL: participants */}
                {(type === 'MEETING' || type === 'EVENT' || type === 'CALL') && rightPanelTitle && (
                  <RightPanelSection title={rightPanelTitle}>
                    {participants.map(uid => {
                      const p = ALL_PEOPLE.find(x => x.id === uid);
                      if (!p) return null;
                      return (
                        <div key={uid} className="d-flex align-items-center gap-2 mb-2">
                          <Avatar name={p.name} initials={p.initials} color={p.color} />
                          <span className="small">{p.name}</span>
                        </div>
                      );
                    })}
                    {participants.length < ALL_PEOPLE.length && (
                      <button type="button" className="btn btn-sm btn-outline-secondary mt-1" onClick={addParticipant}>
                        <i className="bi bi-plus me-1" />Přidat účastníka
                      </button>
                    )}
                  </RightPanelSection>
                )}

                {/* Context — always shown */}
                <RightPanelSection title="Čeho se to týká">
                  {activity && (
                    <>
                      <div className="d-flex align-items-center gap-2 py-1">
                        <i className="bi bi-briefcase" style={{ fontSize: '0.85rem', color: '#adb5bd', width: 16 }} />
                        <span style={{ fontSize: '0.85rem' }}>{activity.title}</span>
                      </div>
                      {activity.client_name && (
                        <div className="d-flex align-items-center gap-2 py-1">
                          <i className="bi bi-person-fill" style={{ fontSize: '0.85rem', color: '#adb5bd', width: 16 }} />
                          <span style={{ fontSize: '0.85rem' }}>{activity.client_name}</span>
                        </div>
                      )}
                    </>
                  )}
                  <button type="button" className="btn btn-sm btn-link text-muted ps-0 mt-1" style={{ fontSize: '0.8rem' }}>
                    <i className="bi bi-plus me-1" />Přidat kontext
                  </button>
                </RightPanelSection>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer modal-footer-subtle px-4 py-3" style={{ borderRadius: '0 0 12px 12px' }}>
            <button type="button" className="btn btn-sm btn-outline-secondary me-auto" onClick={onHide}>Zrušit</button>
            <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleSave(true)}>
              {editRecord ? 'Uložit a zobrazit' : 'Uložit a zobrazit'}
            </button>
            <button type="button" className="btn btn-sm btn-primary ms-2" onClick={() => handleSave(false)}>
              {editRecord ? 'Uložit změny' : 'Uložit'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
