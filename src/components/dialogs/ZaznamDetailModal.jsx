import { RECORD_TYPES, PRIORITY_OPTIONS, ADVISORS, MANAGER } from '../../data/constants';

const ALL_PEOPLE = [MANAGER, ...ADVISORS];

const TYPE_LABELS = {
  TASK: 'Úkol', MEETING: 'Schůzka', EVENT: 'Událost', CALL: 'Telefonát', NOTE: 'Poznámka',
};

function fmt(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}.${m}.${y}`;
}

function PersonChip({ userId }) {
  const p = ALL_PEOPLE.find(x => x.id === userId);
  if (!p) return null;
  return (
    <span className="d-inline-flex align-items-center gap-1" style={{ fontSize: '0.8rem' }}>
      <span
        className="rounded-circle d-inline-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
        style={{ width: 20, height: 20, backgroundColor: p.color, fontSize: 8 }}
      >
        {p.initials}
      </span>
      {p.name}
    </span>
  );
}

function Row({ icon, children }) {
  return (
    <div className="d-flex align-items-start gap-2">
      <i className={`bi ${icon} text-muted flex-shrink-0 mt-1`} style={{ fontSize: 14, width: 18 }} />
      <div style={{ fontSize: '0.875rem' }}>{children}</div>
    </div>
  );
}

export default function ZaznamDetailModal({ record, activity, onClose, onCompleteTask, onEdit }) {
  const meta = RECORD_TYPES.find(r => r.code === record.type) || RECORD_TYPES[0];
  const priority = PRIORITY_OPTIONS.find(p => p.code === record.priority);
  const dateLabel = fmt(record.date || record.deadline_date);
  const timeLabel = record.time_start || record.deadline_time || '';

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.35)', zIndex: 1080 }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 520 }}>
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: 12 }}>

          {/* Header */}
          <div className="px-4 pt-4 pb-3">
            <div className="d-flex align-items-start gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 40, height: 40, background: '#f8f9fa' }}
              >
                <i className={`bi ${meta.icon} text-${meta.color}`} style={{ fontSize: 20 }} />
              </div>
              <div className="flex-grow-1">
                <div className="form-section-label mb-1">{TYPE_LABELS[record.type]}</div>
                <h6 className="mb-0 fw-bold" style={{ fontSize: 15, lineHeight: 1.35 }}>{record.title}</h6>
              </div>
              {priority && (
                <i
                  className={`bi ${priority.icon} flex-shrink-0`}
                  style={{ fontSize: 20, color: priority.color }}
                  title={priority.label}
                />
              )}
              <button type="button" className="btn-close flex-shrink-0 ms-1" onClick={onClose} />
            </div>
          </div>

          <hr className="my-0 mx-4" style={{ borderColor: '#f0f0f0' }} />

          {/* Body */}
          <div className="px-4 py-3 d-flex flex-column gap-3">

            {/* Category */}
            {record.category_color && (
              <div className="d-flex align-items-center gap-2">
                <span
                  className="rounded-circle flex-shrink-0"
                  style={{ width: 12, height: 12, background: record.category_color, display: 'inline-block' }}
                />
                <span className="text-muted" style={{ fontSize: '0.8rem' }}>Kategorie</span>
              </div>
            )}

            {/* Date + time */}
            {dateLabel && (
              <Row icon="bi-calendar3">
                {dateLabel}
                {timeLabel && <> · {timeLabel}</>}
                {record.duration_minutes && <> · {record.duration_minutes} min</>}
              </Row>
            )}

            {/* TASK: status */}
            {record.type === 'TASK' && (
              <Row icon="bi-check2-square">
                <div className="d-flex align-items-center gap-2">
                  <span
                    className={`badge ${record.task_status === 'DONE' ? 'bg-success' : 'bg-secondary'}`}
                    style={{ fontSize: 11 }}
                  >
                    {record.task_status === 'DONE' ? 'Hotový' : 'Otevřený'}
                  </span>
                  {record.task_status !== 'DONE' && onCompleteTask && (
                    <button
                      className="btn btn-sm btn-outline-success py-0 px-2"
                      style={{ fontSize: 12 }}
                      onClick={() => onCompleteTask(record.id)}
                    >
                      <i className="bi bi-check2 me-1" />Splnit
                    </button>
                  )}
                </div>
              </Row>
            )}

            {/* Assignee (TASK) */}
            {record.assignee_id && record.type === 'TASK' && (
              <Row icon="bi-person">
                Řešitel: <PersonChip userId={record.assignee_id} />
              </Row>
            )}

            {/* Call direction */}
            {record.type === 'CALL' && (
              <Row icon={record.call_direction === 'INCOMING' ? 'bi-telephone-inbound' : 'bi-telephone-outbound'}>
                {record.call_direction === 'INCOMING' ? 'Příchozí hovor' : 'Odchozí hovor'}
              </Row>
            )}

            {/* Location */}
            {record.location && (
              <Row icon="bi-geo-alt">
                {record.location}
                {record.location_type && <> · {record.location_type === 'US' ? 'U nás' : 'U nich'}</>}
              </Row>
            )}

            {/* Participants */}
            {record.participants?.length > 0 && (
              <Row icon="bi-people">
                <div className="d-flex flex-wrap gap-2">
                  {record.participants.map(p => <PersonChip key={p.user_id} userId={p.user_id} />)}
                </div>
              </Row>
            )}

            {/* Note */}
            {record.note && (
              <div
                className="rounded-3 p-3"
                style={{ background: '#f8f9fa', fontSize: '0.875rem', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}
              >
                {record.note}
              </div>
            )}

            {/* Activity context */}
            {activity && (
              <div
                className="d-flex align-items-center gap-2 pt-2"
                style={{ borderTop: '1px solid #f0f0f0', fontSize: '0.8rem', color: '#6c757d' }}
              >
                <i className="bi bi-briefcase" style={{ fontSize: 13 }} />
                {activity.title}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="modal-footer modal-footer-subtle px-4 py-3" style={{ borderRadius: '0 0 12px 12px' }}>
            <button type="button" className="btn btn-sm btn-outline-secondary me-auto" onClick={onClose}>
              Zavřít
            </button>
            {onEdit && (
              <button type="button" className="btn btn-sm btn-primary" onClick={() => onEdit(record)}>
                <i className="bi bi-pencil me-1" />Upravit
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
