# CHANGES_SO_FAR — Odchylky prototypu od PATCH zadání

Cíl: synchronizace s analytikem pro update Confluence zadání.
Stav: T-82 dokončen (owner/proklik/typeahead), T-83–T-92 PATCH_OMAP_MEETING.md spuštěno.

---

## 1. Barevná paleta systémových stavů

**PATCH:** PATCH_COLUMN_COLOR — `SYSTEM_STATE_DEFAULT_COLORS` navrhoval Bootstrap
defaults: šedá (#6c757d), azurová (#0dcaf0), fialová (#6f42c1), žlutá (#ffc107), zelená (#198754).

**Implementováno:** Vivid custom paleta:
```
KE_ZPRACOVANI: '#7c3aed'  // fialová (indigo-700)
K_PREZENTACI:  '#db2777'  // tmavě růžová (pink-600)
PREDSTAVENO:   '#ca8a04'  // žlutohnědá (amber-600)
K_PODPISU:     '#ea580c'  // oranžová (orange-600)
V_REALIZACI:   '#16a34a'  // zelená (green-600)
```

**Navíc:** `SYSTEM_STATES` objekty mají nová pole `headerBg`, `headerText`, `accent`
pro pastelové záhlaví sloupců — nenaplánováno v žádném PATCH.

**Důvod:** Vizuální rozlišitelnost sloupců při demo prezentaci.

---

## 2. MOCK_SUBCATEGORIES v constants.js (ne v mockData.js)

**PATCH:** PATCH_OSTATNI_SUBCATEGORY navrhoval `MOCK_SUBCATEGORIES` exportovat
z `mockData.js`.

**Implementováno:** `MOCK_SUBCATEGORIES` je v `/src/data/constants.js` (řádek 277),
spolu s `CHECKLIST_TEMPLATES` a `getChecklistTemplate()`.

**Důvod:** Zamezení cirkulárního importu.

---

## 3. ActivityDetailPage.jsx — extra komponenta (full-page inline)

**PATCH:** PATCH_UI_REDESIGN navrhoval jen `ActivityDetailModal.jsx` (modal-xl).

**Implementováno:** Existují dvě varianty detailu:
- `ActivityDetailModal.jsx` — primární, modal-xl
- `ActivityDetailPage.jsx` — full-page inline varianta s `InlineEditPanel`

**Důvod:** Pohodlnější přístup k editaci při demo prezentaci.

---

## 4. ZaznamDetailModal.jsx — extra komponenta (detail záznamu)

**PATCH:** Žádný PATCH soubor nezmiňuje `ZaznamDetailModal.jsx`.

**Implementováno:** `/src/components/dialogs/ZaznamDetailModal.jsx` — modal pro
zobrazení a editaci existujícího záznamu z Timeline.

**Důvod:** TimelineTab dle PATCH_FREQ289_19 má overflow menu "Upravit / Smazat".

---

## 5. RECORD_TYPES — přidán typ STATE_CHANGE

**PATCH:** PATCH_FREQ289_19 definoval 5 typů: TASK, MEETING, EVENT, CALL, NOTE.

**Implementováno:** 6 typů — přidán `STATE_CHANGE` pro systémové záznamy o přesunu stavu.

---

## 6. makeChecklistFromSource() / getChecklistBySource() — extra funkce

**Implementováno:** Infrastruktura pro šablony checklistů per zdroj leadu. Zatím
nevyužito v UI.

---

## 7. SOURCE_ICONS — export z constants.js

**Implementováno:** `SOURCE_ICONS` mapuje stringy zdrojů na Bootstrap Icons.

---

## 8. addActivity — owner z currentUser

**PATCH_OMAP_MEETING (G3):** Manažer má plný edit podřízených aktivit. Aktuálně
useKanban.addActivity() kopíruje owner z formu nebo currentUser.

---

## 9. DetailDrawer.jsx — zachován, nepoužívaný (mrtvý kód)

Viz dřívější entry — lze smazat.

---

## 10. Předávání currentUser — prop drilling (ne Context API)

`currentUser` se předává jako prop: `App.jsx → ActivityDetailModal → CommentThread / ChecklistTab`.

---

## 11. Klienti v mockData — client_card_id existuje

Proklik na klientskou kartu implementován v ActivitySidebar (`target="_blank"`).

---

## 12. COLUMN_COLOR_PALETTE — bude aktualizována (T-86)

**PATCH_OMAP_MEETING (C1):** PATCH navrhuje novou paletu sladěnou s BeTy/EPP 2.0
a odebrání hex inputu z ColorPickerDropdown.

**Aktuální stav:** Stará paleta s 12 barvami (Bootstrap defaults). Po T-86 bude
nahrazena 8 přesnými barvami dle PATCH (hex input odstraněn).

---

## 13. ChecklistTab — jednoúrovňový checkbox (bude rozšířen T-84)

**Aktuální stav:** `ChecklistItemRow` má jen checkbox (checked/unchecked), bez
možnosti cíleně vyřadit krok (excluded).

**Po T-84:** 3 stavy (splněno / vyřazeno / nesplněno), `excluded` pole v items,
`excludeChecklistItem()` v useKanban, getChecklistProgress ignoruje excluded.

---

## 14. KanbanColumn — záhlaví a pozadí dle headerBg (bude rozšířeno T-86)

**Aktuální stav:** Sloupec má pastelové záhlaví (`headerBg`) ale tělo sloupce
je průhledné.

**Po T-86:** Celý sloupec dostane jemné barevné pozadí (effectiveColor + '0d'),
výrazný horní pruh (`borderTop: 3px solid effectiveColor`).

---

## 15. TransferDialog — filtrace na tým (bude rozšířena T-90)

**Aktuální stav:** TransferDialog nabízí seznam ADVISORS (4 poradci z týmu).

**Po T-90:** Celofiremní seznam ALL_COMPANY_USERS (7 osob) s osobním číslem místo
role, checkbox notifikace odebrán → info text "Nový vlastník bude upozorněn notifikací."

---

## 16. Archiv — kartičky nejsou klikatelné (bude opraveno T-87)

**Aktuální stav:** Archivované aktivity v toggle sekci jsou zobrazeny jen
jako statický seznam, neklikatelné.

**Po T-87:** Klik otevře detail v read-only s tlačítkem Obnovit, dvoustupňový
DeleteConfirmDialog pro trvalé smazání.

---

## 17. Mobilní varianta — horizontální scroll (bude nahrazena T-91)

**Aktuální stav:** Na mobilu kanban používá horizontální CSS scroll-snap.

**Po T-91:** Nová komponenta MobileKanban s přepínačem stavů (chevron left/right),
tečkovým indikátorem, automatickým breakpointem 768px.

---

## Shrnutí pro analytika — PATCH_OMAP_MEETING

| Změna (A–H) | Implementace | Úkol |
|---|---|---|
| A — Vyřazení kroku (excluded) | T-84 | mockData + useKanban + ChecklistTab |
| B — Badge splnění v Timeline | T-85 | ChecklistCompleteBadge.jsx |
| C — Barvení celého sloupce | T-86 | KanbanColumn + paleta + hex input off |
| D — Mazání double-check + archiv | T-87 | DeleteConfirmDialog + deleteActivity |
| E — Následné podmínky → úkoly | T-88 | FOLLOWUP_CONDITIONS + dialog + flag |
| F — Přílohy u TASK | T-89 | upload zóna mock v ZaznamDetailModal |
| G — Delegace celofiremní | T-90 | ALL_COMPANY_USERS + notifikace vždy |
| H — Mobilní kompaktní varianta | T-91 | MobileKanban.jsx + breakpoint 768px |
