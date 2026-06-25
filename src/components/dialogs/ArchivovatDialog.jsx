import { useState } from 'react';

const LOSS_REASONS = [
  'Nezájem',
  'Jiný poradce',
  'Nefinancovatelné',
  'Prohra konkurence',
  'Odloženo',
  'Jiné',
];

export default function ArchivovatDialog({ activity, onConfirm, onClose }) {
  const [type, setType] = useState('loss');
  const [lossReason, setLossReason] = useState('');
  const [otherText, setOtherText] = useState('');

  function handleConfirm() {
    const reason = type === 'loss' ? (lossReason || 'Nezájem') : (otherText || 'Jiné');
    onConfirm({ status: type === 'loss' ? 'ARCHIVED_LOSS' : 'ARCHIVED_OTHER', reason });
  }

  return (
    <div className="modal show d-block" style={{ zIndex: 1060 }} tabIndex="-1">
      <div className="modal-backdrop fade show" style={{ zIndex: 1059 }} onClick={onClose} />
      <div className="modal-dialog modal-dialog-centered" style={{ zIndex: 1061, position: 'relative' }}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Archivovat aktivitu</h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            <p className="small text-muted mb-3">
              Aktivita <strong>{activity.title}</strong> bude archivována.
            </p>

            <div className="mb-3">
              <div className="form-check mb-2">
                <input
                  className="form-check-input"
                  type="radio"
                  id="archiveLoss"
                  checked={type === 'loss'}
                  onChange={() => setType('loss')}
                />
                <label className="form-check-label small" htmlFor="archiveLoss">Prohra</label>
              </div>
              {type === 'loss' && (
                <select
                  className="form-select form-select-sm ms-3 mb-2"
                  value={lossReason}
                  onChange={e => setLossReason(e.target.value)}
                  style={{ width: 'calc(100% - 1.5rem)' }}
                >
                  <option value="">Vyberte důvod...</option>
                  {LOSS_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              )}

              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  id="archiveOther"
                  checked={type === 'other'}
                  onChange={() => setType('other')}
                />
                <label className="form-check-label small" htmlFor="archiveOther">Jiné</label>
              </div>
              {type === 'other' && (
                <textarea
                  className="form-control form-control-sm mt-2 ms-3"
                  rows={2}
                  placeholder="Popis důvodu..."
                  value={otherText}
                  onChange={e => setOtherText(e.target.value)}
                  style={{ width: 'calc(100% - 1.5rem)' }}
                />
              )}
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-outline-secondary btn-sm" onClick={onClose}>Zrušit</button>
            <button className="btn btn-danger btn-sm" onClick={handleConfirm}>
              <i className="bi bi-archive me-1"></i>Archivovat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
