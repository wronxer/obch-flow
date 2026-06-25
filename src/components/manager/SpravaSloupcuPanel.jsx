import { useState } from 'react';
import { SYSTEM_STATES } from '../../data/constants';
import SpravaPodkategoriiPanel from './SpravaPodkategoriiPanel';

export default function SpravaSloupcuPanel({ onClose }) {
  const [activeTab, setActiveTab] = useState('columns');
  const [config, setConfig] = useState(() =>
    SYSTEM_STATES.map(s => ({ ...s, customLabel: '', hidden: false }))
  );
  const [extraColumns, setExtraColumns] = useState([]);
  const [showNewRow, setShowNewRow] = useState(false);
  const [newCol, setNewCol] = useState({ name: '', mappedState: 'KE_ZPRACOVANI', order: 99 });

  function updateConfig(code, field, value) {
    setConfig(prev => prev.map(c => c.code === code ? { ...c, [field]: value } : c));
  }

  function addExtraColumn() {
    if (!newCol.name.trim()) return;
    setExtraColumns(prev => [...prev, { ...newCol, id: Date.now() }]);
    setNewCol({ name: '', mappedState: 'KE_ZPRACOVANI', order: 99 });
    setShowNewRow(false);
  }

  return (
    <div className="modal show d-block" style={{ zIndex: 1070 }} tabIndex="-1">
      <div className="modal-backdrop fade show" style={{ zIndex: 1069 }} onClick={onClose} />
      <div className="modal-dialog modal-lg modal-dialog-centered" style={{ zIndex: 1071, position: 'relative' }}>
        <div className="modal-content">
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title"><i className="bi bi-gear me-2" />Nastavení</h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <div className="px-4 pt-2">
            <ul className="nav nav-tabs" style={{ fontSize: 13 }}>
              <li className="nav-item">
                <button className={`nav-link py-1 px-3 ${activeTab === 'columns' ? 'active' : ''}`} onClick={() => setActiveTab('columns')}>
                  Sloupce
                </button>
              </li>
              <li className="nav-item">
                <button className={`nav-link py-1 px-3 ${activeTab === 'subcategories' ? 'active' : ''}`} onClick={() => setActiveTab('subcategories')}>
                  Podkategorie Ostatní
                </button>
              </li>
            </ul>
          </div>
          <div className="modal-body pt-3">
            {activeTab === 'subcategories' && <SpravaPodkategoriiPanel />}
            {activeTab === 'columns' && (
              <div>
                <table className="table table-sm table-bordered align-middle">
                  <thead className="table-light">
                    <tr>
                      <th style={{ fontSize: 12 }}>Systémový stav</th>
                      <th style={{ fontSize: 12 }}>Výchozí label</th>
                      <th style={{ fontSize: 12 }}>Můj label</th>
                      <th style={{ fontSize: 12 }} className="text-center">Skrytý</th>
                    </tr>
                  </thead>
                  <tbody>
                    {config.map(c => (
                      <tr key={c.code}>
                        <td className="text-muted small">{c.code}</td>
                        <td className="small">{c.label}</td>
                        <td>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={c.customLabel}
                            placeholder={c.label}
                            onChange={e => updateConfig(c.code, 'customLabel', e.target.value)}
                          />
                        </td>
                        <td className="text-center">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            checked={c.hidden}
                            onChange={e => updateConfig(c.code, 'hidden', e.target.checked)}
                          />
                        </td>
                      </tr>
                    ))}
                    {extraColumns.map(ec => (
                      <tr key={ec.id} className="table-info">
                        <td className="small text-muted">Pomocný</td>
                        <td className="small" colSpan={2}>{ec.name} → {ec.mappedState}</td>
                        <td className="text-center">
                          <button className="btn btn-link btn-sm text-danger p-0" onClick={() => setExtraColumns(prev => prev.filter(c => c.id !== ec.id))}>
                            <i className="bi bi-x-lg" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {showNewRow && (
                      <tr className="table-warning">
                        <td className="small text-muted">Nový</td>
                        <td>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Název sloupce"
                            value={newCol.name}
                            onChange={e => setNewCol(n => ({ ...n, name: e.target.value }))}
                          />
                        </td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            value={newCol.mappedState}
                            onChange={e => setNewCol(n => ({ ...n, mappedState: e.target.value }))}
                          >
                            {SYSTEM_STATES.map(s => <option key={s.code} value={s.code}>{s.label}</option>)}
                          </select>
                        </td>
                        <td className="text-center">
                          <button className="btn btn-success btn-sm" onClick={addExtraColumn}>
                            <i className="bi bi-check-lg" />
                          </button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <button className="btn btn-outline-secondary btn-sm" onClick={() => setShowNewRow(true)}>
                  <i className="bi bi-plus-lg me-1" />Přidat pomocný sloupec
                </button>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button className="btn btn-outline-secondary btn-sm" onClick={onClose}>Zrušit</button>
            <button className="btn btn-primary btn-sm" onClick={onClose}>
              <i className="bi bi-check-lg me-1"></i>Uložit nastavení
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
