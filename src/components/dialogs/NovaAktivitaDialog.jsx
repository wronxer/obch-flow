import { useState } from 'react';
import { SYSTEM_STATES, PRODUCT_TYPES, LEAD_SOURCES, MOCK_SUBCATEGORIES, CHECKLIST_TEMPLATE_SOURCES, getCustomChecklistTemplate, ADVISORS, MANAGER } from '../../data/constants';
import ClientTypeahead from '../shared/ClientTypeahead';

const ALL_USERS = [MANAGER, ...ADVISORS];

function formatDate(isoStr) {
  if (!isoStr) return null;
  const [y, m, d] = isoStr.slice(0, 10).split('-');
  return `${d}. ${m}. ${y}`;
}

function TemplateCard({ source, selected, onSelect }) {
  const customStored = source.id === 'CUSTOM' ? getCustomChecklistTemplate() : null;
  const editedByName = customStored?.savedByName || source.editedByName;
  const editedAt = customStored ? formatDate(customStored.savedAt) : formatDate(source.editedAt);
  const hasCustom = source.id === 'CUSTOM' && !!customStored;
  const isEmpty = source.id === 'CUSTOM' && !customStored;

  return (
    <div
      onClick={onSelect}
      style={{
        flex: 1,
        border: `2px solid ${selected ? '#0d6efd' : '#dee2e6'}`,
        borderRadius: 8,
        padding: '10px 12px',
        cursor: 'pointer',
        background: selected ? '#f0f6ff' : '#fff',
        transition: 'all 0.12s',
        minWidth: 0,
      }}
    >
      <div className="d-flex align-items-center gap-2 mb-1">
        <div
          style={{
            width: 14, height: 14, borderRadius: '50%', flexShrink: 0,
            border: `2px solid ${selected ? '#0d6efd' : '#adb5bd'}`,
            background: selected ? '#0d6efd' : 'transparent',
          }}
        />
        <span className="fw-semibold" style={{ fontSize: 13 }}>{source.name}</span>
      </div>
      <p className="text-muted mb-1" style={{ fontSize: 11, lineHeight: 1.4 }}>{source.description}</p>
      {isEmpty ? (
        <span className="text-muted" style={{ fontSize: 10, fontStyle: 'italic' }}>Dosud neuložená</span>
      ) : (
        <span className="text-muted" style={{ fontSize: 10 }}>
          Upravil: <strong>{editedByName}</strong>{editedAt ? ` · ${editedAt}` : ''}
        </span>
      )}
    </div>
  );
}

export default function NovaAktivitaDialog({ defaultState, onSave, onClose, currentUser }) {
  const [form, setForm] = useState({
    title: '',
    source: '',
    client_name: '',
    system_state: defaultState || 'KE_ZPRACOVANI',
    product_type: '',
    note: '',
    deadline_date: '',
  });
  const [clientCardId, setClientCardId] = useState(null);
  const [isNewClient, setIsNewClient] = useState(false);
  const [selectedOwnerId, setSelectedOwnerId] = useState(currentUser?.id || ADVISORS[0].id);
  const [subcategoryId, setSubcategoryId] = useState('');
  const [valueCzk, setValueCzk] = useState(null);
  const [valuePoints, setValuePoints] = useState(null);
  const [checklistSource, setChecklistSource] = useState('BT_GLOBAL');
  const [errors, setErrors] = useState({});

  function validate() {
    const e = {};
    if (!form.title.trim()) e.title = 'Název je povinný.';
    return e;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const sub = subcategoryId ? MOCK_SUBCATEGORIES.find(s => s.id === subcategoryId) : null;
    const owner = ALL_USERS.find(u => u.id === selectedOwnerId) || ALL_USERS[0];
    onSave({
      ...form,
      product_type: form.product_type || null,
      deadline_date: form.deadline_date || null,
      client_name: form.client_name || null,
      client_card_id: clientCardId,
      is_new: isNewClient,
      product_subcategory_id: form.product_type === 'OSTATNI' ? subcategoryId || null : null,
      product_subcategory_label: form.product_type === 'OSTATNI' ? sub?.label || null : null,
      product_subcategory_color: form.product_type === 'OSTATNI' ? sub?.color || null : null,
      value_czk: valueCzk,
      value_points: valuePoints,
      checklist_source: checklistSource,
      owner_id: owner.id,
      owner_name: owner.name,
      owner_initials: owner.initials,
      owner_color: owner.color,
    });
  }

  const sources = Object.values(CHECKLIST_TEMPLATE_SOURCES);

  return (
    <div className="modal show d-block" style={{ zIndex: 1055 }} tabIndex="-1">
      <div className="modal-backdrop fade show" style={{ zIndex: 1054 }} onClick={onClose} />
      <div className="modal-dialog modal-dialog-centered modal-lg" style={{ zIndex: 1056, position: 'relative' }}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Nová aktivita</h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label small fw-semibold">Název aktivity *</label>
                <input
                  type="text"
                  className={`form-control form-control-sm ${errors.title ? 'is-invalid' : ''}`}
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="Novák Jan — hypotéka"
                />
                {errors.title && <div className="invalid-feedback">{errors.title}</div>}
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Zdroj leadu <span className="text-muted fw-normal">(volitelné)</span></label>
                <select
                  className="form-select form-select-sm"
                  value={form.source}
                  onChange={e => setForm(f => ({ ...f, source: e.target.value }))}
                >
                  <option value="">— nevybráno —</option>
                  {LEAD_SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Klient <span className="text-muted fw-normal">(volitelné)</span></label>
                <ClientTypeahead
                  value={form.client_name}
                  onChange={(result) => {
                    setForm(f => ({ ...f, client_name: result.client_name }));
                    setClientCardId(result.client_card_id);
                    setIsNewClient(result.is_new);
                  }}
                />
                {isNewClient && (
                  <div className="mt-1 text-primary" style={{ fontSize: 11 }}>
                    <i className="bi bi-info-circle me-1" />
                    Bude vytvořen nový klient po uložení aktivity.
                  </div>
                )}
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Vlastník aktivity</label>
                <div className="d-flex flex-wrap gap-2">
                  {ALL_USERS.map(u => (
                    <button
                      key={u.id}
                      type="button"
                      className={`btn btn-sm d-flex align-items-center gap-2 ${selectedOwnerId === u.id ? 'btn-primary' : 'btn-outline-secondary'}`}
                      onClick={() => setSelectedOwnerId(u.id)}
                    >
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
                        style={{ width: 20, height: 20, fontSize: 9, backgroundColor: u.color, flexShrink: 0 }}
                      >
                        {u.initials}
                      </div>
                      {u.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label small fw-semibold">Výchozí stav</label>
                  <select
                    className="form-select form-select-sm"
                    value={form.system_state}
                    onChange={e => setForm(f => ({ ...f, system_state: e.target.value }))}
                  >
                    {SYSTEM_STATES.map(s => (
                      <option key={s.code} value={s.code}>{s.label}</option>
                    ))}
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Typ produktu</label>
                  <select
                    className="form-select form-select-sm"
                    value={form.product_type}
                    onChange={e => { setForm(f => ({ ...f, product_type: e.target.value })); setSubcategoryId(''); }}
                  >
                    <option value="">— nevybráno —</option>
                    {PRODUCT_TYPES.map(p => (
                      <option key={p.code} value={p.code}>{p.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Termín aktivity <span className="text-muted fw-normal">(volitelné)</span></label>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  style={{ maxWidth: 200 }}
                  value={form.deadline_date}
                  onChange={e => setForm(f => ({ ...f, deadline_date: e.target.value }))}
                />
              </div>

              {form.product_type === 'OSTATNI' && (
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Podkategorie</label>
                  <select
                    className="form-select form-select-sm"
                    value={subcategoryId}
                    onChange={e => setSubcategoryId(e.target.value)}
                  >
                    <option value="">— vyberte podkategorii —</option>
                    {MOCK_SUBCATEGORIES.filter(s => s.is_active).map(sub => (
                      <option key={sub.id} value={sub.id}>{sub.label}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="mb-3">
                <label className="form-label small fw-semibold">Poznámka</label>
                <textarea
                  className="form-control form-control-sm"
                  rows={2}
                  value={form.note}
                  onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">
                  Hodnota obchodu <span className="text-muted fw-normal">(volitelné)</span>
                </label>
                <div className="row g-2">
                  <div className="col">
                    <div className="input-group input-group-sm">
                      <input
                        type="number"
                        className="form-control"
                        placeholder="0"
                        min="0"
                        value={valueCzk ?? ''}
                        onChange={e => setValueCzk(e.target.value ? Number(e.target.value) : null)}
                      />
                      <span className="input-group-text">Kč</span>
                    </div>
                  </div>
                  <div className="col">
                    <div className="input-group input-group-sm">
                      <input
                        type="number"
                        className="form-control"
                        placeholder="0"
                        min="0"
                        value={valuePoints ?? ''}
                        onChange={e => setValuePoints(e.target.value ? Number(e.target.value) : null)}
                      />
                      <span className="input-group-text">bodů</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Šablona checklistu */}
              <div className="mb-1">
                <label className="form-label small fw-semibold mb-2">Šablona checklistu</label>
                <div className="d-flex gap-2">
                  {sources.map(src => (
                    <TemplateCard
                      key={src.id}
                      source={src}
                      selected={checklistSource === src.id}
                      onSelect={() => setChecklistSource(src.id)}
                    />
                  ))}
                </div>
                {checklistSource === 'BT_GLOBAL' && form.product_type && (
                  <div className="mt-1 text-muted" style={{ fontSize: 11 }}>
                    <i className="bi bi-info-circle me-1" />
                    Bude použita šablona pro vybraný typ produktu.
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onClose}>Zrušit</button>
              <button type="submit" className="btn btn-primary btn-sm">Uložit</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
