import { createPortal } from 'react-dom';
import { ADVISORS, MANAGER } from '../../data/constants';

const ALL_PEOPLE = [MANAGER, ...ADVISORS];

function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}.${m}.${y}`;
}

function PersonChip({ userId }) {
  const p = ALL_PEOPLE.find(x => x.id === userId);
  if (!p) return null;
  return (
    <span
      className="d-inline-flex align-items-center gap-1 rounded-pill px-2"
      style={{ fontSize: 10, backgroundColor: p.color + '20', color: p.color, border: `1px solid ${p.color}40`, lineHeight: '18px' }}
    >
      <span
        className="rounded-circle d-inline-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
        style={{ width: 13, height: 13, fontSize: 7, backgroundColor: p.color }}
      >
        {p.initials}
      </span>
      {p.name.split(' ')[0]}
    </span>
  );
}

function Row({ icon, children }) {
  return (
    <div className="d-flex align-items-start gap-2 mb-1" style={{ fontSize: 12, color: '#495057' }}>
      <i className={`bi ${icon} flex-shrink-0`} style={{ fontSize: 12, marginTop: 1, color: '#868e96' }} />
      <span style={{ lineHeight: 1.4 }}>{children}</span>
    </div>
  );
}

export default function ActivityHoverPreview({ record, meta, fixedStyle }) {
  if (!record || !meta) return null;

  const dateStr = record.deadline_date || record.date || '';
  const timeStr = record.time_start || record.deadline_time || '';
  const durationStr = record.duration_minutes ? `${record.duration_minutes} min` : null;

  const dateTimeLine = [
    formatDate(dateStr),
    timeStr,
    durationStr,
  ].filter(Boolean).join(' · ');

  const content = (
    <div
      className="activity-hover-preview card shadow-lg border-0"
      style={{ borderRadius: 10, ...fixedStyle }}
    >
      <div className="card-body p-3">

        {/* Typ záznamu + badge */}
        <div className="d-flex align-items-center gap-2 mb-2 pb-2" style={{ borderBottom: '1px solid #f1f3f5' }}>
          <i className={`bi ${meta.icon} text-${meta.color}`} style={{ fontSize: 13 }} />
          <span className={`fw-semibold text-${meta.color}`} style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {meta.label}
          </span>
          {record.type === 'CALL' && record.call_direction && (
            <span className="badge ms-auto" style={{ fontSize: 9, backgroundColor: '#f1f3f5', color: '#495057' }}>
              {record.call_direction === 'OUTGOING' ? 'Odchozí' : 'Příchozí'}
            </span>
          )}
          {record.type === 'TASK' && (
            <span
              className="badge ms-auto"
              style={{
                fontSize: 9,
                backgroundColor: record.task_status === 'DONE' ? '#d1fae5' : '#fee2e2',
                color: record.task_status === 'DONE' ? '#065f46' : '#991b1b',
              }}
            >
              {record.task_status === 'DONE' ? 'Hotový' : 'Otevřený'}
            </span>
          )}
        </div>

        {/* Název */}
        <div className="fw-semibold mb-2 lh-sm" style={{ fontSize: 13 }}>{record.title}</div>

        {/* Datum + čas + trvání */}
        {dateTimeLine && (
          <Row icon="bi-calendar3">
            {record.type === 'TASK' ? <><span className="text-muted">Deadline: </span>{dateTimeLine}</> : dateTimeLine}
          </Row>
        )}

        {/* Místo konání */}
        {record.location && (
          <Row icon="bi-geo-alt">
            {record.location}
            {record.location_type && (
              <span className="badge ms-2" style={{ fontSize: 9, backgroundColor: '#f1f3f5', color: '#495057' }}>
                {record.location_type === 'US' ? 'U nás' : 'U nich'}
              </span>
            )}
          </Row>
        )}

        {/* Připomenutí */}
        {record.reminder_minutes && (
          <Row icon="bi-bell">
            {record.reminder_minutes < 60
              ? `${record.reminder_minutes} min před`
              : record.reminder_minutes === 60 ? '1 hod před'
              : '1 den před'}
          </Row>
        )}

        {/* Telefonát proběhl */}
        {record.type === 'CALL' && record.already_happened && (
          <div className="d-flex align-items-center gap-1 mb-1 text-success" style={{ fontSize: 11 }}>
            <i className="bi bi-check-circle-fill" style={{ fontSize: 11 }} />
            Telefonát proběhl
          </div>
        )}

        {/* Účastníci / volající */}
        {record.participants?.length > 0 && (
          <div className="d-flex flex-wrap gap-1 mb-1 mt-1">
            {record.participants.map((p, i) => (
              <PersonChip key={i} userId={p.user_id} />
            ))}
          </div>
        )}

        {/* Řešitel (TASK, jen pokud se liší od tvůrce) */}
        {record.type === 'TASK' && record.assignee_id && record.assignee_id !== record.created_by && (
          <div className="d-flex align-items-center gap-1 mb-1" style={{ fontSize: 11, color: '#6c757d' }}>
            <i className="bi bi-person-check" style={{ fontSize: 11 }} />
            <PersonChip userId={record.assignee_id} />
          </div>
        )}

        {/* Poznámka */}
        {record.note && (
          <div
            className="text-muted mt-2 pt-2 lh-sm"
            style={{ fontSize: 11, borderTop: '1px solid #f1f3f5' }}
          >
            {record.note.length > 110 ? record.note.slice(0, 110) + '…' : record.note}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
