# PATCH: FREQ-289-16 v6 — Per-poradce override barvy sloupců

## Co implementovat

Rozšíření stávajícího per-poradce overridu sloupců o možnost změnit barvu každého
sloupce. Přidej panel "Moje nastavení sloupců" s color pickerem.

---

## 1. Aktualizuj constants.js — přidej paletu barev a rozšiř USER_OVERRIDES

```js
// Paleta 12 předvolených barev pro color picker
export const COLUMN_COLOR_PALETTE = [
  { hex: '#6c757d', label: 'Šedá (výchozí secondary)' },
  { hex: '#0dcaf0', label: 'Azurová (info)' },
  { hex: '#6f42c1', label: 'Fialová (indigo)' },
  { hex: '#0d6efd', label: 'Modrá (primary)' },
  { hex: '#20c997', label: 'Tyrkysová (teal)' },
  { hex: '#198754', label: 'Zelená (success)' },
  { hex: '#ffc107', label: 'Žlutá (warning)' },
  { hex: '#fd7e14', label: 'Oranžová' },
  { hex: '#dc3545', label: 'Červená (danger)' },
  { hex: '#e83e8c', label: 'Růžová (pink)' },
  { hex: '#343a40', label: 'Tmavá' },
  { hex: '#adb5bd', label: 'Světlá' },
];

// Výchozí barvy systémových stavů (Bootstrap color tokens jako hex)
export const SYSTEM_STATE_DEFAULT_COLORS = {
  KE_ZPRACOVANI: '#6c757d',  // secondary
  K_PREZENTACI:  '#0dcaf0',  // info
  PREDSTAVENO:   '#6f42c1',  // primary (purple)
  K_PODPISU:     '#ffc107',  // warning
  V_REALIZACI:   '#198754',  // success
};
```

---

## 2. Aktualizuj useManager.js (nebo vytvoř useColumnOverrides.js)

```js
// State pro per-user overrides
// Struktura: { [columnId]: { custom_label, custom_color, is_hidden } }
const [userOverrides, setUserOverrides] = useState({});

// Získej efektivní label pro sloupec (kaskáda: user → manager → default)
function getEffectiveLabel(columnId, managerConfig, defaultLabel) {
  return userOverrides[columnId]?.custom_label
    || managerConfig[columnId]?.custom_label
    || defaultLabel;
}

// Získej efektivní barvu pro sloupec (kaskáda: user → manager → default)
function getEffectiveColor(columnId, managerConfig) {
  return userOverrides[columnId]?.custom_color
    || managerConfig[columnId]?.custom_color
    || SYSTEM_STATE_DEFAULT_COLORS[columnId]
    || '#6c757d';
}

// Aktualizuj override pro jeden sloupec
function updateColumnOverride(columnId, field, value) {
  setUserOverrides(prev => ({
    ...prev,
    [columnId]: {
      ...prev[columnId],
      [field]: value,
    }
  }));
}

// Reset všech overridů
function resetAllOverrides() {
  setUserOverrides({});
}
```

---

## 3. Vytvoř MojeNastaveniSloupcu.jsx

Soubor: `/src/components/manager/MojeNastaveniSloupcu.jsx`

Bootstrap Modal, otevírá se z TopBaru kliknutím na ⚙️ → záložka "Moje sloupce".

```jsx
function MojeNastaveniSloupcu({ show, onHide, userOverrides, onUpdate, onReset, managerConfig }) {
  // Lokální state pro live preview — změny se aplikují ihned, uloží se při "Uložit"
  const [localOverrides, setLocalOverrides] = useState({ ...userOverrides });
  const [openPickerId, setOpenPickerId] = useState(null); // který color picker je otevřený

  const handleSave = () => {
    onUpdate(localOverrides);
    onHide();
  };

  const handleClose = () => {
    setLocalOverrides({ ...userOverrides }); // reset na původní
    onHide();
  };

  return (
    <div className={`modal ${show ? 'show d-block' : ''}`}
      style={show ? { backgroundColor: 'rgba(0,0,0,0.5)' } : {}}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">

          <div className="modal-header border-0 pb-0">
            <div>
              <h5 className="modal-title fw-semibold mb-0">Moje nastavení sloupců</h5>
              <p className="text-muted small mb-0">Přizpůsobte si kanban — změny vidíte jen vy.</p>
            </div>
            <button className="btn-close" onClick={handleClose} />
          </div>

          <div className="modal-body">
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
                  const effectiveColor = override.custom_color
                    || managerConfig?.[state.code]?.custom_color
                    || SYSTEM_STATE_DEFAULT_COLORS[state.code];
                  const isVRealizaci = state.code === 'V_REALIZACI';

                  return (
                    <tr key={state.code}>
                      {/* Výchozí název */}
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
                          onChange={e => setLocalOverrides(prev => ({
                            ...prev,
                            [state.code]: { ...prev[state.code], custom_label: e.target.value || null }
                          }))}
                          style={{ minWidth: 120 }}
                        />
                      </td>

                      {/* Color picker */}
                      <td className="text-center" style={{ position: 'relative' }}>
                        <button
                          className="btn btn-sm p-0 border-0"
                          style={{
                            width: 28, height: 28,
                            borderRadius: '50%',
                            background: effectiveColor,
                            boxShadow: '0 0 0 2px white, 0 0 0 3px ' + effectiveColor,
                            transition: 'transform 0.1s',
                          }}
                          onClick={() => setOpenPickerId(
                            openPickerId === state.code ? null : state.code
                          )}
                          title="Změnit barvu"
                        />

                        {/* Inline color picker dropdown */}
                        {openPickerId === state.code && (
                          <ColorPickerDropdown
                            currentColor={effectiveColor}
                            defaultColor={SYSTEM_STATE_DEFAULT_COLORS[state.code]}
                            onSelect={hex => {
                              setLocalOverrides(prev => ({
                                ...prev,
                                [state.code]: { ...prev[state.code], custom_color: hex }
                              }));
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
                          onChange={e => setLocalOverrides(prev => ({
                            ...prev,
                            [state.code]: { ...prev[state.code], is_hidden: e.target.checked }
                          }))}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="modal-footer border-0 pt-0 d-flex justify-content-between">
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => { setLocalOverrides({}); onReset(); }}
            >
              Obnovit výchozí
            </button>
            <div className="d-flex gap-2">
              <button className="btn btn-sm btn-outline-secondary" onClick={handleClose}>
                Zrušit
              </button>
              <button className="btn btn-sm btn-primary" onClick={handleSave}>
                Uložit
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
```

---

## 4. Vytvoř ColorPickerDropdown.jsx

Soubor: `/src/components/shared/ColorPickerDropdown.jsx`

Inline dropdown s paletou + hex inputem:

```jsx
function ColorPickerDropdown({ currentColor, defaultColor, onSelect, onClose }) {
  const [customHex, setCustomHex] = useState('');

  // Zavřít při kliknutí mimo
  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest('.color-picker-dropdown')) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  return (
    <div
      className="color-picker-dropdown card shadow border-0 p-2"
      style={{
        position: 'absolute',
        top: '110%',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1060,
        width: 200,
      }}
    >
      {/* Paleta */}
      <div className="d-flex flex-wrap gap-1 mb-2">
        {COLUMN_COLOR_PALETTE.map(c => (
          <button
            key={c.hex}
            className="btn btn-sm p-0 border-0"
            style={{
              width: 24, height: 24,
              borderRadius: '50%',
              background: c.hex,
              outline: currentColor === c.hex ? '2px solid #0d6efd' : 'none',
              outlineOffset: 2,
              transition: 'transform 0.1s',
            }}
            title={c.label}
            onClick={() => onSelect(c.hex)}
          />
        ))}
      </div>

      {/* Výchozí barva */}
      <button
        className="btn btn-sm btn-outline-secondary w-100 mb-2"
        style={{ fontSize: '0.72rem' }}
        onClick={() => onSelect(defaultColor)}
      >
        Obnovit výchozí barvu
      </button>

      {/* Vlastní hex */}
      <div className="input-group input-group-sm">
        <span
          className="input-group-text"
          style={{ background: customHex.length === 7 ? customHex : '#fff', width: 28 }}
        />
        <input
          type="text"
          className="form-control"
          placeholder="#rrggbb"
          value={customHex}
          maxLength={7}
          onChange={e => setCustomHex(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && /^#[0-9a-fA-F]{6}$/.test(customHex)) {
              onSelect(customHex);
            }
          }}
        />
        <button
          className="btn btn-outline-secondary"
          disabled={!/^#[0-9a-fA-F]{6}$/.test(customHex)}
          onClick={() => onSelect(customHex)}
        >
          OK
        </button>
      </div>
    </div>
  );
}
```

---

## 5. Aktualizuj KanbanColumn.jsx — aplikuj efektivní barvu

```jsx
// KanbanColumn dostane effectiveColor jako prop (vypočítaný v KanbanBoard)
function KanbanColumn({ state, columnLabel, effectiveColor, activities, ... }) {

  return (
    <div
      className={`kanban-column ${isOver ? 'column-drag-over' : ''}`}
      ref={setNodeRef}
    >
      {/* Záhlaví — použij effectiveColor místo Bootstrap color tokenu */}
      <div
        className="kanban-column-header d-flex justify-content-between align-items-center px-1 pb-2 mb-2"
        style={{ borderBottom: `2px solid ${effectiveColor}` }}
      >
        <div className="d-flex align-items-center gap-2">
          {/* Barevný dot */}
          <span
            className="rounded-circle"
            style={{ width: 10, height: 10, background: effectiveColor, display: 'inline-block', flexShrink: 0 }}
          />
          {/* Label */}
          <span className="fw-semibold small">{columnLabel}</span>
          {/* Počet aktivit */}
          <span className="text-muted" style={{ fontSize: '0.8rem' }}>{activities.length}</span>
        </div>
        <button className="btn btn-sm p-1 text-muted border-0" onClick={onAddActivity}>
          <i className="bi bi-plus-lg" />
        </button>
      </div>

      {/* Součty hodnot OA */}
      {(hasCzk || hasPoints) && (
        <div className="d-flex gap-2 px-1 mb-2 flex-wrap" style={{ fontSize: '0.72rem' }}>
          {hasCzk && <span className="text-muted fw-semibold">{formatCzk(sumCzk)}</span>}
          {hasCzk && hasPoints && <span className="text-muted">·</span>}
          {hasPoints && <span className="text-muted fw-semibold">{sumPoints} bodů</span>}
        </div>
      )}

      {/* Kartičky */}
      ...
    </div>
  );
}
```

**V KanbanBoard.jsx** — vypočítej `effectiveColor` pro každý sloupec před renderem:

```jsx
// V KanbanBoard — předej effectiveColor každému sloupci
{visibleColumns.map(col => {
  const effectiveColor = getEffectiveColor(col.code, managerConfig);
  return (
    <KanbanColumn
      key={col.code}
      state={col}
      columnLabel={getEffectiveLabel(col.code, managerConfig, col.label)}
      effectiveColor={effectiveColor}
      activities={activitiesInColumn(col.code)}
      ...
    />
  );
})}
```

---

## 6. Aplikuj barvu i na StateBadge.jsx a ChecklistTab.jsx

```jsx
// StateBadge — pokud dostane color prop, použij ho místo Bootstrap class
function StateBadge({ stateCode, label, color }) {
  if (color) {
    return (
      <span
        className="badge"
        style={{
          background: color + '20',  // 20 = 12% opacity pro background
          color: color,
          border: `1px solid ${color}50`,  // 50 = 31% opacity pro border
          fontSize: '0.72rem',
          padding: '3px 8px',
          borderRadius: 12,
        }}
      >
        {label}
      </span>
    );
  }
  // fallback — původní Bootstrap implementace
  const pt = SYSTEM_STATES.find(s => s.code === stateCode);
  return <span className={`badge bg-${pt?.color}-subtle text-${pt?.color}`}>{label}</span>;
}

// ChecklistTab — aktuální sekce s dynamickou barvou
// Nahraď `border-primary` za inline style s effectiveColor
const sectionColor = getEffectiveColor(section.phase, managerConfig);
<div
  className={`border rounded mb-2 overflow-hidden`}
  style={isCurrentPhase ? { borderColor: sectionColor, borderWidth: 2 } : {}}
>
  <div
    className="d-flex align-items-center gap-2 px-3 py-2"
    style={isCurrentPhase
      ? { background: sectionColor + '15' }  // 15 = ~8% opacity
      : { background: 'var(--bs-gray-100)' }
    }
  >
    <span
      className="rounded-circle"
      style={{ width: 8, height: 8, background: sectionColor, flexShrink: 0 }}
    />
    ...
  </div>
</div>
```

---

## 7. Zapoj panel do TopBaru

```jsx
// TopBar.jsx — přidej stav pro otevření panelu
const [showMyColumns, setShowMyColumns] = useState(false);

// Tlačítko ⚙️ — pro poradce otevře "Moje sloupce", pro manažera otevře menu s oběma možnostmi
<div className="dropdown">
  <button
    className="btn btn-sm btn-outline-secondary"
    data-bs-toggle="dropdown"
  >
    <i className="bi bi-gear" />
  </button>
  <ul className="dropdown-menu dropdown-menu-end">
    <li>
      <button className="dropdown-item" onClick={() => setShowMyColumns(true)}>
        <i className="bi bi-person-gear me-2" />Moje nastavení sloupců
      </button>
    </li>
    {currentRole === 'manager' && (
      <li>
        <button className="dropdown-item" onClick={() => setShowManagerColumns(true)}>
          <i className="bi bi-people-fill me-2" />Správa sloupců týmu
        </button>
      </li>
    )}
  </ul>
</div>

{/* Panel */}
{showMyColumns && (
  <MojeNastaveniSloupcu
    show={showMyColumns}
    onHide={() => setShowMyColumns(false)}
    userOverrides={userOverrides}
    onUpdate={setUserOverrides}
    onReset={resetAllOverrides}
    managerConfig={managerConfig}
  />
)}
```

---

## 8. Live preview — optimistická aktualizace

Panel aplikuje `localOverrides` do KanbanBoard v reálném čase (bez čekání na "Uložit").
Předej `localOverrides` z panelu do KanbanBoard jako prop `previewOverrides` a v `getEffectiveColor` je upřednostni:

```js
function getEffectiveColor(columnId, managerConfig, previewOverrides) {
  return previewOverrides?.[columnId]?.custom_color   // live preview z otevřeného panelu
    || userOverrides[columnId]?.custom_color          // uložené user overrides
    || managerConfig?.[columnId]?.custom_color        // manažerův config
    || SYSTEM_STATE_DEFAULT_COLORS[columnId]          // systémový default
    || '#6c757d';
}
```

Tím poradce vidí výsledek ihned při kliknutí na barvu, ještě před stisknutím "Uložit".

---

## 9. Aktualizuj TASKS.md

```markdown
- [ ] T-58 Přidej COLUMN_COLOR_PALETTE a SYSTEM_STATE_DEFAULT_COLORS do constants.js
- [ ] T-59 Vytvoř ColorPickerDropdown.jsx — paleta 12 barev + hex input + "obnovit výchozí"
- [ ] T-60 Vytvoř MojeNastaveniSloupcu.jsx — tabulka se 4 sloupci (výchozí název, můj název, barva, skrýt), V_REALIZACI disabled checkbox, live preview, uložit/zrušit/obnovit výchozí
- [ ] T-61 Rozšiř useManager.js (nebo useColumnOverrides.js) o getEffectiveColor(), getEffectiveLabel(), updateColumnOverride(), resetAllOverrides() s podporou previewOverrides
- [ ] T-62 Aktualizuj KanbanColumn.jsx — přijmi effectiveColor prop, aplikuj na border, dot, label
- [ ] T-63 Aktualizuj KanbanBoard.jsx — vypočítej effectiveColor pro každý sloupec, předej do KanbanColumn
- [ ] T-64 Aktualizuj StateBadge.jsx — přijmi color prop, renderuj inline style místo Bootstrap class
- [ ] T-65 Aktualizuj ChecklistTab.jsx — aktuální sekce s dynamickou barvou místo border-primary
- [ ] T-66 Aktualizuj TopBar.jsx — dropdown pro ⚙️ s "Moje nastavení" a (pro manažera) "Správa sloupců týmu", zapoj MojeNastaveniSloupcu
- [ ] T-67 Otestuj: změna barvy se okamžitě projeví v kanbanu, checklistu a StateBadge; V_REALIZACI nelze skrýt; obnovit výchozí resetuje vše; zavřít bez uložení zahodí změny
```

---

## Poznámky

- `ColorPickerDropdown` zavírá se kliknutím mimo — useEffect s document mousedown listener
- Live preview funguje přes `previewOverrides` prop — KanbanBoard ho dostane jen když je panel otevřený, jinak null
- Hex validace: `/^#[0-9a-fA-F]{6}$/` — OK button v hex inputu disabled pokud formát neodpovídá
- Barva ovlivňuje: dot v záhlaví, border-bottom záhlaví, StateBadge, sekci checklistu — NEovlivňuje DWH events
- `V_REALIZACI` — skrytí zakázáno (disabled checkbox + tooltip), přejmenování a barva povoleny
