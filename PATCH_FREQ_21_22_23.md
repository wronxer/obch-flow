# PATCH: FREQ-289-21/22/23 — Checklist log, Duplikace s editací, Hodnota OA

## Co implementovat (3 nezávislé věci, v tomto pořadí)

---

## 1. FREQ-289-21 — Logování checklistu (kdo a kdy splnil/odvolal)

### 1a. Aktualizuj datový model v mockData.js

Každá checklist položka dostane nová pole:

```js
// Rozšíř strukturu items v makeChecklist():
{
  id: 'h-01',
  text: 'Zjistit výši požadovaného úvěru a účel',
  sys: null,
  checked: false,
  checked_by_id: null,      // user_id kdo naposledy změnil stav
  checked_by_name: null,    // denormalizované jméno
  checked_at: null,         // ISO timestamp poslední změny
  is_custom: false,
}

// Na předvyplněných aktivitách (kde máme prefillChecklist) doplň log:
// Příklad — zaškrtnutá položka:
{
  checked: true,
  checked_by_id: 'adv-001',
  checked_by_name: 'Petra Svobodová',
  checked_at: '2026-04-10T10:00:00Z',
}
// Odvolání (bylo zaškrtnuto, pak odvoláno):
{
  checked: false,
  checked_by_id: 'adv-001',
  checked_by_name: 'Petra Svobodová',
  checked_at: '2026-04-12T14:30:00Z',
}
```

### 1b. Aktualizuj useKanban.js — toggleChecklistItem()

```js
function toggleChecklistItem(activityId, phase, itemId, currentUser) {
  setActivities(prev => prev.map(a => {
    if (a.id !== activityId) return a;
    const newChecklist = a.checklist.map(section => {
      if (section.phase !== phase) return section;
      const toggle = (items) => items.map(item =>
        item.id === itemId ? {
          ...item,
          checked: !item.checked,
          checked_by_id: currentUser.id,
          checked_by_name: currentUser.name,
          checked_at: new Date().toISOString(),
        } : item
      );
      return {
        ...section,
        items: toggle(section.items),
        custom_items: toggle(section.custom_items),
      };
    });
    return { ...a, checklist: newChecklist };
  }));
}
```

Předej `currentUser` z App.jsx (aktuálně přihlášený uživatel — ADVISORS[0] nebo MANAGER dle role).

### 1c. Aktualizuj ChecklistTab.jsx — zobrazení logu

```jsx
// Pod každou položkou přidej log řádek:
function ChecklistItemRow({ item, onToggle, isReadOnly }) {
  const isOverdue = item.sys === null && !item.checked && false; // placeholder

  return (
    <div className={`d-flex align-items-start gap-2 py-2 border-bottom`}>
      <input
        type="checkbox"
        className="form-check-input mt-1 flex-shrink-0"
        checked={item.checked}
        disabled={isReadOnly && !item.is_custom}
        onChange={onToggle}
        style={{ cursor: isReadOnly ? 'not-allowed' : 'pointer' }}
      />
      <div className="flex-grow-1">
        {/* Text položky */}
        <span className={`small ${item.checked ? 'text-decoration-line-through text-muted' : ''}`}>
          {item.text}
          {item.sys && (
            <span className="badge bg-secondary bg-opacity-25 text-secondary ms-1"
              style={{ fontSize: '0.65rem', fontFamily: 'monospace' }}>
              {item.sys}
            </span>
          )}
          {item.is_custom && (
            <span className="badge bg-info bg-opacity-25 text-info ms-1"
              style={{ fontSize: '0.65rem' }}>
              vlastní
            </span>
          )}
        </span>

        {/* Log řádek — zobrazí se pouze pokud checked_at existuje */}
        {item.checked_at && (
          <div
            className={`d-flex align-items-center gap-1 mt-1 ${
              item.checked ? 'text-success' : 'text-danger'
            }`}
            style={{ fontSize: '0.72rem' }}
          >
            <i className={`bi ${item.checked ? 'bi-check-circle' : 'bi-arrow-counterclockwise'}`} />
            <span>
              {item.checked ? 'Splnil/a' : 'Odvolal/a'}{' '}
              <strong>{item.checked_by_name || 'Systém'}</strong>
              {' · '}
              {formatRelativeDate(item.checked_at)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
```

**Pomocná funkce formatRelativeDate** (přidej do utils.js nebo inline):
```js
function formatRelativeDate(isoString) {
  if (!isoString) return '';
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'právě teď';
  if (mins < 60) return `před ${mins} min`;
  if (hours < 24) return `dnes ${new Date(isoString).toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' })}`;
  if (days === 1) return 'včera';
  if (days < 7) return `před ${days} dny`;
  return new Date(isoString).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' });
}
```

---

## 2. FREQ-289-22 — Duplikace s editací kopírovaných polí vč. volby produktu

### 2a. Přepiš DuplikovatDialog.jsx

Nová struktura modalu — přehled kopírovaných polí + editovatelný produkt:

```jsx
function DuplikovatDialog({ activity, show, onHide, onDuplicate }) {
  const [title, setTitle] = useState(activity.title + ' — kopie');
  const [productType, setProductType] = useState(activity.product_type || '');
  const [subcategoryId, setSubcategoryId] = useState(activity.product_subcategory_id || '');
  const [initialState, setInitialState] = useState('KE_ZPRACOVANI');

  const subcategory = MOCK_SUBCATEGORIES.find(s => s.id === subcategoryId);

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title fw-semibold">Duplikovat aktivitu</h5>
            <button className="btn-close" onClick={onHide} />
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

              {/* Pevné kopírované pole — klient */}
              <CopyRow
                icon="bi-person-circle"
                label="Klient"
                value={activity.client_name || 'Nepřiřazen'}
                editable={false}
              />
              {/* Zdroj leadu */}
              <CopyRow
                icon="bi-tag"
                label="Zdroj leadu"
                value={activity.source}
                editable={false}
              />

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
                    <option value="">— vyberte —</option>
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
                  {productType && productType !== activity.product_type && (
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
                {[
                  'Produktové atributy',
                  'Checklist (fresh šablona)',
                  'Časová osa a záznamy',
                  'Hodnota OA',
                ].map(label => (
                  <div key={label} className="d-flex align-items-center gap-2 py-1">
                    <i className="bi bi-x text-muted" style={{ fontSize: '0.85rem', width: 16 }} />
                    <span className="small text-muted">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Výchozí stav */}
            <div className="mb-3">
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
            <button className="btn btn-outline-secondary btn-sm" onClick={onHide}>Zrušit</button>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                onDuplicate({
                  title,
                  productType,
                  subcategoryId,
                  initialState,
                });
                onHide();
              }}
              disabled={!title.trim()}
            >
              Duplikovat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Pomocná komponenta pro pevný kopírovaný řádek
function CopyRow({ icon, label, value, editable }) {
  return (
    <div className="d-flex align-items-center gap-2 py-2 border-top">
      <i className={`bi ${icon} text-muted`} style={{ fontSize: '0.9rem', width: 16 }} />
      <span className="small text-muted" style={{ minWidth: 80 }}>{label}</span>
      <span className="small">{value}</span>
      {!editable && <i className="bi bi-lock text-muted ms-auto" style={{ fontSize: '0.7rem' }} />}
    </div>
  );
}
```

### 2b. Aktualizuj useKanban.js — duplicateActivity()

```js
function duplicateActivity(sourceId, { title, productType, subcategoryId, initialState }) {
  const source = activities.find(a => a.id === sourceId);
  if (!source) return;

  const subcategory = subcategoryId
    ? MOCK_SUBCATEGORIES.find(s => s.id === subcategoryId)
    : null;

  const newActivity = {
    ...source,
    id: 'act-' + Date.now(),
    title,
    system_state: initialState,
    product_type: productType || null,
    product_subcategory_id: subcategoryId || null,
    product_subcategory_label: subcategory?.label || null,
    product_subcategory_color: subcategory?.color || null,
    product_attributes: {},                      // reset
    checklist: makeChecklist(productType, subcategoryId),  // fresh šablona
    records: [],                                 // reset timeline
    value_czk: null,                             // reset hodnoty
    value_points: null,
    has_lf: false,
    lf_count: 0,
    lf_substate_label: null,
    duplicated_from: sourceId,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  setActivities(prev => [...prev, newActivity]);
  showToast(`Aktivita duplikována ✓`, 'success');
  return newActivity.id;
}
```

---

## 3. FREQ-289-23 — Hodnota OA (Kč + body) a součty v záhlaví sloupců

### 3a. Aktualizuj mockData.js — přidej value_czk a value_points na aktivity

Na 6–8 aktivitách vyplň realistické hodnoty:

```js
// Hypotéka — typicky vyšší Kč hodnoty
{ ..., value_czk: 3500000, value_points: 35 },
{ ..., value_czk: 5200000, value_points: 52 },

// Pojištění — nižší Kč, ale body
{ ..., value_czk: 18000, value_points: 18 },
{ ..., value_czk: null, value_points: 12 },  // jen body

// Investice
{ ..., value_czk: 500000, value_points: 25 },

// Bez hodnoty (null = nezadáno)
{ ..., value_czk: null, value_points: null },
```

### 3b. Aktualizuj NovaAktivitaDialog.jsx — přidej pole hodnoty

```jsx
// Za pole "Poznámka" přidej:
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
          value={valueCzk}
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
          value={valuePoints}
          onChange={e => setValuePoints(e.target.value ? Number(e.target.value) : null)}
        />
        <span className="input-group-text">bodů</span>
      </div>
    </div>
  </div>
</div>
```

Přidej do state: `const [valueCzk, setValueCzk] = useState(null)` a `const [valuePoints, setValuePoints] = useState(null)`.

### 3c. Přidej pole hodnoty do záložky Detail (DetailDrawer / ActivityDetailModal)

```jsx
// V záložce Detail — za "Typ produktu":
<div className="mb-3">
  <label className="form-label small fw-semibold text-uppercase text-muted"
    style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}>
    Hodnota OA
  </label>
  <div className="row g-2">
    <div className="col-6">
      <div className="input-group input-group-sm">
        <input
          type="number"
          className="form-control"
          placeholder="nezadáno"
          min="0"
          value={activity.value_czk ?? ''}
          onChange={e => onUpdate({ value_czk: e.target.value ? Number(e.target.value) : null })}
        />
        <span className="input-group-text">Kč</span>
      </div>
    </div>
    <div className="col-6">
      <div className="input-group input-group-sm">
        <input
          type="number"
          className="form-control"
          placeholder="nezadáno"
          min="0"
          value={activity.value_points ?? ''}
          onChange={e => onUpdate({ value_points: e.target.value ? Number(e.target.value) : null })}
        />
        <span className="input-group-text">bodů</span>
      </div>
    </div>
  </div>
</div>
```

### 3d. Přidej součty do KanbanColumn.jsx

```jsx
// Pomocná funkce formátování Kč (přidej do utils.js):
function formatCzk(amount) {
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(1).replace('.', ',')}M Kč`;
  if (amount >= 1000) return `${Math.round(amount / 1000)}K Kč`;
  return `${amount.toLocaleString('cs-CZ')} Kč`;
}

// V KanbanColumn — výpočet součtů:
const sumCzk = activities.reduce((s, a) => s + (a.value_czk || 0), 0);
const sumPoints = activities.reduce((s, a) => s + (a.value_points || 0), 0);
const hasCzk = activities.some(a => a.value_czk != null);
const hasPoints = activities.some(a => a.value_points != null);

// V záhlaví sloupce — za počet aktivit přidej součty:
<div className="kanban-column-header ...">
  <div className="d-flex align-items-center gap-2">
    <StateBadge state={state} label={columnLabel} />
    <span className="text-muted fw-semibold" style={{ fontSize: '0.8rem' }}>
      {activities.length}
    </span>
  </div>

  {/* Součty hodnot — zobrazit jen pokud existují */}
  {(hasCzk || hasPoints) && (
    <div className="d-flex gap-2 mt-1 flex-wrap" style={{ fontSize: '0.72rem' }}>
      {hasCzk && (
        <span className="text-muted fw-semibold">
          {formatCzk(sumCzk)}
        </span>
      )}
      {hasCzk && hasPoints && (
        <span className="text-muted">·</span>
      )}
      {hasPoints && (
        <span className="text-muted fw-semibold">
          {sumPoints} bodů
        </span>
      )}
    </div>
  )}

  <button className="btn btn-sm btn-ghost p-1 text-muted ms-auto" onClick={onAddActivity}>
    <i className="bi bi-plus-lg" />
  </button>
</div>
```

### 3e. Přidej value_czk a value_points do ObchodniKarta.jsx (volitelně)

Pokud aktivita má hodnotu, zobraz ji malým textem pod názvem:

```jsx
{(activity.value_czk || activity.value_points) && (
  <div className="d-flex gap-2 mt-1" style={{ fontSize: '0.75rem' }}>
    {activity.value_czk && (
      <span className="text-muted">{formatCzk(activity.value_czk)}</span>
    )}
    {activity.value_czk && activity.value_points && (
      <span className="text-muted">·</span>
    )}
    {activity.value_points && (
      <span className="text-muted">{activity.value_points} b.</span>
    )}
  </div>
)}
```

---

## 4. Aktualizuj TASKS.md

Přidej na konec:

```markdown
- [ ] T-54 FREQ-289-21: Rozšiř ChecklistItem o checked_by_id/name/at, aktualizuj toggleChecklistItem(), přidej log řádek do ChecklistItemRow v ChecklistTab.jsx, přidej formatRelativeDate() do utils.js
- [ ] T-55 FREQ-289-22: Přepiš DuplikovatDialog.jsx — přehled kopírovaných polí, editovatelný produkt + subcategory, info o nové šabloně, aktualizuj duplicateActivity() v useKanban.js
- [ ] T-56 FREQ-289-23: Přidej value_czk + value_points do mockData (6-8 aktivit), NovaAktivitaDialog, záložky Detail, KanbanColumn záhlaví (součty), ObchodniKarta (inline hodnota), formatCzk() do utils.js
- [ ] T-57 Otestuj: checklist log se zobrazí po zaškrtnutí/odvolání, duplikace s jiným produktem dostane správnou šablonu, součty v záhlaví kanbanu se mění při drag&drop
```

---

## Poznámky

- `formatRelativeDate` a `formatCzk` dej do `/src/utils/format.js` — budou potřeba na více místech
- Při toggle checklistu předej `currentUser` z App context (aktuálně aktivní poradce/manažer dle role switche)
- Duplikace NESMÍ kopírovat `value_czk` ani `value_points` — nová aktivita začíná prázdná
- Součty v záhlaví sloupce se nepočítají z archivovaných aktivit (`archive_status !== null`)
