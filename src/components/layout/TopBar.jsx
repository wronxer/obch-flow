import { useState, useRef, useEffect } from 'react';
import { PRODUCT_TYPES, LEAD_SOURCES, ADVISORS, MOCK_SUBCATEGORIES } from '../../data/constants';
import { SORT_FIELDS } from '../../utils/format';

export default function TopBar({
  currentRole,
  teamView,
  onToggleTeamView,
  onNewActivity,
  onOpenColumnManager,
  onOpenMyColumns,
  filters,
  onFiltersChange,
}) {
  const isManager = currentRole === 'manager';
  const [showGearMenu, setShowGearMenu] = useState(false);
  const gearRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (gearRef.current && !gearRef.current.contains(e.target)) setShowGearMenu(false);
    }
    if (showGearMenu) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showGearMenu]);

  return (
    <div
      className="topbar bg-white border-bottom px-4 d-flex align-items-center gap-3 flex-wrap"
      style={{ minHeight: 56, paddingTop: 10, paddingBottom: 10 }}
    >
      {/* Title */}
      <h1 className="h6 mb-0 fw-bold text-dark me-1" style={{ whiteSpace: 'nowrap', fontSize: 15 }}>
        Obchodní nástěnka
      </h1>

      {/* Moje / Tým toggle */}
      {isManager && (
        <div className="btn-group btn-group-sm" role="group">
          <button
            type="button"
            className={`btn ${!teamView ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => onToggleTeamView(false)}
          >
            Moje
          </button>
          <button
            type="button"
            className={`btn ${teamView ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => onToggleTeamView(true)}
          >
            Můj tým
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="d-flex align-items-center gap-2 flex-wrap">
        <select
          className="form-select form-select-sm"
          style={{ width: 'auto', minWidth: 140 }}
          value={filters.productTypes?.[0] || ''}
          onChange={e => onFiltersChange({ ...filters, productTypes: e.target.value ? [e.target.value] : [], subcategoryId: '' })}
        >
          <option value="">Všechny produkty</option>
          {PRODUCT_TYPES.map(pt => (
            <option key={pt.code} value={pt.code}>{pt.label}</option>
          ))}
        </select>

        {filters.productTypes?.[0] === 'OSTATNI' && (
          <select
            className="form-select form-select-sm"
            style={{ width: 'auto', minWidth: 160 }}
            value={filters.subcategoryId || ''}
            onChange={e => onFiltersChange({ ...filters, subcategoryId: e.target.value })}
          >
            <option value="">Všechny podkategorie</option>
            {MOCK_SUBCATEGORIES.filter(s => s.is_active).map(s => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        )}

        <select
          className="form-select form-select-sm"
          style={{ width: 'auto', minWidth: 120 }}
          value={filters.source || ''}
          onChange={e => onFiltersChange({ ...filters, source: e.target.value })}
        >
          <option value="">Všechny zdroje</option>
          {LEAD_SOURCES.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        {isManager && teamView && (
          <select
            className="form-select form-select-sm"
            style={{ width: 'auto', minWidth: 140 }}
            value={filters.advisors?.[0] || ''}
            onChange={e => onFiltersChange({ ...filters, advisors: e.target.value ? [e.target.value] : [] })}
          >
            <option value="">Všichni poradci</option>
            {ADVISORS.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        )}
      </div>

      {/* Fulltext search */}
      <div className="input-group input-group-sm" style={{ width: 'auto', minWidth: 200 }}>
        <span className="input-group-text bg-light border-end-0">
          <i className="bi bi-search text-muted" />
        </span>
        <input
          type="search"
          className="form-control border-start-0"
          placeholder="Hledat aktivitu nebo klienta..."
          value={filters.search || ''}
          onChange={e => onFiltersChange({ ...filters, search: e.target.value })}
        />
      </div>

      {/* Sort */}
      <div className="d-flex align-items-center gap-1">
        <select
          className="form-select form-select-sm"
          style={{ width: 'auto', minWidth: 150 }}
          value={filters.sortField || ''}
          onChange={e => onFiltersChange({ ...filters, sortField: e.target.value })}
        >
          <option value="">Bez řazení</option>
          {SORT_FIELDS.map(f => (
            <option key={f.code} value={f.code}>{f.label}</option>
          ))}
        </select>
        {filters.sortField && (
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            title={filters.sortDir === 'desc' ? 'Sestupně' : 'Vzestupně'}
            onClick={() => onFiltersChange({ ...filters, sortDir: filters.sortDir === 'desc' ? 'asc' : 'desc' })}
          >
            <i className={`bi ${filters.sortDir === 'desc' ? 'bi-sort-down' : 'bi-sort-up'}`} />
          </button>
        )}
      </div>

      {/* Spacer */}
      <div className="flex-grow-1" />

      {/* Gear — dropdown nebo přímé otevření */}
      <div ref={gearRef} style={{ position: 'relative' }}>
        {isManager ? (
          <>
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setShowGearMenu(v => !v)}
              title="Nastavení sloupců"
            >
              <i className="bi bi-gear" />
            </button>
            {showGearMenu && (
              <div
                className="card shadow border-0 py-1"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 'calc(100% + 4px)',
                  zIndex: 9999,
                  minWidth: 220,
                  borderRadius: 8,
                }}
              >
                <button
                  className="btn btn-link text-start text-dark text-decoration-none px-3 py-2 d-flex align-items-center gap-2"
                  style={{ fontSize: 13, whiteSpace: 'nowrap' }}
                  onClick={() => { setShowGearMenu(false); onOpenMyColumns(); }}
                >
                  <i className="bi bi-person-gear text-muted" />Moje nastavení sloupců
                </button>
                <button
                  className="btn btn-link text-start text-dark text-decoration-none px-3 py-2 d-flex align-items-center gap-2"
                  style={{ fontSize: 13, whiteSpace: 'nowrap' }}
                  onClick={() => { setShowGearMenu(false); onOpenColumnManager(); }}
                >
                  <i className="bi bi-people-fill text-muted" />Správa sloupců týmu
                </button>
              </div>
            )}
          </>
        ) : (
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={onOpenMyColumns}
            title="Moje nastavení sloupců"
          >
            <i className="bi bi-gear" />
          </button>
        )}
      </div>

      <button className="btn btn-sm btn-primary" onClick={() => onNewActivity(null)}>
        <i className="bi bi-plus-lg me-1" />Nová aktivita
      </button>
    </div>
  );
}
