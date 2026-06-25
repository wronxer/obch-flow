# PATCH: Vizuální redesign NovyZaznamDialog

## Cíl
Přepsat vizuál modalu pro navazující záznamy. Zachovat veškerou funkční logiku,
změnit pouze CSS, strukturu HTML/JSX a ikonografii. Výsledek musí být
refined, koherentní a odpovídat standardům moderního CRM UI.

---

## Konkrétní problémy k opravě

1. Přepínač typů — každý tab má jinou barvu → sjednotit
2. Priorita jako select dropdown → nahradit ikonovými tlačítky
3. Název input — příliš výrazný modrý border
4. Kategorie — příliš velké kruhy, chybí aktivní stav
5. Pravý sloupec — chybí vizuální struktura
6. Textarea — příliš velká, ošklivý resize handle
7. Celkový spacing a rytmus

---

## 1. Přepínač typů — sjednocená barva

Nahraď stávající barevné tagy (každý jiná barva) za jednotný přepínač
kde aktivní = primární modrá, neaktivní = neutrální šedá.

```jsx
// Stará verze — každý typ má jinou barvu (ŠPATNĚ):
// [☑ Úkol blue] [🤝 Schůzka green] [📞 Telefonát yellow] ...

// Nová verze — jednotný styl, aktivní = primary, neaktivní = light:
const RECORD_TYPE_TABS = [
  { code: 'TASK',    label: 'Úkol',      icon: 'bi-check2-square' },
  { code: 'MEETING', label: 'Schůzka',   icon: 'bi-people'        },
  { code: 'EVENT',   label: 'Událost',   icon: 'bi-calendar-event' },
  { code: 'CALL',    label: 'Telefonát', icon: 'bi-telephone'     },
  { code: 'NOTE',    label: 'Poznámka',  icon: 'bi-pencil'        },
];

// JSX pro přepínač:
<div className="d-flex gap-1 flex-wrap">
  {RECORD_TYPE_TABS.map(t => (
    <button
      key={t.code}
      className={`btn btn-sm d-flex align-items-center gap-1 px-3 ${
        activeType === t.code
          ? 'btn-primary'
          : 'btn-outline-secondary'
      }`}
      style={{
        fontSize: '0.8rem',
        borderRadius: 20,
        fontWeight: activeType === t.code ? 500 : 400,
        transition: 'all 0.15s',
      }}
      onClick={() => setActiveType(t.code)}
    >
      <i className={`bi ${t.icon}`} style={{ fontSize: '0.85rem' }} />
      {t.label}
    </button>
  ))}
</div>
```

---

## 2. Priorita — ikony místo dropdown

Standardní UI pattern pro prioritu: 3 ikonová tlačítka s tooltipem.
Nahraď `<select>` za inline button group s ikonami.

```jsx
// Ikony priority — standardní konvence:
const PRIORITY_OPTIONS = [
  {
    code: 'LOW',
    label: 'Nízká',
    icon: 'bi-arrow-down-circle',
    color: '#6c757d',       // šedá
    activeColor: '#6c757d',
  },
  {
    code: 'MEDIUM',
    label: 'Střední',
    icon: 'bi-dash-circle',
    color: '#fd7e14',       // oranžová
    activeColor: '#fd7e14',
  },
  {
    code: 'HIGH',
    label: 'Vysoká',
    icon: 'bi-arrow-up-circle-fill',
    color: '#dc3545',       // červená
    activeColor: '#dc3545',
  },
];

// JSX — inline button group vpravo od přepínače typů:
<div className="d-flex align-items-center gap-1 ms-auto">
  <span className="text-muted small me-1">Priorita:</span>
  {PRIORITY_OPTIONS.map(p => (
    <button
      key={p.code}
      className="btn btn-sm p-1 border-0"
      style={{
        color: priority === p.code ? p.activeColor : '#adb5bd',
        background: priority === p.code ? p.activeColor + '15' : 'transparent',
        borderRadius: 6,
        fontSize: '1.1rem',
        transition: 'all 0.15s',
        lineHeight: 1,
      }}
      title={p.label}
      onClick={() => setPriority(p.code)}
    >
      <i className={`bi ${p.icon}`} />
    </button>
  ))}
</div>

// Záhlaví modalu — nový layout (typ přepínač + priorita v jednom řádku):
<div className="modal-header border-0 pb-2 pt-3 px-4">
  <div className="d-flex align-items-center gap-3 w-100 flex-wrap">
    {/* Přepínač typů */}
    <div className="d-flex gap-1 flex-wrap">
      {/* ... type tabs ... */}
    </div>
    {/* Priorita vpravo */}
    <div className="d-flex align-items-center gap-1 ms-auto">
      {/* ... priority buttons ... */}
    </div>
  </div>
  <button className="btn-close ms-3 flex-shrink-0" onClick={onHide} />
</div>
```

---

## 3. Název input — subtilní styl

```jsx
// Nahraď výchozí Bootstrap input za styled verzi:
<input
  type="text"
  className="form-control border-0 border-bottom rounded-0 px-0 fw-semibold"
  placeholder={getPlaceholder(activeType)}  // "Zadejte název úkolu" atd.
  value={title}
  onChange={e => setTitle(e.target.value)}
  style={{
    fontSize: '1rem',
    boxShadow: 'none',
    borderBottomColor: '#dee2e6 !important',
    background: 'transparent',
    paddingBottom: 8,
  }}
  autoFocus
/>

// Přidej do index.css nebo inline:
// .record-title-input:focus {
//   border-bottom-color: #0d6efd !important;
//   outline: none;
//   box-shadow: none;
// }
```

---

## 4. Kategorie — menší kruhy s aktivním stavem

```jsx
// Menší kruhy (24px místo 36px), checkmark na aktivní, hover scale:
<div>
  <label className="form-label small text-muted text-uppercase fw-semibold mb-2"
    style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
    Kategorie
  </label>
  <div className="d-flex gap-2 align-items-center flex-wrap">
    {/* "Žádná" — prázdný kruh */}
    <button
      className="btn p-0 border-0"
      style={{
        width: 22, height: 22, borderRadius: '50%',
        background: 'transparent',
        border: `2px solid ${categoryColor === null ? '#0d6efd' : '#dee2e6'} !important`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.12s',
        flexShrink: 0,
      }}
      title="Žádná kategorie"
      onClick={() => setCategoryColor(null)}
    >
      {categoryColor === null && (
        <i className="bi bi-x" style={{ fontSize: '0.7rem', color: '#0d6efd' }} />
      )}
    </button>

    {/* Barevné kruhy */}
    {CATEGORY_COLORS.map(hex => (
      <button
        key={hex}
        className="btn p-0 border-0 position-relative"
        style={{
          width: 22, height: 22, borderRadius: '50%',
          background: hex,
          outline: categoryColor === hex ? `3px solid ${hex}` : 'none',
          outlineOffset: 2,
          transform: categoryColor === hex ? 'scale(1.15)' : 'scale(1)',
          transition: 'all 0.12s',
          flexShrink: 0,
        }}
        title={hex}
        onClick={() => setCategoryColor(hex)}
      >
        {categoryColor === hex && (
          <i className="bi bi-check"
            style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.7rem', color: 'white', fontStyle: 'normal',
            }}
          />
        )}
      </button>
    ))}
  </div>
</div>
```

---

## 5. Pravý sloupec — vizuální struktura

```jsx
// Celý pravý sloupec obal do jemného card-like containeru:
<div
  className="h-100 ps-4"
  style={{
    borderLeft: '1px solid #f0f0f0',
  }}
>
  {/* Sekce — Zadavatel / Řešitel / Účastníci */}
  <RightPanelSection title={getRightPanelTitle(activeType)}>
    {/* obsah dle typu */}
  </RightPanelSection>

  {/* Čeho se to týká */}
  <RightPanelSection title="Čeho se to týká">
    {contextRefs.map(ref => (
      <ContextRefRow key={ref.id} ref={ref} />
    ))}
    <button className="btn btn-sm btn-link text-muted ps-0 mt-1" style={{ fontSize: '0.8rem' }}>
      <i className="bi bi-plus me-1" />Přidat kontext
    </button>
  </RightPanelSection>
</div>

// Pomocná komponenta pro sekci pravého sloupce:
function RightPanelSection({ title, children }) {
  return (
    <div className="mb-4">
      <div
        className="text-muted fw-semibold text-uppercase mb-2"
        style={{ fontSize: '0.68rem', letterSpacing: '0.06em' }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}

// Řádek kontextu (aktivita nebo klient):
function ContextRefRow({ ref }) {
  return (
    <div className="d-flex align-items-center gap-2 py-1">
      <i
        className={`bi ${ref.type === 'activity' ? 'bi-briefcase' : 'bi-person'}`}
        style={{ fontSize: '0.85rem', color: '#adb5bd', width: 16 }}
      />
      <span style={{ fontSize: '0.85rem' }}>{ref.label}</span>
    </div>
  );
}
```

---

## 6. Textarea — omez výšku, skryj resize handle

```jsx
<textarea
  className="form-control"
  rows={3}
  placeholder={getTextareaPlaceholder(activeType)}
  value={note}
  onChange={e => setNote(e.target.value)}
  style={{
    resize: 'none',            // zakáže ošklivý resize handle
    fontSize: '0.875rem',
    lineHeight: 1.6,
    border: '1px solid #e9ecef',
    background: '#fafafa',
    borderRadius: 8,
    minHeight: 80,
    maxHeight: 160,
  }}
/>
```

---

## 7. Celková struktura modalu — nový layout

```jsx
function NovyZaznamDialog({ show, onHide, activity, onSave }) {
  // ... state ...

  return (
    <div className={`modal ${show ? 'show d-block' : ''}`}
      style={show ? { backgroundColor: 'rgba(0,0,0,0.4)' } : {}}>
      <div
        className="modal-dialog modal-dialog-centered"
        style={{ maxWidth: 780 }}
      >
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: 12 }}>

          {/* ZÁHLAVÍ — typ přepínač + priorita */}
          <div className="px-4 pt-3 pb-2">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              {/* Typ tabs */}
              <div className="d-flex gap-1 flex-wrap">
                {RECORD_TYPE_TABS.map(t => (
                  <button
                    key={t.code}
                    className={`btn btn-sm d-flex align-items-center gap-1 px-3 ${
                      activeType === t.code ? 'btn-primary' : 'btn-outline-secondary'
                    }`}
                    style={{ fontSize: '0.8rem', borderRadius: 20, transition: 'all 0.15s' }}
                    onClick={() => setActiveType(t.code)}
                  >
                    <i className={`bi ${t.icon}`} style={{ fontSize: '0.85rem' }} />
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Priorita — ikony */}
              <div className="d-flex align-items-center gap-1 ms-auto">
                <span className="text-muted me-1" style={{ fontSize: '0.78rem' }}>Priorita</span>
                {PRIORITY_OPTIONS.map(p => (
                  <button
                    key={p.code}
                    className="btn btn-sm p-1 border-0"
                    style={{
                      color: priority === p.code ? p.activeColor : '#ced4da',
                      background: priority === p.code ? p.activeColor + '18' : 'transparent',
                      borderRadius: 6,
                      fontSize: '1.15rem',
                      lineHeight: 1,
                      transition: 'all 0.15s',
                    }}
                    title={p.label}
                    onClick={() => setPriority(p.code)}
                  >
                    <i className={`bi ${p.icon}`} />
                  </button>
                ))}
              </div>

              {/* Zavřít */}
              <button className="btn-close ms-2 flex-shrink-0" onClick={onHide} />
            </div>
          </div>

          {/* ODDĚLOVAČ */}
          <hr className="my-0 mx-4" style={{ borderColor: '#f0f0f0' }} />

          {/* TĚLO */}
          <div className="modal-body px-4 py-3">
            <div className="row g-4">

              {/* Levý sloupec */}
              <div className="col-lg-7">

                {/* Název */}
                <div className="mb-3">
                  <input
                    type="text"
                    className="form-control border-0 border-bottom rounded-0 px-0 fw-semibold"
                    placeholder={getPlaceholder(activeType)}
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    style={{
                      fontSize: '1rem',
                      boxShadow: 'none',
                      background: 'transparent',
                    }}
                    autoFocus
                  />
                </div>

                {/* Datum / čas — dle typu */}
                <DateTimeFields activeType={activeType} ... />

                {/* Připomenutí */}
                {hasDate && <ReminderField ... />}

                {/* Místo konání — jen MEETING/EVENT */}
                {(activeType === 'MEETING' || activeType === 'EVENT') && (
                  <LocationField ... />
                )}

                {/* Směr hovoru — jen CALL */}
                {activeType === 'CALL' && <CallDirectionField ... />}

                {/* Kategorie */}
                <CategoryField
                  value={categoryColor}
                  onChange={setCategoryColor}
                />

                {/* Poznámka / zadání */}
                <div className="mt-3">
                  <label className="form-label small text-muted text-uppercase fw-semibold mb-1"
                    style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                    {getTextareaLabel(activeType)}
                  </label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="..."
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    style={{
                      resize: 'none',
                      fontSize: '0.875rem',
                      lineHeight: 1.6,
                      border: '1px solid #e9ecef',
                      background: '#fafafa',
                      borderRadius: 8,
                    }}
                  />
                </div>

              </div>

              {/* Pravý sloupec */}
              <div className="col-lg-5" style={{ borderLeft: '1px solid #f0f0f0' }}>
                <RightPanel
                  activeType={activeType}
                  activity={activity}
                  participants={participants}
                  onAddParticipant={handleAddParticipant}
                  assigneeId={assigneeId}
                  onAssigneeChange={setAssigneeId}
                />
              </div>

            </div>
          </div>

          {/* PATIČKA */}
          <div
            className="modal-footer border-0 px-4 py-3"
            style={{ background: '#fafafa', borderRadius: '0 0 12px 12px' }}
          >
            <button className="btn btn-sm btn-outline-secondary me-auto" onClick={onHide}>
              Zrušit
            </button>
            <button
              className="btn btn-sm btn-outline-primary"
              onClick={handleSaveAndOpen}
            >
              Uložit & otevřít
            </button>
            <button
              className="btn btn-sm btn-primary ms-2"
              onClick={handleSave}
              disabled={!title.trim() || (activeType === 'TASK' && !deadlineDate)}
            >
              Uložit
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
```

---

## 8. Labely sekcí — uppercase small caps

Všechny labely sekcí (Deadline datum, Kategorie, Zadání úkolu, Zadavatel & řešitel, Čeho se to týká) sjednoť na jeden styl:

```jsx
// Přidej do index.css:
.form-section-label {
  font-size: 0.68rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #9ca3af;
  margin-bottom: 0.375rem;
  display: block;
}

// Použití:
<label className="form-section-label">Deadline</label>
<label className="form-section-label">Kategorie</label>
<label className="form-section-label">Zadání úkolu</label>
```

---

## 9. Přidej do index.css

```css
/* NovyZaznamDialog — title input */
.record-title-input {
  border-bottom: 1px solid #dee2e6 !important;
  transition: border-color 0.15s;
}
.record-title-input:focus {
  border-bottom-color: #0d6efd !important;
  outline: none;
  box-shadow: none;
}

/* Kategorie kruhy — hover efekt */
.category-dot:hover {
  transform: scale(1.2) !important;
}

/* Typ přepínač — hover na neaktivní */
.type-tab-btn:hover:not(.btn-primary) {
  background: #f8f9fa;
  color: #495057;
}

/* Patička modalu */
.modal-footer-subtle {
  background: #fafafa;
  border-top: 1px solid #f0f0f0;
}
```

---

## 10. Aktualizuj TASKS.md

```markdown
- [ ] T-68 Redesign NovyZaznamDialog — typ přepínač (sjednocená barva), priorita jako ikony, název input (border-only styl), kategorie (22px kruhy s checkmark), pravý sloupec (uppercase labely + border-left separator), textarea (resize:none, rows=3), patička (subtle background)
- [ ] T-69 Přidej PRIORITY_OPTIONS do constants.js (kód, label, ikona, barva)
- [ ] T-70 Přidej CSS třídy do index.css (form-section-label, record-title-input focus styl, category-dot hover)
- [ ] T-71 Otestuj všech 5 typů — přepnutí zachová datum/čas/poznámku, priorita se vizuálně změní, kategorie má správný checkmark, pravý sloupec se mění dle typu
```

---

## Shrnutí vizuálních změn

| Co | Před | Po |
|---|---|---|
| Přepínač typů | Každý jiná barva (5 barev) | Aktivní = primary modrá, ostatní = šedý outline |
| Priorita | Select dropdown "Střední ▾" | 3 ikony: ↓ šedá / — oranžová / ↑ červená |
| Název input | Výrazný modrý box | Čistý input s border-bottom, žádný box |
| Kategorie | Velké kruhy 36px | Malé kruhy 22px, checkmark na aktivní, hover scale |
| Labely sekcí | Různé styly | Jednotný: uppercase, 0.68rem, letter-spacing |
| Textarea | Velká s resize handle | rows=3, resize:none, jemné pozadí |
| Pravý sloupec | Volné nadpisy | Uppercase labely + border-left separator od levého sloupce |
| Patička | Bílá | Subtle #fafafa background |
