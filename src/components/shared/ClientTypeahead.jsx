import { useState, useMemo } from 'react';
import { MOCK_CLIENTS } from '../../data/mockData';

export default function ClientTypeahead({ value, onChange }) {
  const [query, setQuery] = useState(value || '');
  const [showDropdown, setShowDropdown] = useState(false);

  const matches = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return MOCK_CLIENTS
      .filter(c =>
        c.full_name.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.phone?.includes(q)
      )
      .slice(0, 6);
  }, [query]);

  const canCreateNew = query.trim().length >= 2;
  const exactMatch = matches.find(c => c.full_name.toLowerCase() === query.toLowerCase());

  const handleSelectExisting = (client) => {
    setQuery(client.full_name);
    setShowDropdown(false);
    onChange({
      client_card_id: client.id,
      client_name: client.full_name,
      is_new: false,
    });
  };

  const handleCreateNew = () => {
    setShowDropdown(false);
    onChange({
      client_card_id: null,
      client_name: query.trim(),
      is_new: true,
    });
  };

  return (
    <div className="position-relative">
      <div className="input-group input-group-sm">
        <span className="input-group-text bg-light border-end-0">
          <i className="bi bi-search text-muted" />
        </span>
        <input
          type="text"
          className="form-control border-start-0"
          placeholder="Vyhledat klienta nebo zadat nového..."
          value={query}
          onChange={e => { setQuery(e.target.value); setShowDropdown(true); }}
          onFocus={() => setShowDropdown(true)}
          onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
        />
      </div>

      {showDropdown && (matches.length > 0 || canCreateNew) && (
        <div
          className="position-absolute w-100 bg-white border rounded shadow-sm mt-1"
          style={{ zIndex: 1060, maxHeight: 300, overflowY: 'auto' }}
        >
          {matches.length > 0 && (
            <>
              <div className="px-3 py-1 text-muted text-uppercase fw-semibold"
                style={{ fontSize: '0.65rem', letterSpacing: '0.05em', background: '#f8f9fa' }}>
                Existující klienti
              </div>
              {matches.map(c => (
                <button
                  key={c.id}
                  className="btn w-100 text-start border-0 px-3 py-2 d-flex align-items-start gap-2"
                  style={{ borderRadius: 0 }}
                  onMouseDown={() => handleSelectExisting(c)}
                >
                  <i className="bi bi-person-circle text-muted mt-1" />
                  <div className="flex-grow-1">
                    <div className="small fw-semibold">{c.full_name}</div>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                      {c.email || c.phone || 'bez kontaktu'}
                      {c.is_stub && (
                        <span className="badge bg-warning-subtle text-warning ms-1" style={{ fontSize: '0.65rem' }}>
                          neúplný
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </>
          )}

          {canCreateNew && !exactMatch && (
            <>
              {matches.length > 0 && <div style={{ borderTop: '1px solid #e9ecef' }} />}
              <button
                className="btn w-100 text-start border-0 px-3 py-2 d-flex align-items-center gap-2 text-primary"
                style={{ borderRadius: 0 }}
                onMouseDown={handleCreateNew}
              >
                <i className="bi bi-plus-circle" />
                <span className="small fw-semibold">
                  Vytvořit nového klienta "{query.trim()}"
                </span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
