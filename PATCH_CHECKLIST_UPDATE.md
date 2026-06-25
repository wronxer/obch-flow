# PATCH: Aktualizace checklistů v prototypu

## Co implementovat

Nahradit stávající placeholder checklisty v prototypu realistickými šablonami
per produkt. Model se mění z "5 instancí per stav" na "1 checklist per produkt,
členěný do sekcí dle fáze". Poradce si může přidat vlastní položku.

---

## 1. Aktualizuj constants.js

Přidej / nahraď definici checklistů:

```js
// Každá šablona: pole sekcí, každá sekce = jedna fáze
export const CHECKLIST_TEMPLATES = {

  HYPOTEKA: [
    { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
      { id: 'h-01', text: 'Zjistit výši požadovaného úvěru a účel', sys: null },
      { id: 'h-02', text: 'Ověřit bonitu klienta (příjmy, závazky)', sys: null },
      { id: 'h-03', text: 'Zkontrolovat typ a stav nemovitosti', sys: null },
      { id: 'h-04', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
      { id: 'h-05', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
    ]},
    { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
      { id: 'h-06', text: 'Připravit kalkulaci — min. 2 varianty fixace', sys: null },
      { id: 'h-07', text: 'Porovnat nabídky min. 3 bank', sys: null },
      { id: 'h-08', text: 'Uskutečnit alespoň 1 telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
      { id: 'h-09', text: 'Naplánovat schůzku pro prezentaci', sys: null },
    ]},
    { phase: 'PREDSTAVENO', label: 'Představeno', items: [
      { id: 'h-10', text: 'Prezentovat nabídku klientovi osobně nebo online', sys: 'TIMELINE_HAS_MEETING' },
      { id: 'h-11', text: 'Zaznamenat zpětnou vazbu a námitky', sys: null },
      { id: 'h-12', text: 'Domluvit další postup / termín rozhodnutí', sys: null },
      { id: 'h-13', text: 'Vyplnit produktové atributy (výše, fixace, typ nemovitosti)', sys: 'PRODUCT_ATTRIBUTES_MIN' },
    ]},
    { phase: 'K_PODPISU', label: 'K podpisu', items: [
      { id: 'h-14', text: 'Shromáždit doklady: příjmy, výpis z katastru', sys: null },
      { id: 'h-15', text: 'Připravit odhad nemovitosti (doporučit odhadce)', sys: null },
      { id: 'h-16', text: 'Vyplnit žádost o hypotéku', sys: null },
      { id: 'h-17', text: 'Zkontrolovat pojistnou smlouvu k nemovitosti', sys: null },
      { id: 'h-18', text: 'Potvrdit termín podpisu s bankou', sys: null },
    ]},
    { phase: 'V_REALIZACI', label: 'V realizaci', items: [
      { id: 'h-19', text: 'Předat kompletní dokumentaci bance', sys: null },
      { id: 'h-20', text: 'Hlídat termín čerpání úvěru', sys: null },
      { id: 'h-21', text: 'Informovat klienta o stavu schválení', sys: null },
    ]},
  ],

  ZIVOTNI_POJ: [
    { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
      { id: 'zp-01', text: 'Zjistit životní situaci a cíle pojištění', sys: null },
      { id: 'zp-02', text: 'Identifikovat klíčová rizika (pracovní neschopnost, invalidita, smrt)', sys: null },
      { id: 'zp-03', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
      { id: 'zp-04', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
    ]},
    { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
      { id: 'zp-05', text: 'Připravit analýzu potřeb (finanční plán)', sys: null },
      { id: 'zp-06', text: 'Porovnat nabídky min. 2 pojišťoven', sys: null },
      { id: 'zp-07', text: 'Uskutečnit alespoň 1 telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
      { id: 'zp-08', text: 'Připravit modelaci pojistného krytí', sys: null },
    ]},
    { phase: 'PREDSTAVENO', label: 'Představeno', items: [
      { id: 'zp-09', text: 'Prezentovat nabídku a vysvětlit krytí', sys: 'TIMELINE_HAS_MEETING' },
      { id: 'zp-10', text: 'Domluvit vyplnění zdravotního dotazníku', sys: null },
      { id: 'zp-11', text: 'Zaznamenat rozhodnutí nebo námitky', sys: null },
      { id: 'zp-12', text: 'Vyplnit produktové atributy (pojistná částka, rizika)', sys: 'PRODUCT_ATTRIBUTES_MIN' },
    ]},
    { phase: 'K_PODPISU', label: 'K podpisu', items: [
      { id: 'zp-13', text: 'Zajistit vyplněný zdravotní dotazník od klienta', sys: null },
      { id: 'zp-14', text: 'Zkontrolovat správnost osobních údajů v návrhu smlouvy', sys: null },
      { id: 'zp-15', text: 'Vysvětlit výluky a čekací doby', sys: null },
      { id: 'zp-16', text: 'Potvrdit způsob a výši platby pojistného', sys: null },
      { id: 'zp-17', text: 'Domluvit datum podpisu pojistné smlouvy', sys: null },
    ]},
    { phase: 'V_REALIZACI', label: 'V realizaci', items: [
      { id: 'zp-18', text: 'Předat smlouvu ke zpracování pojišťovně', sys: null },
      { id: 'zp-19', text: 'Zkontrolovat pojistku po vystavení', sys: null },
      { id: 'zp-20', text: 'Informovat klienta o aktivaci pojištění', sys: null },
    ]},
  ],

  POJ_NEMOVITOSTI: [
    { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
      { id: 'pn-01', text: 'Zjistit typ a stav nemovitosti (byt, dům, chata)', sys: null },
      { id: 'pn-02', text: 'Ověřit zájem o pojištění domácnosti a odpovědnosti', sys: null },
      { id: 'pn-03', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
      { id: 'pn-04', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
    ]},
    { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
      { id: 'pn-05', text: 'Zjistit pojistnou hodnotu nemovitosti', sys: null },
      { id: 'pn-06', text: 'Připravit nabídku: stavba, domácnost, odpovědnost', sys: null },
      { id: 'pn-07', text: 'Uskutečnit alespoň 1 telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
    ]},
    { phase: 'PREDSTAVENO', label: 'Představeno', items: [
      { id: 'pn-08', text: 'Prezentovat a porovnat nabídky pojišťoven', sys: 'TIMELINE_HAS_MEETING' },
      { id: 'pn-09', text: 'Vysvětlit rozdíl nová vs. časová cena', sys: null },
      { id: 'pn-10', text: 'Vyplnit produktové atributy (adresa, hodnota nemovitosti)', sys: 'PRODUCT_ATTRIBUTES_MIN' },
    ]},
    { phase: 'K_PODPISU', label: 'K podpisu', items: [
      { id: 'pn-11', text: 'Zkontrolovat adresu a popis nemovitosti v návrhu', sys: null },
      { id: 'pn-12', text: 'Ověřit seznam pojištěných věcí (domácnost)', sys: null },
      { id: 'pn-13', text: 'Potvrdit datum počátku pojištění', sys: null },
      { id: 'pn-14', text: 'Domluvit způsob podpisu (e-smlouva nebo papír)', sys: null },
    ]},
    { phase: 'V_REALIZACI', label: 'V realizaci', items: [
      { id: 'pn-15', text: 'Předat smlouvu pojišťovně', sys: null },
      { id: 'pn-16', text: 'Zaslat klientovi potvrzení o pojištění', sys: null },
    ]},
  ],

  POJ_VOZIDLA: [
    { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
      { id: 'pv-01', text: 'Zjistit SPZ, značku, model a rok výroby vozidla', sys: null },
      { id: 'pv-02', text: 'Ověřit zájem o POV a/nebo havarijní pojištění', sys: null },
      { id: 'pv-03', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
      { id: 'pv-04', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
    ]},
    { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
      { id: 'pv-05', text: 'Připravit nabídku POV a havarijního pojištění', sys: null },
      { id: 'pv-06', text: 'Ověřit dosavadní historii škod (bonus/malus)', sys: null },
      { id: 'pv-07', text: 'Uskutečnit alespoň 1 telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
    ]},
    { phase: 'PREDSTAVENO', label: 'Představeno', items: [
      { id: 'pv-08', text: 'Prezentovat varianty krytí a výši spoluúčasti', sys: 'TIMELINE_HAS_MEETING' },
      { id: 'pv-09', text: 'Vysvětlit asistenční služby a územní platnost', sys: null },
      { id: 'pv-10', text: 'Vyplnit produktové atributy (SPZ, typ pojištění)', sys: 'PRODUCT_ATTRIBUTES_MIN' },
    ]},
    { phase: 'K_PODPISU', label: 'K podpisu', items: [
      { id: 'pv-11', text: 'Zkontrolovat údaje o vozidle v návrhu (VIN, SPZ)', sys: null },
      { id: 'pv-12', text: 'Ověřit platnost technické kontroly', sys: null },
      { id: 'pv-13', text: 'Potvrdit datum počátku pojištění a způsob platby', sys: null },
      { id: 'pv-14', text: 'Domluvit způsob podpisu', sys: null },
    ]},
    { phase: 'V_REALIZACI', label: 'V realizaci', items: [
      { id: 'pv-15', text: 'Předat smlouvu pojišťovně', sys: null },
      { id: 'pv-16', text: 'Předat klientovi zelenou kartu', sys: null },
    ]},
  ],

  INVESTICE: [
    { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
      { id: 'inv-01', text: 'Zjistit investiční cíl a horizont (střed / dlouhý)', sys: null },
      { id: 'inv-02', text: 'Vyplnit investiční dotazník (MiFID)', sys: null },
      { id: 'inv-03', text: 'Zjistit zkušenosti klienta s investicemi', sys: null },
      { id: 'inv-04', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
      { id: 'inv-05', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
    ]},
    { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
      { id: 'inv-06', text: 'Připravit modelaci portfolia dle rizikového profilu', sys: null },
      { id: 'inv-07', text: 'Porovnat min. 2 investiční produkty nebo platformy', sys: null },
      { id: 'inv-08', text: 'Uskutečnit alespoň 1 telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
    ]},
    { phase: 'PREDSTAVENO', label: 'Představeno', items: [
      { id: 'inv-09', text: 'Prezentovat portfolio a vysvětlit rizika', sys: 'TIMELINE_HAS_MEETING' },
      { id: 'inv-10', text: 'Předat KIID / klíčové informace pro investory', sys: null },
      { id: 'inv-11', text: 'Zaznamenat rozhodnutí nebo dotazy klienta', sys: null },
      { id: 'inv-12', text: 'Vyplnit produktové atributy (částka, horizont, rizikový profil)', sys: 'PRODUCT_ATTRIBUTES_MIN' },
    ]},
    { phase: 'K_PODPISU', label: 'K podpisu', items: [
      { id: 'inv-13', text: 'Zkontrolovat výsledek investičního dotazníku (MiFID)', sys: null },
      { id: 'inv-14', text: 'Vysvětlit poplatky a podmínky výstupu z investice', sys: null },
      { id: 'inv-15', text: 'Připravit smlouvu nebo investiční příkaz', sys: null },
      { id: 'inv-16', text: 'Potvrdit výši a způsob první investice', sys: null },
    ]},
    { phase: 'V_REALIZACI', label: 'V realizaci', items: [
      { id: 'inv-17', text: 'Odeslat podepsanou smlouvu na platformu', sys: null },
      { id: 'inv-18', text: 'Ověřit přijetí první investice', sys: null },
      { id: 'inv-19', text: 'Domluvit termín první revize portfolia', sys: null },
    ]},
  ],

  // Fallback pro aktivity bez product_type
  DEFAULT: [
    { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
      { id: 'def-01', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
      { id: 'def-02', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
      { id: 'def-03', text: 'Vybrat typ produktu', sys: 'PRODUCT_TYPE_FILLED' },
    ]},
    { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
      { id: 'def-04', text: 'Připravit nabídku', sys: null },
      { id: 'def-05', text: 'Uskutečnit alespoň 1 telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
    ]},
    { phase: 'PREDSTAVENO', label: 'Představeno', items: [
      { id: 'def-06', text: 'Prezentovat nabídku klientovi', sys: 'TIMELINE_HAS_MEETING' },
    ]},
    { phase: 'K_PODPISU', label: 'K podpisu', items: [
      { id: 'def-07', text: 'Připravit dokumentaci k podpisu', sys: null },
    ]},
    { phase: 'V_REALIZACI', label: 'V realizaci', items: [
      { id: 'def-08', text: 'Předat dokumentaci', sys: null },
    ]},
  ],
};
```

---

## 2. Aktualizuj datový model aktivity v mockData.js

Každá aktivita má nově `checklist` objekt — jeden per produkt, členěný do sekcí:

```js
// Pomocná funkce pro generování checklistu z šablony
function makeChecklist(productType) {
  const template = CHECKLIST_TEMPLATES[productType] || CHECKLIST_TEMPLATES.DEFAULT;
  return template.map(section => ({
    phase: section.phase,
    label: section.label,
    items: section.items.map(item => ({
      ...item,
      checked: false,
      checked_at: null,
      is_custom: false,
    })),
    custom_items: [], // sem jdou ad-hoc položky přidané poradcem
  }));
}

// Každá aktivita pak:
{
  id: 'act-001',
  // ... ostatní pole ...
  product_type: 'HYPOTEKA',
  checklist: makeChecklist('HYPOTEKA'),
  // checklist_progress se počítá dynamicky z checklist pole
}
```

Přidej `makeChecklist()` do mockData.js a použij ji při generování všech aktivit.
`checklist_progress` přepočítej dynamicky v `useKanban.js`:

```js
function getChecklistProgress(activity) {
  if (!activity.checklist) return { done: 0, total: 0 };
  let done = 0, total = 0;
  activity.checklist.forEach(section => {
    section.items.forEach(item => { total++; if (item.checked) done++; });
    section.custom_items.forEach(item => { total++; if (item.checked) done++; });
  });
  return { done, total };
}
```

---

## 3. Aktualizuj ChecklistTab.jsx

Nová struktura — jeden checklist s accordion sekcemi:

```jsx
function ChecklistTab({ activity, onUpdate }) {
  const checklist = activity.checklist || [];
  const progress = getChecklistProgress(activity);
  const [newItemText, setNewItemText] = useState('');
  const [addingToPhase, setAddingToPhase] = useState(null);

  return (
    <div>
      {/* Celkový progress */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-muted small">Celkový pokrok</span>
        <span className="fw-semibold small">{progress.done} / {progress.total}</span>
      </div>
      <div className="progress mb-4" style={{ height: '6px' }}>
        <div
          className={`progress-bar bg-${getChecklistColor(progress)}`}
          style={{ width: `${progress.total > 0 ? Math.round(progress.done/progress.total*100) : 0}%` }}
        />
      </div>

      {/* Sekce per fáze */}
      {checklist.map((section, si) => {
        const sectionDone = [...section.items, ...section.custom_items].filter(i => i.checked).length;
        const sectionTotal = section.items.length + section.custom_items.length;
        const isCurrentPhase = section.phase === activity.system_state;
        const isReadOnly = activity.system_state === 'V_REALIZACI';

        return (
          <div
            key={section.phase}
            className={`border rounded mb-2 overflow-hidden ${isCurrentPhase ? 'border-primary' : ''}`}
          >
            {/* Záhlaví sekce */}
            <div
              className={`d-flex align-items-center gap-2 px-3 py-2 ${isCurrentPhase ? 'bg-primary bg-opacity-10' : 'bg-light'}`}
            >
              <span
                className="rounded-circle d-inline-block"
                style={{ width: 8, height: 8, background: STATE_COLORS[section.phase], flexShrink: 0 }}
              />
              <span className="fw-semibold small">{section.label}</span>
              {isCurrentPhase && (
                <span className="badge bg-primary ms-1" style={{ fontSize: '0.65rem' }}>aktuální</span>
              )}
              <span className="ms-auto text-muted small">{sectionDone}/{sectionTotal}</span>
            </div>

            {/* Položky */}
            <div className="px-3 py-1">
              {[...section.items, ...section.custom_items].map((item, ii) => (
                <div key={item.id} className="d-flex align-items-start gap-2 py-2 border-bottom last-border-0">
                  <input
                    type="checkbox"
                    className="form-check-input mt-1 flex-shrink-0"
                    checked={item.checked}
                    disabled={isReadOnly && !item.is_custom}
                    onChange={() => onUpdate(activity.id, section.phase, item.id)}
                    style={{ cursor: isReadOnly ? 'not-allowed' : 'pointer' }}
                  />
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
                </div>
              ))}

              {/* Přidat vlastní položku */}
              {!isReadOnly && (
                addingToPhase === section.phase ? (
                  <div className="d-flex gap-2 py-2">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Vlastní krok…"
                      value={newItemText}
                      onChange={e => setNewItemText(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') saveCustomItem(section.phase);
                        if (e.key === 'Escape') setAddingToPhase(null);
                      }}
                      autoFocus
                    />
                    <button className="btn btn-sm btn-primary" onClick={() => saveCustomItem(section.phase)}>
                      Přidat
                    </button>
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => setAddingToPhase(null)}>
                      ✕
                    </button>
                  </div>
                ) : (
                  <button
                    className="btn btn-sm btn-link text-muted ps-0 py-2"
                    style={{ fontSize: '0.8rem' }}
                    onClick={() => { setAddingToPhase(section.phase); setNewItemText(''); }}
                  >
                    + Přidat vlastní krok
                  </button>
                )
              )}
            </div>
          </div>
        );
      })}

      {/* Přepnout šablonu */}
      <div className="mt-3 pt-3 border-top">
        <div className="d-flex align-items-center justify-content-between">
          <span className="text-muted small">
            Šablona: <strong>{activity.product_type || 'Výchozí'}</strong>
          </span>
          <button className="btn btn-sm btn-outline-secondary" style={{ fontSize: '0.75rem' }}>
            Změnit šablonu
          </button>
        </div>
      </div>
    </div>
  );

  function saveCustomItem(phase) {
    if (!newItemText.trim()) return;
    onUpdate(activity.id, phase, null, {
      action: 'ADD_CUSTOM',
      text: newItemText.trim(),
    });
    setNewItemText('');
    setAddingToPhase(null);
  }
}
```

---

## 4. Aktualizuj useKanban.js

Přidej funkce pro manipulaci s checklistem:

```js
// Toggle položky checklistu
function toggleChecklistItem(activityId, phase, itemId) {
  setActivities(prev => prev.map(a => {
    if (a.id !== activityId) return a;
    const newChecklist = a.checklist.map(section => {
      if (section.phase !== phase) return section;
      const toggleIn = (items) => items.map(item =>
        item.id === itemId
          ? { ...item, checked: !item.checked, checked_at: !item.checked ? new Date().toISOString() : null }
          : item
      );
      return {
        ...section,
        items: toggleIn(section.items),
        custom_items: toggleIn(section.custom_items),
      };
    });
    return { ...a, checklist: newChecklist };
  }));
}

// Přidat vlastní položku
function addCustomChecklistItem(activityId, phase, text) {
  setActivities(prev => prev.map(a => {
    if (a.id !== activityId) return a;
    const newChecklist = a.checklist.map(section => {
      if (section.phase !== phase) return section;
      const customItem = {
        id: `custom-${Date.now()}`,
        text,
        checked: false,
        checked_at: null,
        is_custom: true,
        sys: null,
      };
      return { ...section, custom_items: [...section.custom_items, customItem] };
    });
    return { ...a, checklist: newChecklist };
  }));
}
```

---

## 5. Aktualizuj mockData.js — realistické checklisty na aktivitách

Na všech aktivitách v mockData použij `makeChecklist(product_type)`.
Na 2–3 aktivitách předvyplň část checklistu jako "rozpracovanou":

```js
// Příklad — aktivita v stavu K_PREZENTACI má splněnou fázi KE_ZPRACOVANI
function prefillChecklist(checklist, donePhases) {
  return checklist.map(section => ({
    ...section,
    items: section.items.map(item => ({
      ...item,
      checked: donePhases.includes(section.phase),
      checked_at: donePhases.includes(section.phase) ? '2026-04-10T10:00:00Z' : null,
    })),
  }));
}

// Aktivita v K_PREZENTACI — má splněnou KE_ZPRACOVANI
{
  ...
  system_state: 'K_PREZENTACI',
  checklist: prefillChecklist(makeChecklist('HYPOTEKA'), ['KE_ZPRACOVANI']),
}
```

---

## 6. Aktualizuj TASKS.md

Přidej na konec:

```markdown
- [ ] T-41 Aktualizuj constants.js — přidej CHECKLIST_TEMPLATES pro 5 produktů + DEFAULT
- [ ] T-42 Aktualizuj mockData.js — makeChecklist(), prefillChecklist(), aplikuj na všechny aktivity
- [ ] T-43 Přepis ChecklistTab.jsx — nová struktura: accordion per fáze, aktuální fáze zvýrazněna, vlastní položky, progress bar
- [ ] T-44 Aktualizuj useKanban.js — toggleChecklistItem(), addCustomChecklistItem(), getChecklistProgress()
- [ ] T-45 Otestuj: checklist se mění při změně product_type, vlastní položka jde přidat, V_REALIZACI = read-only
```
