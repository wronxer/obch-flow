# PATCH: FREQ-289-20 — Typ produktu Ostatní + podkategorie

## Co implementovat

Přidat `product_type = 'OSTATNI'` s výběrem podkategorie. Manažer SP spravuje
seznam podkategorií a jejich checklist šablony. Poradce vybírá z tohoto seznamu.

---

## 1. Aktualizuj constants.js

```js
// Přidej do PRODUCT_TYPES
export const PRODUCT_TYPES = [
  { code: 'HYPOTEKA',        label: 'Hypotéka',           color: 'danger'    },
  { code: 'POJ_NEMOVITOSTI', label: 'Poj. nemovitosti',   color: 'warning'   },
  { code: 'POJ_VOZIDLA',     label: 'Poj. vozidla',       color: 'info'      },
  { code: 'ZIVOTNI_POJ',     label: 'Životní pojištění',  color: 'success'   },
  { code: 'INVESTICE',       label: 'Investice',          color: 'primary'   },
  { code: 'OSTATNI',         label: 'Ostatní',            color: 'secondary' },
];

// DEFAULT checklist šablona pro Ostatní bez subcategory
export const DEFAULT_CHECKLIST_TEMPLATE = [
  { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
    { id: 'def-01', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
    { id: 'def-02', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
    { id: 'def-03', text: 'Vybrat typ produktu a podkategorii', sys: 'PRODUCT_TYPE_FILLED' },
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
];
```

---

## 2. Přidej mock podkategorie do mockData.js

```js
// Mock seznam podkategorií spravovaných manažerem SP
// (v reálné implementaci by šlo o data z BE; zde pevná data pro demo)
export const MOCK_SUBCATEGORIES = [
  {
    id: 'sub-001',
    label: 'Penzijní připojištění',
    color: '#8b5cf6',
    icon: 'bi-piggy-bank',
    display_order: 1,
    is_active: true,
    checklist_template: [
      { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
        { id: 'pp-01', text: 'Zjistit stávající penzijní produkt klienta', sys: null },
        { id: 'pp-02', text: 'Ověřit výši státního příspěvku', sys: null },
        { id: 'pp-03', text: 'Doplnit KK', sys: 'CLIENT_CARD_EXISTS' },
        { id: 'pp-04', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
      ]},
      { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
        { id: 'pp-05', text: 'Porovnat min. 2 penzijní fondy', sys: null },
        { id: 'pp-06', text: 'Připravit kalkulaci příspěvků a výnosů', sys: null },
        { id: 'pp-07', text: 'Uskutečnit telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
      ]},
      { phase: 'PREDSTAVENO', label: 'Představeno', items: [
        { id: 'pp-08', text: 'Prezentovat fondové varianty a státní příspěvky', sys: 'TIMELINE_HAS_MEETING' },
        { id: 'pp-09', text: 'Zaznamenat rozhodnutí klienta', sys: null },
      ]},
      { phase: 'K_PODPISU', label: 'K podpisu', items: [
        { id: 'pp-10', text: 'Zkontrolovat správnost osobních údajů', sys: null },
        { id: 'pp-11', text: 'Připravit formulář přihlášky / převodní formulář', sys: null },
        { id: 'pp-12', text: 'Domluvit způsob podpisu', sys: null },
      ]},
      { phase: 'V_REALIZACI', label: 'V realizaci', items: [
        { id: 'pp-13', text: 'Předat přihlášku penzijní společnosti', sys: null },
        { id: 'pp-14', text: 'Zaslat klientovi potvrzení o zřízení', sys: null },
      ]},
    ],
  },
  {
    id: 'sub-002',
    label: 'Stavební spoření',
    color: '#f59e0b',
    icon: 'bi-house-heart',
    display_order: 2,
    is_active: true,
    checklist_template: [
      { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
        { id: 'ss-01', text: 'Zjistit cíl spoření (úvěr vs. úspora)', sys: null },
        { id: 'ss-02', text: 'Ověřit stávající stavební spoření klienta', sys: null },
        { id: 'ss-03', text: 'Doplnit KK', sys: 'CLIENT_CARD_EXISTS' },
        { id: 'ss-04', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
      ]},
      { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
        { id: 'ss-05', text: 'Porovnat spořitelny (Raiffeisen, ČSOB, Buřinka, Moneta)', sys: null },
        { id: 'ss-06', text: 'Připravit modelaci státní podpory', sys: null },
        { id: 'ss-07', text: 'Uskutečnit telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
      ]},
      { phase: 'PREDSTAVENO', label: 'Představeno', items: [
        { id: 'ss-08', text: 'Prezentovat varianty a výpočet státní podpory', sys: 'TIMELINE_HAS_MEETING' },
        { id: 'ss-09', text: 'Domluvit výši měsíčního vkladu', sys: null },
      ]},
      { phase: 'K_PODPISU', label: 'K podpisu', items: [
        { id: 'ss-10', text: 'Zkontrolovat osobní údaje ve smlouvě', sys: null },
        { id: 'ss-11', text: 'Potvrdit cílovou částku a dobu spoření', sys: null },
        { id: 'ss-12', text: 'Domluvit způsob podpisu', sys: null },
      ]},
      { phase: 'V_REALIZACI', label: 'V realizaci', items: [
        { id: 'ss-13', text: 'Předat smlouvu stavební spořitelně', sys: null },
        { id: 'ss-14', text: 'Zaslat klientovi číslo smlouvy', sys: null },
      ]},
    ],
  },
  {
    id: 'sub-003',
    label: 'Realitní obchod',
    color: '#16a34a',
    icon: 'bi-buildings',
    display_order: 3,
    is_active: true,
    checklist_template: [
      { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
        { id: 'ro-01', text: 'Zjistit záměr klienta (koupě / prodej / pronájem)', sys: null },
        { id: 'ro-02', text: 'Ověřit rozpočet / požadovanou lokalitu', sys: null },
        { id: 'ro-03', text: 'Doplnit KK', sys: 'CLIENT_CARD_EXISTS' },
        { id: 'ro-04', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
      ]},
      { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
        { id: 'ro-05', text: 'Připravit výběr nemovitostí / kupců', sys: null },
        { id: 'ro-06', text: 'Uskutečnit telefonát nebo prohlídku', sys: 'TIMELINE_HAS_CALL' },
      ]},
      { phase: 'PREDSTAVENO', label: 'Představeno', items: [
        { id: 'ro-07', text: 'Prohlídka nebo prezentace nabídky', sys: 'TIMELINE_HAS_MEETING' },
        { id: 'ro-08', text: 'Zaznamenat zpětnou vazbu a požadavky', sys: null },
      ]},
      { phase: 'K_PODPISU', label: 'K podpisu', items: [
        { id: 'ro-09', text: 'Zajistit rezervační smlouvu', sys: null },
        { id: 'ro-10', text: 'Koordinovat právní dokumentaci', sys: null },
        { id: 'ro-11', text: 'Potvrdit termín podpisu kupní smlouvy', sys: null },
      ]},
      { phase: 'V_REALIZACI', label: 'V realizaci', items: [
        { id: 'ro-12', text: 'Předat dokumentaci k vkladu do katastru', sys: null },
        { id: 'ro-13', text: 'Informovat klienta o dokončení převodu', sys: null },
      ]},
    ],
  },
];
```

---

## 3. Aktualizuj constants.js — CHECKLIST_TEMPLATES

Přidej funkci `getChecklistTemplate` která vrátí šablonu dle product_type + subcategory_id:

```js
import { MOCK_SUBCATEGORIES, DEFAULT_CHECKLIST_TEMPLATE } from './mockData.js';

export function getChecklistTemplate(productType, subcategoryId = null) {
  if (productType === 'OSTATNI') {
    if (subcategoryId) {
      const sub = MOCK_SUBCATEGORIES.find(s => s.id === subcategoryId);
      return sub ? sub.checklist_template : DEFAULT_CHECKLIST_TEMPLATE;
    }
    return DEFAULT_CHECKLIST_TEMPLATE;
  }
  return CHECKLIST_TEMPLATES[productType] || DEFAULT_CHECKLIST_TEMPLATE;
}
```

---

## 4. Aktualizuj NovaAktivitaDialog.jsx

Přidej podmíněný dropdown podkategorií pod výběr product_type:

```jsx
// V NovaAktivitaDialog — za select product_type přidej:
{productType === 'OSTATNI' && (
  <div className="mb-3">
    <label className="form-label small">Podkategorie</label>
    <select
      className="form-select form-select-sm"
      value={subcategoryId}
      onChange={e => setSubcategoryId(e.target.value)}
    >
      <option value="">— vyberte podkategorii —</option>
      {MOCK_SUBCATEGORIES.filter(s => s.is_active).map(sub => (
        <option key={sub.id} value={sub.id}>
          {sub.label}
        </option>
      ))}
    </select>
    {MOCK_SUBCATEGORIES.filter(s => s.is_active).length === 0 && (
      <div className="form-text text-muted">
        Správce zatím nepřidal žádné podkategorie.
      </div>
    )}
  </div>
)}
```

Přidej do state: `const [subcategoryId, setSubcategoryId] = useState('')`

Při uložení: předej `subcategoryId` a `subcategoryLabel` do nové aktivity.

---

## 5. Aktualizuj ObchodniKarta.jsx

Chip product_type pro Ostatní zobrazí subcategory_label místo "Ostatní":

```jsx
// V ObchodniKarta — chip pro produkt
function ProductChip({ activity }) {
  if (!activity.product_type) return null;

  const label = activity.product_type === 'OSTATNI' && activity.product_subcategory_label
    ? activity.product_subcategory_label
    : PRODUCT_TYPES.find(p => p.code === activity.product_type)?.label;

  const color = activity.product_type === 'OSTATNI' && activity.product_subcategory_color
    ? activity.product_subcategory_color
    : null;

  const pt = PRODUCT_TYPES.find(p => p.code === activity.product_type);

  return (
    <span
      className={`badge bg-${pt?.color || 'secondary'}-subtle text-${pt?.color || 'secondary'} border border-${pt?.color || 'secondary'}-subtle`}
      style={color ? { backgroundColor: color + '20', borderColor: color + '50', color } : {}}
    >
      {label}
    </span>
  );
}
```

---

## 6. Přidej SpravaPodkategoriiPanel.jsx

Soubor: `/src/components/manager/SpravaPodkategoriiPanel.jsx`

Bootstrap modal/offcanvas dostupný pro manažera z ⚙️ → záložka "Podkategorie Ostatní".

### Struktura:

```jsx
function SpravaPodkategoriiPanel({ show, onHide }) {
  const [subcategories, setSubcategories] = useState(MOCK_SUBCATEGORIES);
  const [editingId, setEditingId] = useState(null);

  return (
    <div className="modal ...">
      <div className="modal-header">
        <h5>Podkategorie — Ostatní produkty</h5>
      </div>
      <div className="modal-body">
        <p className="text-muted small mb-3">
          Definujte vlastní produktové kategorie pro váš tým. Každá kategorie
          může mít vlastní checklist šablonu.
        </p>

        {/* Seznam podkategorií */}
        {subcategories.map(sub => (
          <div key={sub.id} className="d-flex align-items-center gap-3 p-3 border rounded mb-2">
            <span
              className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 32, height: 32, background: sub.color + '20', color: sub.color }}
            >
              <i className={`bi ${sub.icon || 'bi-tag'}`} />
            </span>
            <div className="flex-grow-1">
              <div className="fw-semibold small">{sub.label}</div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                {sub.checklist_template.reduce((acc, s) => acc + s.items.length, 0)} položek v checklistu
              </div>
            </div>
            <button className="btn btn-sm btn-outline-secondary" onClick={() => setEditingId(sub.id)}>
              Upravit
            </button>
            <button
              className="btn btn-sm btn-outline-danger"
              onClick={() => handleDeactivate(sub.id)}
              title="Deaktivovat (nezmaže historická data)"
            >
              <i className="bi bi-eye-slash" />
            </button>
          </div>
        ))}

        {/* Přidat novou */}
        <button className="btn btn-outline-primary w-100 mt-2" onClick={() => setEditingId('new')}>
          <i className="bi bi-plus-lg me-1" /> Přidat podkategorii
        </button>
      </div>

      {/* Dialog pro editaci — zobrazí se při editingId !== null */}
      {editingId && (
        <SubcategoryEditModal
          subcategoryId={editingId}
          subcategories={subcategories}
          onSave={handleSave}
          onClose={() => setEditingId(null)}
        />
      )}
    </div>
  );
}
```

### SubcategoryEditModal — 2 záložky:

**Záložka 1 — Základní info:**
- Název (text input, povinné)
- Barva (input type="color" nebo palette 8 barev)
- Ikona (select z Bootstrap Icons — 10 nejčastějších jako preset)

**Záložka 2 — Checklist šablona:**
- 5 accordion sekcí (jedna per fáze)
- V každé sekci: seznam položek s možností přidat/smazat, text input, sys-check dropdown
- Tlačítka: "Přidat položku" v každé sekci
- Je OK mít prázdnou sekci — poradce si doplní vlastní kroky

```jsx
// Minimální implementace editoru sekce:
function ChecklistSectionEditor({ section, onChange }) {
  return (
    <div className="mb-3">
      <div className="fw-semibold small mb-2">{section.label}</div>
      {section.items.map((item, i) => (
        <div key={item.id} className="d-flex gap-2 mb-1">
          <input
            type="text"
            className="form-control form-control-sm"
            value={item.text}
            onChange={e => onChange(i, 'text', e.target.value)}
          />
          <select
            className="form-select form-select-sm"
            style={{ width: 'auto' }}
            value={item.sys || ''}
            onChange={e => onChange(i, 'sys', e.target.value || null)}
          >
            <option value="">— žádný sys-check —</option>
            <option value="CLIENT_CARD_EXISTS">CLIENT_CARD_EXISTS</option>
            <option value="TIMELINE_HAS_CALL">TIMELINE_HAS_CALL</option>
            <option value="TIMELINE_HAS_MEETING">TIMELINE_HAS_MEETING</option>
            <option value="SOURCE_FILLED">SOURCE_FILLED</option>
          </select>
          <button className="btn btn-sm btn-outline-danger" onClick={() => removeItem(i)}>
            <i className="bi bi-trash" />
          </button>
        </div>
      ))}
      <button className="btn btn-sm btn-link ps-0" onClick={addItem}>
        + Přidat krok
      </button>
    </div>
  );
}
```

---

## 7. Aktualizuj useKanban.js

```js
// Při vytvoření aktivity s OSTATNI
function addActivity(data) {
  const { productType, subcategoryId } = data;
  const subcategory = subcategoryId
    ? MOCK_SUBCATEGORIES.find(s => s.id === subcategoryId)
    : null;

  const newActivity = {
    ...data,
    id: generateId(),
    product_type: productType,
    product_subcategory_id: subcategoryId || null,
    product_subcategory_label: subcategory?.label || null,
    product_subcategory_color: subcategory?.color || null,
    checklist: makeChecklist(productType, subcategoryId),
    // ...ostatní pole
  };

  setActivities(prev => [...prev, newActivity]);
}
```

---

## 8. Aktualizuj mockData.js — přidej aktivity s OSTATNI

Přidej 2–3 aktivity s `product_type: 'OSTATNI'` a různými subcategory:

```js
{
  id: 'act-013',
  title: 'Novotný — penzijní připojištění',
  system_state: 'K_PREZENTACI',
  product_type: 'OSTATNI',
  product_subcategory_id: 'sub-001',
  product_subcategory_label: 'Penzijní připojištění',
  product_subcategory_color: '#8b5cf6',
  source: 'Doporučení',
  client_name: 'Karel Novotný',
  advisor_id: 'adv-002',
  advisor_name: 'Tomáš Krejčí',
  checklist: makeChecklist('OSTATNI', 'sub-001'),
  // ...
},
{
  id: 'act-014',
  title: 'Kratochvílová — stavební spoření',
  system_state: 'KE_ZPRACOVANI',
  product_type: 'OSTATNI',
  product_subcategory_id: 'sub-002',
  product_subcategory_label: 'Stavební spoření',
  product_subcategory_color: '#f59e0b',
  source: 'Vztahová síť',
  client_name: 'Eva Kratochvílová',
  advisor_id: 'adv-001',
  advisor_name: 'Petra Svobodová',
  checklist: makeChecklist('OSTATNI', 'sub-002'),
  // ...
},
```

---

## 9. Aktualizuj TopBar.jsx — filter pro product_type

Filtr product_type nyní zahrnuje Ostatní. Pokud je vybrán "Ostatní", zobrazí se
druhý filter "Podkategorie" (multiselect ze MOCK_SUBCATEGORIES):

```jsx
{filterProductType === 'OSTATNI' && (
  <select className="form-select form-select-sm" style={{ width: 'auto' }}
    value={filterSubcategory} onChange={e => setFilterSubcategory(e.target.value)}>
    <option value="">Všechny podkategorie</option>
    {MOCK_SUBCATEGORIES.filter(s => s.is_active).map(s => (
      <option key={s.id} value={s.id}>{s.label}</option>
    ))}
  </select>
)}
```

---

## 10. Aktualizuj TASKS.md

Přidej na konec:

```markdown
- [ ] T-46 Aktualizuj constants.js — přidej OSTATNI do PRODUCT_TYPES, DEFAULT_CHECKLIST_TEMPLATE, getChecklistTemplate()
- [ ] T-47 Aktualizuj mockData.js — MOCK_SUBCATEGORIES (3 podkategorie s checklisty: penzijní, stavební, realitní), 2-3 aktivity s OSTATNI
- [ ] T-48 Aktualizuj NovaAktivitaDialog.jsx — podmíněný dropdown podkategorií pod výběrem OSTATNI
- [ ] T-49 Aktualizuj ObchodniKarta.jsx — ProductChip zobrazí subcategory_label místo "Ostatní"
- [ ] T-50 Vytvoř SpravaPodkategoriiPanel.jsx — seznam podkategorií, přidat/upravit/deaktivovat, editor checklist šablony (2 záložky)
- [ ] T-51 Aktualizuj useKanban.js — addActivity() s subcategory, makeChecklist() pro OSTATNI
- [ ] T-52 Aktualizuj TopBar.jsx — filtr subcategory pokud filterProductType === OSTATNI
- [ ] T-53 Otestuj: výběr Ostatní v dialogu, chip na kartičce, checklist dle subcategory, správa podkategorií v manažerském panelu
```
