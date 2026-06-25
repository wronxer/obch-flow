import { PRODUCT_TYPES } from '../../data/constants';

export default function SjednatDialog({ activity, onConfirm, onClose }) {
  const checklistIncomplete =
    activity.checklist_progress &&
    activity.checklist_progress.done < activity.checklist_progress.total;

  const ptLabel = PRODUCT_TYPES.find(p => p.code === activity.product_type)?.label || '—';

  return (
    <div className="modal show d-block" style={{ zIndex: 1060 }} tabIndex="-1">
      <div className="modal-backdrop fade show" style={{ zIndex: 1059 }} onClick={onClose} />
      <div className="modal-dialog modal-dialog-centered" style={{ zIndex: 1061, position: 'relative' }}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Sjednat aktivitu</h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            {checklistIncomplete && (
              <div className="alert alert-warning py-2 small mb-3">
                <i className="bi bi-exclamation-triangle me-1"></i>
                Checklist není kompletní ({activity.checklist_progress.done}/{activity.checklist_progress.total}). Sjednání je možné, ale doporučujeme dokončit.
              </div>
            )}

            <div className="mb-3">
              <div className="fw-semibold small mb-1">Klient</div>
              <div>{activity.client_name || <span className="text-muted fst-italic">Anonymní lead</span>}</div>
              {!activity.client_name && (
                <input type="text" className="form-control form-control-sm mt-2" placeholder="Vyhledat kartu klienta..." disabled />
              )}
            </div>

            <div className="mb-3">
              <div className="fw-semibold small mb-1">Typ produktu</div>
              <div>{ptLabel}</div>
            </div>

            <div className="mb-3">
              <div className="fw-semibold small mb-2">Přenášená data do LegalFlow</div>
              <div className="bg-light rounded p-2 small">
                <div><span className="text-muted">Klient:</span> {activity.client_name || '—'}</div>
                <div><span className="text-muted">Produkt:</span> {ptLabel}</div>
                <div><span className="text-muted">Zdroj:</span> {activity.source}</div>
                {activity.product_type === 'HYPOTEKA' && activity.product_attributes?.loan_amount && (
                  <div><span className="text-muted">Výše úvěru:</span> {activity.product_attributes.loan_amount.toLocaleString('cs-CZ')} Kč</div>
                )}
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-outline-secondary btn-sm" onClick={onClose}>Zrušit</button>
            <button className="btn btn-primary btn-sm" onClick={onConfirm}>
              <i className="bi bi-check-lg me-1"></i>Sjednat
            </button>
            <button className="btn btn-outline-primary btn-sm" onClick={onConfirm}>
              Sjednat a otevřít LegalFlow
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
