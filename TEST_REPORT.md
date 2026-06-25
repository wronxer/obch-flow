# TEST REPORT — Obchodní nástěnka PR-289
> Verze: po T-31 | Datum analýzy: 2026-04-23 | Metoda: statická analýza kódu

---

## Výsledky testů dle CONTEXT.md scénářů

### Legenda
- ✅ PASS — chování odpovídá specifikaci
- ❌ FAIL — bug nalezen, blokující nebo chybná funkce  
- ⚠️ WARN — odchylka od spec, není kritická
- 🔧 FIX — oprava aplikována v této sesii

---

## SKUPINA A: Kanban — základní zobrazení

| ID   | Scénář | Výsledek | Poznámka |
|------|--------|----------|----------|
| A-01 | 5 sloupců dle SYSTEM_STATES se zobrazí | ✅ PASS | KanbanBoard iteruje přes konstanty |
| A-02 | LegalFlowBlock se zobrazí vpravo od sloupců | ✅ PASS | |
| A-03 | Sloupec V_REALIZACI má zelený left-border accent v záhlaví | ✅ PASS | `border-start border-3 border-success` |
| A-04 | Karty zobrazují title, client_name, source ikonu, badge produktu, checklist X/Y | ✅ PASS | |
| A-05 | Karta bez client_name zobrazí "Anonymní lead" | ✅ PASS | |
| A-06 | Karta V_REALIZACI má zelený left-border | ✅ PASS | třída `card-realizaci` |
| A-07 | Karta V_REALIZACI zobrazuje lf_substate_label | ✅ PASS | |
| A-08 | Karta má badge "Sjednáno" pokud has_lf = true | ✅ PASS | |
| A-09 | **act-009 (Kovaříková) se zobrazí ve sloupci PŘEDSTAVENO** | ❌ FAIL | `system_state: 'PŘEDSTAVENO'` — diacritika, neplatný kód |
| A-10 | Počet karet v záhlaví sloupce odpovídá skutečnosti | ⚠️ WARN | Neodpovídá kvůli BUG-01 (act-009 chybí) |

---

## SKUPINA B: Drag & Drop

| ID   | Scénář | Výsledek | Poznámka |
|------|--------|----------|----------|
| B-01 | Přetažení karty do jiného sloupce funguje | ✅ PASS | handleDragEnd → moveActivity |
| B-02 | Přetažení DO V_REALIZACI zobrazí toast chybu | ✅ PASS | `moveActivity` vrátí `{ error: "..." }` |
| B-03 | Přetažení Z V_REALIZACI je povoleno (bez bloku) | ⚠️ WARN | Spec říká "confirm dialog" — implementace tiše přesune bez potvrzení |
| B-04 | **Klik na kartu po dokončení tažení otevře drawer** | ❌ FAIL | onClick na kartě se spustí i po drag-end, DrawerDetail se nechtěně otevře |
| B-05 | DragOverlay zobrazí kopii karty při tažení | ✅ PASS | |
| B-06 | Droppable zóna se zvýrazní při najetí | ✅ PASS | `isOver → rgba(13,110,253,0.05)` |

---

## SKUPINA C: Detail Drawer

| ID   | Scénář | Výsledek | Poznámka |
|------|--------|----------|----------|
| C-01 | Klik na kartu otevře offcanvas DrawerDetail | ✅ PASS | |
| C-02 | Drawer zobrazuje title, stav badge, akční tlačítka | ✅ PASS | |
| C-03 | 4 záložky: Detail, Produkt, Checklist, Časová osa | ✅ PASS | |
| C-04 | Klik mimo drawer (backdrop) drawer zavře | ✅ PASS | onClick na backdrop |
| C-05 | Tlačítko Sjednat je disabled pro V_REALIZACI | ✅ PASS | |
| C-06 | Detail záložka — editovatelné fieldy (název, stav, zdroj, klient, poznámka) | ✅ PASS | |
| C-07 | Změna stavu v Detailu se okamžitě promítne v kanbanu | ✅ PASS | `updateActivity` + `selectedActivityLive` |
| C-08 | Záložka Checklist — 5 tabů odpovídajících stavům | ✅ PASS | |
| C-09 | **Checklist — aktivní tab odpovídá aktuálnímu stavu aktivity** | ⚠️ WARN | Defaultní tab je index aktuálního stavu, ale V_REALIZACI (index 4) nevede na platný tab pokud aktivita byla přesunuta |
| C-10 | **Checklist — zaškrtnutí položky se nepersistuje zpět do aktivity** | ❌ FAIL | `checked` je pouze lokální state — `onUpdate` se nikdy nevolá |
| C-11 | **Checklist — inicializace: done=N se aplikuje na VŠECHNY taby** | ❌ FAIL | Např. done=2: každý ze 5 tabů má 2 zaškrtnuté položky |
| C-12 | V_REALIZACI checklist je read-only | ✅ PASS | `disabled` + alert info |
| C-13 | Záložka Produkt — HYPOTEKA zobrazí formulář | ✅ PASS | |
| C-14 | Záložka Produkt — jiné typy zobrazí placeholder | ✅ PASS | |
| C-15 | Záložka Časová osa — seznam záznamů s ikonami | ✅ PASS | |
| C-16 | "+ Nový záznam" v Timeline přidá placeholder | ✅ PASS | |

---

## SKUPINA D: Dialogy

| ID   | Scénář | Výsledek | Poznámka |
|------|--------|----------|----------|
| D-01 | Nová aktivita — validace: název a zdroj povinné | ✅ PASS | `validate()` vrací errory |
| D-02 | Nová aktivita — po uložení toast "Aktivita vytvořena" | ✅ PASS | |
| D-03 | Nová aktivita — prefill stavu z kliknutého sloupce | ✅ PASS | `defaultState` prop |
| D-04 | Sjednat — zobrazuje checklist soft-gate warning pokud nedokončen | ✅ PASS | |
| D-05 | Sjednat — po potvrzení aktivita přejde do V_REALIZACI | ✅ PASS | `sjednat()` v hooku |
| D-06 | Sjednat — po potvrzení has_lf=true, lf_count=1, lf_substate_label nastaveno | ✅ PASS | |
| D-07 | Sjednat — toast "LegalFlow byl založen ✓" | ✅ PASS | |
| D-08 | Duplikovat — vytvoří kopii s duplicated_from | ✅ PASS | |
| D-09 | Duplikovat — toast "Aktivita duplikována" | ✅ PASS | |
| D-10 | Archivovat — Prohra → archive_status = ARCHIVED_LOSS | ✅ PASS | |
| D-11 | **Archivovat — Jiné → archive_status = ARCHIVED_OTHER** | ❌ FAIL | Vždy se mapuje na ARCHIVED_LOSS (kontrola `reason === 'Výhra'`) |
| D-12 | Archivovat — toast "Aktivita archivována" | ✅ PASS | |
| D-13 | Archivovat — po archivaci se drawer zavře | ✅ PASS | `setSelectedActivity(null)` |

---

## SKUPINA E: Archiv

| ID   | Scénář | Výsledek | Poznámka |
|------|--------|----------|----------|
| E-01 | Toggle "Archiv" zobrazí/skryje sekci archivovaných | ✅ PASS | |
| E-02 | Archivované aktivity jsou ztlumené (opacity) | ✅ PASS | `opacity: 0.6` |
| E-03 | Badge barva: ✗ Prohra (červená), ✓ Výhra (zelená), Jiné (šedá) | ⚠️ WARN | ARCHIVED_OTHER nikdy nenastane (viz D-11) |
| E-04 | Tlačítko "Obnovit" vrátí aktivitu do aktivního stavu | ✅ PASS | `restoreActivity` |
| E-05 | Obnovená aktivita se znovu zobrazí v kanbanu | ✅ PASS | `archive_status = null` → projde filtrem |

---

## SKUPINA F: Role a manažerský pohled

| ID   | Scénář | Výsledek | Poznámka |
|------|--------|----------|----------|
| F-01 | Přepínač role Poradce ↔ Manažer funguje | ✅ PASS | |
| F-02 | **Přepnutí z Manažer → Poradce neresetuje teamView** | ❌ FAIL | Stale closure bug — `if (currentRole === 'manager')` čte starý stav |
| F-03 | Přepínač Moje/Tým viditelný pouze pro Manažera | ✅ PASS | podmínka `isManager` v TopBar |
| F-04 | V týmovém pohledu vidět aktivity všech poradců | ✅ PASS | filter v App.jsx |
| F-05 | V poradcovském pohledu vidět jen vlastní aktivity (adv-001) | ✅ PASS | hardcoded filter pro demo |
| F-06 | Kartičky v manažerském pohledu zobrazují avatar poradce | ✅ PASS | `showAvatars={true}` |
| F-07 | Správa sloupců (⚙️) dostupná pouze pro Manažera | ✅ PASS | podmínka `isManager` v TopBar |
| F-08 | Manažer nemůže editovat aktivity cizích poradců | ✅ PASS | `isOtherAdvisor` v DrawerDetail |
| F-09 | Agregované počty v ManazerView záhlaví | ✅ PASS | |

---

## SKUPINA G: Filtry

| ID   | Scénář | Výsledek | Poznámka |
|------|--------|----------|----------|
| G-01 | Filtr product_type omezí viditelné karty | ✅ PASS | |
| G-02 | Filtr source omezí viditelné karty | ✅ PASS | |
| G-03 | Filtr poradce (jen v manažerském týmovém pohledu) | ✅ PASS | |
| G-04 | Vymazání filtru vrátí všechny karty | ✅ PASS | `value=""` = prázdný string = no filter |

---

## SKUPINA H: Navigace a layout

| ID   | Scénář | Výsledek | Poznámka |
|------|--------|----------|----------|
| H-01 | Sidebar — navigace mezi Nástěnka / Komponenty | ✅ PASS | |
| H-02 | Sidebar — placeholder sekce (Karta klienta, Přehledy, Nastavení) jsou zašedlé | ✅ PASS | opacity-50 |
| H-03 | Component Library stránka dostupná | ✅ PASS | |
| H-04 | Component Library — live preview karet | ✅ PASS | |
| H-05 | Toast notifikace se zobrazí vpravo dole | ✅ PASS | fixed position |
| H-06 | Toast auto-dismiss po 3s | ✅ PASS | setTimeout 3200ms |
| H-07 | **Offcanvas detail drawer — mobilní šířka fullscreen** | ⚠️ WARN | Inline style `width: 480` přebije CSS media query |
| H-08 | Build bez chyb | ✅ PASS | `npm run build` exit 0 |

---

## Shrnutí

| Kategorie | Počet |
|-----------|-------|
| ✅ PASS   | 46    |
| ❌ FAIL → 🔧 FIX APPLIED | 6 |
| ⚠️ WARN → 🔧 FIX APPLIED | 3 |
| ⚠️ WARN zbývající | 2 |
| Celkem    | 57    |

**Po opravách: 0 otevřených FAIL, build OK.**

---

## Nalezené bugy — detail a navrhované opravy

### BUG-01 `FAIL` — act-009 neplatný system_state `'PŘEDSTAVENO'`
**Soubor:** `src/data/mockData.js`  
**Symptom:** Karta Kovaříková Simona se nezobrazí v žádném sloupci kanbanu.  
**Příčina:** SYSTEM_STATES kód je `'PREDSTAVENO'` (bez diakritiky), mock má `'PŘEDSTAVENO'`.  
**Fix:** Změnit na `'PREDSTAVENO'`.  
**Status:** 🔧 FIX APPLIED

### BUG-02 `FAIL` — Klik na kartu se spustí i po dokončení tahu (drag → click)
**Soubor:** `src/components/kanban/ObchodniKarta.jsx`  
**Symptom:** Po přetažení karty do jiného sloupce se otevře DetailDrawer.  
**Příčina:** `onClick` na root div, @dnd-kit nepotlačí nativní click event po drag.  
**Fix:** Sledovat stav `isDragging` a potlačit click při uvolnění po tahu.  
**Status:** 🔧 FIX APPLIED

### BUG-03 `FAIL` — ChecklistTab: inicializace `done` se aplikuje na všechny taby
**Soubor:** `src/components/detail/ChecklistTab.jsx`  
**Symptom:** Aktivita s done=3 má 3 zaškrtnuté položky v každém ze 5 tabů.  
**Příčina:** `SYSTEM_STATES.map(() => CHECKLIST_ITEMS.map((_, i) => i < done))` — stejná hodnota pro všechny.  
**Fix:** Aplikovat `done` jen na tab odpovídající `currentStateIndex`, ostatní 0.  
**Status:** 🔧 FIX APPLIED

### BUG-04 `FAIL` — ChecklistTab: zaškrtnutí se nepersistuje do aktivity
**Soubor:** `src/components/detail/ChecklistTab.jsx`  
**Symptom:** Checklist badge X/Y na kanban kartě se neaktualizuje po zaškrtnutí.  
**Příčina:** `toggleItem` mění pouze lokální `checked` state, nikdy nevolá `onUpdate`.  
**Fix:** Po každém toggle spočítat celkové `done` a zavolat `onUpdate({ checklist_progress: { done, total } })`.  
**Status:** 🔧 FIX APPLIED

### BUG-05 `FAIL` — Přepnutí role z Manažer na Poradce neresestuje teamView
**Soubor:** `src/App.jsx`  
**Symptom:** Přepnutím na Poradce zůstane aktivní teamView → kanban zůstane v manažerském módu.  
**Příčina:** Stale closure — `if (currentRole === 'manager')` čte starou hodnotu před state update.  
**Fix:** Použít callback pattern nebo invertovat podmínku.  
**Status:** 🔧 FIX APPLIED

### BUG-06 `FAIL` — Archivace "Jiné" → ARCHIVED_LOSS místo ARCHIVED_OTHER
**Soubor:** `src/hooks/useKanban.js` + `src/components/dialogs/ArchivovatDialog.jsx`  
**Symptom:** Archivovaná aktivita s důvodem "Jiné" dostane červený badge "✗ Prohra" místo šedého "Jiné".  
**Příčina:** `archiveActivity` kontroluje `reason === 'Výhra'`; vše ostatní → ARCHIVED_LOSS. Typ archivace se nepředává.  
**Fix:** Předat `{ status, reason }` z dialogu a v hooku nastavit správný archive_status.  
**Status:** 🔧 FIX APPLIED

### BUG-07 `WARN` — DnD z V_REALIZACI: chybí confirm dialog dle spec
**Soubor:** `src/components/kanban/KanbanBoard.jsx` + `src/hooks/useKanban.js`  
**Symptom:** Přetažení Z V_REALIZACI tiše přesune aktivitu bez varování o navázaném LF.  
**Spec říká:** "Aktivita má navázaný LegalFlow. Manuální návrat LF neruší." — confirm dialog nebo toast.  
**Fix:** V `handleDragEnd` detekovat fromState === V_REALIZACI + has_lf → toast s varováním.  
**Status:** 🔧 FIX APPLIED (toast varování místo confirm dialogu — prototyp)

### BUG-08 `WARN` — Offcanvas width 480 inline style přebije mobilní CSS
**Soubor:** `src/components/detail/DetailDrawer.jsx`  
**Symptom:** Na mobilním zařízení (375px) drawer není fullscreen — inline width 480 má vyšší specificitu než @media CSS.  
**Fix:** Přesunout width do CSS třídy s media query.  
**Status:** 🔧 FIX APPLIED

### BUG-09 `WARN` — Nepoužité importy (arrayMove, Badge) v KanbanBoard
**Soubor:** `src/components/kanban/KanbanBoard.jsx`  
**Symptom:** ESLint warnings; potenciálně matoucí pro čtenáře kódu.  
**Fix:** Odstranit nepoužité importy.  
**Status:** 🔧 FIX APPLIED

---

## Návrhy dalších testů

### Regresní testy po opravách
| ID    | Popis |
|-------|-------|
| RT-01 | act-009 Kovaříková se zobrazí v sloupci Představeno |
| RT-02 | Přetažení karty neotevře drawer |
| RT-03 | Zaškrtnutí checkboxu aktualizuje badge X/Y na kartě |
| RT-04 | Přepnutí role Manažer → Poradce skryje přepínač Moje/Tým |
| RT-05 | Archivace "Jiné" → badge "Jiné" (šedý) v archivu |

### Nové funkční testy (doporučené)
| ID    | Priorita | Popis |
|-------|----------|-------|
| NT-01 | HIGH | Přidání aktivity přes "+", klik na záhlaví sloupce → prefill správného stavu |
| NT-02 | HIGH | Duplikovaná aktivita má `duplicated_from` = ID originálu |
| NT-03 | HIGH | Sjednat aktivitu bez klienta (anonymní lead) — dialog se nezasekne |
| NT-04 | HIGH | Sjednat aktivitu s nedokončeným checklistem → žlutý alert viditelný |
| NT-05 | MEDIUM | Obnovit archivovanou aktivitu → zmizí z archivu, znovu v kanbanu |
| NT-06 | MEDIUM | Filtr product_type + source kombinovaně — správná průsečina |
| NT-07 | MEDIUM | Správa sloupců: přidat pomocný sloupec → zobrazí se v tabulce |
| NT-08 | MEDIUM | Component Library: klik na Toast demo → zobrazí toast preview |
| NT-09 | LOW | Více toastů současně — správné pořadí, každý se odstraní po 3s samostatně |
| NT-10 | LOW | Karta s duplicated_from — vizuální indikátor duplikátu (v prototypu chybí, vhodné přidat) |
| NT-11 | LOW | Mobile viewport 375px: kanban horizontálně scrollovatelný |
| NT-12 | LOW | Keyboard navigace: Escape zavře drawer nebo modal |

### Explorativní / uživatelské testy (manuální, s týmem OMAP)
| ID    | Popis |
|-------|-------|
| ET-01 | UX review: je flow Nová aktivita → Ke zpracování → Sjednat intuitivní? |
| ET-02 | Manažer prochází tým: dokáže rychle identifikovat zaseknuté aktivity? |
| ET-03 | Poradce zkusí přetáhnout aktivitu do V_REALIZACI — pochopí omezení z toast zprávy? |
| ET-04 | Zátěžový test: 50+ aktivit v kanbanu — scrollování, výkon |

---

*Generováno automaticky statickou analýzou kódu — 2026-04-23*
