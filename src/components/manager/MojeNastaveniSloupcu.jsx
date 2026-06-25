import { useState, useEffect } from 'react';
import { SYSTEM_STATES, SYSTEM_STATE_DEFAULT_COLORS } from '../../data/constants';
import ColorPickerDropdown from '../shared/ColorPickerDropdown';

export default function MojeNastaveniSloupcu({ show, onHide, userOverrides, onPreviewChange, onSave, onReset }) {
  const [localOverrides, setLocalOverrides] = useState(() => ({ ...userOverrides }));
  const [openPickerId, setOpenPickerId] = useState(null);

  // Live preview — propagate changes immediately to kanban
  useEffect(() => {
    onPreviewChange(localOverrides);
  }, [localOverrides]);

  // Sync when userOverrides change externally (e.g. reset)
  useEffect(() => {
    setLocalOverrides({ ...userOverrides });
  }, [userOverrides]);

  function setField(stateCode, field, value) {
    setLocalOverrides(prev => ({
      ...prev,
      [stateCode]: { ...prev[stateCode], [field]: value || undefined },
    }));
  }

  function handleSave() {
    onSave(localOverrides);
    onHide();
  }

  function handleClose() {
    setLocalOverrides({ ...userOverrides });
    onPreviewChange(null);
    onHide();
  }

  function handleReset() {
    setLocalOverrides({});
    onReset();
  }

  if (!show) return null;

  return (
    <div className="modal show d-block" style={{ zIndex: 1070 }} tabIndex="-1">
      <div className="modal-backdrop fade show" style={{ zIndex: 1069 }} onClick={handleClose} />
      <div className="modal-dialog modal-dialog-centered" style={{ zIndex: 1071, position: 'relative' }}>
        <div className="modal-content">

          <div className="modal-header border-0 pb-0">
            <div>
              <h5 className="modal-title fw-semibold mb-0">Moje nastavení sloupců</h5>
              <p className="text-muted small mb-0">Přizpůsobte si kanban — změny vidíte jen vy.</p>
            </div>
            <button className="btn-close" onClick={handleClose} />
          </div>

          <div className="modal-body" style={{ overflowVisible: 'visible' }}>
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr className="text-muted" style={{ fontSize: '0.72rem' }}>
                  <th className="fw-normal">Výchozí název</th>
                  <th className="fw-normal">Můj název</th>
                  <th className="fw-normal text-center">Barva</th>
                  <th className="fw-normal text-center">Skrýt</th>
                </tr>
              </thead>
              <tbody>
                {SYSTEM_STATES.map(state => {
                  const override = localOverrides[state.code] || {};
                  const effectiveColor = override.custom_color || SYSTEM_STATE_DEFAULT_COLORS[state.code];
                  const isVRealizaci = state.code === 'V_REALIZACI';

                  return (
                    <tr key={state.code}>
                      {/* Výchozí název s barevným dotem */}
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <span
                            className="rounded-circle flex-shrink-0"
                            style={{ width: 8, height: 8, background: effectiveColor, display: 'inline-block' }}
                          />
                          <span className="small">{state.label}</span>
                        </div>
                      </td>

                      {/* Vlastní label */}
                      <td>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder={state.label}
                          value={override.custom_label || ''}
                          onChange={e => setField(state.code, 'custom_label', e.target.value)}
                          style={{ minWidth: 110 }}
                        />
                      </td>

                      {/* Color picker */}
                      <td className="text-center" style={{ position: 'relative' }}>
                        <button
                          type="button"
                          className="btn p-0 border-0"
                          style={{
                            width: 28, height: 28,
                            borderRadius: '50%',
                            background: effectiveColor,
                            boxShadow: `0 0 0 2px white, 0 0 0 3px ${effectiveColor}`,
                            transition: 'transform 0.1s',
                            cursor: 'pointer',
                          }}
                          onClick={() => setOpenPickerId(openPickerId === state.code ? null : state.code)}
                          title="Změnit barvu"
                        />
                        {openPickerId === state.code && (
                          <ColorPickerDropdown
                            currentColor={effectiveColor}
                            defaultColor={SYSTEM_STATE_DEFAULT_COLORS[state.code]}
                            onSelect={hex => {
                              setField(state.code, 'custom_color', hex);
                              setOpenPickerId(null);
                            }}
                            onClose={() => setOpenPickerId(null)}
                          />
                        )}
                      </td>

                      {/* Skrýt checkbox */}
                      <td className="text-center">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={override.is_hidden || false}
                          disabled={isVRealizaci}
                          title={isVRealizaci ? 'Stav V realizaci nelze skrýt' : ''}
                          onChange={e => setField(state.code, 'is_hidden', e.target.checked || undefined)}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="modal-footer border-0 pt-0 d-flex justify-content-between">
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleReset}>
              Obnovit výchozí
            </button>
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleClose}>
                Zrušit
              </button>
              <button type="button" className="btn btn-sm btn-primary" onClick={handleSave}>
                <i className="bi bi-check-lg me-1" />Uložit
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
