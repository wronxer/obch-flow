# PATCH: FREQ-289-19 — Navazující záznamy na aktivitu

## Co implementovat

Nahradit stávající jednoduchý "+ Nový záznam" (inline formulář) plnohodnotným modelem
navazujících záznamů dle FREQ-289-19. Vychází z Raynetu (screenshoty viděny).

---

## 1. Rozšíř mockData.js a constants.js

### constants.js — přidej:

```js
export const RECORD_TYPES = [
  { code: 'TASK',    label: 'Úkol',      icon: 'bi-check2-square', color: 'primary'  },
  { code: 'MEETING', label: 'Schůzka',   icon: 'bi-people',        color: 'success'  },
  { code: 'EVENT',   label: 'Událost',   icon: 'bi-calendar-event',color: 'info'     },
  { code: 'CALL',    label: 'Telefonát', icon: 'bi-telephone',     color: 'warning'  },
  { code: 'NOTE',    label: 'Poznámka',  icon: 'bi-sticky',        color: 'secondary'},
];

export const PRIORITIES = [
  { code: 'LOW',    label: 'Nízká'   },
  { code: 'MEDIUM', label: 'Střední' },
  { code: 'HIGH',   label: 'Vysoká'  },
];

export const REMINDER_OPTIONS = [
  { value: 10,   label: '10 minut před začátkem' },
  { value: 30,   label: '30 minut před začátkem' },
  { value: 60,   label: '1 hodinu před začátkem' },
  { value: 1440, label: '1 den před začátkem'    },
];

export const CATEGORY_COLORS = [
  '#a78bfa', '#f87171', '#fb923c', '#facc15',
  '#4ade80', '#34d399', '#38bdf8', '#818cf8',
];
```

### mockData.js — nahraď stávající timeline záznamy na každé aktivitě tímto formátem:

```js
// Příklad mix záznamů na jedné aktivitě:
records: [
  {
    id: 'rec-001', type: 'CALL', title: 'Úvodní telefonát',
    date: '2026-04-18', time_start: '10:00', duration_minutes: 15,
    call_direction: 'OUTGOING', already_happened: true,
    note: 'Zájem potvrzen, chce hypotéku do 4M',
    participants: [{ user_id: 'adv-001', name: 'Petra Svobodová', role: 'caller' }],
    created_by: 'adv-001', created_at: '2026-04-18T10:20:00Z',
    is_private: false, priority: 'MEDIUM', category_color: null,
  },
  {
    id: 'rec-002', type: 'MEETING', title: 'Prezentace nabídky',
    date: '2026-04-25', time_start: '14:00', duration_minutes: 60,
    location: 'Pobočka Praha 2', location_type: 'US',
    note: 'Připravit 3 varianty fixace',
    participants: [
      { user_id: 'adv-001', name: 'Petra Svobodová', role: 'owner' },
    ],
    reminder_minutes: 30,
    created_by: 'adv-001', created_at: '2026-04-20T09:00:00Z',
    priority: 'HIGH', category_color: '#4ade80',
  },
  {
    id: 'rec-003', type: 'TASK', title: 'Připravit kalkulaci hypotéky',
    deadline_date: '2026-04-24', deadline_time: '23:59',
    task_status: 'OPEN',
    assignee_id: 'adv-001', assigner_id: 'adv-001',
    note: 'Výše 3,5M, fixace 5 let, typ byt',
    created_by: 'adv-001', created_at: '2026-04-20T09:05:00Z',
    priority: 'HIGH', category_color: '#f87171',
  },
  // Automatický záznam (systémový):
  {
    id: 'rec-auto-001', type: 'STATE_CHANGE',
    title: 'Ke zpracování → K prezentaci',
    date: '2026-04-15', created_by: 'adv-001',
    created_at: '2026-04-15T11:00:00Z', is_system: true,
  },
]
```

Přidej záznamy na alespoň 5 aktivit, mix typů. Na 1–2 aktivitách měj TASK s prošlým deadlinem
(deadline_date v minulosti + task_status: 'OPEN') pro demonstraci červeného zvýraznění.

---

## 2. Vytvoř NovyZaznamDialog.jsx

Soubor: `/src/components/dialogs/NovyZaznamDialog.jsx`

### Struktura:

Bootstrap Modal, šířka 800px (lg) na desktopu, fullscreen na mobilu.

**Záhlaví modalu:**
- Přepínač typu jako Bootstrap button group s ikonami:
  `[☑ Úkol] [🤝 Schůzka] [📅 Událost] [📞 Telefonát] [📝 Poznámka]`
- Priorita (select) vpravo od přepínače

**Tělo modalu — dvě sloupce (Bootstrap row):**

Levý sloupec (col-8):
- **Název / Předmět** — text input; placeholder se mění dle typu:
  - TASK: "Zadejte název úkolu"
  - MEETING: "Doplňte předmět schůzky"
  - EVENT: "Doplňte název události"
  - CALL: "Doplňte předmět telefonátu"
  - NOTE: "Napište poznámku"
- **Datum + Začátek + Trvání** — row se 3 sloupci; u TASK zobrazit jako "Deadline datum + čas"
- **Připomenutí** — select (jen pokud má datum)
- **Místo konání** — jen MEETING/EVENT; text input + toggle "U nás / U nich"
- **Odchozí / Příchozí** — jen CALL; Bootstrap btn-group toggle
- **Telefonát už proběhl** — jen CALL; checkbox
- **Soukromá aktivita** — jen CALL; checkbox
- **Kategorie** — řada barevných kulatých tlačítek (8 barev z CATEGORY_COLORS)
- **Textová oblast** — textarea; label se mění dle typu:
  - TASK: "Zadání úkolu"
  - MEETING: "Otázky k projednání"
  - EVENT: "Informace o události"
  - CALL: "K projednání"
  - NOTE: "Poznámka"

Pravý sloupec (col-4):
- **Zadavatel / Řešitel** (jen TASK):
  Dva řádky s avatarem: "Zadavatel: [avatar + jméno]", "Řešitel: [avatar + jméno nebo select]"
  Select pro Řešitele — dropdown s ADVISORS + MANAGER
- **Kdo se zúčastní** (MEETING, EVENT):
  Avatar Vlastníka + "+ Přidat účastníka" (mock — přidá dalšího poradce z ADVISORS)
- **Volající / Příjemci** (CALL):
  Avatar Volajícího + seznam Příjemců + "+ Přidat účastníka"
- **Čeho se to týká** (všechny typy):
  Předvyplněno: ikona aktivity + název aktivity, ikona KK + jméno klienta (pokud existuje)
  Tlačítko "+ Přidat kontext" (mock — jen zobrazit, akce nedělej)

**Patička modalu:**
`[Zrušit]` | `[Uložit]` | `[Uložit & otevřít]` (Uložit & otevřít = uložit + toast, zůstat na detailu)

### Logika:

- `useState` pro typ, všechna pole
- Přepnutí typu zachová: datum, čas, trvání, připomenutí, poznámku, kategorii, prioritu
- Validace při Uložit: title povinné; u TASK deadline_date povinné
- onSave(record) callback → přidá záznam do aktivity v useKanban

---

## 3. Aktualizuj TimelineTab.jsx

- Nahraď stávající inline formulář voláním `NovyZaznamDialog`
- Přidej filtr "Vše / Záznamy / Změny stavů" (Bootstrap segmented btn-group nad seznamem)
- Každý manuální záznam renderuj s:
  - Ikonou dle `RECORD_TYPES[type].icon` v barvě `RECORD_TYPES[type].color`
  - Předmětem/názvem (bold)
  - Datem + časem (muted text)
  - Autorem (iniciály avatar, size sm)
  - Pro TASK: badge stavu (Otevřený / Hotový) + checkbox pro rychlé splnění
  - Pro TASK s prošlým deadlinem + OPEN: červené levé ohraničení (`border-start border-danger`)
  - Pro TASK s assignee ≠ created_by: řádek "Řešitel: [jméno]" (small muted)
  - Overflow menu (⋮): Upravit / Smazat — zatím jen toast "Funkce připravena"
- Automatické záznamy (is_system: true): opacity-50, bez overflow menu, jiná ikona (🔄)

---

## 4. Aktualizuj ObchodniKarta.jsx

Přidej indikátor nejbližšího záznamu:

```jsx
// Najdi nejbližší budoucí záznam (TASK deadline nebo MEETING/CALL datum)
const nextRecord = activity.records
  ?.filter(r => !r.is_system && r.date >= today)
  ?.sort((a, b) => a.date.localeCompare(b.date))[0];

// Zobraz pod jménem klienta:
{nextRecord && (
  <small className="text-muted d-flex align-items-center gap-1">
    <i className={`bi ${RECORD_TYPES[nextRecord.type].icon}`} />
    {formatDate(nextRecord.date)}
  </small>
)}

// Warning "bez aktivity":
{!nextRecord && daysSinceLastRecord > 14 && (
  <span className="badge bg-warning text-dark">⚠ bez aktivity</span>
)}
```

---

## 5. Aktualizuj CONTEXT.md a TASKS.md

### CONTEXT.md — přidej do sekce "Datový model":

Celý `ActivityRecord` objekt (viz constants výše) a aktualizuj mockData strukturu.

### TASKS.md — přidej nové úkoly (za T-27, před T-28):

```markdown
- [x] T-20 ... (původní dialogy)
...
- [ ] T-27b Implementuj NovyZaznamDialog.jsx dle FREQ-289-19 (TASK/MEETING/EVENT/CALL/NOTE,
      dvousloupcový layout, kontextová pravá strana, přepínač typu)
- [ ] T-27c Aktualizuj TimelineTab.jsx — filtr Vše/Záznamy/Změny, manuální vs. systémové záznamy,
      TASK checkbox, červené zvýraznění prošlých deadlinů, overflow menu
- [ ] T-27d Aktualizuj ObchodniKarta.jsx — indikátor nejbližšího záznamu, warning "bez aktivity"
- [ ] T-27e Aktualizuj mockData.js — přidej records[] na všechny aktivity (mix typů, realistická data)
```

---

## Poznámky k implementaci

- **Neimplementuj** globální pohled "Moje úkoly" napříč aktivitami — post-MVP
- **Neimplementuj** skutečné notifikace/připomenutí — jen UI pole
- **Neimplementuj** opakování záznamů — post-MVP
- Pokud uložení záznamu spustí checklist system-check (`TIMELINE_HAS_CALL` apod.),
  stačí aktualizovat `checklist_progress` na aktivitě (mock)
- Modal musí být použitelný na mobilu (fullscreen) — Bootstrap `modal-fullscreen-sm-down`
