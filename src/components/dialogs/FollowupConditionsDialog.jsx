import { useState } from 'react';
import { FOLLOWUP_CONDITIONS } from '../../data/constants';

function addMonths(date, months) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

export default function FollowupConditionsDialog({ show, onHide, activity, onGenerate }) {
  const [conditions, setConditions] = useState(() =>
    FOLLOWUP_CONDITIONS.map(c => ({
      ...c,
      create_task: true,
      deadline: c.months ? addMonths(new Date(), c.months).toISOString().slice(0, 10) : '',
    }))
  );

  if (!show) return null;

  function handleGenerate() {
    const tasks = conditions.filter(c => c.create_task);
    onGenerate(activity.id, tasks);
    onHide();
  }

  const selectedCount = conditions.filter(c => c.create_task).length;

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1055 }}>
      <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className="bi bi-list-check me-2 text-primary" />
              Následné podmínky čerpání
            </h5>
            <button className="btn-close" onClick={onHide} />
          </div>
          <div className="modal-body">
            <p className="text-muted small mb-3">
              Vyberte podmínky, ze kterých se vygenerují úkoly. Úkoly se nezobrazí
              v hlavním kanbanu, ale budou navázané na tento případ.
            </p>
            {conditions.map((c, i) => (
              <div key={c.id} className="d-flex align-items-center gap-3 py-2 border-bottom">
                <input
                  type="checkbox"
                  className="form-check-input flex-shrink-0"
                  checked={c.create_task}
                  onChange={e => setConditions(prev => prev.map((x, j) =>
                    j === i ? { ...x, create_task: e.target.checked } : x
                  ))}
                />
                <span className="small flex-grow-1" style={{ opacity: c.create_task ? 1 : 0.45 }}>
                  {c.label}
                </span>
                <input
                  type="date"
                  className="form-control form-control-sm flex-shrink-0"
                  style={{ width: 150 }}
                  value={c.deadline}
                  disabled={!c.create_task}
                  onChange={e => setConditions(prev => prev.map((x, j) =>
                    j === i ? { ...x, deadline: e.target.value } : x
                  ))}
                />
              </div>
            ))}
          </div>
          <div className="modal-footer">
            <button className="btn btn-sm btn-outline-secondary" onClick={onHide}>Zrušit</button>
            <button
              className="btn btn-sm btn-primary"
              disabled={selectedCount === 0}
              onClick={handleGenerate}
            >
              <i className="bi bi-check2-all me-1" />
              Vygenerovat úkoly ({selectedCount})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
