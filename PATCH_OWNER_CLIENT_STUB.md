# PATCH: FREQ-289-26/27/28 — Owner, proklik na klienta, stub KK

## Co implementovat

Tři samostatné funkce v jednom patchi:
1. **FREQ-289-26** — Předání aktivity jinému uživateli (owner)
2. **FREQ-289-27** — Přímý proklik na kartu klienta (otevře v novém tabu)
3. **FREQ-289-28** — Založení nového klienta z aktivity (stub KK přes typeahead)

---

## ⚠️ Než začneš implementovat

Před implementací vygeneruj soubor **CHANGES_SO_FAR.md** v rootu projektu, kde
shrneš co jsme implementovali nad rámec nebo odlišně od původních PATCH souborů.
Pro každou odchylku uveď:
- Kterého PATCH souboru / FREQ se týká
- Co bylo navrženo
- Co se reálně implementovalo
- Důvod (pokud byl)

Cíl: synchronizace s analytikem pro update Confluence zadání. Bez tohoto kroku
nemůže být zadání pro Havita konzistentní s prototypem.

---

## 1. FREQ-289-26 — Předání aktivity

### 1a. Rozšíř Activity model v mockData.js

```js
// Každá aktivita má nově owner_id (vlastníka) a created_by_id (zakladatele).
// Při migraci stávajícího mockData: owner_id = current advisor_id, created_by_id = stejné.

{
  id: 'act-001',
  // ... existující pole ...

  // Nová pole vlastnictví:
  owner_id: 'adv-001',
  owner_name: 'Petra Svobodová',
  owner_initials: 'PS',
  owner_color: '#0d6efd',

  // Audit zakladatele (immutable):
  created_by_id: 'adv-001',
  created_by_name: 'Petra Svobodová',

  // Pokud byla aktivita předaná v minulosti, přidej do records:
  // (na 1-2 aktivitách pro demo)
}

// Příklad timeline záznamu předání:
{
  id: 'rec-transfer-001',
  type: 'OWNER_CHANGED',          // nový typ
  title: 'Aktivita předána',
  date: '2026-04-15',
  from_owner_name: 'Jana Horáková',
  to_owner_name: 'Petra Svobodová',
  note: 'Jedu na dovolenou, převezmi prosím',  // volitelně
  created_by: 'adv-003',
  created_at: '2026-04-15T09:30:00Z',
  is_system: true,                // zobrazí se jako systémový záznam
}
```

### 1b. Vytvoř TransferDialog.jsx

Soubor: `/src/components/dialogs/TransferDialog.jsx`

```jsx
import { useState, useMemo } from 'react';
import Avatar from '../shared/Avatar';
import { ADVISORS, MANAGER } from '../../data/constants';

// Seznam uživatelů, kterým lze předat (v reálu by šlo z BE — filtr na tým SP)
const ALL_USERS = [...ADVISORS, MANAGER];

export default function TransferDialog({ show, onHide, activity, currentUser, onTransfer }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [note, setNote] = useState('');
  const [notify, setNotify] = useState(true);

  // Filtruj seznam: vyloučit sám sebe, vyloučit současného vlastníka, filtr podle searchQuery
  const filteredUsers = useMemo(() =>
    ALL_USERS
      .filter(u => u.id !== currentUser.id && u.id !== activity.owner_id)
      .filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase())),
    [searchQuery, activity.owner_id, currentUser.id]
  );

  const selected = ALL_USERS.find(u => u.id === selectedUserId);

  const handleSubmit = () => {
    if (!selectedUserId) return;
    onTransfer({
      activityId: activity.id,
      newOwnerId: selectedUserId,
      newOwnerName: selected.name,
      newOwnerInitials: selected.initials,
      newOwnerColor: selected.color,
      note: note.trim(),
      notify,
    });
    onHide();
  };

  if (!show) return null;

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 540 }}>
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: 12 }}>

          <div className="modal-header border-0 pb-2">
            <div>
              <h5 className="modal-title fw-semibold mb-1">Předat aktivitu</h5>
              <div className="text-muted small">{activity.title}</div>
            </div>
            <button className="btn-close" onClick={onHide} />
          </div>

          <div className="modal-body pt-2">
            {/* Současný vlastník */}
            <div className="mb-3 pb-3 border-bottom">
              <div className="text-muted text-uppercase fw-semibold mb-2"
                style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                Současný vlastník
              </div>
              <div className="d-flex align-items-center gap-2">
                <Avatar advisor={{
                  name: activity.owner_name,
                  initials: activity.owner_initials,
                  color: activity.owner_color,
                }} size="sm" />
                <span className="fw-semibold small">{activity.owner_name}</span>
              </div>
            </div>

            {/* Vyhledávač uživatelů */}
            <div className="mb-3">
              <label className="text-muted text-uppercase fw-semibold d-block mb-2"
                style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                Předat na
              </label>
              <div className="input-group input-group-sm mb-2">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-search text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder="Vyhledat uživatele..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Seznam uživatelů */}
              <div
                className="border rounded"
                style={{ maxHeight: 200, overflowY: 'auto' }}
              >
                {filteredUsers.length === 0 ? (
                  <div className="text-muted small text-center py-3">
                    Žádný uživatel nenalezen
                  </div>
                ) : (
                  filteredUsers.map(u => (
                    <button
                      key={u.id}
                      className={`btn w-100 text-start border-0 d-flex align-items-center gap-2 px-3 py-2 ${
                        selectedUserId === u.id ? 'bg-primary bg-opacity-10' : ''
                      }`}
                      style={{ borderRadius: 0 }}
                      onClick={() => setSelectedUserId(u.id)}
                    >
                      <Avatar advisor={u} size="sm" />
                      <span className="fw-semibold small">{u.name}</span>
                      <span className="text-muted ms-auto" style={{ fontSize: '0.72rem' }}>
                        {u.id === MANAGER.id ? 'Manažer' : 'Poradce'}
                      </span>
                      {selectedUserId === u.id && (
                        <i className="bi bi-check-circle-fill text-primary" />
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Poznámka */}
            <div className="mb-3">
              <label className="text-muted text-uppercase fw-semibold d-block mb-2"
                style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                Poznámka pro nového vlastníka (volitelné)
              </label>
              <textarea
                className="form-control form-control-sm"
                rows={2}
                placeholder="Např. 'Jedu na dovolenou, převezmi prosím'"
                value={note}
                onChange={e => setNote(e.target.value)}
                style={{ resize: 'none', fontSize: '0.875rem' }}
              />
            </div>

            {/* Notifikace */}
            <div className="form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="transfer-notify"
                checked={notify}
                onChange={e => setNotify(e.target.checked)}
              />
              <label className="form-check-label small" htmlFor="transfer-notify">
                Upozornit nového vlastníka in-app notifikací
              </label>
            </div>
          </div>

          <div className="modal-footer border-0 pt-0">
            <button className="btn btn-sm btn-outline-secondary" onClick={onHide}>
              Zrušit
            </button>
            <button
              className="btn btn-sm btn-primary"
              onClick={handleSubmit}
              disabled={!selectedUserId}
            >
              Předat aktivitu
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
```

### 1c. Aktualizuj useKanban.js — funkce transferActivity

```js
function transferActivity({ activityId, newOwnerId, newOwnerName, newOwnerInitials, newOwnerColor, note, notify }, currentUser) {
  setActivities(prev => prev.map(a => {
    if (a.id !== activityId) return a;

    // Timeline záznam předání
    const transferRecord = {
      id: 'rec-transfer-' + Date.now(),
      type: 'OWNER_CHANGED',
      title: 'Aktivita předána',
      date: new Date().toISOString().slice(0, 10),
      from_owner_name: a.owner_name,
      to_owner_name: newOwnerName,
      note: note || null,
      created_by: currentUser.id,
      created_at: new Date().toISOString(),
      is_system: true,
    };

    return {
      ...a,
      owner_id: newOwnerId,
      owner_name: newOwnerName,
      owner_initials: newOwnerInitials,
      owner_color: newOwnerColor,
      records: [...(a.records || []), transferRecord],
      transferred_at: new Date().toISOString(),  // pro "🆕 nově" badge (<24h)
    };
  }));

  if (notify) {
    showToast(`${newOwnerName} bude upozorněn/a`, 'info');
  }
  showToast('Aktivita předána ✓', 'success');
}
```

### 1d. Přidej tlačítko do ActivityDetailModal.jsx — overflow menu

```jsx
// V hlavičce detailu, do dropdown menu (vedle Sjednat | Duplikovat | Archivovat):
<li>
  <button className="dropdown-item" onClick={() => setShowTransfer(true)}>
    <i className="bi bi-person-arrow-up me-2" />Předat aktivitu
  </button>
</li>

// V renderování — TransferDialog:
{showTransfer && (
  <TransferDialog
    show={showTransfer}
    onHide={() => setShowTransfer(false)}
    activity={activity}
    currentUser={currentUser}
    onTransfer={(data) => {
      transferActivity(data, currentUser);
      onHide();  // zavři detail aktivity po předání
    }}
  />
)}
```

### 1e. Přidej Owner sekci do záložky Detail

```jsx
// V záložce Detail (nebo v pravém sidebaru ActivityDetailModal):
<div className="mb-3">
  <label className="text-muted text-uppercase fw-semibold d-block mb-2"
    style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
    Vlastník
  </label>
  <div className="d-flex align-items-center gap-2">
    <Avatar advisor={{
      name: activity.owner_name,
      initials: activity.owner_initials,
      color: activity.owner_color,
    }} size="sm" />
    <span className="fw-semibold small">{activity.owner_name}</span>
    <button
      className="btn btn-sm btn-link text-muted ms-auto p-0"
      style={{ fontSize: '0.78rem' }}
      onClick={() => setShowTransfer(true)}
    >
      Předat
    </button>
  </div>
  {activity.created_by_name && activity.created_by_id !== activity.owner_id && (
    <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
      Založil/a: {activity.created_by_name}
    </div>
  )}
</div>
```

### 1f. Volitelné — "🆕 nově" badge na kartičce kanbanu

```jsx
// V ObchodniKarta — pokud transferred_at < 24h:
{activity.transferred_at && (Date.now() - new Date(activity.transferred_at).getTime() < 86400000) && (
  <span className="badge bg-primary-subtle text-primary border border-primary-subtle"
    style={{ fontSize: '0.7rem' }}>
    🆕 nově
  </span>
)}
```

### 1g. Aktualizuj TimelineTab — render OWNER_CHANGED záznamu

Přidej do switche typů záznamů ikonu a render pro `OWNER_CHANGED`:

```jsx
case 'OWNER_CHANGED':
  return (
    <div className="d-flex gap-2 py-2 opacity-75">
      <i className="bi bi-person-arrow-up text-muted" style={{ fontSize: '0.9rem' }} />
      <div className="flex-grow-1">
        <div className="small">
          <strong>{record.from_owner_name}</strong> → <strong>{record.to_owner_name}</strong>
        </div>
        {record.note && (
          <div className="text-muted mt-1 fst-italic" style={{ fontSize: '0.8rem' }}>
            "{record.note}"
          </div>
        )}
        <div className="text-muted" style={{ fontSize: '0.72rem' }}>
          {formatRelativeDate(record.created_at)}
        </div>
      </div>
    </div>
  );
```

---

## 2. FREQ-289-27 — Proklik na kartu klienta

### 2a. Vytvoř mock placeholder stránku KK

Soubor: `/src/pages/ClientCardMock.jsx`

```jsx
// Velmi jednoduchá placeholder stránka pro demo prokliku.
// V produkci nahrazena reálnou kartou klienta v BeTy 2.

export default function ClientCardMock() {
  const params = new URLSearchParams(window.location.search);
  const clientId = params.get('id');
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
          <h1 style={{ margin: 0, fontSize: '1.5rem' }}>{clientName || 'Bez jména'}</h1>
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
      </div>
    </div>
  );
}
```

### 2b. Přidej routing v App.jsx (nebo main.jsx)

```jsx
// Velmi jednoduché routing — pokud URL obsahuje /klient/, render ClientCardMock
const path = window.location.pathname;
if (path.startsWith('/klient/')) {
  return <ClientCardMock />;
}
// Jinak normální Obchodní nástěnka:
return <KanbanBoard />;
```

### 2c. Aktualizuj ActivityDetailModal — klikatelný klient

```jsx
// V záložce Detail a/nebo pravém sidebaru — klient sekce:
<div className="mb-3">
  <label className="text-muted text-uppercase fw-semibold d-block mb-2"
    style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
    Klient
  </label>
  {activity.client_card_id ? (
    <a
      href={`/klient/${activity.client_card_id}?name=${encodeURIComponent(activity.client_name)}`}
      target="_blank"
      rel="noreferrer"
      className="d-flex align-items-center gap-2 text-decoration-none text-dark p-2 rounded"
      style={{ transition: 'background 0.15s' }}
      onMouseEnter={e => e.currentTarget.style.background = '#f8f9fa'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <i className="bi bi-person-circle text-primary" style={{ fontSize: '1.2rem' }} />
      <span className="fw-semibold small flex-grow-1">{activity.client_name}</span>
      <i className="bi bi-box-arrow-up-right text-muted" style={{ fontSize: '0.8rem' }}
        title="Otevřít v novém tabu" />
    </a>
  ) : (
    <button
      className="btn btn-sm btn-outline-primary w-100"
      onClick={() => setShowClientPicker(true)}
    >
      <i className="bi bi-plus me-1" />Přiřadit klienta
    </button>
  )}
</div>
```

---

## 3. FREQ-289-28 — Typeahead klientů + stub KK

### 3a. Mock seznam klientů v mockData.js

```js
// Existující klienti pro typeahead — kompletní KK
export const MOCK_CLIENTS = [
  { id: 'kk-001', full_name: 'Jan Novák',       email: 'jan.novak@email.cz',     phone: '+420 777 111 222', is_stub: false },
  { id: 'kk-002', full_name: 'Eva Kratochvílová', email: 'eva.k@email.cz',       phone: '+420 777 222 333', is_stub: false },
  { id: 'kk-003', full_name: 'Petr Svoboda',    email: 'petr.svoboda@email.cz',  phone: '+420 777 333 444', is_stub: false },
  { id: 'kk-004', full_name: 'Karel Novotný',   email: 'k.novotny@email.cz',     phone: null,               is_stub: false },
  { id: 'kk-005', full_name: 'Jana Horáková',   email: null,                     phone: '+420 777 555 666', is_stub: false },
  // Pár stub klientů pro demo (vznikly z aktivit)
  { id: 'kk-stub-001', full_name: 'Roman Blažek', email: null, phone: null, is_stub: true, stub_created_from: 'act-005' },
];
```

### 3b. Vytvoř ClientTypeahead.jsx

Soubor: `/src/components/shared/ClientTypeahead.jsx`

```jsx
import { useState, useMemo } from 'react';
import { MOCK_CLIENTS } from '../../data/mockData';

export default function ClientTypeahead({ value, onChange, onCreateNew }) {
  const [query, setQuery] = useState(value || '');
  const [showDropdown, setShowDropdown] = useState(false);

  // Filtruj klienty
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
      client_card_id: null,  // signalizuje, že je nový — useKanban vytvoří stub
      client_name: query.trim(),
      is_new: true,
    });
    onCreateNew?.(query.trim());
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
```

### 3c. Aktualizuj NovaAktivitaDialog — nahraď textový input typeaheadem

```jsx
// Nahraď pole "Klient" za:
<div className="mb-3">
  <label className="text-muted text-uppercase fw-semibold d-block mb-2"
    style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
    Klient (volitelné)
  </label>
  <ClientTypeahead
    value={clientName}
    onChange={(result) => {
      setClientCardId(result.client_card_id);
      setClientName(result.client_name);
      setIsNewClient(result.is_new);
    }}
  />
</div>
```

### 3d. Aktualizuj useKanban.js — addActivity vytváří stub pokud nový klient

```js
function addActivity(data, currentUser) {
  let clientCardId = data.client_card_id;
  let clientName = data.client_name;

  // Pokud je nový klient → vytvoř stub
  if (data.is_new && data.client_name) {
    const stubId = 'kk-stub-' + Date.now();
    const stubClient = {
      id: stubId,
      full_name: data.client_name,
      email: null,
      phone: null,
      is_stub: true,
      stub_created_from: 'act-' + Date.now(),  // bude updatován níže
      created_at: new Date().toISOString(),
      created_by: currentUser.id,
    };
    // Přidej do globálního seznamu klientů (mock — v reálu by šlo na BE)
    setMockClients(prev => [...prev, stubClient]);
    clientCardId = stubId;

    showToast(`Klient '${data.client_name}' vytvořen ✓`, 'success');
  }

  const newActivityId = 'act-' + Date.now();

  const newActivity = {
    ...data,
    id: newActivityId,
    client_card_id: clientCardId,
    client_name: clientName,
    owner_id: currentUser.id,
    owner_name: currentUser.name,
    owner_initials: currentUser.initials,
    owner_color: currentUser.color,
    created_by_id: currentUser.id,
    created_by_name: currentUser.name,
    checklist: makeChecklist(data.product_type, data.subcategory_id),
    records: [],
    comments: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  // Pokud byl vytvořen stub, přidej timeline záznam o vytvoření klienta
  if (data.is_new) {
    newActivity.records.push({
      id: 'rec-client-' + Date.now(),
      type: 'CLIENT_CREATED',
      title: `Klient vytvořen: ${data.client_name}`,
      date: new Date().toISOString().slice(0, 10),
      created_by: currentUser.id,
      created_at: new Date().toISOString(),
      is_system: true,
    });
  }

  setActivities(prev => [...prev, newActivity]);
}
```

### 3e. Aktualizuj TimelineTab — render CLIENT_CREATED

```jsx
case 'CLIENT_CREATED':
  return (
    <div className="d-flex gap-2 py-2 opacity-75">
      <i className="bi bi-person-plus text-success" style={{ fontSize: '0.9rem' }} />
      <div className="flex-grow-1">
        <div className="small">{record.title}</div>
        <div className="text-muted" style={{ fontSize: '0.72rem' }}>
          {formatRelativeDate(record.created_at)}
        </div>
      </div>
    </div>
  );
```

---

## 4. Aktualizuj TASKS.md

```markdown
- [ ] T-78 Před implementací: vygeneruj CHANGES_SO_FAR.md — shrň odchylky od původních PATCH souborů pro analytika
- [ ] T-79 FREQ-289-26: rozšiř Activity model (owner_id + created_by_id), vytvoř TransferDialog.jsx, transferActivity() v useKanban, Owner sekce v Detail, OWNER_CHANGED record v Timeline, volitelně "🆕 nově" badge
- [ ] T-80 FREQ-289-27: ClientCardMock.jsx placeholder, routing /klient/:id, klikatelný klient v Detail s bi-box-arrow-up-right ikonou, otevírání v novém tabu
- [ ] T-81 FREQ-289-28: MOCK_CLIENTS data, ClientTypeahead.jsx (filtruje existující + nabízí Vytvořit nového), nahrazení textového inputu v NovaAktivitaDialog, stub creation v useKanban.addActivity, CLIENT_CREATED record v Timeline
- [ ] T-82 Otestuj: 1) Předání aktivity — aktivita zmizí původnímu vlastníkovi a objeví se novému; 2) Klik na klienta otevře placeholder v novém tabu; 3) Typeahead najde existující klienty + nabídne vytvořit nového; 4) Po vytvoření stub klienta se aktivita propojí
```

---

## Poznámky

- **FREQ-289-26** předpokládá že existuje `currentUser` v App contextu (pravděpodobně z role switcheru)
- **FREQ-289-27** používá vanilla browser navigation (`window.location.pathname`) — pokud máš v projektu react-router, integruj místo toho
- **FREQ-289-28** typeahead používá `onMouseDown` místo `onClick` (zabrání blurnutí inputu před vložením hodnoty)
- "🆕 nově" badge je volitelný, ale efektní pro demo OMApu
- Tlačítko "+ Přiřadit klienta" v existující aktivitě (záložka Detail) sdílí stejný ClientTypeahead komponent
- Po vytvoření stub klienta se v Timeline zobrazí `CLIENT_CREATED` záznam s ikonou `bi-person-plus`
