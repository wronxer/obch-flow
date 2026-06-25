import { ADVISORS, MANAGER } from '../../data/constants';

const NAV_ITEMS = [
  { icon: 'bi-kanban',            label: 'Obchodní nástěnka', view: 'board',    active: true  },
  { icon: 'bi-person-lines-fill', label: 'Karta klienta',     view: 'client',   active: false },
  { icon: 'bi-bar-chart',         label: 'Přehledy',           view: 'reports',  active: false },
  { icon: 'bi-gear',              label: 'Nastavení',          view: 'settings', active: false },
  { icon: 'bi-collection',        label: 'Komponenty',         view: 'library',  active: true  },
];

export default function Sidebar({ currentView, onNavigate, currentRole, onRoleToggle }) {
  const isManager = currentRole === 'manager';
  const currentUser = isManager ? MANAGER : ADVISORS[0];

  return (
    <nav
      className="sidebar d-flex flex-column"
      style={{
        width: 220,
        minHeight: '100vh',
        backgroundColor: '#1e293b',
        color: '#e2e8f0',
        position: 'fixed',
        left: 0, top: 0, bottom: 0,
        zIndex: 1040,
      }}
    >
      {/* Logo */}
      <div className="px-4 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="fw-bold text-white" style={{ fontSize: 17 }}>
          BeTy <span style={{ color: '#0d6efd' }}>2</span>
        </div>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>Broker Trust</div>
      </div>

      {/* Navigation */}
      <nav className="flex-grow-1 px-2 py-3">
        {NAV_ITEMS.map(item => (
          <button
            key={item.view}
            className={`sidebar-nav-item w-100 d-flex align-items-center gap-3 px-3 py-2 mb-1 rounded ${
              currentView === item.view ? 'active' : ''
            } ${!item.active ? 'opacity-50' : ''}`}
            style={{
              color: currentView === item.view ? 'white' : 'rgba(255,255,255,0.55)',
              fontSize: 14,
              cursor: item.active ? 'pointer' : 'default',
            }}
            onClick={() => item.active && onNavigate(item.view)}
            disabled={!item.active}
          >
            <i className={`bi ${item.icon}`} style={{ fontSize: 16, width: 18, textAlign: 'center' }} />
            <span>{item.label}</span>
            {!item.active && (
              <span className="badge ms-auto" style={{ backgroundColor: 'rgba(255,255,255,0.15)', fontSize: 9, color: '#94a3b8' }}>brzy</span>
            )}
          </button>
        ))}
      </nav>

      {/* User + role switcher */}
      <div className="px-3 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="d-flex align-items-center gap-2 mb-2">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
            style={{ width: 32, height: 32, fontSize: 12, backgroundColor: currentUser.color }}
          >
            {currentUser.initials}
          </div>
          <div style={{ lineHeight: 1.2, minWidth: 0 }}>
            <div className="text-white fw-semibold text-truncate" style={{ fontSize: 13 }}>{currentUser.name}</div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11 }}>{isManager ? 'Manažer' : 'Poradce'}</div>
          </div>
        </div>
        <button
          className="btn btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
          style={{
            fontSize: 12,
            backgroundColor: 'rgba(255,255,255,0.07)',
            border: '1px solid rgba(255,255,255,0.15)',
            color: '#94a3b8',
          }}
          onClick={onRoleToggle}
        >
          <i className="bi bi-arrow-left-right" />
          Přepnout roli
        </button>
      </div>
    </nav>
  );
}
