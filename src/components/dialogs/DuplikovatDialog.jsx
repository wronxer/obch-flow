import { useState } from 'react';
import { SYSTEM_STATES, PRODUCT_TYPES, MOCK_SUBCATEGORIES } from '../../data/constants';

function CopyRow({ icon, label, value }) {
  return (
    <div className="d-flex align-items-center gap-2 py-2 border-top">
      <i className={`bi ${icon} text-muted`} style={{ fontSize: '0.9rem', width: 16 }} />
      <span className="small text-muted" style={{ minWidth: 80 }}>{label}</span>
      <span className="small">{value || '—'}</span>
      <i className="bi bi-lock text-muted ms-auto" style={{ fontSize: '0.7rem' }} />
    </div>
  );
}

export default function DuplikovatDialog({ activity, onConfirm, onClose }) {
  const [title, setTitle] = useState(`${activity.title} — kopie`);
  const [productType, setProductType] = useState(activity.product_type || '');
  const [subcategoryId, setSubcategoryId] = useState(activity.product_subcategory_id || '');
  const [initialState, setInitialState] = useState('KE_ZPRACOVANI');

  const subcategory = MOCK_SUBCATEGORIES.find(s => s.id === subcategoryId);

  function handleConfirm() {
    if (!title.trim()) return;
    onConfirm({ title, productType, subcategoryId, initialState });
  }

  const productChanged = productType !== (activity.product_type || '');
  const subcatChanged = subcategoryId !== (activity.product_subcategory_id || '');

  return (
    <div className="modal show d-block" style={{ zIndex: 1060 }} tabIndex="-1">
      <div className="modal-backdrop fade show" style={{ zIndex: 1059 }} onClick={onClose} />
      <div className="modal-dialog modal-dialog-centered" style={{ zIndex: 1061, position: 'relative' }}>
        <div className="modal-content">
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title fw-semibold">Duplikovat aktivitu</h5>
            <button className="btn-close" onClick={onClose} />
          </div>

          <div className="modal-body pt-2">
            {/* Název */}
            <div className="mb-3">
              <label className="form-label small fw-semibold">Název nové aktivity</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>

            {/* Přehled co se kopíruje */}
            <div className="rounded border p-3 mb-3 bg-light">
              <div className="small fw-semibold text-muted text-uppercase mb-2"
                style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}>
                Co se zkopíruje
              </div>

              <CopyRow icon="bi-person-circle" label="Klient" value={activity.client_name} />
              <CopyRow icon="bi-tag" label="Zdroj leadu" value={activity.source} />

              {/* Editovatelný produkt */}
              <div className="d-flex align-items-start gap-2 py-2 border-top">
                <i className="bi bi-box text-muted mt-1" style={{ fontSize: '0.9rem', width: 16 }} />
                <div className="flex-grow-1">
                  <div className="small text-muted mb-1">Typ produktu</div>
                  <select
                    className="form-select form-select-sm"
                    value={productType}
                    onChange={e => { setProductType(e.target.value); setSubcategoryId(''); }}
                  >
                    <option value="">— nevybráno —</option>
                    {PRODUCT_TYPES.map(p => (
                      <option key={p.code} value={p.code}>{p.label}</option>
                    ))}
                  </select>
                  {productType === 'OSTATNI' && (
                    <select
                      className="form-select form-select-sm mt-1"
                      value={subcategoryId}
                      onChange={e => setSubcategoryId(e.target.value)}
                    >
                      <option value="">— vyberte podkategorii —</option>
                      {MOCK_SUBCATEGORIES.filter(s => s.is_active).map(s => (
                        <option key={s.id} value={s.id}>{s.label}</option>
                      ))}
                    </select>
                  )}
                  {(productChanged || subcatChanged) && productType && (
                    <div className="text-info small mt-1">
                      <i className="bi bi-info-circle me-1" />
                      Nová aktivita dostane checklist šablonu pro{' '}
                      {productType === 'OSTATNI' && subcategory
                        ? subcategory.label
                        : PRODUCT_TYPES.find(p => p.code === productType)?.label
                      }.
                    </div>
                  )}
                </div>
              </div>

              {/* Co se NEkopíruje */}
              <div className="border-top pt-2 mt-1">
                {['Produktové atributy', 'Checklist (fresh šablona)', 'Časová osa a záznamy', 'Hodnota OA'].map(label => (
                  <div key={label} className="d-flex align-items-center gap-2 py-1">
                    <i className="bi bi-x text-muted" style={{ fontSize: '0.85rem', width: 16 }} />
                    <span className="small text-muted">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Výchozí stav */}
            <div className="mb-2">
              <label className="form-label small fw-semibold">Výchozí stav</label>
              <select
                className="form-select form-select-sm"
                value={initialState}
                onChange={e => setInitialState(e.target.value)}
              >
                {SYSTEM_STATES.filter(s => s.code !== 'V_REALIZACI').map(s => (
                  <option key={s.code} value={s.code}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-footer border-0 pt-0">
            <button className="btn btn-outline-secondary btn-sm" onClick={onClose}>Zrušit</button>
            <button
              className="btn btn-primary btn-sm"
              onClick={handleConfirm}
              disabled={!title.trim()}
            >
              <i className="bi bi-copy me-1" />Duplikovat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
