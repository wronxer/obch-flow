# CONTEXT: PR-289 Obchodní nástěnka — React + Bootstrap prototyp

## Účel tohoto souboru
Kompletní kontext pro autonomní generování interaktivního prototypu. Neptej se na nic co je zde definováno. Pokud narazíš na otevřený bod označený [DOPLNIT], použij rozumný placeholder a pokračuj.

---

## Co stavíme

Klikatelný React prototyp **Obchodní nástěnky** pro BeTy 2 (CRM Broker Trust). Cíl prototypu:
- Ověřit správnost zadání s týmem OMAP a stakeholdery
- Demonstrovat UX flow před zahájením vývoje u Havitu
- Sloužit jako základ pro komunikaci s vývojáři (Havit používá Blazor + Bootstrap)

**Prototyp je mockovaný** — žádný backend, vše jsou statická JSON data v paměti.

---

## Tech stack

- **React 18** + Vite
- **Bootstrap 5.3** (CSS framework — shoduje se s Havit Blazor základem)
- **Bootstrap Icons** (ikony)
- **@dnd-kit/core + @dnd-kit/sortable** (drag & drop kanban)
- **Žádný router** — single page, přepínání pohledů přes state
- Jazyk komponent: **čeština** (labely, texty), kód anglicky

---

## Vizuální styl (inspirace btblazor.havit.dev)

- Čistý Bootstrap, minimální custom CSS
- Sidebar navigace vlevo (dark), hlavní obsah vpravo
- Karty s `card` třídou, drawer jako Bootstrap `offcanvas` (z pravé strany)
- Barevné badge pro stavy a product_type
- Responzivní — mobile-first, na mobilu kanban swipovatelný (CSS scroll-snap)
- Primární barva: Bootstrap `primary` (#0d6efd nebo custom BT modrá)

---

## Datový model

### Systémové stavy (PEVNÉ, nelze měnit pořadí ani kódy)

```js
const SYSTEM_STATES = [
  { code: 'KE_ZPRACOVANI',  label: 'Ke zpracování',  color: 'secondary' },
  { code: 'K_PREZENTACI',   label: 'K prezentaci',   color: 'info'      },
  { code: 'PREDSTAVENO',    label: 'Představeno',    color: 'primary'   },
  { code: 'K_PODPISU',      label: 'K podpisu',      color: 'warning'   },
  { code: 'V_REALIZACI',    label: 'V realizaci',    color: 'success'   },
];
```

### Typy produktů

```js
const PRODUCT_TYPES = [
  { code: 'HYPOTEKA',        label: 'Hypotéka',              color: 'danger'  },
  { code: 'POJ_NEMOVITOSTI', label: 'Poj. nemovitosti',      color: 'warning' },
  { code: 'POJ_VOZIDLA',     label: 'Poj. vozidla',          color: 'info'    },
  { code: 'ZIVOTNI_POJ',     label: 'Životní pojištění',     color: 'success' },
  { code: 'INVESTICE',       label: 'Investice',             color: 'primary' },
];
```

### Zdroje leadu

```js
const LEAD_SOURCES = [
  'Koupený', 'Doporučení', 'Vztahová síť', 'Marketing', 'Walk-in'
];
```

### Struktura Obchodní aktivity (mock objekt)

```js
{
  id: 'act-001',
  title: 'Novák Jan — hypotéka',
  system_state: 'KE_ZPRACOVANI',       // jeden z SYSTEM_STATES.code
  product_type: 'HYPOTEKA',            // nullable
  source: 'Doporučení',
  client_name: 'Jan Novák',            // nullable (anonymní lead)
  client_card_id: 'kk-123',           // nullable
  advisor_id: 'adv-001',
  advisor_name: 'Petra Svobodová',
  checklist_progress: { done: 2, total: 5 },
  lf_substate_label: null,            // non-null pouze pokud V_REALIZACI
  lf_count: 0,                        // počet navázaných LF
  has_lf: false,
  archive_status: null,               // null | 'ARCHIVED_LOSS' | 'ARCHIVED_WON_AUTO' | 'ARCHIVED_OTHER'
  created_at: '2026-04-01T10:00:00Z',
  updated_at: '2026-04-20T14:30:00Z',
  // produktové atributy (jen pro detail view, placeholder)
  product_attributes: {
    loan_amount: 3500000,
    property_type: 'Bytová jednotka',
    fix_period_years: 5,
  },
  // časová osa (posledních 5 záznamů pro detail)
  timeline: [
    { type: 'CALL',         label: 'Telefonát',    date: '2026-04-18', note: 'Zájem potvrzen' },
    { type: 'STATE_CHANGE', label: 'Změna stavu',  date: '2026-04-15', note: 'Ke zpracování → K prezentaci' },
    { type: 'NOTE',         label: 'Poznámka',     date: '2026-04-10', note: 'Preferuje fixaci 5 let' },
  ],
  // duplikát badge
  duplicated_from: null,   // ID původní aktivity nebo null
}
```

### Mock data — minimálně 12 aktivit napříč stavy a poradci

Vygeneruj realistická česká data: jména klientů, různé product_type, různé zdroje, různí poradci (3–4 poradci v týmu).

---

## Pohledy k implementaci

### VIEW 1: Obchodní nástěnka — poradce (hlavní pohled)

**Komponenty:**
- `KanbanBoard` — kontejner pro 5 sloupců + naznačený 6. blok LegalFlow (disabled)
- `KanbanColumn` — sloupec se záhlavím (label, count, + Nová aktivita button), seznam karet
- `ObchodniKarta` — kartička s: title, client_name, source (ikonou), product_type (chip/badge), checklist_progress (X/Y), lf badge pokud has_lf, avatar poradce (v manažerském pohledu)
- `LegalFlowBlock` — naznačený disabled blok vpravo od kanbanu, popis "LegalFlow / EPP 2.0 — není součástí této dodávky"

**Chování:**
- Drag & drop kartiček mezi sloupci (kromě do/z V_REALIZACI přes D&D — zakázáno, viz níže)
- Klik na kartičku → otevře `DetailDrawer`
- "+ Nová aktivita" v záhlaví → otevře `NovaAktivitaDialog`
- Filtrování: product_type, source (jednoduchý filter bar nad kanbanem)

**Speciální pravidla drag & drop:**
- Přetažení DO `V_REALIZACI` → toast/alert "Do stavu 'V realizaci' se aktivita dostává pouze akcí Sjednat."
- Přetažení Z `V_REALIZACI` → confirm dialog "Aktivita má navázaný LegalFlow. Manuální návrat LF neruší."

---

### VIEW 2: Detail aktivity — `DetailDrawer`

Bootstrap `offcanvas` z pravé strany, šířka 480px (desktop), fullscreen (mobile).

**4 záložky (Bootstrap tabs):**

1. **Detail** — title (editable inline), stav (dropdown), source, product_type, client_name (proklikatelné), poznámka, metadata (created/updated)
2. **Produkt** — produktové atributy dle product_type (placeholder formulář, pro HYPOTEKA: výše úvěru, typ nemovitosti, délka fixace, účel)
3. **Checklist** — 5 tabů (jeden per systémový stav), checkboxy, progress bar, "aktuální stav" je aktivní tab. Ve V_REALIZACI read-only.
4. **Časová osa** — chronologický seznam timeline záznamů s ikonami (📞 CALL, ✉️ EMAIL, 🤝 MEETING, 📝 NOTE, 🔄 STATE_CHANGE, ⚡ LF_SJEDNAT)

**Akční tlačítka (header draweru):**
- **Sjednat** (primary button) — viditelný vždy; klik → `SjednatDialog`
- **Duplikovat** — klik → `DuplikovatDialog`
- **Archivovat** — klik → `ArchivovatDialog` (Prohra / Jiné; Výhra jen auto)

---

### VIEW 3: Dialog Sjednat — `SjednatDialog`

Bootstrap `modal`.

**Obsah:**
- Sekce "Klient": zobrazí client_name nebo input pro přiřazení KK (placeholder vyhledávač)
- Sekce "Typ produktu": zobrazí product_type nebo dropdown
- Sekce "Přenášená data": read-only seznam (klient, product_type, produktové atributy, source)
- Soft-gate warning pokud checklist_progress.done < checklist_progress.total
- Tlačítka: Zrušit | Sjednat | Sjednat a otevřít LegalFlow

**Po potvrzení Sjednat:**
- Aktivita přejde do `V_REALIZACI`
- `lf_substate_label` = "Čeká na zpracování" (mock)
- `has_lf` = true, `lf_count` = 1
- Toast "LegalFlow byl založen ✓"

---

### VIEW 4: Nová aktivita — `NovaAktivitaDialog`

Bootstrap `modal`.

**Pole:**
- Název aktivity (povinné)
- Zdroj leadu (povinné, select)
- Klient (volitelné, text input jako placeholder)
- Výchozí stav (select, default KE_ZPRACOVANI)
- Typ produktu (volitelné, select)
- Poznámka (textarea)

Tlačítka: Zrušit | Uložit

---

### VIEW 5: Manažerský pohled — přepínač "Moje / Můj tým"

**Přepínač** v záhlaví nástěnky (jen pro uživatele s rolí Manažer).

**V týmovém pohledu:**
- Kanban zobrazuje aktivity všech poradců v týmu
- Kartičky mají avatar/iniciály poradce
- Filter bar rozšířen o: "Poradce" (multiselect)
- Agregované čísla v záhlaví sloupce

**Manažerská správa sloupců** — tlačítko ⚙️ v záhlaví nástěnky:
- Panel/modal se seznamem 5 systémových stavů
- Pro každý: "Můj label" (input), "Skrytý" (checkbox)
- Tlačítko "+ Přidat pomocný sloupec" (název + mapování na systémový stav)
- Tlačítko "Uložit nastavení"

---

### VIEW 6: Component Library stránka

Samostatná stránka (přepnutelná z navigace) "📚 Komponenty".

**Obsah:**
- Tabulka všech komponent: Název | Popis | Použití | Stav
- Pro každou komponentu: live preview (embedded)
- Sekce: Základní komponenty | Kanban | Formuláře | Dialogy | Notifikace

---

## Navigace (Sidebar)

```
[BeTy 2 logo]
─────────────
📋 Obchodní nástěnka    ← hlavní pohled
👤 Karta klienta        ← placeholder (not implemented)
📊 Přehledy             ← placeholder
⚙️ Nastavení            ← placeholder
─────────────
📚 Komponenty           ← component library
─────────────
[Avatar] Petra Svobodová (Poradce)
[Switch] → Martin Novák (Manažer)  ← přepínání role pro demo
```

Přepínání role (Poradce / Manažer) slouží jen pro demonstraci — mění dostupnost přepínače Moje/Tým a správy sloupců.

---

## Soubory k vytvoření

```
/src
  /components
    /kanban
      KanbanBoard.jsx        — hlavní kanban kontejner
      KanbanColumn.jsx       — jeden sloupec
      ObchodniKarta.jsx      — kartička aktivity
      LegalFlowBlock.jsx     — disabled blok LF vpravo
    /detail
      DetailDrawer.jsx       — offcanvas detail
      TimelineTab.jsx        — záložka časová osa
      ChecklistTab.jsx       — záložka checklist
      ProduktTab.jsx         — záložka produktové atributy
    /dialogs
      SjednatDialog.jsx      — modal Sjednat
      NovaAktivitaDialog.jsx — modal Nová aktivita
      DuplikovatDialog.jsx   — modal Duplikovat
      ArchivovatDialog.jsx   — modal Archivovat
    /manager
      ManazerView.jsx        — manažerský pohled wrapper
      SpravaSloupcuPanel.jsx — panel správy sloupců
    /layout
      Sidebar.jsx            — sidebar navigace
      TopBar.jsx             — záhlaví s filtry a přepínačem
    /library
      ComponentLibrary.jsx   — přehled komponent
    /shared
      Badge.jsx              — barevný badge (stav, product_type)
      Avatar.jsx             — avatar poradce s iniciálami
      Toast.jsx              — toast notifikace
  /data
    mockData.js              — mock aktivity, poradci, klienti
    constants.js             — SYSTEM_STATES, PRODUCT_TYPES, LEAD_SOURCES
  /hooks
    useKanban.js             — logika drag & drop a state management
    useManager.js            — logika manažerského configu
  App.jsx
  main.jsx
  index.css                  — minimal custom styles
```

---

## Mock data — poradci

```js
const ADVISORS = [
  { id: 'adv-001', name: 'Petra Svobodová', initials: 'PS', color: '#0d6efd' },
  { id: 'adv-002', name: 'Tomáš Krejčí',    initials: 'TK', color: '#198754' },
  { id: 'adv-003', name: 'Jana Horáková',   initials: 'JH', color: '#dc3545' },
  { id: 'adv-004', name: 'Michal Blaha',    initials: 'MB', color: '#fd7e14' },
];

const MANAGER = { id: 'mgr-001', name: 'Martin Novák', initials: 'MN', color: '#6f42c1' };
```

---

## Klíčové UX detaily

- **Drag & drop**: optimistická aktualizace (okamžitý pohyb karty), rollback při chybě pravidla
- **Stav V_REALIZACI**: kartička má zelený left-border + lf_substate_label jako podtitulek
- **Archivované aktivity**: zobrazují se v sekci "Archiv" (toggle nad kanbanem), vizuálně ztlumené
- **Checklist progress**: zobrazuje se jako "2/5" badge + barva (šedá/žlutá/zelená dle splnění)
- **Mobile**: kanban má horizontální scroll se snap, každý sloupec je 85vw
- **Toast notifikace**: zobrazují se vpravo dole, auto-dismiss po 3s
- **Loading state**: skeleton cards při inicializaci (jen vizuální, mock je synchronní)

---

## Co prototyp NEREALIZUJE (out-of-scope)

- Žádný backend / API volání
- DWH feed (jen console.log pro demo)
- Skutečná integrace s LegalFlow (jen mock substate)
- Autentizace
- Karta klienta (jen placeholder proklik)
- Správa šablon checklistů (admin)
- Real-time sync (SignalR)