import { useState } from 'react';
import { MOCK_SUBCATEGORIES, SYSTEM_STATES } from '../../data/constants';

const ICON_PRESETS = [
  'bi-tag', 'bi-piggy-bank', 'bi-house-heart', 'bi-buildings',
  'bi-briefcase', 'bi-graph-up', 'bi-shield-check', 'bi-star',
  'bi-lightning', 'bi-coin',
];

const SYS_OPTIONS = [
  { value: '', label: '— žádný sys-check —' },
  { value: 'CLIENT_CARD_EXISTS',    label: 'CLIENT_CARD_EXISTS' },
  { value: 'TIMELINE_HAS_CALL',     label: 'TIMELINE_HAS_CALL' },
  { value: 'TIMELINE_HAS_MEETING',  label: 'TIMELINE_HAS_MEETING' },
  { value: 'SOURCE_FILLED',         label: 'SOURCE_FILLED' },
  { value: 'PRODUCT_ATTRIBUTES_MIN',label: 'PRODUCT_ATTRIBUTES_MIN' },
];

function makeEmptyTemplate() {
  return SYSTEM_STATES.map(s => ({ phase: s.code, label: s.label, items: [] }));
}

function ChecklistSectionEditor({ section, onChange }) {
  function updateItem(i, field, value) {
    const items = section.items.map((item, idx) => idx === i ? { ...item, [field]: value } : item);
    onChange({ ...section, items });
  }
  function removeItem(i) {
    onChange({ ...section, items: section.items.filter((_, idx) => idx !== i) });
  }
  function addItem() {
    const newItem = { id: `ci-${Date.now()}-${Math.random().toString(36).slice(2,6)}`, text: '', sys: null };
    onChange({ ...section, items: [...section.items, newItem] });
  }

  return (
    <div className="mb-3">
      <div className="fw-semibold small mb-2 text-muted text-uppercase" style={{ fontSize: 11, letterSpacing: '0.05em' }}>
        {section.label}
      </div>
      {section.items.map((item, i) => (
        <div key={item.id} className="d-flex gap-2 mb-1 align-items-center">
          <input
            type="text"
            className="form-control form-control-sm"
            value={item.text}
            placeholder="Text položky…"
            onChange={e => updateItem(i, 'text', e.target.value)}
          />
          <select
            className="form-select form-select-sm flex-shrink-0"
            style={{ width: 180 }}
            value={item.sys || ''}
            onChange={e => updateItem(i, 'sys', e.target.value || null)}
          >
            {SYS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button className="btn btn-sm btn-outline-danger flex-shrink-0" onClick={() => removeItem(i)}>
            <i className="bi bi-trash" />
          </button>
        </div>
      ))}
      <button className="btn btn-sm btn-link text-muted ps-0 py-1" style={{ fontSize: 12 }} onClick={addItem}>
        + Přidat krok
      </button>
    </div>
  );
}

function SubcategoryEditModal({ subcategoryId, subcategories, onSave, onClose }) {
  const existing = subcategoryId !== 'new' ? subcategories.find(s => s.id === subcategoryId) : null;
  const [activeTab, setActiveTab] = useState('basic');
  const [form, setForm] = useState({
    label: existing?.label || '',
    color: existing?.color || '#6366f1',
    icon: existing?.icon || 'bi-tag',
  });
  const [template, setTemplate] = useState(
    existing ? existing.checklist_template : makeEmptyTemplate()
  );

  function updateSection(idx, updated) {
    setTemplate(prev => prev.map((s, i) => i === idx ? updated : s));
  }

  function handleSave() {
    if (!form.label.trim()) return;
    const id = existing?.id || `sub-${Date.now()}`;
    onSave({
      id,
      label: form.label.trim(),
      color: form.color,
      icon: form.icon,
      display_order: existing?.display_order || 99,
      is_active: existing?.is_active !== undefined ? existing.is_active : true,
      checklist_template: template,
    });
  }

  return (
    <div className="modal show d-block" style={{ zIndex: 1090 }} tabIndex="-1">
      <div className="modal-backdrop fade show" style={{ zIndex: 1089 }} onClick={onClose} />
      <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable" style={{ zIndex: 1091, position: 'relative' }}>
        <div className="modal-content">
          <div className="modal-header">
            <h6 className="modal-title fw-semibold">
              {existing ? `Upravit: ${existing.label}` : 'Nová podkategorie'}
            </h6>
            <button className="btn-close btn-sm" onClick={onClose} />
          </div>

          <div className="modal-body">
            <ul className="nav nav-tabs mb-3" style={{ fontSize: 13 }}>
              <li className="nav-item">
                <button className={`nav-link py-1 px-3 ${activeTab === 'basic' ? 'active' : ''}`} onClick={() => setActiveTab('basic')}>
                  Základní info
                </button>
              </li>
              <li className="nav-item">
                <button className={`nav-link py-1 px-3 ${activeTab === 'checklist' ? 'active' : ''}`} onClick={() => setActiveTab('checklist')}>
                  Checklist šablona
                </button>
              </li>
            </ul>

            {activeTab === 'basic' && (
              <div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Název *</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={form.label}
                    placeholder="Název podkategorie"
                    onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
                  />
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label small fw-semibold">Barva</label>
                    <div className="d-flex gap-2 flex-wrap mt-1">
                      {['#6366f1','#8b5cf6','#ec4899','#ef4444','#f59e0b','#10b981','#06b6d4','#16a34a'].map(c => (
                        <button
                          key={c}
                          type="button"
                          className="border-0 p-0"
                          style={{
                            width: 24, height: 24, borderRadius: '50%', backgroundColor: c,
                            outline: form.color === c ? `3px solid ${c}` : 'none',
                            outlineOffset: 2,
                            cursor: 'pointer',
                          }}
                          onClick={() => setForm(f => ({ ...f, color: c }))}
                        />
                      ))}
                    </div>
                    <input
                      type="color"
                      className="form-control form-control-sm form-control-color mt-2"
                      value={form.color}
                      style={{ width: 40, height: 30, padding: 2 }}
                      onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                      title="Vlastní barva"
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">Ikona</label>
                    <div className="d-flex gap-2 flex-wrap mt-1">
                      {ICON_PRESETS.map(icon => (
                        <button
                          key={icon}
                          type="button"
                          className={`btn btn-sm ${form.icon === icon ? 'btn-primary' : 'btn-outline-secondary'}`}
                          style={{ width: 34, height: 34, padding: 0 }}
                          onClick={() => setForm(f => ({ ...f, icon }))}
                          title={icon}
                        >
                          <i className={`bi ${icon}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded" style={{ backgroundColor: form.color + '15', border: `1px solid ${form.color}40` }}>
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: 36, height: 36, background: form.color + '25', color: form.color }}
                    >
                      <i className={`bi ${form.icon}`} style={{ fontSize: 16 }} />
                    </span>
                    <div>
                      <div className="fw-semibold" style={{ color: form.color }}>{form.label || 'Náhled'}</div>
                      <div className="text-muted small">Ostatní › {form.label || 'podkategorie'}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'checklist' && (
              <div>
                <p className="text-muted small mb-3">
                  Definujte kroky checklistu per fáze. Poradce si může libovolně přidávat vlastní kroky.
                  Prázdná sekce je v pořádku.
                </p>
                {template.map((section, idx) => (
                  <ChecklistSectionEditor
                    key={section.phase}
                    section={section}
                    onChange={updated => updateSection(idx, updated)}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button className="btn btn-outline-secondary btn-sm" onClick={onClose}>Zrušit</button>
            <button
              className="btn btn-primary btn-sm"
              onClick={handleSave}
              disabled={!form.label.trim()}
            >
              <i className="bi bi-check-lg me-1" />Uložit podkategorii
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SpravaPodkategoriiPanel() {
  const [subcategories, setSubcategories] = useState(MOCK_SUBCATEGORIES);
  const [editingId, setEditingId] = useState(null);

  function handleSave(updated) {
    setSubcategories(prev => {
      const exists = prev.find(s => s.id === updated.id);
      if (exists) return prev.map(s => s.id === updated.id ? updated : s);
      return [...prev, updated];
    });
    setEditingId(null);
  }

  function handleDeactivate(id) {
    setSubcategories(prev => prev.map(s => s.id === id ? { ...s, is_active: !s.is_active } : s));
  }

  return (
    <div>
      <p className="text-muted small mb-3">
        Definujte vlastní produktové podkategorie pro typ <strong>Ostatní</strong>.
        Každá podkategorie má vlastní checklist šablonu.
      </p>

      {subcategories.map(sub => (
        <div
          key={sub.id}
          className={`d-flex align-items-center gap-3 p-3 border rounded mb-2${!sub.is_active ? ' opacity-50' : ''}`}
        >
          <span
            className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 36, height: 36, background: sub.color + '20', color: sub.color }}
          >
            <i className={`bi ${sub.icon || 'bi-tag'}`} style={{ fontSize: 15 }} />
          </span>
          <div className="flex-grow-1">
            <div className="fw-semibold small">{sub.label}</div>
            <div className="text-muted" style={{ fontSize: 11 }}>
              {sub.checklist_template.reduce((acc, s) => acc + s.items.length, 0)} položek · {sub.is_active ? 'Aktivní' : 'Neaktivní'}
            </div>
          </div>
          <button className="btn btn-sm btn-outline-secondary" onClick={() => setEditingId(sub.id)}>
            Upravit
          </button>
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={() => handleDeactivate(sub.id)}
            title={sub.is_active ? 'Deaktivovat' : 'Aktivovat'}
          >
            <i className={`bi ${sub.is_active ? 'bi-eye-slash' : 'bi-eye'}`} />
          </button>
        </div>
      ))}

      <button
        className="btn btn-outline-primary btn-sm w-100 mt-2"
        onClick={() => setEditingId('new')}
      >
        <i className="bi bi-plus-lg me-1" />Přidat podkategorii
      </button>

      {editingId && (
        <SubcategoryEditModal
          subcategoryId={editingId}
          subcategories={subcategories}
          onSave={handleSave}
          onClose={() => setEditingId(null)}
        />
      )}
    </div>
  );
}
