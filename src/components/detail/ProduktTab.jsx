import { PRODUCT_TYPES } from '../../data/constants';

const PROPERTY_TYPES = ['Bytová jednotka', 'Rodinný dům', 'Výstavba', 'Nebytový prostor'];
const FIX_PERIODS = [1, 2, 3, 5, 7, 10];
const PURPOSES = ['Koupě', 'Refinancování', 'Výstavba', 'Americká hypotéka'];

export default function ProduktTab({ activity, onUpdate }) {
  const pt = activity.product_type;
  const attrs = activity.product_attributes || {};

  if (!pt) {
    return (
      <div className="text-muted small">
        <i className="bi bi-info-circle me-1"></i>
        Vyberte typ produktu v záložce Detail.
      </div>
    );
  }

  if (pt === 'HYPOTEKA') {
    return (
      <div>
        <h6 className="fw-semibold mb-3">Hypotéka — atributy</h6>
        <div className="mb-3">
          <label className="form-label small fw-semibold">Výše úvěru (Kč)</label>
          <input
            type="number"
            className="form-control form-control-sm"
            value={attrs.loan_amount || ''}
            onChange={e => onUpdate({ product_attributes: { ...attrs, loan_amount: Number(e.target.value) } })}
          />
        </div>
        <div className="mb-3">
          <label className="form-label small fw-semibold">Typ nemovitosti</label>
          <select
            className="form-select form-select-sm"
            value={attrs.property_type || ''}
            onChange={e => onUpdate({ product_attributes: { ...attrs, property_type: e.target.value } })}
          >
            <option value="">Vyberte...</option>
            {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label small fw-semibold">Délka fixace (roky)</label>
          <select
            className="form-select form-select-sm"
            value={attrs.fix_period_years || ''}
            onChange={e => onUpdate({ product_attributes: { ...attrs, fix_period_years: Number(e.target.value) } })}
          >
            <option value="">Vyberte...</option>
            {FIX_PERIODS.map(y => <option key={y} value={y}>{y} let</option>)}
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label small fw-semibold">Účel</label>
          <select
            className="form-select form-select-sm"
            value={attrs.purpose || ''}
            onChange={e => onUpdate({ product_attributes: { ...attrs, purpose: e.target.value } })}
          >
            <option value="">Vyberte...</option>
            {PURPOSES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>
    );
  }

  const ptLabel = PRODUCT_TYPES.find(p => p.code === pt)?.label || pt;
  return (
    <div className="text-muted small">
      <i className="bi bi-info-circle me-1"></i>
      Produktové atributy pro <strong>{ptLabel}</strong> — bude upřesněno.
    </div>
  );
}
