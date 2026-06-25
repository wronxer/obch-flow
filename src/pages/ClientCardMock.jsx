export default function ClientCardMock() {
  const params = new URLSearchParams(window.location.search);
  const clientId = params.get('id') || window.location.pathname.split('/klient/')[1]?.split('?')[0];
  const clientName = params.get('name');

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f8f9fa',
      padding: '2rem',
      fontFamily: 'system-ui, sans-serif',
    }}>
      <div style={{
        maxWidth: 800,
        margin: '0 auto',
        background: 'white',
        padding: '2rem',
        borderRadius: 12,
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
      }}>
        <div style={{ marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #e9ecef' }}>
          <div style={{ fontSize: '0.75rem', color: '#6c757d', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
            Karta klienta — placeholder
          </div>
          <h1 style={{ margin: 0, fontSize: '1.5rem' }}>{clientName ? decodeURIComponent(clientName) : 'Bez jména'}</h1>
          <div style={{ fontSize: '0.85rem', color: '#6c757d', marginTop: 4 }}>
            ID: {clientId || 'neuvedeno'}
          </div>
        </div>

        <div style={{ padding: '2rem', textAlign: 'center', background: '#f8f9fa', borderRadius: 8 }}>
          <i className="bi bi-person-circle" style={{ fontSize: '3rem', color: '#adb5bd' }} />
          <div style={{ marginTop: '1rem', color: '#6c757d' }}>
            Toto je placeholder karty klienta v rámci prototypu.
            <br />
            V produkci zde bude plná karta klienta BeTy 2.
          </div>
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={() => window.close()}
          >
            <i className="bi bi-x-lg me-1" />Zavřít záložku
          </button>
        </div>
      </div>
    </div>
  );
}
